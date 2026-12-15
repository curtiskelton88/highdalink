import escapeHtml from "escape-html";

export const APP_URL = "https://highdalink.com";
export const EMAIL_FROM = "Highdalink <info@highdalink.com>";

export type OrderStatus =
  | "submitted"
  | "writer_assigned"
  | "researching"
  | "drafting"
  | "published"
  | "cancelled";

export type OrderEmailData = {
  orderId: string;
  companyName: string;
  packageKey: string;
  priceUsd: number;
  status: OrderStatus;
  note?: string;
};

export type RenderedEmail = { subject: string; html: string; text: string };

const STATUS_LABELS: Record<OrderStatus, string> = {
  submitted: "Submitted",
  writer_assigned: "Writer assigned",
  researching: "Researching",
  drafting: "Drafting",
  published: "Published",
  cancelled: "Cancelled",
};

const STATUS_MESSAGES: Record<OrderStatus, string> = {
  submitted: "We have received your brief and our team is reviewing it.",
  writer_assigned: "A vetted US/UK writer has been assigned to your campaign.",
  researching:
    "Your writer is researching your brand, audience and competitors.",
  drafting: "Your editorial feature is being written.",
  published:
    "Your editorial feature is live. View your placements in your dashboard.",
  cancelled:
    "This order has been cancelled. Reply to this email if you have questions.",
};

export function statusLabel(status: OrderStatus): string {
  return STATUS_LABELS[status];
}

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function layout(
  heading: string,
  bodyHtml: string,
  ctaLabel: string,
  ctaUrl: string,
): string {
  return `
  <div style="background:#f7f7f2;padding:32px 16px;font-family:Arial,Helvetica,sans-serif;color:#1c2333">
    <div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e3e5ea">
      <div style="background:#1c2540;padding:20px 28px;color:#e9f7c8;font-weight:700;font-size:18px">Highdalink</div>
      <div style="padding:28px">
        <h1 style="margin:0 0 16px;font-size:22px;line-height:1.3">${heading}</h1>
        ${bodyHtml}
        <a href="${ctaUrl}" style="display:inline-block;margin-top:20px;background:#1c2540;color:#ffffff;text-decoration:none;padding:12px 20px;border-radius:8px;font-weight:600">${ctaLabel}</a>
      </div>
    </div>
    <p style="text-align:center;font-size:12px;color:#7a8091;margin-top:16px">Highdalink: DR90+ editorial backlinks</p>
  </div>`;
}

function summaryRows(data: OrderEmailData): string {
  const rows = [
    ["Company", escapeHtml(data.companyName)],
    ["Package", escapeHtml(capitalize(data.packageKey))],
    ["Price", `$${data.priceUsd.toLocaleString("en-US")}`],
    ["Status", escapeHtml(statusLabel(data.status))],
  ];
  return `<table style="width:100%;border-collapse:collapse;font-size:14px">${rows
    .map(
      ([k, v]) =>
        `<tr><td style="padding:6px 0;color:#7a8091">${k}</td><td style="padding:6px 0;text-align:right;font-weight:600">${v}</td></tr>`,
    )
    .join("")}</table>`;
}

function noteBlock(note?: string): string {
  if (!note) return "";
  return `<p style="margin:16px 0 0;padding:12px 14px;background:#f2f4e9;border-radius:8px;font-size:14px"><strong>Note from our team:</strong> ${escapeHtml(note)}</p>`;
}

export function clientSubmittedEmail(data: OrderEmailData): RenderedEmail {
  const url = `${APP_URL}/dashboard/orders/${data.orderId}`;
  return {
    subject: `Order confirmed: ${data.companyName} (${capitalize(data.packageKey)})`,
    html: layout(
      "Thanks, your order is in",
      `<p style="font-size:15px;line-height:1.6">${STATUS_MESSAGES.submitted}</p>${summaryRows(data)}`,
      "Track your order",
      url,
    ),
    text: `Thanks, your order is in.\n\n${STATUS_MESSAGES.submitted}\n\nCompany: ${data.companyName}\nPackage: ${capitalize(data.packageKey)}\nPrice: $${data.priceUsd}\n\nTrack your order: ${url}`,
  };
}

export function clientStatusEmail(data: OrderEmailData): RenderedEmail {
  const url = `${APP_URL}/dashboard/orders/${data.orderId}`;
  const label = statusLabel(data.status);
  return {
    subject: `Order update: ${label} (${data.companyName})`,
    html: layout(
      `Your order is now: ${escapeHtml(label)}`,
      `<p style="font-size:15px;line-height:1.6">${STATUS_MESSAGES[data.status]}</p>${summaryRows(data)}${noteBlock(data.note)}`,
      "View order",
      url,
    ),
    text: `Your order is now: ${label}\n\n${STATUS_MESSAGES[data.status]}${data.note ? `\n\nNote: ${data.note}` : ""}\n\nView order: ${url}`,
  };
}

export function clientLinkLiveEmail(data: OrderEmailData): RenderedEmail {
  const url = `${APP_URL}/dashboard/orders/${data.orderId}`;
  const message = data.note ?? "A new link from your campaign is live.";
  return {
    subject: `New link live (${data.companyName})`,
    html: layout(
      "Another link is live",
      `<p style="font-size:15px;line-height:1.6">${escapeHtml(message)}</p><p style="font-size:14px;color:#7a8091">The rest of your links are still in progress. We will email you as each one goes live.</p>`,
      "See your links",
      url,
    ),
    text: `Another link is live.\n\n${message}\n\nThe rest of your links are still in progress.\n\nSee your links: ${url}`,
  };
}

export function adminAlertEmail(subject: string, message: string): RenderedEmail {
  const url = `${APP_URL}/admin`;
  return {
    subject: `[Action needed] ${subject}`,
    html: layout(
      escapeHtml(subject),
      `<p style="font-size:15px;line-height:1.6">${escapeHtml(message)}</p>`,
      "Open admin",
      url,
    ),
    text: `${subject}\n\n${message}\n\nOpen admin: ${url}`,
  };
}

export function adminEmail(
  data: OrderEmailData,
  isNew: boolean,
): RenderedEmail {
  const url = `${APP_URL}/admin/orders/${data.orderId}`;
  const label = statusLabel(data.status);
  const heading = isNew ? "New order received" : `Order moved to ${label}`;
  return {
    subject: isNew
      ? `New order: ${data.companyName} ($${data.priceUsd})`
      : `[${label}] ${data.companyName}`,
    html: layout(
      escapeHtml(heading),
      `${summaryRows(data)}${noteBlock(data.note)}`,
      "Open in admin",
      url,
    ),
    text: `${heading}\n\nCompany: ${data.companyName}\nPackage: ${capitalize(data.packageKey)}\nPrice: $${data.priceUsd}\nStatus: ${label}${data.note ? `\nNote: ${data.note}` : ""}\n\nOpen: ${url}`,
  };
}
