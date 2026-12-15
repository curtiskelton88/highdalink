// Small typed wrapper around the PayPal REST API (runs in the default runtime)
import { internalAction } from "./_generated/server";

export type PaypalEnvironment = "live" | "sandbox";

export function paypalEnvironment(): PaypalEnvironment {
  return process.env.PAYPAL_ENV === "live" ? "live" : "sandbox";
}

export function paypalConfigured(): boolean {
  return Boolean(process.env.PAYPAL_CLIENT_ID && process.env.PAYPAL_SECRET);
}

function base(environment: PaypalEnvironment = paypalEnvironment()): string {
  return environment === "live"
    ? "https://api-m.paypal.com"
    : "https://api-m.sandbox.paypal.com";
}

async function accessToken(environment: PaypalEnvironment = paypalEnvironment()): Promise<string> {
  const clientId = process.env.PAYPAL_CLIENT_ID;
  const secret = process.env.PAYPAL_SECRET;
  if (!clientId || !secret) throw new Error("PayPal credentials are not configured");
  const res = await fetch(`${base(environment)}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${btoa(`${clientId}:${secret}`)}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });
  const data = (await res.json()) as { access_token?: string; error_description?: string };
  if (!data.access_token) {
    throw new Error(`PayPal auth failed: ${data.error_description ?? res.status}`);
  }
  return data.access_token;
}

type CredentialCheck = { environment: PaypalEnvironment; ok: boolean; error?: string };

async function checkEnvironment(environment: PaypalEnvironment): Promise<CredentialCheck> {
  try {
    await accessToken(environment);
    return { environment, ok: true };
  } catch (error) {
    return { environment, ok: false, error: error instanceof Error ? error.message : "Unknown error" };
  }
}

// Admin diagnostic: tests the saved credentials against both PayPal environments
export const verifyCredentials = internalAction({
  args: {},
  handler: async (): Promise<{ configured: PaypalEnvironment; results: CredentialCheck[] }> => ({
    configured: paypalEnvironment(),
    results: await Promise.all([checkEnvironment("live"), checkEnvironment("sandbox")]),
  }),
});

// Calls PayPal and returns the parsed JSON body (or null for empty responses)
export async function paypalRequest<T>(
  method: "GET" | "POST",
  path: string,
  body?: unknown,
  requestId?: string,
): Promise<{ ok: boolean; status: number; data: T | null }> {
  const token = await accessToken();
  const headers: Record<string, string> = {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
  if (requestId) headers["PayPal-Request-Id"] = requestId;
  const res = await fetch(`${base()}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  const data = text ? (JSON.parse(text) as T) : null;
  return { ok: res.ok, status: res.status, data };
}

export type PaypalOrder = {
  id?: string;
  status?: string;
  message?: string;
  payer?: { email_address?: string };
  purchase_units?: Array<{
    custom_id?: string;
    amount?: { value?: string };
    payments?: { captures?: Array<{ status?: string; amount?: { value?: string }; custom_id?: string }> };
  }>;
};

export type PaypalSubscription = {
  id?: string;
  status?: string;
  plan_id?: string;
  custom_id?: string;
  message?: string;
  subscriber?: { email_address?: string };
  billing_info?: {
    last_payment?: { time?: string };
    next_billing_time?: string;
  };
};
