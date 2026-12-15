import { internal } from "../_generated/api";
import type { Doc } from "../_generated/dataModel.d.ts";
import type { MutationCtx } from "../_generated/server";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type OrderEmailKind = "submitted" | "status_changed" | "link_live";

async function getAdminEmails(ctx: MutationCtx): Promise<string[]> {
  const admins = await ctx.db
    .query("users")
    .withIndex("by_role", (q) => q.eq("role", "admin"))
    .take(50);
  return admins
    .map((a) => a.email)
    .filter((e): e is string => typeof e === "string" && EMAIL_PATTERN.test(e));
}

// Queues client + admin notification emails for an order without blocking the mutation
export async function queueOrderEmails(
  ctx: MutationCtx,
  order: Doc<"orders">,
  kind: OrderEmailKind,
  note?: string,
): Promise<void> {
  // Link progress emails go to the client only
  const adminEmails = kind === "link_live" ? [] : await getAdminEmails(ctx);
  const clientEmail = EMAIL_PATTERN.test(order.contactEmail.trim())
    ? order.contactEmail.trim()
    : undefined;

  await ctx.scheduler.runAfter(0, internal.emails.send.sendOrderEmails, {
    kind,
    clientEmail,
    adminEmails,
    order: {
      orderId: order._id,
      companyName: order.companyName,
      packageKey: order.packageKey,
      priceUsd: order.priceUsd,
      status: order.status,
      note,
    },
  });
}

// Alerts every admin about something that needs a human (e.g. a payment problem)
export async function queueAdminAlert(
  ctx: MutationCtx,
  subject: string,
  message: string,
): Promise<void> {
  const adminEmails = await getAdminEmails(ctx);
  if (adminEmails.length === 0) return;
  await ctx.scheduler.runAfter(0, internal.emails.send.sendAdminAlert, {
    adminEmails,
    subject,
    message,
  });
}
