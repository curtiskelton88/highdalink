import { motion } from "motion/react";
import { ArrowRight, PenLine, ShieldCheck, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button.tsx";
import HeroVisual from "./hero-visual.tsx";

const STATS = [
  { value: "DR/DA 90+", label: "Minimum site authority" },
  { value: "100%", label: "Human-written, never AI" },
  { value: "Permanent", label: "Do-follow, no rentals" },
  { value: "US / UK", label: "Native English writers" },
] as const;

export default function Hero() {
  return (
    <section
      aria-label="DR90+ editorial backlink building service"
      className="relative overflow-hidden border-b border-border/60"
    >
      {/* Atmosphere */}
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,color-mix(in_oklab,var(--accent)_22%,transparent),transparent_60%)]" />
      <div className="pointer-events-none absolute inset-0 -z-10 opacity-[0.06] [background-image:linear-gradient(to_right,currentColor_1px,transparent_1px),linear-gradient(to_bottom,currentColor_1px,transparent_1px)] [background-size:64px_64px]" />

      <div className="mx-auto w-full max-w-7xl px-5 py-20 md:py-28">
        <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-[1.15fr_1fr] lg:gap-12">
          <div className="min-w-0">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-semibold tracking-wide"
            >
              <Sparkles className="size-3.5 text-accent-foreground dark:text-accent" />
              DR90+ &amp; DA90+ editorial placements on tier-1 publications
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.08, ease: "easeOut" }}
              className="max-w-4xl text-balance pt-6 font-[family-name:var(--font-display)] text-5xl font-extrabold leading-[1.05] tracking-tight md:text-6xl xl:text-7xl"
            >
              Editorial backlinks from sites Google already{" "}
              <span className="bg-accent px-2 text-accent-foreground">
                trusts
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.16, ease: "easeOut" }}
              className="max-w-2xl text-balance pt-6 text-lg text-muted-foreground md:text-xl"
            >
              Tell us about your product once. A vetted US or UK writer
              researches, writes and publishes a genuine editorial feature on a
              DR90+ or DA90+ site, linking to you. Permanent. White hat. No
              templates.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.24, ease: "easeOut" }}
              className="flex flex-col gap-3 pt-9 sm:flex-row sm:items-center"
            >
              <Button size="lg" asChild>
                <Link to="/dashboard/new" className="cursor-pointer">
                  Start a campaign
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button
                size="lg"
                variant="secondary"
                className="cursor-pointer"
                asChild
              >
                <a href="#pricing">See packages from $499</a>
              </Button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.36 }}
              className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-7 text-sm text-muted-foreground"
            >
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="size-4 text-accent-foreground dark:text-accent" />
                100% white-hat link building
              </span>
              <span className="inline-flex items-center gap-2">
                <PenLine className="size-4 text-accent-foreground dark:text-accent" />
                Written by humans, never AI
              </span>
            </motion.div>
          </div>
          <HeroVisual />
        </div>

        <motion.dl
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.44, ease: "easeOut" }}
          className="mt-14 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-4"
        >
          {STATS.map((stat) => (
            <div key={stat.label} className="bg-card px-4 py-5 sm:p-6">
              <dt className="font-[family-name:var(--font-display)] text-xl font-bold tracking-tight sm:text-3xl">
                {stat.value}
              </dt>
              <dd className="pt-1 text-xs text-muted-foreground sm:text-sm">
                {stat.label}
              </dd>
            </div>
          ))}
        </motion.dl>
      </div>
    </section>
  );
}
