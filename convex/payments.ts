import { ConvexError, v } from "convex/values";
import { action, query } from "./_generated/server";
import type { ActionCtx } from "./_generated/server";
import { internal } from "./_generated/api";
import type { Id } from "./_generated/dataModel.d.ts";
import { PACKAGE_CONFIG } from "./packages";
import {
  paypalConfigured,
  paypalRequest,
  type PaypalOrder,
  type PaypalSubscription,
} from "./paypal";

// Hours after the expected billing date before checking PayPal for a renewal
const RENEWAL_CHECK_DELAY_MS = 6 * 60 * 60 * 1000;

export type CheckoutResult =
  | { status: "completed"; orderId: Id<"orders"> }
  // Payment went through but the order needs a human; the brief is saved
  | { status: "needs_attention" };

function fail(message: string): never {
  throw new ConvexError({ code: "EXTERNAL_SERVICE_ERROR", message });
}

// ── Public query: PayPal Client ID for the browser SDK ───────────────────────

export const getPaypalClientId = query({
  args: {},
  handler: async (): Promise<string | null> => {
    return paypalConfigured() ? (process.env.PAYPAL_CLIENT_ID ?? null) : null;
  },
});

// ── Shared: load a checkout the signed-in client owns ────────────────────────

async function requireOwnedCheckout(ctx: ActionCtx, checkoutId: Id<"checkouts">) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) throw new ConvexError({ code: "UNAUTHENTICATED", message: "Sign in to continue" });
  const checkout = await ctx.runQuery(internal.checkouts.getOwnedCheckout, {
    checkoutId,
    tokenIdentifier: identity.tokenIdentifier,
  });
  if (!checkout) throw new ConvexError({ code: "NOT_FOUND", message: "Checkout not found" });
  return checkout;
}

// ── One-time payments (Starter) ──────────────────────────────────────────────

export const createPaypalOrder = action({
  args: { checkoutId: v.id("checkouts") },
  handler: async (ctx, args): Promise<{ paypalOrderId: string }> => {
    const checkout = await requireOwnedCheckout(ctx, args.checkoutId);
    if (checkout.status !== "awaiting_payment") fail("This checkout is already paid");
    const pkg = PACKAGE_CONFIG[checkout.packageKey];
    if (pkg.billing !== "one_time") fail("This package is billed monthly");

    const res = await paypalRequest<PaypalOrder>(
      "POST",
      "/v2/checkout/orders",
      {
        intent: "CAPTURE",
        purchase_units: [
          {
            custom_id: checkout._id,
            description: `Highdalink ${pkg.name} backlink package`,
            amount: { currency_code: "USD", value: checkout.priceUsd.toFixed(2) },
            payee: { email_address: "info@highdalink.com" },
          },
        ],
        payment_source: {
          paypal: {
            experience_context: {
              payment_method_preference: "IMMEDIATE_PAYMENT_REQUIRED",
              brand_name: "Highdalink",
              locale: "en-US",
              landing_page: "LOGIN",
              user_action: "PAY_NOW",
            },
          },
        },
      },
      `checkout-${checkout._id}-${checkout.updatedAt}`,
    );
    const paypalOrderId = res.data?.id;
    if (!paypalOrderId) fail("PayPal could not start the payment. Please try again.");

    await ctx.runMutation(internal.checkouts.attachPaypalIds, {
      checkoutId: checkout._id,
      paypalOrderId,
    });
    return { paypalOrderId };
  },
});

export const captureOneTimePayment = action({
  args: { checkoutId: v.id("checkouts"), paypalOrderId: v.string() },
  handler: async (ctx, args): Promise<CheckoutResult> => {
    const checkout = await requireOwnedCheckout(ctx, args.checkoutId);
    if (checkout.orderId) return { status: "completed", orderId: checkout.orderId };
    if (checkout.paypalOrderId !== args.paypalOrderId) fail("Payment does not match this checkout");

    const captured = await paypalRequest<PaypalOrder>(
      "POST",
      `/v2/checkout/orders/${encodeURIComponent(args.paypalOrderId)}/capture`,
    );
    // A retried capture fails with "already captured"; re-read the order instead
    let order = captured.data;
    if (order?.status !== "COMPLETED") {
      const lookup = await paypalRequest<PaypalOrder>(
        "GET",
        `/v2/checkout/orders/${encodeURIComponent(args.paypalOrderId)}`,
      );
      order = lookup.data;
    }
    if (order?.status !== "COMPLETED") {
      fail("PayPal did not complete the payment. You have not been charged.");
    }

    const unit = order.purchase_units?.[0];
    const capture = unit?.payments?.captures?.[0];
    const paidValue = Number(capture?.amount?.value ?? unit?.amount?.value ?? 0);

    try {
      if (Math.abs(paidValue - checkout.priceUsd) > 0.009) {
        throw new Error(`Paid $${paidValue} but the package costs $${checkout.priceUsd}`);
      }
      const orderId = await ctx.runMutation(internal.checkouts.completeOneTimeCheckout, {
        checkoutId: checkout._id,
        paypalOrderId: args.paypalOrderId,
        paypalPayerEmail: order.payer?.email_address,
      });
      return { status: "completed", orderId };
    } catch (error) {
      // The customer was charged: never lose the order. Flag it for an admin.
      await ctx.runMutation(internal.checkouts.flagCheckout, {
        checkoutId: checkout._id,
        problem: error instanceof Error ? error.message : "Order could not be created",
      });
      return { status: "needs_attention" };
    }
  },
});

// ── Monthly plans (Growth, Authority) ────────────────────────────────────────

export const createPaypalSubscription = action({
  args: { checkoutId: v.id("checkouts") },
  handler: async (ctx, args): Promise<{ paypalSubscriptionId: string }> => {
    const checkout = await requireOwnedCheckout(ctx, args.checkoutId);
    if (checkout.status !== "awaiting_payment") fail("This checkout is already paid");
    if (PACKAGE_CONFIG[checkout.packageKey].billing !== "monthly") fail("This package is not a monthly plan");

    const planId: string = await ctx.runAction(internal.subscriptionPlans.ensurePlan, {
      packageKey: checkout.packageKey,
    });
    const res = await paypalRequest<PaypalSubscription>(
      "POST",
      "/v1/billing/subscriptions",
      {
        plan_id: planId,
        custom_id: checkout._id,
        application_context: {
          brand_name: "Highdalink",
          locale: "en-US",
          shipping_preference: "NO_SHIPPING",
          user_action: "SUBSCRIBE_NOW",
        },
      },
      `sub-${checkout._id}-${checkout.updatedAt}`,
    );
    const paypalSubscriptionId = res.data?.id;
    if (!paypalSubscriptionId) fail("PayPal could not start the subscription. Please try again.");

    await ctx.runMutation(internal.checkouts.attachPaypalIds, {
      checkoutId: checkout._id,
      paypalSubscriptionId,
    });
    return { paypalSubscriptionId };
  },
});

export const activatePaypalSubscription = action({
  args: { checkoutId: v.id("checkouts"), paypalSubscriptionId: v.string() },
  handler: async (ctx, args): Promise<CheckoutResult> => {
    const checkout = await requireOwnedCheckout(ctx, args.checkoutId);
    if (checkout.orderId) return { status: "completed", orderId: checkout.orderId };
    if (checkout.paypalSubscriptionId !== args.paypalSubscriptionId) {
      fail("Subscription does not match this checkout");
    }

    const res = await paypalRequest<PaypalSubscription>(
      "GET",
      `/v1/billing/subscriptions/${encodeURIComponent(args.paypalSubscriptionId)}`,
    );
    const sub = res.data;
    if (sub?.status !== "ACTIVE" && sub?.status !== "APPROVED") {
      fail("PayPal has not activated the subscription. You have not been charged.");
    }

    try {
      const planId: string = await ctx.runAction(internal.subscriptionPlans.ensurePlan, {
        packageKey: checkout.packageKey,
      });
      if (sub.custom_id !== checkout._id || sub.plan_id !== planId) {
        throw new Error("PayPal subscription details do not match this checkout");
      }
      const orderId = await ctx.runMutation(internal.subscriptions.activate, {
        checkoutId: checkout._id,
        paypalSubscriptionId: args.paypalSubscriptionId,
        paypalPayerEmail: sub.subscriber?.email_address,
        lastPaymentAt: sub.billing_info?.last_payment?.time,
        nextBillingAt: sub.billing_info?.next_billing_time,
        firstCheckDelayMs: RENEWAL_CHECK_DELAY_MS,
      });
      return { status: "completed", orderId };
    } catch (error) {
      await ctx.runMutation(internal.checkouts.flagCheckout, {
        checkoutId: checkout._id,
        problem: error instanceof Error ? error.message : "Subscription could not be set up",
      });
      return { status: "needs_attention" };
    }
  },
});

export const cancelMySubscription = action({
  args: { subscriptionId: v.id("subscriptions") },
  handler: async (ctx, args): Promise<null> => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new ConvexError({ code: "UNAUTHENTICATED", message: "Sign in to continue" });
    const sub = await ctx.runQuery(internal.subscriptions.getOwned, {
      subscriptionId: args.subscriptionId,
      tokenIdentifier: identity.tokenIdentifier,
    });
    if (!sub) throw new ConvexError({ code: "NOT_FOUND", message: "Plan not found" });
    if (sub.status === "cancelled") return null;

    const res = await paypalRequest<{ message?: string }>(
      "POST",
      `/v1/billing/subscriptions/${encodeURIComponent(sub.paypalSubscriptionId)}/cancel`,
      { reason: "Cancelled by customer from the Highdalink dashboard" },
    );
    // 422 means PayPal already considers it cancelled or expired
    if (!res.ok && res.status !== 422) fail("PayPal could not cancel the plan. Please try again.");

    await ctx.runMutation(internal.subscriptions.markCancelled, {
      subscriptionId: sub._id,
      reason: "Cancelled by you. Your current month will still be delivered.",
    });
    return null;
  },
});
