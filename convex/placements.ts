import { v } from "convex/values";
import { query } from "./_generated/server";
import { requireUser } from "./helpers";

// Customer-facing: list placements for their own order
export const listForOrder = query({
  args: { orderId: v.id("orders") },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const order = await ctx.db.get(args.orderId);
    if (!order || order.userId !== user._id) return [];
    return await ctx.db
      .query("placements")
      .withIndex("by_order", (q) => q.eq("orderId", args.orderId))
      .order("desc")
      .collect();
  },
});

// Customer-facing: list timeline events for their own order
export const listEventsForOrder = query({
  args: { orderId: v.id("orders") },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const order = await ctx.db.get(args.orderId);
    if (!order || order.userId !== user._id) return [];
    return await ctx.db
      .query("orderEvents")
      .withIndex("by_order", (q) => q.eq("orderId", args.orderId))
      .order("asc")
      .collect();
  },
});
