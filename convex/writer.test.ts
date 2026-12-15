import { convexTest } from "convex-test";
import { describe, expect, it } from "vitest";
import { api } from "./_generated/api";
import schema from "./schema";
import { modules } from "./test.setup";

type Role = "admin" | "writer" | "user";

async function setup() {
  const t = convexTest(schema, modules);
  const ids = await t.run(async (ctx) => {
    const mk = (sub: string, role: Role) =>
      ctx.db.insert("users", { tokenIdentifier: `test|${sub}`, name: sub, role });
    const admin = await mk("admin", "admin");
    const writerA = await mk("writerA", "writer");
    const writerB = await mk("writerB", "writer");
    const client = await mk("client", "user");
    const order = await ctx.db.insert("orders", {
      userId: client,
      companyName: "Acme",
      website: "https://acme.com",
      industry: "SaaS",
      contactEmail: "not-an-email",
      offerDescription: "Widgets",
      audience: "Founders",
      targetUrls: ["https://acme.com"],
      anchorKeywords: ["widgets"],
      packageKey: "starter",
      priceUsd: 500,
      status: "submitted",
      submittedAt: new Date().toISOString(),
    });
    return { admin, writerA, writerB, client, order };
  });
  const as = (sub: string) => t.withIdentity({ tokenIdentifier: `test|${sub}` });
  return { t, ids, as };
}

describe("writer assignment", () => {
  it("lets an admin assign a writer and advances a submitted order", async () => {
    const { t, ids, as } = await setup();
    await as("admin").mutation(api.admin.assignWriter, { orderId: ids.order, writerId: ids.writerA });
    const order = await t.run((ctx) => ctx.db.get("orders", ids.order));
    expect(order?.writerId).toBe(ids.writerA);
    expect(order?.status).toBe("writer_assigned");
  });

  it("rejects non-admins assigning writers", async () => {
    const { ids, as } = await setup();
    await expect(
      as("writerA").mutation(api.admin.assignWriter, { orderId: ids.order, writerId: ids.writerA }),
    ).rejects.toThrow(/Admin access required/);
  });

  it("rejects assigning a user who is not a writer", async () => {
    const { ids, as } = await setup();
    await expect(
      as("admin").mutation(api.admin.assignWriter, { orderId: ids.order, writerId: ids.client }),
    ).rejects.toThrow(/not a writer/);
  });

  it("shows writers only their own assigned orders", async () => {
    const { ids, as } = await setup();
    await as("admin").mutation(api.admin.assignWriter, { orderId: ids.order, writerId: ids.writerA });

    expect(await as("writerA").query(api.writer.listMyAssignedOrders, {})).toHaveLength(1);
    expect(await as("writerB").query(api.writer.listMyAssignedOrders, {})).toHaveLength(0);
    expect(await as("writerB").query(api.writer.getAssignedOrder, { orderId: ids.order })).toBeNull();
    expect(
      (await as("writerA").query(api.writer.getAssignedOrder, { orderId: ids.order }))?.order._id,
    ).toBe(ids.order);
  });

  it("removes access after unassigning and blocks non-writers", async () => {
    const { ids, as } = await setup();
    await as("admin").mutation(api.admin.assignWriter, { orderId: ids.order, writerId: ids.writerA });
    await as("admin").mutation(api.admin.assignWriter, { orderId: ids.order, writerId: null });
    expect(await as("writerA").query(api.writer.listMyAssignedOrders, {})).toHaveLength(0);
    await expect(as("client").query(api.writer.listMyAssignedOrders, {})).rejects.toThrow(
      /Writer access required/,
    );
  });
});
