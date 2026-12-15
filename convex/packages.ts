// Single source of truth for package pricing, link counts and billing.
// Shared by the backend and the frontend (src/lib/packages.ts).

export type PackageKey = "starter" | "growth" | "authority";
export type Billing = "one_time" | "monthly";

type PackageConfig = {
  name: string;
  priceUsd: number;
  links: number;
  billing: Billing;
};

export const PACKAGE_CONFIG = {
  starter: { name: "Starter", priceUsd: 499, links: 1, billing: "one_time" },
  growth: { name: "Growth", priceUsd: 1490, links: 4, billing: "monthly" },
  authority: { name: "Authority", priceUsd: 3900, links: 12, billing: "monthly" },
} as const satisfies Record<PackageKey, PackageConfig>;

export function getPackageConfig(key: PackageKey): PackageConfig {
  return PACKAGE_CONFIG[key];
}
