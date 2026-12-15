import { convexTest } from "convex-test";
import { describe, expect, it } from "vitest";
import { api } from "./_generated/api";
import schema from "./schema";
import { modules } from "./test.setup";

const POST = {
  slug: "my-first-post",
  title: "My first post",
  excerpt: "A short summary",
  content: "## Hello\n\nSome words here.",
  tags: ["SEO"],
  status: "published" as const,
};

async function setup() {
  const t = convexTest(schema, modules);
  await t.run(async (ctx) => {
    await ctx.db.insert("users", { tokenIdentifier: "test|admin", name: "admin", role: "admin" });
    await ctx.db.insert("users", { tokenIdentifier: "test|client", name: "client", role: "user" });
  });
  const as = (sub: string) => t.withIdentity({ tokenIdentifier: `test|${sub}` });
  return { t, as };
}

describe("blog admin", () => {
  it("lets an admin publish an article that appears on the public blog", async () => {
    const { t, as } = await setup();
    await as("admin").mutation(api.blog.admin.create, POST);
    const list = await t.query(api.blog.posts.list, { paginationOpts: { numItems: 10, cursor: null } });
    expect(list.page.map((p) => p.slug)).toEqual(["my-first-post"]);
    const detail = await t.query(api.blog.posts.getBySlug, { slug: "my-first-post" });
    expect(detail?.post.content).toContain("Hello");
  });

  it("rejects non-admins and signed-out callers", async () => {
    const { t, as } = await setup();
    await expect(as("client").mutation(api.blog.admin.create, POST)).rejects.toThrow();
    await expect(t.mutation(api.blog.admin.create, POST)).rejects.toThrow();
    await expect(as("client").query(api.blog.admin.listAll, {})).rejects.toThrow();
  });

  it("hides drafts from the public blog", async () => {
    const { t, as } = await setup();
    await as("admin").mutation(api.blog.admin.create, { ...POST, status: "draft" });
    expect(await t.query(api.blog.posts.getBySlug, { slug: POST.slug })).toBeNull();
    const list = await t.query(api.blog.posts.list, { paginationOpts: { numItems: 10, cursor: null } });
    expect(list.page).toHaveLength(0);
  });

  it("rejects duplicate slugs", async () => {
    const { as } = await setup();
    await as("admin").mutation(api.blog.admin.create, POST);
    await expect(as("admin").mutation(api.blog.admin.create, { ...POST, title: "Other" })).rejects.toThrow(
      /slug/,
    );
  });

  it("keeps the original publish date when an article is edited", async () => {
    const { t, as } = await setup();
    const postId = await as("admin").mutation(api.blog.admin.create, POST);
    const before = await t.run((ctx) => ctx.db.get("posts", postId));
    await as("admin").mutation(api.blog.admin.update, { postId, ...POST, title: "Renamed" });
    const after = await t.run((ctx) => ctx.db.get("posts", postId));
    expect(after?.title).toBe("Renamed");
    expect(after?.publishedAt).toBe(before?.publishedAt);
  });

  it("validates input on the server", async () => {
    const { as } = await setup();
    const admin = as("admin");
    await expect(admin.mutation(api.blog.admin.create, { ...POST, slug: "Bad Slug!" })).rejects.toThrow();
    await expect(admin.mutation(api.blog.admin.create, { ...POST, title: "   " })).rejects.toThrow();
    await expect(
      admin.mutation(api.blog.admin.create, { ...POST, tags: Array.from({ length: 9 }, (_, i) => `t${i}`) }),
    ).rejects.toThrow();
  });
});
