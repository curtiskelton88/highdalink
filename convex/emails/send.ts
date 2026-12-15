"use node";

import { v } from "convex/values";
import { internalAction } from "../_generated/server";
import { orderStatusValidator } from "../schema";
import {
  EMAIL_FROM,
  adminAlertEmail,
  adminEmail,
  clientLinkLiveEmail,
  clientStatusEmail,
  clientSubmittedEmail,
  type RenderedEmail,
} from "./templates";

async function deliver(
  to: string | string[],
  email: RenderedEmail,
): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.warn("RESEND_API_KEY not set; skipping email", {
      to,
      subject: email.subject,
    });
    return;
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: EMAIL_FROM,
        to: Array.isArray(to) ? to : [to],
        subject: email.subject,
        html: email.html,
        text: email.text,
      }),
    });

    if (!res.ok) {
      const body = await res.text();
      console.error("Resend API error", {
        status: res.status,
        body,
        to,
        subject: email.subject,
      });
    }
  } catch (error) {
    console.error("Email send failed", { to, subject: email.subject, error });
  }
}

export const sendOrderEmails = internalAction({
  args: {
    kind: v.union(
      v.literal("submitted"),
      v.literal("status_changed"),
      v.literal("link_live"),
    ),
    clientEmail: v.optional(v.string()),
    adminEmails: v.array(v.string()),
    order: v.object({
      orderId: v.string(),
      companyName: v.string(),
      packageKey: v.string(),
      priceUsd: v.number(),
      status: orderStatusValidator,
      note: v.optional(v.string()),
    }),
  },
  handler: async (_ctx, { kind, clientEmail, adminEmails, order }) => {
    const isNew = kind === "submitted";
    const clientTemplate =
      kind === "submitted"
        ? clientSubmittedEmail(order)
        : kind === "link_live"
          ? clientLinkLiveEmail(order)
          : clientStatusEmail(order);
    const sends: Promise<void>[] = [];
    if (clientEmail) {
      sends.push(deliver(clientEmail, clientTemplate));
    }
    if (adminEmails.length > 0) {
      sends.push(deliver(adminEmails.slice(0, 50), adminEmail(order, isNew)));
    }
    await Promise.all(sends);
    return null;
  },
});

export const sendAdminAlert = internalAction({
  args: {
    adminEmails: v.array(v.string()),
    subject: v.string(),
    message: v.string(),
  },
  handler: async (_ctx, { adminEmails, subject, message }) => {
    await deliver(adminEmails.slice(0, 50), adminAlertEmail(subject, message));
    return null;
  },
});
