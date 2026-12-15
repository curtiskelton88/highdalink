import { ConvexError, v } from "convex/values";
import type { Doc, Id } from "./_generated/dataModel.d.ts";
import { internalMutation, internalQuery, query } from "./_generated/server";
import type { MutationCtx } from "./_generated/server";
import { internal } from "./_generated/api";
import { requireUser } from "./helpers";
import { createOrderFromCheckout } from "./checkouts";
import { PACKAGE_CONFIG } from "./packages";
import { queueAdminAlert } from "./emails/notify";

const DAY_MS = 24 * 60 * 60 * 1000;
// A payment closer than this to the previous one is the same billing cycle
const MIN_CYCLE_GAP_MS = 7 * DAY_MS;
// Stop re-checking after this many checks with no new payment
export const MAX_MISSED_CHECKS = 4;
const RENEWAL_CHECK_DELAY_MS = 6 * 60 * 60 * 1000;

// When to check PayPal next: shortly after the next bill, never in the past
export function nextCheckAt(nextBillingAt: string | undefined, now: number): number {
  const billing = nextBillingAt ? Date.parse(nextBillingAt) : NaN;
  const target = Number.isFinite(billing) ? billing + RENEWAL_CHECK_DELAY_MS : now + 30 * DAY_MS;
  return Math.max(target, now + DAY_MS);
}

// True when PayPal reports a payment that belongs to a new billing cycle
export function isNewPayment(
  sub: Pick<Doc<"subscriptions">, "lastPaymentAt" | "startedAt">,
  paypalLastPaymentAt: string | undefined,
): boolean {
  if (!paypalLastPaymentAt) return false;
  const paid = Date.parse(paypalLastPaymentAt);
  const previous = Date.parse(sub.lastPaymentAt ?? sub.startedAt);
  return Number.isFinite(paid) && paid - previous >= MIN_CYCLE_GAP_MS;
}

async function scheduleCheck(ctx: MutationCtx, subscriptionId: Id<"subscriptions">, at: number) {
  await ctx.scheduler.runAt(at, internal.subscriptionPlans.checkRenewal, { subscriptionId });
}

async function loadSubscription(ctx: MutationCtx, subscriptionId: Id<"subscriptions">) {
  const sub = await ctx.db.get("subscriptions", subscriptionId);
  if (!sub) throw new ConvexError({ code: "NOT_FOUND", message: "Plan not found" });
  return sub;
}

// ── Activation (first month) ─────────────────────────────────────────────────

export const activate = internalMutation({
  args: {
    checkoutId: v.id("checkouts"),
    paypalSubscriptionId: v.string(),
    paypalPayerEmail: v.optional(v.string()),
    lastPaymentAt: v.optional(v.string()),
    nextBillingAt: v.optional(v.string()),
    firstCheckDelayMs: v.number(),
  },
  handler: async (ctx, args): Promise<Id<"orders">> => {
    const checkout = await ctx.db.get("checkouts", args.checkoutId);
    if (!checkout) throw new ConvexError({ code: "NOT_FOUND", message: "Checkout not found" });
    if (checkout.orderId) return checkout.orderId;

    // Guard against the same PayPal subscription being activated twice
    const duplicate = await ctx.db
      .query("subscriptions")
      .withIndex("by_paypal_subscription", (q) => q.eq("paypalSubscriptionId", args.paypalSubscriptionId))
      .first();
    if (duplicate?.latestOrderId) return duplicate.latestOrderId;

    const now = new Date().toISOString();
    const subscriptionId = await ctx.db.insert("subscriptions", {
      userId: checkout.userId,
      checkoutId: checkout._id,
      packageKey: checkout.packageKey,
      priceUsd: checkout.priceUsd,
      paypalSubscriptionId: args.paypalSubscriptionId,
      status: "active",
      periodsDelivered: 1,
      lastPaymentAt: args.lastPaymentAt,
      nextBillingAt: args.nextBillingAt,
      missedChecks: 0,
      startedAt: now,
    });
    const orderId = await createOrderFromCheckout(ctx, checkout, {
      note: `Month 1 of your ${PACKAGE_CONFIG[checkout.packageKey].name} plan. Subscription confirmed via PayPal.`,
      paypalPayerEmail: args.paypalPayerEmail,
      subscriptionId,
      periodNumber: 1,
    });
    await ctx.db.patch("subscriptions", subscriptionId, { latestOrderId: orderId });
    await ctx.db.patch("checkouts", checkout._id, {
      status: "completed",
      orderId,
      paypalPayerEmail: args.paypalPayerEmail,
      problem: undefined,
      updatedAt: now,
    });
    await scheduleCheck(ctx, subscriptionId, nextCheckAt(args.nextBillingAt, Date.now()));
    return orderId;
  },
});

// ── Renewal handling ─────────────────────────────────────────────────────────

export const applyRenewalCheck = internalMutation({
  args: {
    subscriptionId: v.id("subscriptions"),
    paypalStatus: v.string(),
    lastPaymentAt: v.optional(v.string()),
    nextBillingAt: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const sub = await loadSubscription(ctx, args.subscriptionId);
    if (sub.status === "cancelled") return null;
    const pkg = PACKAGE_CONFIG[sub.packageKey];

    if (args.paypalStatus === "CANCELLED" || args.paypalStatus === "EXPIRED") {
      await ctx.db.patch("subscriptions", sub._id, {
        status: "cancelled",
        cancelledAt: new Date().toISOString(),
      });
      return null;
    }

    if (args.paypalStatus === "ACTIVE" && isNewPayment(sub, args.lastPaymentAt)) {
      const checkout = await ctx.db.get("checkouts", sub.checkoutId);
      if (!checkout) throw new ConvexError({ code: "NOT_FOUND", message: "Original brief missing" });
      // Keep the same writer from last month so the client has continuity
      const previous = sub.latestOrderId ? await ctx.db.get("orders", sub.latestOrderId) : null;
      const period = sub.periodsDelivered + 1;
      const orderId = await createOrderFromCheckout(ctx, checkout, {
        note: `Month ${period} of your ${pkg.name} plan. Renewal payment received via PayPal.`,
        subscriptionId: sub._id,
        periodNumber: period,
        writerId: previous?.writerId,
      });
      await ctx.db.patch("subscriptions", sub._id, {
        status: "active",
        periodsDelivered: period,
        latestOrderId: orderId,
        lastPaymentAt: args.lastPaymentAt,
        nextBillingAt: args.nextBillingAt,
        missedChecks: 0,
      });
      await scheduleCheck(ctx, sub._id, nextCheckAt(args.nextBillingAt, Date.now()));
      return null;
    }

    // No new payment yet (or PayPal suspended billing): retry a few times, then stop
    await recordMiss(ctx, sub, `PayPal status ${args.paypalStatus}, no new payment`, args.nextBillingAt);
    return null;
  },
});

async function recordMiss(
  ctx: MutationCtx,
  sub: Doc<"subscriptions">,
  reason: string,
  nextBillingAt?: string,
) {
  const missed = sub.missedChecks + 1;
  if (missed >= MAX_MISSED_CHECKS) {
    await ctx.db.patch("subscriptions", sub._id, { status: "payment_issue", missedChecks: missed });
    const checkout = await ctx.db.get("checkouts", sub.checkoutId);
    await queueAdminAlert(
      ctx,
      `Monthly payment missing: ${checkout?.companyName ?? "a client"}`,
      `The ${PACKAGE_CONFIG[sub.packageKey].name} plan for ${checkout?.companyName ?? "this client"} (${checkout?.contactEmail ?? "no email"}) has not renewed. Last check: ${reason}. No new month was started. Check the subscription in PayPal.`,
    );
    return;
  }
  await ctx.db.patch("subscriptions", sub._id, {
    missedChecks: missed,
    nextBillingAt: nextBillingAt ?? sub.nextBillingAt,
  });
  await scheduleCheck(ctx, sub._id, Date.now() + DAY_MS);
}

export const recordMissedCheck = internalMutation({
  args: { subscriptionId: v.id("subscriptions"), reason: v.string() },
  handler: async (ctx, args) => {
    const sub = await loadSubscription(ctx, args.subscriptionId);
    if (sub.status === "cancelled") return null;
    await recordMiss(ctx, sub, args.reason);
    return null;
  },
});

export const markCancelled = internalMutation({
  args: { subscriptionId: v.id("subscriptions"), reason: v.string() },
  handler: async (ctx, args) => {
    const sub = await loadSubscription(ctx, args.subscriptionId);
    if (sub.status === "cancelled") return null;
    await ctx.db.patch("subscriptions", sub._id, {
      status: "cancelled",
      cancelledAt: new Date().toISOString(),
    });
    if (sub.latestOrderId) {
      const order = await ctx.db.get("orders", sub.latestOrderId);
      if (order) {
        await ctx.db.insert("orderEvents", {
          orderId: order._id,
          status: order.status,
          note: args.reason,
          occurredAt: new Date().toISOString(),
        });
      }
    }
    const checkout = await ctx.db.get("checkouts", sub.checkoutId);
    await queueAdminAlert(
      ctx,
      `Plan cancelled: ${checkout?.companyName ?? "a client"}`,
      `${checkout?.companyName ?? "A client"} cancelled their ${PACKAGE_CONFIG[sub.packageKey].name} plan. Their current month should still be delivered.`,
    );
    return null;
  },
});

// ── Lookups ──────────────────────────────────────────────────────────────────

export const getById = internalQuery({
  args: { subscriptionId: v.id("subscriptions") },
  handler: async (ctx, args) => await ctx.db.get("subscriptions", args.subscriptionId),
});

export const getOwned = internalQuery({
  args: { subscriptionId: v.id("subscriptions"), tokenIdentifier: v.string() },
  handler: async (ctx, args) => {
    const sub = await ctx.db.get("subscriptions", args.subscriptionId);
    if (!sub) return null;
    const user = await ctx.db.get("users", sub.userId);
    return user?.tokenIdentifier === args.tokenIdentifier ? sub : null;
  },
});

// Client dashboard: the signed-in client's monthly plans
export const listMine = query({
  args: {},
  handler: async (ctx) => {
    const user = await requireUser(ctx);
    const subs = await ctx.db
      .query("subscriptions")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .order("desc")
      .take(20);
    return await Promise.all(
      subs.map(async (s) => {
        const checkout = await ctx.db.get("checkouts", s.checkoutId);
        return {
          _id: s._id,
          packageKey: s.packageKey,
          priceUsd: s.priceUsd,
          status: s.status,
          periodsDelivered: s.periodsDelivered,
          nextBillingAt: s.nextBillingAt,
          latestOrderId: s.latestOrderId,
          companyName: checkout?.companyName ?? "Your campaign",
        };
      }),
    );
  },
});
