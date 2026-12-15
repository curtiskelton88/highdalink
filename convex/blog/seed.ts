import { internalMutation } from "../_generated/server";
import { LAUNCH_POSTS } from "./launchPosts";

// Loads the launch articles; skips any slug that already exists so it is safe to re-run
export const seedLaunchPosts = internalMutation({
  args: {},
  handler: async (ctx) => {
    let inserted = 0;
    for (const post of LAUNCH_POSTS) {
      const existing = await ctx.db
        .query("posts")
        .withIndex("by_slug", (q) => q.eq("slug", post.slug))
        .first();
      if (existing) continue;
      await ctx.db.insert("posts", { ...post, tags: [...post.tags] });
      inserted++;
    }
    return { inserted };
  },
});
