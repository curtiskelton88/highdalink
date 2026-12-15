import type { Id } from "@/convex/_generated/dataModel.d.ts";
import type { PackageKey } from "@/lib/packages.ts";

// Saved in the browser so a refresh never wipes a half-written brief
export type OrderDraft = {
  companyName?: string;
  website?: string;
  industry?: string;
  contactEmail?: string;
  offerDescription?: string;
  audience?: string;
  competitors?: string;
  targetUrlsRaw?: string;
  anchorKeywordsRaw?: string;
  notes?: string;
  packageKey?: PackageKey;
  step?: number;
  checkoutId?: Id<"checkouts">;
};

const DRAFT_KEY = "highdalink-order-draft";

export function loadDraft(): OrderDraft {
  try {
    const raw = window.localStorage.getItem(DRAFT_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    return typeof parsed === "object" && parsed !== null ? (parsed as OrderDraft) : {};
  } catch {
    return {};
  }
}

export function saveDraft(patch: Partial<OrderDraft>): void {
  try {
    window.localStorage.setItem(DRAFT_KEY, JSON.stringify({ ...loadDraft(), ...patch }));
  } catch {
    // Storage can be full or blocked (private mode); autosave is best-effort
  }
}

export function clearDraft(): void {
  try {
    window.localStorage.removeItem(DRAFT_KEY);
  } catch {
    // ignore
  }
}

export function splitLines(value: string | undefined): string[] {
  return (value ?? "")
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
}
