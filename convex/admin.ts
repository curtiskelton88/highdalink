import { ConvexError, v } from "convex/values";
import { internalMutation, mutation, query } from "./_generated/server";
import { internal } from "./_generated/api";
import { requireAdmin } from "./helpers";
import { addPlacementToOrder, assertCanSetStatus, removePlacement } from "./delivery";
import { orderStatusValidator } from "./schema";
import { queueOrderEmails } from "./emails/notify";

// List all orders across all users, newest first
export const listAllOrders = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const orders = await ctx.db.query("orders").order("desc").take(500);

    // Enrich with customer name/email
    const enriched = await Promise.all(
      orders.map(async (order) => {
        const user = await ctx.db.get(order.userId);
        return { ...order, customerName: user?.name, customerEmail: user?.email };
      }),
    );
    return enriched;
  },
});

// Get a single order with full context for admin
export const getOrder = query({
  args: { orderId: v.id("orders") },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const order = await ctx.db.get(args.orderId);
    if (!order) throw new ConvexError({ code: "NOT_FOUND", message: "Order not found" });
    const user = await ctx.db.get(order.userId);
    const writer = order.writerId ? await ctx.db.get(order.writerId) : null;
    return {
      ...order,
      customerName: user?.name,
      customerEmail: user?.email,
      writerName: writer?.name ?? writer?.email,
    };
  },
});

// List users with the writer role (for the assignment picker)
export const listWriters = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const writers = await ctx.db
      .query("users")
      .withIndex("by_role", (q) => q.eq("role", "writer"))
      .take(200);
    return writers.map((w) => ({ _id: w._id, name: w.name, email: w.email }));
  },
});

// Assign (or unassign with null) a writer to an order
export const assignWriter = mutation({
  args: { orderId: v.id("orders"), writerId: v.union(v.id("users"), v.null()) },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const order = await ctx.db.get(args.orderId);
    if (!order) throw new ConvexError({ code: "NOT_FOUND", message: "Order not found" });

    if (args.writerId === null) {
      await ctx.db.patch("orders", args.orderId, { writerId: undefined });
      return;
    }

    const writer = await ctx.db.get(args.writerId);
    if (!writer || writer.role !== "writer") {
      throw new ConvexError({ code: "BAD_REQUEST", message: "Selected user is not a writer" });
    }
    if (order.writerId === args.writerId) return;

    await ctx.db.patch("orders", args.orderId, { writerId: args.writerId });

    // First assignment moves a new order into the "writer assigned" stage
    if (order.status === "submitted") {
      await ctx.db.patch("orders", args.orderId, { status: "writer_assigned" });
      await ctx.db.insert("orderEvents", {
        orderId: args.orderId,
        status: "writer_assigned",
        note: "A writer has been assigned to your campaign.",
        occurredAt: new Date().toISOString(),
      });
      await queueOrderEmails(
        ctx,
        { ...order, status: "writer_assigned" },
        "status_changed",
        "A writer has been assigned to your campaign.",
      );
    }
  },
});

// Advance order to a new status and log a timeline event
export const updateOrderStatus = mutation({
  args: {
    orderId: v.id("orders"),
    status: orderStatusValidator,
    note: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const order = await ctx.db.get(args.orderId);
    if (!order) throw new ConvexError({ code: "NOT_FOUND", message: "Order not found" });

    // Skip no-op changes so clients aren't emailed for duplicate updates
    if (order.status === args.status) return;
    assertCanSetStatus(order, args.status);

    await ctx.db.patch("orders", args.orderId, { status: args.status });
    await ctx.db.insert("orderEvents", {
      orderId: args.orderId,
      status: args.status,
      note: args.note,
      occurredAt: new Date().toISOString(),
    });
    await queueOrderEmails(ctx, { ...order, status: args.status }, "status_changed", args.note);
  },
});

// Add a live placement to an order
export const addPlacement = mutation({
  args: {
    orderId: v.id("orders"),
    articleTitle: v.string(),
    articleUrl: v.string(),
    publicationName: v.string(),
    domainRating: v.number(),
    anchorText: v.string(),
    targetUrl: v.string(),
    publishedAt: v.string(),
  },
  handler: async (ctx, { orderId, ...input }) => {
    await requireAdmin(ctx);
    await addPlacementToOrder(ctx, orderId, input);
  },
});

// Delete a placement
export const deletePlacement = mutation({
  args: { placementId: v.id("placements") },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    await removePlacement(ctx, args.placementId);
  },
});

// Paid checkouts that could not be turned into orders automatically
export const listCheckoutProblems = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    return await ctx.db
      .query("checkouts")
      .withIndex("by_status", (q) => q.eq("status", "needs_attention"))
      .take(50);
  },
});

// One-off: fill in link counts for orders created before link tracking
export const backfillPlacementCounts = internalMutation({
  args: { cursor: v.union(v.string(), v.null()) },
  handler: async (ctx, args) => {
    const page = await ctx.db.query("orders").paginate({ numItems: 100, cursor: args.cursor });
    for (const order of page.page) {
      const placements = await ctx.db
        .query("placements")
        .withIndex("by_order", (q) => q.eq("orderId", order._id))
        .take(100);
      await ctx.db.patch("orders", order._id, { placementCount: placements.length });
    }
    if (!page.isDone) {
      await ctx.scheduler.runAfter(0, internal.admin.backfillPlacementCounts, {
        cursor: page.continueCursor,
      });
    }
    return null;
  },
});

// List events for an order (admin view)
export const listEventsForOrder = query({
  args: { orderId: v.id("orders") },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    return await ctx.db
      .query("orderEvents")
      .withIndex("by_order", (q) => q.eq("orderId", args.orderId))
      .order("asc")
      .collect();
  },
});

// List placements for an order (admin view)
export const listPlacementsForOrder = query({
  args: { orderId: v.id("orders") },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    return await ctx.db
      .query("placements")
      .withIndex("by_order", (q) => q.eq("orderId", args.orderId))
      .order("desc")
      .collect();
  },
});

// Promote/demote a user's role
export const setUserRole = mutation({
  args: {
    userId: v.id("users"),
    role: v.optional(v.union(v.literal("admin"), v.literal("writer"), v.literal("user"))),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    await ctx.db.patch(args.userId, { role: args.role });
  },
});

// Stats query for admin dashboard
export const getAdminStats = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const orders = await ctx.db.query("orders").order("desc").take(500);
    const users = await ctx.db.query("users").take(500);

    const totalRevenue = orders
      .filter((o) => o.status !== "cancelled")
      .reduce((sum, o) => sum + o.priceUsd, 0);
    const liveLinks = orders.reduce((sum, o) => sum + (o.placementCount ?? 0), 0);
    const byStatus: Record<string, number> = {};
    for (const o of orders) {
      byStatus[o.status] = (byStatus[o.status] ?? 0) + 1;
    }
    const writers = users.filter((u) => u.role === "writer").length;
    const clients = users.filter(
      (u) => u.role === "user" || u.role === undefined,
    ).length;

    return {
      totalOrders: orders.length,
      totalRevenue,
      liveLinks,
      byStatus,
      totalUsers: users.length,
      writers,
      clients,
    };
  },
});

// List all users
export const listUsers = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    return await ctx.db.query("users").order("desc").take(500);
  },
});
