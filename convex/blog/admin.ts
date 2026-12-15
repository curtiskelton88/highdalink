import { ConvexError, v } from "convex/values";
import { mutation, query } from "../_generated/server";
import type { MutationCtx } from "../_generated/server";
import type { Id } from "../_generated/dataModel";
import { requireAdmin } from "../helpers";
import { postStatusValidator } from "../schema";
import { toSummary } from "./posts";
import { cleanPostInput } from "./validation";

const postFields = {
  slug: v.string(),
  title: v.string(),
  excerpt: v.string(),
  content: v.string(),
  tags: v.array(v.string()),
  status: postStatusValidator,
};

async function assertSlugFree(ctx: MutationCtx, slug: string, ownId?: Id<"posts">) {
  const existing = await ctx.db
    .query("posts")
    .withIndex("by_slug", (q) => q.eq("slug", slug))
    .first();
  if (existing && existing._id !== ownId) {
    throw new ConvexError({ code: "CONFLICT", message: "Another article already uses this URL slug" });
  }
}

// Admin: every article, drafts included
export const listAll = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const posts = await ctx.db.query("posts").order("desc").take(200);
    return posts.map(toSummary);
  },
});

export const get = query({
  args: { postId: v.string() },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const id = ctx.db.normalizeId("posts", args.postId);
    if (!id) return null;
    return await ctx.db.get("posts", id);
  },
});

export const create = mutation({
  args: postFields,
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const input = cleanPostInput(args);
    await assertSlugFree(ctx, input.slug);
    const now = new Date().toISOString();
    return await ctx.db.insert("posts", {
      ...input,
      status: args.status,
      publishedAt: args.status === "published" ? now : undefined,
      updatedAt: now,
    });
  },
});

export const update = mutation({
  args: { postId: v.id("posts"), ...postFields },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const post = await ctx.db.get("posts", args.postId);
    if (!post) throw new ConvexError({ code: "NOT_FOUND", message: "Article not found" });
    const input = cleanPostInput(args);
    await assertSlugFree(ctx, input.slug, post._id);
    const now = new Date().toISOString();
    await ctx.db.patch("posts", post._id, {
      ...input,
      status: args.status,
      // Keep the original publish date when re-saving a live article
      publishedAt: args.status === "published" ? (post.publishedAt ?? now) : post.publishedAt,
      updatedAt: now,
    });
    return null;
  },
});

export const remove = mutation({
  args: { postId: v.id("posts") },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const post = await ctx.db.get("posts", args.postId);
    if (!post) throw new ConvexError({ code: "NOT_FOUND", message: "Article not found" });
    await ctx.db.delete("posts", post._id);
    return null;
  },
});
