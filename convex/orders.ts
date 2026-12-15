import { ConvexError, v } from "convex/values";
import { query } from "./_generated/server";
import { requireUser } from "./helpers";

export const listMyOrders = query({
  args: {},
  handler: async (ctx) => {
    const user = await requireUser(ctx);
    return await ctx.db
      .query("orders")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .order("desc")
      .take(100);
  },
});

export const getMyOrder = query({
  args: { orderId: v.id("orders") },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const order = await ctx.db.get("orders", args.orderId);
    if (!order || order.userId !== user._id) {
      throw new ConvexError({ code: "NOT_FOUND", message: "Order not found" });
    }
    return order;
  },
});

// Stats for the client dashboard
export const getMyStats = query({
  args: {},
  handler: async (ctx) => {
    const user = await requireUser(ctx);
    // A client's own order history is small; capped to stay within limits
    const orders = await ctx.db
      .query("orders")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .take(500);

    const active = orders.filter(
      (o) => o.status !== "published" && o.status !== "cancelled",
    ).length;
    const liveLinks = orders.reduce((sum, o) => sum + (o.placementCount ?? 0), 0);
    const totalSpend = orders
      .filter((o) => o.status !== "cancelled")
      .reduce((sum, o) => sum + o.priceUsd, 0);

    return { totalOrders: orders.length, active, liveLinks, totalSpend };
  },
});
