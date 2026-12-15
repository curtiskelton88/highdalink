import {
  PACKAGE_CONFIG,
  type Billing,
  type PackageKey,
} from "@/convex/packages.ts";

export type { PackageKey, Billing };

export type PackageInfo = {
  key: PackageKey;
  name: string;
  price: number;
  cadence: string;
  summary: string;
  links: number;
  billing: Billing;
};

const SUMMARIES: Record<PackageKey, { cadence: string; summary: string }> = {
  starter: {
    cadence: "one-time",
    summary: "One editorial placement on a 90+ DA/DR site.",
  },
  growth: {
    cadence: "per month",
    summary: "Four placements every month with a dedicated writer.",
  },
  authority: {
    cadence: "per month",
    summary: "Twelve placements every month with tier-1 priority.",
  },
};

export const PACKAGES: readonly PackageInfo[] = (
  ["starter", "growth", "authority"] as const
).map((key) => ({
  key,
  name: PACKAGE_CONFIG[key].name,
  price: PACKAGE_CONFIG[key].priceUsd,
  links: PACKAGE_CONFIG[key].links,
  billing: PACKAGE_CONFIG[key].billing,
  ...SUMMARIES[key],
}));

export function getPackage(key: PackageKey): PackageInfo {
  const found = PACKAGES.find((p) => p.key === key);
  return found ?? PACKAGES[0];
}

export const ORDER_STATUS_LABELS = {
  submitted: "Submitted",
  writer_assigned: "Writer assigned",
  researching: "Researching",
  drafting: "Drafting",
  published: "Published",
  cancelled: "Cancelled",
} as const;

export type OrderStatus = keyof typeof ORDER_STATUS_LABELS;
