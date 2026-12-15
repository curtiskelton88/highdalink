import { motion } from "motion/react";
import { Check } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button.tsx";
import { cn } from "@/lib/utils.ts";

const PACKAGES = [
  {
    key: "starter",
    name: "Starter",
    price: 499,
    cadence: "per placement",
    summary: "One editorial placement to test the waters.",
    features: [
      "1 backlink on a 90+ DA/DR site",
      "800+ word human-written article",
      "Native US or UK writer",
      "1 target URL, 1 anchor",
      "Permanent, do-follow placement",
      "Live URL + metrics report",
    ],
    highlighted: false,
  },
  {
    key: "growth",
    name: "Growth",
    price: 1490,
    cadence: "per month",
    summary: "Compounding authority for brands actively ranking.",
    features: [
      "4 backlinks on 90+ DA/DR sites",
      "1,200+ word researched features",
      "Dedicated writer for your account",
      "Up to 4 target URLs and anchors",
      "Anchor and topic strategy included",
      "Monthly authority report",
    ],
    highlighted: true,
  },
  {
    key: "authority",
    name: "Authority",
    price: 3900,
    cadence: "per month",
    summary: "Aggressive, managed link acquisition at scale.",
    features: [
      "12 backlinks on 90+ DA/DR sites",
      "Tier-1 publication priority",
      "Writer team plus editor review",
      "Unlimited target URLs",
      "Competitor gap analysis",
      "Dedicated account strategist",
    ],
    highlighted: false,
  },
] as const;

export default function Pricing() {
  return (
    <section id="pricing" className="border-b border-border/60 bg-secondary/40">
      <div className="mx-auto w-full max-w-7xl px-5 py-20 md:py-24">
        <div className="max-w-2xl">
          <p className="font-[family-name:var(--font-mono)] text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
            Pricing
          </p>
          <h2 className="text-balance pt-4 font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight md:text-5xl">
            DR90+ editorial backlink pricing, from $499
          </h2>
          <p className="pt-4 text-muted-foreground">
            No retainers to unlock, no hidden placement fees. Every package
            includes research, writing by a native editor, outreach to
            DA90+/DR90+ publications and full reporting.
          </p>
        </div>

        <div className="grid gap-6 pt-12 lg:grid-cols-3">
          {PACKAGES.map((pkg, i) => (
            <motion.div
              key={pkg.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: i * 0.08, ease: "easeOut" }}
              className={cn(
                "flex flex-col rounded-xl border p-7",
                pkg.highlighted
                  ? "border-transparent bg-sidebar text-sidebar-foreground shadow-xl ring-2 ring-accent"
                  : "border-border bg-card",
              )}
            >
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-[family-name:var(--font-display)] text-xl font-bold tracking-tight">
                  {pkg.name}
                </h3>
                {pkg.highlighted && (
                  <span className="rounded-full bg-accent px-2.5 py-1 text-xs font-semibold text-accent-foreground">
                    Most popular
                  </span>
                )}
              </div>

              <p
                className={cn(
                  "pt-2 text-sm",
                  pkg.highlighted
                    ? "text-sidebar-foreground/70"
                    : "text-muted-foreground",
                )}
              >
                {pkg.summary}
              </p>

              <div className="flex items-baseline gap-2 pt-6">
                <span className="font-[family-name:var(--font-display)] text-4xl font-extrabold tracking-tight">
                  ${pkg.price.toLocaleString("en-US")}
                </span>
                <span
                  className={cn(
                    "text-sm",
                    pkg.highlighted
                      ? "text-sidebar-foreground/60"
                      : "text-muted-foreground",
                  )}
                >
                  {pkg.cadence}
                </span>
              </div>

              <ul className="flex-1 space-y-3 pt-7">
                {pkg.features.map((feature) => (
                  <li key={feature} className="flex gap-3 text-sm">
                    <Check
                      className={cn(
                        "mt-0.5 size-4 shrink-0",
                        pkg.highlighted
                          ? "text-accent"
                          : "text-accent-foreground dark:text-accent",
                      )}
                    />
                    <span
                      className={
                        pkg.highlighted ? "text-sidebar-foreground/85" : undefined
                      }
                    >
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>

              <Button
                asChild
                variant={pkg.highlighted ? "secondary" : "default"}
                className="cursor-pointer mt-8 w-full"
              >
                <Link
                  to={`/dashboard/new?package=${pkg.key}`}
                  className="cursor-pointer"
                >
                  Start with {pkg.name}
                </Link>
              </Button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
