import { v } from "convex/values";
import { query } from "./_generated/server";
import { requireWriter } from "./helpers";

// Orders assigned to the signed-in writer, newest first
export const listMyAssignedOrders = query({
  args: {},
  handler: async (ctx) => {
    const writer = await requireWriter(ctx);
    return await ctx.db
      .query("orders")
      .withIndex("by_writer", (q) => q.eq("writerId", writer._id))
      .order("desc")
      .take(200);
  },
});

// A single assigned order; returns null if missing or not assigned to this writer
export const getAssignedOrder = query({
  args: { orderId: v.string() },
  handler: async (ctx, args) => {
    const writer = await requireWriter(ctx);
    const orderId = ctx.db.normalizeId("orders", args.orderId);
    if (!orderId) return null;
    const order = await ctx.db.get("orders", orderId);
    if (!order || order.writerId !== writer._id) return null;
    const placements = await ctx.db
      .query("placements")
      .withIndex("by_order", (q) => q.eq("orderId", orderId))
      .order("desc")
      .take(100);
    return { order, placements };
  },
});
