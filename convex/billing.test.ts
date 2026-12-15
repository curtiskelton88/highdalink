import { convexTest } from "convex-test";
import { describe, expect, it } from "vitest";
import { api, internal } from "./_generated/api";
import type { Id } from "./_generated/dataModel.d.ts";
import schema from "./schema";
import { modules } from "./test.setup";
import { cleanBrief } from "./checkouts";
import { isNewPayment, nextCheckAt } from "./subscriptions";

const BRIEF = {
  companyName: "Acme",
  website: "https://acme.com",
  industry: "SaaS",
  contactEmail: "team@acme.com",
  offerDescription: "Cloud project management for remote engineering teams",
  audience: "Engineering managers",
  targetUrls: ["https://acme.com/pricing"],
  anchorKeywords: ["project management"],
};

const LINK = {
  articleTitle: "Story",
  articleUrl: "https://news.example.com/story",
  publicationName: "Example News",
  domainRating: 91,
  anchorText: "project management",
  targetUrl: "https://acme.com/pricing",
  publishedAt: new Date().toISOString(),
};

async function setup(packageKey: "starter" | "growth" = "growth") {
  const t = convexTest(schema, modules);
  const ids = await t.run(async (ctx) => {
    const admin = await ctx.db.insert("users", { tokenIdentifier: "test|admin", name: "admin", role: "admin" });
    const client = await ctx.db.insert("users", { tokenIdentifier: "test|client", name: "client", role: "user" });
    const order = await ctx.db.insert("orders", {
      ...BRIEF,
      userId: client,
      packageKey,
      priceUsd: 1490,
      status: "drafting",
      submittedAt: new Date().toISOString(),
      placementCount: 0,
    });
    return { admin, client, order };
  });
  const admin = t.withIdentity({ tokenIdentifier: "test|admin" });
  const client = t.withIdentity({ tokenIdentifier: "test|client" });
  const getOrder = () => t.run((ctx) => ctx.db.get("orders", ids.order));
  return { t, ids, admin, client, getOrder };
}

describe("link delivery", () => {
  it("keeps a 4-link order in progress until every link is live", async () => {
    const { ids, admin, getOrder } = await setup("growth");
    for (let i = 0; i < 3; i++) await admin.mutation(api.admin.addPlacement, { orderId: ids.order, ...LINK });
    expect((await getOrder())?.status).toBe("drafting");
    expect((await getOrder())?.placementCount).toBe(3);

    await admin.mutation(api.admin.addPlacement, { orderId: ids.order, ...LINK });
    expect((await getOrder())?.status).toBe("published");
    expect((await getOrder())?.placementCount).toBe(4);
  });

  it("publishes a 1-link order on its first link", async () => {
    const { ids, admin, getOrder } = await setup("starter");
    await admin.mutation(api.admin.addPlacement, { orderId: ids.order, ...LINK });
    expect((await getOrder())?.status).toBe("published");
  });

  it("reopens a published order when a link is removed", async () => {
    const { t, ids, admin, getOrder } = await setup("starter");
    await admin.mutation(api.admin.addPlacement, { orderId: ids.order, ...LINK });
    const placement = await t.run((ctx) =>
      ctx.db.query("placements").withIndex("by_order", (q) => q.eq("orderId", ids.order)).first(),
    );
    await admin.mutation(api.admin.deletePlacement, { placementId: placement!._id });
    expect((await getOrder())?.status).toBe("drafting");
    expect((await getOrder())?.placementCount).toBe(0);
  });

  it("blocks manually publishing before all links are live", async () => {
    const { ids, admin } = await setup("growth");
    await admin.mutation(api.admin.addPlacement, { orderId: ids.order, ...LINK });
    await expect(
      admin.mutation(api.admin.updateOrderStatus, { orderId: ids.order, status: "published" }),
    ).rejects.toThrow(/1 of 4 links/);
  });

  it("rejects an out-of-range Domain Rating", async () => {
    const { ids, admin } = await setup();
    await expect(
      admin.mutation(api.admin.addPlacement, { orderId: ids.order, ...LINK, domainRating: 140 }),
    ).rejects.toThrow(/between 0 and 100/);
  });

  it("counts real links in the client stats", async () => {
    const { ids, admin, client } = await setup("growth");
    await admin.mutation(api.admin.addPlacement, { orderId: ids.order, ...LINK });
    await admin.mutation(api.admin.addPlacement, { orderId: ids.order, ...LINK });
    const stats = await client.query(api.orders.getMyStats, {});
    expect(stats.liveLinks).toBe(2);
  });
});

describe("cleanBrief", () => {
  it("trims fields and drops blank list lines", () => {
    const cleaned = cleanBrief({ ...BRIEF, companyName: "  Acme  ", targetUrls: ["https://acme.com", " ", ""] });
    expect(cleaned.companyName).toBe("Acme");
    expect(cleaned.targetUrls).toEqual(["https://acme.com"]);
  });

  it("rejects an invalid email", () => {
    expect(() => cleanBrief({ ...BRIEF, contactEmail: "nope" })).toThrow();
  });

  it("rejects a brief with no usable target URLs", () => {
    expect(() => cleanBrief({ ...BRIEF, targetUrls: ["  "] })).toThrow();
    expect(() => cleanBrief({ ...BRIEF, targetUrls: ["acme.com"] })).toThrow();
  });
});

describe("checkout", () => {
  it("never creates two orders for the same payment", async () => {
    const { t, client } = await setup();
    const checkoutId: Id<"checkouts"> = await client.mutation(api.checkouts.startCheckout, {
      brief: BRIEF,
      packageKey: "starter",
    });
    await t.mutation(internal.checkouts.attachPaypalIds, { checkoutId, paypalOrderId: "PP-1" });
    const first = await t.mutation(internal.checkouts.completeOneTimeCheckout, { checkoutId, paypalOrderId: "PP-1" });
    const second = await t.mutation(internal.checkouts.completeOneTimeCheckout, { checkoutId, paypalOrderId: "PP-1" });
    expect(second).toBe(first);
    const order = await t.run((ctx) => ctx.db.get("orders", first));
    expect(order?.priceUsd).toBe(499);
  });

  it("rejects completing a checkout with a different payment", async () => {
    const { t, client } = await setup();
    const checkoutId = await client.mutation(api.checkouts.startCheckout, { brief: BRIEF, packageKey: "starter" });
    await t.mutation(internal.checkouts.attachPaypalIds, { checkoutId, paypalOrderId: "PP-1" });
    await expect(
      t.mutation(internal.checkouts.completeOneTimeCheckout, { checkoutId, paypalOrderId: "PP-OTHER" }),
    ).rejects.toThrow(/does not match/);
  });

  it("prices the checkout on the server, not from the client", async () => {
    const { t, client } = await setup();
    const checkoutId = await client.mutation(api.checkouts.startCheckout, { brief: BRIEF, packageKey: "authority" });
    const checkout = await t.run((ctx) => ctx.db.get("checkouts", checkoutId));
    expect(checkout?.priceUsd).toBe(3900);
  });

  it("requires sign-in to start a checkout", async () => {
    const { t } = await setup();
    await expect(t.mutation(api.checkouts.startCheckout, { brief: BRIEF, packageKey: "starter" })).rejects.toThrow();
  });
});

describe("renewal helpers", () => {
  const DAY = 24 * 60 * 60 * 1000;
  const start = "2026-01-01T00:00:00.000Z";

  it("ignores the first payment and detects a payment a month later", () => {
    expect(isNewPayment({ startedAt: start }, start)).toBe(false);
    expect(isNewPayment({ startedAt: start }, "2026-02-01T00:00:00.000Z")).toBe(true);
    expect(isNewPayment({ startedAt: start }, undefined)).toBe(false);
  });

  it("schedules the next check after the billing date and never sooner than a day", () => {
    const now = Date.parse(start);
    expect(nextCheckAt("2026-02-01T00:00:00.000Z", now)).toBeGreaterThan(Date.parse("2026-02-01T00:00:00.000Z"));
    expect(nextCheckAt(start, now)).toBeGreaterThanOrEqual(now + DAY);
    expect(nextCheckAt(undefined, now)).toBeGreaterThanOrEqual(now + 30 * DAY);
  });
});
