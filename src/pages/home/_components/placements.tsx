import { motion } from "motion/react";
import { TrendingUp } from "lucide-react";

const PLACEMENTS = [
  { name: "Medium", metric: "DR 96" },
  { name: "Business Insider", metric: "DR 93" },
  { name: "Entrepreneur", metric: "DR 92" },
  { name: "Forbes Councils", metric: "DR 94" },
  { name: "HackerNoon", metric: "DR 91" },
  { name: "TechBullion", metric: "DR 90" },
  { name: "Yahoo Finance", metric: "DR 95" },
  { name: "Digital Journal", metric: "DR 91" },
] as const;

export default function Placements() {
  return (
    <section
      id="placements"
      aria-label="DR90+ and DA90+ editorial backlink placement network"
      className="border-b border-border/60 bg-secondary/40"
    >
      <div className="mx-auto w-full max-w-7xl px-5 py-20 md:py-24">
        <div className="max-w-2xl">
          <p className="font-[family-name:var(--font-mono)] text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
            Placement network
          </p>
          <h2 className="text-balance pt-4 font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight md:text-5xl">
            Every editorial backlink lives on a DR90+ or DA90+ publication
          </h2>
          <p className="pt-4 text-muted-foreground">
            We only pitch publications with a Domain Authority (DA) or Domain
            Rating (DR) of 90 or above, with real editorial teams and genuine
            organic traffic. Availability rotates monthly, so your writer
            confirms the exact target publication before drafting.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-3 lg:grid-cols-4">
          {PLACEMENTS.map((placement, i) => (
            <motion.div
              key={placement.name}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.05, ease: "easeOut" }}
              className="flex items-center justify-between gap-3 bg-card p-6"
            >
              <span className="font-[family-name:var(--font-display)] text-base font-semibold tracking-tight">
                {placement.name}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-accent/25 px-2 py-0.5 font-[family-name:var(--font-mono)] text-xs font-medium text-accent-foreground dark:bg-accent/20 dark:text-accent">
                <TrendingUp className="size-3" />
                {placement.metric}
              </span>
            </motion.div>
          ))}
        </div>

        <p className="pt-6 text-xs text-muted-foreground">
          Publication names shown are examples of the DR90+/DA90+ authority tier
          we target. Exact placements depend on your niche and current editorial
          availability.
        </p>
      </div>
    </section>
  );
}
