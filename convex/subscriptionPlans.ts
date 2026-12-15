import { v } from "convex/values";
import { internalAction, internalMutation, internalQuery } from "./_generated/server";
import { internal } from "./_generated/api";
import { packageValidator } from "./schema";
import { PACKAGE_CONFIG } from "./packages";
import { paypalEnvironment, paypalRequest, type PaypalSubscription } from "./paypal";

// ── PayPal billing plans (created once per package, then reused) ─────────────

export const getPlan = internalQuery({
  args: { packageKey: packageValidator, environment: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("paypalPlans")
      .withIndex("by_package_and_environment", (q) =>
        q.eq("packageKey", args.packageKey).eq("environment", args.environment),
      )
      .first();
  },
});

export const savePlan = internalMutation({
  args: { packageKey: packageValidator, environment: v.string(), planId: v.string() },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("paypalPlans")
      .withIndex("by_package_and_environment", (q) =>
        q.eq("packageKey", args.packageKey).eq("environment", args.environment),
      )
      .first();
    if (existing) return existing.planId;
    await ctx.db.insert("paypalPlans", args);
    return args.planId;
  },
});

export const ensurePlan = internalAction({
  args: { packageKey: packageValidator },
  handler: async (ctx, args): Promise<string> => {
    const environment = paypalEnvironment();
    const existing = await ctx.runQuery(internal.subscriptionPlans.getPlan, {
      packageKey: args.packageKey,
      environment,
    });
    if (existing) return existing.planId;

    const pkg = PACKAGE_CONFIG[args.packageKey];
    // Request ids make retries safe: PayPal returns the same product/plan
    const product = await paypalRequest<{ id?: string }>(
      "POST",
      "/v1/catalogs/products",
      {
        name: `Highdalink ${pkg.name}`,
        description: `${pkg.links} DR90+ editorial backlinks per month`,
        type: "SERVICE",
        category: "SOFTWARE",
      },
      `hdl-product-${args.packageKey}-${environment}`,
    );
    if (!product.data?.id) throw new Error("PayPal could not create the product");

    const plan = await paypalRequest<{ id?: string }>(
      "POST",
      "/v1/billing/plans",
      {
        product_id: product.data.id,
        name: `Highdalink ${pkg.name} monthly`,
        status: "ACTIVE",
        billing_cycles: [
          {
            frequency: { interval_unit: "MONTH", interval_count: 1 },
            tenure_type: "REGULAR",
            sequence: 1,
            total_cycles: 0,
            pricing_scheme: {
              fixed_price: { value: pkg.priceUsd.toFixed(2), currency_code: "USD" },
            },
          },
        ],
        payment_preferences: {
          auto_bill_outstanding: true,
          payment_failure_threshold: 2,
        },
      },
      `hdl-plan-${args.packageKey}-${pkg.priceUsd}-${environment}`,
    );
    if (!plan.data?.id) throw new Error("PayPal could not create the billing plan");

    return await ctx.runMutation(internal.subscriptionPlans.savePlan, {
      packageKey: args.packageKey,
      environment,
      planId: plan.data.id,
    });
  },
});

// ── Monthly renewal check ────────────────────────────────────────────────────
// Scheduled once per billing cycle per active plan (never a polling loop).

export const checkRenewal = internalAction({
  args: { subscriptionId: v.id("subscriptions") },
  handler: async (ctx, args): Promise<null> => {
    const sub = await ctx.runQuery(internal.subscriptions.getById, {
      subscriptionId: args.subscriptionId,
    });
    if (!sub || sub.status === "cancelled") return null;

    const res = await paypalRequest<PaypalSubscription>(
      "GET",
      `/v1/billing/subscriptions/${encodeURIComponent(sub.paypalSubscriptionId)}`,
    );
    if (!res.ok || !res.data) {
      await ctx.runMutation(internal.subscriptions.recordMissedCheck, {
        subscriptionId: sub._id,
        reason: `PayPal lookup failed (${res.status})`,
      });
      return null;
    }

    await ctx.runMutation(internal.subscriptions.applyRenewalCheck, {
      subscriptionId: sub._id,
      paypalStatus: res.data.status ?? "UNKNOWN",
      lastPaymentAt: res.data.billing_info?.last_payment?.time,
      nextBillingAt: res.data.billing_info?.next_billing_time,
    });
    return null;
  },
});
