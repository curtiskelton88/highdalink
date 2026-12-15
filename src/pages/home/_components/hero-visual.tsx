import { motion } from "motion/react";
import { CheckCircle2, ExternalLink, Link2, TrendingUp } from "lucide-react";

const STEPS = [
  { label: "Brief submitted", done: true },
  { label: "Writer assigned", done: true },
  { label: "Researching & drafting", done: true },
  { label: "Published", done: true },
] as const;

// Illustrative preview of what a client sees once a placement goes live
export default function HeroVisual() {
  return (
    <motion.div
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.7, delay: 0.3, ease: "easeOut" }}
      className="relative mx-auto w-full min-w-0 max-w-md"
      aria-hidden="true"
    >
      <div className="absolute -inset-6 -z-10 rounded-[2rem] bg-[radial-gradient(circle_at_center,color-mix(in_oklab,var(--accent)_35%,transparent),transparent_70%)] blur-2xl" />

      <div className="rounded-2xl border border-border bg-card p-6 shadow-xl shadow-primary/5">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
            Placement report
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-accent px-2.5 py-1 text-xs font-semibold text-accent-foreground">
            <span className="size-1.5 rounded-full bg-accent-foreground" />
            Live
          </span>
        </div>

        <div className="pt-5">
          <p className="text-xs text-muted-foreground">
            Featured on a tier-1 publication
          </p>
          <p className="pt-1 font-[family-name:var(--font-display)] text-lg font-bold leading-snug">
            How fast-growing SaaS teams are rethinking customer onboarding
          </p>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-muted p-3">
            <p className="text-xs text-muted-foreground">Domain rating</p>
            <p className="flex items-center gap-1.5 pt-1 font-[family-name:var(--font-display)] text-2xl font-extrabold">
              94
              <TrendingUp className="size-4 text-accent-foreground dark:text-accent" />
            </p>
          </div>
          <div className="rounded-xl bg-muted p-3">
            <p className="text-xs text-muted-foreground">Link type</p>
            <p className="pt-1 font-[family-name:var(--font-display)] text-xl font-extrabold whitespace-nowrap sm:text-2xl">
              Do-follow
            </p>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2 rounded-xl border border-dashed border-border px-3 py-2.5 text-sm">
          <Link2 className="size-4 shrink-0 text-muted-foreground" />
          <span className="truncate">
            <span className="text-muted-foreground">Anchor:</span>{" "}
            <span className="font-semibold underline decoration-accent decoration-2 underline-offset-4">
              customer onboarding software
            </span>
          </span>
          <ExternalLink className="ml-auto size-3.5 shrink-0 text-muted-foreground" />
        </div>

        <ol className="mt-5 space-y-2 border-t border-border pt-4">
          {STEPS.map((step, i) => (
            <motion.li
              key={step.label}
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{
                duration: 0.4,
                delay: 0.6 + i * 0.12,
                ease: "easeOut",
              }}
              className="flex items-center gap-2 text-sm"
            >
              <CheckCircle2 className="size-4 text-accent-foreground dark:text-accent" />
              {step.label}
            </motion.li>
          ))}
        </ol>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 1.1, ease: "easeOut" }}
        className="absolute -bottom-5 -right-5 hidden rounded-xl border border-border bg-primary px-4 py-3 text-primary-foreground shadow-lg sm:block"
      >
        <p className="text-[11px] uppercase tracking-widest opacity-70">
          Permanent link
        </p>
        <p className="font-[family-name:var(--font-display)] text-sm font-bold">
          No rentals. No expiry.
        </p>
      </motion.div>
    </motion.div>
  );
}
