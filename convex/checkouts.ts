import { ConvexError, v } from "convex/values";
import type { Doc, Id } from "./_generated/dataModel.d.ts";
import { internalMutation, internalQuery, mutation, query } from "./_generated/server";
import type { MutationCtx } from "./_generated/server";
import { requireAdmin, requireUser } from "./helpers";
import { briefValidator, packageValidator } from "./schema";
import { PACKAGE_CONFIG } from "./packages";
import { queueAdminAlert, queueOrderEmails } from "./emails/notify";

type Brief = typeof briefValidator.type;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const URL_PATTERN = /^https?:\/\/\S+\.\S+/i;

function bad(message: string): never {
  throw new ConvexError({ code: "BAD_REQUEST", message });
}

// Server-side validation of the brief; the browser checks are only for fast feedback
export function cleanBrief(brief: Brief): Brief {
  const lines = (items: string[]) => items.map((s) => s.trim()).filter(Boolean);
  const cleaned: Brief = {
    ...brief,
    companyName: brief.companyName.trim(),
    website: brief.website.trim(),
    industry: brief.industry.trim(),
    contactEmail: brief.contactEmail.trim(),
    offerDescription: brief.offerDescription.trim(),
    audience: brief.audience.trim(),
    competitors: brief.competitors?.trim() || undefined,
    notes: brief.notes?.trim() || undefined,
    targetUrls: lines(brief.targetUrls),
    anchorKeywords: lines(brief.anchorKeywords),
  };
  if (!cleaned.companyName) bad("Company name is required");
  if (!URL_PATTERN.test(cleaned.website)) bad("Enter a valid website URL");
  if (!cleaned.industry) bad("Industry is required");
  if (!EMAIL_PATTERN.test(cleaned.contactEmail)) bad("Enter a valid contact email");
  if (cleaned.offerDescription.length < 30) bad("Describe your offer in at least 30 characters");
  if (cleaned.audience.length < 10) bad("Describe your target audience");
  if (cleaned.targetUrls.length === 0) bad("Add at least one target URL");
  if (cleaned.targetUrls.some((u) => !URL_PATTERN.test(u))) bad("Each target URL must start with https://");
  if (cleaned.anchorKeywords.length === 0) bad("Add at least one anchor keyword");
  return cleaned;
}

function briefFrom(checkout: Doc<"checkouts">): Brief {
  return {
    companyName: checkout.companyName,
    website: checkout.website,
    industry: checkout.industry,
    contactEmail: checkout.contactEmail,
    offerDescription: checkout.offerDescription,
    audience: checkout.audience,
    competitors: checkout.competitors,
    targetUrls: checkout.targetUrls,
    anchorKeywords: checkout.anchorKeywords,
    notes: checkout.notes,
  };
}

// Creates an order from a saved (paid) checkout brief and logs + emails it
export async function createOrderFromCheckout(
  ctx: MutationCtx,
  checkout: Doc<"checkouts">,
  extras: {
    note: string;
    paypalOrderId?: string;
    paypalPayerEmail?: string;
    subscriptionId?: Id<"subscriptions">;
    periodNumber?: number;
    writerId?: Id<"users">;
  },
): Promise<Id<"orders">> {
  const now = new Date().toISOString();
  const status = extras.writerId ? "writer_assigned" : "submitted";
  const orderId = await ctx.db.insert("orders", {
    ...briefFrom(checkout),
    userId: checkout.userId,
    packageKey: checkout.packageKey,
    priceUsd: checkout.priceUsd,
    status,
    submittedAt: now,
    placementCount: 0,
    writerId: extras.writerId,
    paypalOrderId: extras.paypalOrderId,
    paypalPayerEmail: extras.paypalPayerEmail,
    subscriptionId: extras.subscriptionId,
    periodNumber: extras.periodNumber,
  });
  await ctx.db.insert("orderEvents", { orderId, status, note: extras.note, occurredAt: now });
  const order = await ctx.db.get("orders", orderId);
  if (order) await queueOrderEmails(ctx, order, "submitted");
  return orderId;
}

// ── Public: save the brief before payment ────────────────────────────────────

export const startCheckout = mutation({
  args: {
    brief: briefValidator,
    packageKey: packageValidator,
    // Re-use an unpaid checkout when the client goes back and edits their brief
    checkoutId: v.optional(v.id("checkouts")),
  },
  handler: async (ctx, args): Promise<Id<"checkouts">> => {
    const user = await requireUser(ctx);
    const brief = cleanBrief(args.brief);
    const fields = {
      ...brief,
      packageKey: args.packageKey,
      priceUsd: PACKAGE_CONFIG[args.packageKey].priceUsd,
      updatedAt: new Date().toISOString(),
    };

    if (args.checkoutId) {
      const existing = await ctx.db.get("checkouts", args.checkoutId);
      if (existing && existing.userId === user._id && existing.status === "awaiting_payment") {
        await ctx.db.replace("checkouts", existing._id, {
          ...fields,
          userId: user._id,
          status: "awaiting_payment",
        });
        return existing._id;
      }
    }
    return await ctx.db.insert("checkouts", {
      ...fields,
      userId: user._id,
      status: "awaiting_payment",
    });
  },
});

// ── Internal helpers used by the payment actions ─────────────────────────────

export const getOwnedCheckout = internalQuery({
  args: { checkoutId: v.id("checkouts"), tokenIdentifier: v.string() },
  handler: async (ctx, args) => {
    const checkout = await ctx.db.get("checkouts", args.checkoutId);
    if (!checkout) return null;
    const user = await ctx.db.get("users", checkout.userId);
    if (!user || user.tokenIdentifier !== args.tokenIdentifier) return null;
    return checkout;
  },
});

export const attachPaypalIds = internalMutation({
  args: {
    checkoutId: v.id("checkouts"),
    paypalOrderId: v.optional(v.string()),
    paypalSubscriptionId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const checkout = await ctx.db.get("checkouts", args.checkoutId);
    if (!checkout || checkout.status !== "awaiting_payment") return null;
    await ctx.db.patch("checkouts", args.checkoutId, {
      paypalOrderId: args.paypalOrderId ?? checkout.paypalOrderId,
      paypalSubscriptionId: args.paypalSubscriptionId ?? checkout.paypalSubscriptionId,
      updatedAt: new Date().toISOString(),
    });
    return null;
  },
});

// Idempotent: a repeated call for the same payment returns the existing order
export const completeOneTimeCheckout = internalMutation({
  args: {
    checkoutId: v.id("checkouts"),
    paypalOrderId: v.string(),
    paypalPayerEmail: v.optional(v.string()),
  },
  handler: async (ctx, args): Promise<Id<"orders">> => {
    const checkout = await ctx.db.get("checkouts", args.checkoutId);
    if (!checkout) throw new ConvexError({ code: "NOT_FOUND", message: "Checkout not found" });
    if (checkout.orderId) return checkout.orderId;
    if (checkout.paypalOrderId !== args.paypalOrderId) {
      throw new ConvexError({ code: "BAD_REQUEST", message: "Payment does not match this checkout" });
    }
    const orderId = await createOrderFromCheckout(ctx, checkout, {
      note: "Order received and payment confirmed via PayPal.",
      paypalOrderId: args.paypalOrderId,
      paypalPayerEmail: args.paypalPayerEmail,
    });
    await ctx.db.patch("checkouts", checkout._id, {
      status: "completed",
      orderId,
      paypalPayerEmail: args.paypalPayerEmail,
      problem: undefined,
      updatedAt: new Date().toISOString(),
    });
    return orderId;
  },
});

// Records a paid checkout that could not be completed and alerts the admins
export const flagCheckout = internalMutation({
  args: { checkoutId: v.id("checkouts"), problem: v.string() },
  handler: async (ctx, args) => {
    const checkout = await ctx.db.get("checkouts", args.checkoutId);
    if (!checkout || checkout.orderId) return null;
    await ctx.db.patch("checkouts", args.checkoutId, {
      status: "needs_attention",
      problem: args.problem,
      updatedAt: new Date().toISOString(),
    });
    await queueAdminAlert(
      ctx,
      `Payment needs attention: ${checkout.companyName}`,
      `A ${PACKAGE_CONFIG[checkout.packageKey].name} payment ($${checkout.priceUsd}) for ${checkout.companyName} (${checkout.contactEmail}) needs review. Problem: ${args.problem}. The client's brief is saved; open the admin dashboard to create their order.`,
    );
    return null;
  },
});

// ── Admin: turn a flagged one-time payment into an order ─────────────────────

export const resolveFlaggedCheckout = mutation({
  args: { checkoutId: v.id("checkouts") },
  handler: async (ctx, args): Promise<Id<"orders">> => {
    await requireAdmin(ctx);
    const checkout = await ctx.db.get("checkouts", args.checkoutId);
    if (!checkout) throw new ConvexError({ code: "NOT_FOUND", message: "Checkout not found" });
    if (checkout.orderId) return checkout.orderId;
    if (checkout.paypalSubscriptionId) {
      throw new ConvexError({
        code: "BAD_REQUEST",
        message: "Monthly plans are set up automatically once PayPal confirms them. Check the subscription in PayPal first.",
      });
    }
    const orderId = await createOrderFromCheckout(ctx, checkout, {
      note: "Order created by our team after confirming your payment.",
      paypalOrderId: checkout.paypalOrderId,
      paypalPayerEmail: checkout.paypalPayerEmail,
    });
    await ctx.db.patch("checkouts", checkout._id, {
      status: "completed",
      orderId,
      updatedAt: new Date().toISOString(),
    });
    return orderId;
  },
});

export const dismissFlaggedCheckout = mutation({
  args: { checkoutId: v.id("checkouts") },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const checkout = await ctx.db.get("checkouts", args.checkoutId);
    if (!checkout) throw new ConvexError({ code: "NOT_FOUND", message: "Checkout not found" });
    await ctx.db.patch("checkouts", checkout._id, {
      status: "awaiting_payment",
      problem: undefined,
      updatedAt: new Date().toISOString(),
    });
  },
});

// Public: whether the client's checkout already produced an order (for retries)
export const getMyCheckoutResult = query({
  args: { checkoutId: v.id("checkouts") },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const checkout = await ctx.db.get("checkouts", args.checkoutId);
    if (!checkout || checkout.userId !== user._id) return null;
    return { status: checkout.status, orderId: checkout.orderId ?? null };
  },
});
