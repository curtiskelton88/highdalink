import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export const orderStatusValidator = v.union(
  v.literal("submitted"),
  v.literal("writer_assigned"),
  v.literal("researching"),
  v.literal("drafting"),
  v.literal("published"),
  v.literal("cancelled"),
);

export const packageValidator = v.union(
  v.literal("starter"),
  v.literal("growth"),
  v.literal("authority"),
);

// The campaign brief a client fills in before paying
export const briefValidator = v.object({
  companyName: v.string(),
  website: v.string(),
  industry: v.string(),
  contactEmail: v.string(),
  offerDescription: v.string(),
  audience: v.string(),
  competitors: v.optional(v.string()),
  targetUrls: v.array(v.string()),
  anchorKeywords: v.array(v.string()),
  notes: v.optional(v.string()),
});

export const checkoutStatusValidator = v.union(
  v.literal("awaiting_payment"),
  v.literal("completed"),
  v.literal("needs_attention"),
);

export const subscriptionStatusValidator = v.union(
  v.literal("active"),
  v.literal("payment_issue"),
  v.literal("cancelled"),
);

export const postStatusValidator = v.union(v.literal("draft"), v.literal("published"));

export default defineSchema({
  // Blog articles written in markdown, managed from the admin console
  posts: defineTable({
    slug: v.string(),
    title: v.string(),
    excerpt: v.string(),
    content: v.string(),
    tags: v.array(v.string()),
    status: postStatusValidator,
    publishedAt: v.optional(v.string()), // ISO 8601, set on first publish
    updatedAt: v.string(), // ISO 8601
  })
    .index("by_slug", ["slug"])
    .index("by_status_and_publishedAt", ["status", "publishedAt"]),

  users: defineTable({
    tokenIdentifier: v.string(),
    name: v.optional(v.string()),
    email: v.optional(v.string()),
    role: v.optional(v.union(v.literal("admin"), v.literal("writer"), v.literal("user"))),
  })
    .index("by_token", ["tokenIdentifier"])
    .index("by_role", ["role"]),

  orders: defineTable(
    briefValidator.extend({
      userId: v.id("users"),
      packageKey: packageValidator,
      priceUsd: v.number(),
      status: orderStatusValidator,
      submittedAt: v.string(),
      // Writer responsible for this order (a user with role "writer")
      writerId: v.optional(v.id("users")),
      // Payment
      paypalOrderId: v.optional(v.string()),
      paypalPayerEmail: v.optional(v.string()),
      // Number of live placements delivered (kept in sync by placement mutations)
      placementCount: v.optional(v.number()),
      // Monthly plans: each paid month is its own order
      subscriptionId: v.optional(v.id("subscriptions")),
      periodNumber: v.optional(v.number()),
    }),
  )
    .index("by_user", ["userId"])
    .index("by_status", ["status"])
    .index("by_writer", ["writerId"]),

  // Timeline events logged as the order progresses through statuses
  orderEvents: defineTable({
    orderId: v.id("orders"),
    status: orderStatusValidator,
    note: v.optional(v.string()),
    occurredAt: v.string(), // ISO 8601
  }).index("by_order", ["orderId"]),

  // Live backlink placements delivered for an order
  placements: defineTable({
    orderId: v.id("orders"),
    articleTitle: v.string(),
    articleUrl: v.string(),
    publicationName: v.string(),
    domainRating: v.number(),
    anchorText: v.string(),
    targetUrl: v.string(),
    publishedAt: v.string(), // ISO 8601
  }).index("by_order", ["orderId"]),

  // Brief saved before payment so a paid order can never lose its details
  checkouts: defineTable(
    briefValidator.extend({
      userId: v.id("users"),
      packageKey: packageValidator,
      priceUsd: v.number(),
      status: checkoutStatusValidator,
      paypalOrderId: v.optional(v.string()),
      paypalSubscriptionId: v.optional(v.string()),
      paypalPayerEmail: v.optional(v.string()),
      orderId: v.optional(v.id("orders")),
      problem: v.optional(v.string()),
      updatedAt: v.string(),
    }),
  )
    .index("by_paypal_order", ["paypalOrderId"])
    .index("by_paypal_subscription", ["paypalSubscriptionId"])
    .index("by_status", ["status"]),

  // Monthly plans billed through PayPal subscriptions
  subscriptions: defineTable({
    userId: v.id("users"),
    checkoutId: v.id("checkouts"),
    packageKey: packageValidator,
    priceUsd: v.number(),
    paypalSubscriptionId: v.string(),
    status: subscriptionStatusValidator,
    periodsDelivered: v.number(),
    latestOrderId: v.optional(v.id("orders")),
    lastPaymentAt: v.optional(v.string()),
    nextBillingAt: v.optional(v.string()),
    // Consecutive checks that found no new payment; bounded to stop retries
    missedChecks: v.number(),
    startedAt: v.string(),
    cancelledAt: v.optional(v.string()),
  })
    .index("by_user", ["userId"])
    .index("by_paypal_subscription", ["paypalSubscriptionId"]),

  // PayPal billing plans created on demand, one per package and environment
  paypalPlans: defineTable({
    packageKey: packageValidator,
    environment: v.string(),
    planId: v.string(),
  }).index("by_package_and_environment", ["packageKey", "environment"]),
});
