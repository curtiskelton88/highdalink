import { paginationOptsValidator } from "convex/server";
import { v } from "convex/values";
import { query } from "../_generated/server";
import type { Doc } from "../_generated/dataModel";

// Card-sized view of a post: drops the full article body to keep list reads small
export function toSummary(post: Doc<"posts">) {
  const { content, ...rest } = post;
  const words = content.split(/\s+/).filter(Boolean).length;
  return { ...rest, readingMinutes: Math.max(1, Math.round(words / 230)) };
}

// Public: newest published articles first
export const list = query({
  args: { paginationOpts: paginationOptsValidator },
  handler: async (ctx, args) => {
    const result = await ctx.db
      .query("posts")
      .withIndex("by_status_and_publishedAt", (q) => q.eq("status", "published"))
      .order("desc")
      .paginate(args.paginationOpts);
    return { ...result, page: result.page.map(toSummary) };
  },
});

// Public: one published article plus a few others to read next
export const getBySlug = query({
  args: { slug: v.string() },
  handler: async (ctx, args) => {
    const post = await ctx.db
      .query("posts")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .first();
    if (!post || post.status !== "published") return null;

    const recent = await ctx.db
      .query("posts")
      .withIndex("by_status_and_publishedAt", (q) => q.eq("status", "published"))
      .order("desc")
      .take(4);
    const related = recent.filter((p) => p._id !== post._id).slice(0, 3).map(toSummary);

    return { post: { ...toSummary(post), content: post.content }, related };
  },
});
