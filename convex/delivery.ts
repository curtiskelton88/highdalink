import { ConvexError } from "convex/values";
import type { Doc, Id } from "./_generated/dataModel.d.ts";
import type { MutationCtx } from "./_generated/server";
import { queueOrderEmails } from "./emails/notify";
import { PACKAGE_CONFIG } from "./packages";

export type PlacementInput = {
  articleTitle: string;
  articleUrl: string;
  publicationName: string;
  domainRating: number;
  anchorText: string;
  targetUrl: string;
  publishedAt: string;
};

export function linksRequired(order: Doc<"orders">): number {
  return PACKAGE_CONFIG[order.packageKey].links;
}

async function loadOrder(ctx: MutationCtx, orderId: Id<"orders">) {
  const order = await ctx.db.get("orders", orderId);
  if (!order) throw new ConvexError({ code: "NOT_FOUND", message: "Order not found" });
  return order;
}

async function logEvent(
  ctx: MutationCtx,
  orderId: Id<"orders">,
  status: Doc<"orders">["status"],
  note: string,
) {
  await ctx.db.insert("orderEvents", {
    orderId,
    status,
    note,
    occurredAt: new Date().toISOString(),
  });
}

// Adds a live link. The order only becomes "published" once every link the
// package promises is live; earlier links send a progress email instead.
export async function addPlacementToOrder(
  ctx: MutationCtx,
  orderId: Id<"orders">,
  input: PlacementInput,
): Promise<void> {
  const order = await loadOrder(ctx, orderId);
  if (order.status === "cancelled") {
    throw new ConvexError({ code: "BAD_REQUEST", message: "This order is cancelled" });
  }
  if (!/^https?:\/\//i.test(input.articleUrl) || !/^https?:\/\//i.test(input.targetUrl)) {
    throw new ConvexError({ code: "BAD_REQUEST", message: "Links must start with http:// or https://" });
  }
  if (input.domainRating < 0 || input.domainRating > 100) {
    throw new ConvexError({ code: "BAD_REQUEST", message: "Domain Rating must be between 0 and 100" });
  }

  await ctx.db.insert("placements", { orderId, ...input });

  const delivered = (order.placementCount ?? 0) + 1;
  const required = linksRequired(order);
  const complete = delivered >= required && order.status !== "published";
  const progress = `Link ${delivered} of ${required} is live: "${input.articleTitle}" on ${input.publicationName}.`;

  await ctx.db.patch("orders", orderId, {
    placementCount: delivered,
    ...(complete ? { status: "published" as const } : {}),
  });

  if (complete) {
    const note =
      required === 1
        ? `Your article "${input.articleTitle}" is live on ${input.publicationName}.`
        : `All ${required} links are live. The latest: "${input.articleTitle}" on ${input.publicationName}.`;
    await logEvent(ctx, orderId, "published", note);
    await queueOrderEmails(ctx, { ...order, status: "published" }, "status_changed", note);
  } else {
    await logEvent(ctx, orderId, order.status, progress);
    await queueOrderEmails(ctx, order, "link_live", progress);
  }
}

// Removing a link from a completed order moves it back into progress
export async function removePlacement(
  ctx: MutationCtx,
  placementId: Id<"placements">,
): Promise<void> {
  const placement = await ctx.db.get("placements", placementId);
  if (!placement) throw new ConvexError({ code: "NOT_FOUND", message: "Placement not found" });
  const order = await loadOrder(ctx, placement.orderId);

  await ctx.db.delete("placements", placementId);
  const delivered = Math.max(0, (order.placementCount ?? 1) - 1);
  const reopen = order.status === "published" && delivered < linksRequired(order);

  await ctx.db.patch("orders", order._id, {
    placementCount: delivered,
    ...(reopen ? { status: "drafting" as const } : {}),
  });
  if (reopen) {
    await logEvent(ctx, order._id, "drafting", "A link was removed; the remaining links are in progress.");
  }
}

// Manual status changes cannot mark an order complete before all links are live
export function assertCanSetStatus(order: Doc<"orders">, status: Doc<"orders">["status"]) {
  if (status !== "published") return;
  const delivered = order.placementCount ?? 0;
  const required = linksRequired(order);
  if (delivered < required) {
    throw new ConvexError({
      code: "BAD_REQUEST",
      message: `Only ${delivered} of ${required} links are live. Add the remaining links to publish this order.`,
    });
  }
}
