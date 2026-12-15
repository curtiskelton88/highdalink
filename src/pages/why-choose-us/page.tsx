import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import PublicPage from "@/components/site/public-page.tsx";
import { Button } from "@/components/ui/button.tsx";
import FinalCta from "@/pages/home/_components/final-cta.tsx";
import ComparisonTable from "./_components/comparison-table.tsx";
import Guarantee from "./_components/guarantee.tsx";
import SectionHeading from "./_components/section-heading.tsx";
import { ELITE_REASONS, ETHICAL_POINTS } from "./_lib/content.ts";

const HERO_STATS = [
  { value: "Top 1%", label: "of websites by authority" },
  { value: "DR90+", label: "minimum on every link" },
  { value: "100%", label: "human-written" },
];

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, delay, ease: "easeOut" as const },
});

export default function WhyChooseUsPage() {
  return (
    <PublicPage>
      <title>Why Choose Highdalink | Top 1% DR90+ Editorial Backlink Provider</title>
      <meta
        name="description"
        content="Why Highdalink is a top 1% provider of DR90+ editorial backlinks: comparison with Respona, uSERP.io and LinkBuilder.io, our ethical approach and our written guarantee."
      />
      <link rel="canonical" href="https://highdalink.com/why-choose-us" />

      <section className="relative overflow-hidden border-b border-border/60 bg-sidebar text-sidebar-foreground">
        <div className="pointer-events-none absolute inset-0 opacity-[0.08] [background-image:linear-gradient(to_right,currentColor_1px,transparent_1px),linear-gradient(to_bottom,currentColor_1px,transparent_1px)] [background-size:56px_56px]" />
        <div className="pointer-events-none absolute -right-40 -top-40 size-[520px] rounded-full bg-accent/20 blur-3xl" />
        <div className="relative mx-auto w-full max-w-7xl px-5 py-20 md:py-28">
          <motion.p {...fadeUp(0)} className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-accent">
            Why choose us
          </motion.p>
          <motion.h1
            {...fadeUp(0.08)}
            className="max-w-4xl text-balance pt-4 font-[family-name:var(--font-display)] text-4xl font-extrabold tracking-tight md:text-6xl"
          >
            The top 1% provider of DR90+ editorial backlinks
          </motion.h1>
          <motion.p {...fadeUp(0.16)} className="max-w-2xl pt-5 text-lg text-sidebar-foreground/75">
            We only build high-authority links that real editors choose to publish. That means fewer, better links on
            the web's most trusted sites, written by humans, earned on merit and backed by a written guarantee.
          </motion.p>
          <motion.div {...fadeUp(0.24)} className="flex flex-col gap-3 pt-8 sm:flex-row">
            <Button size="lg" asChild className="bg-accent text-accent-foreground hover:bg-accent/90">
              <Link to="/dashboard/new" className="cursor-pointer">
                Start a campaign <ArrowRight />
              </Link>
            </Button>
            <Button
              size="lg"
              variant="ghost"
              asChild
              className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground"
            >
              <Link to="/why-choose-us#comparison" className="cursor-pointer">
                See the comparison
              </Link>
            </Button>
          </motion.div>
          <motion.dl {...fadeUp(0.32)} className="grid max-w-2xl grid-cols-3 gap-6 pt-14">
            {HERO_STATS.map((s) => (
              <div key={s.label} className="border-l-2 border-accent pl-4">
                <dt className="sr-only">{s.label}</dt>
                <dd className="font-[family-name:var(--font-display)] text-2xl font-bold md:text-3xl">{s.value}</dd>
                <dd className="pt-1 text-xs text-sidebar-foreground/60 md:text-sm">{s.label}</dd>
              </div>
            ))}
          </motion.dl>
        </div>
      </section>

      <section id="elite" className="border-b border-border/60">
        <div className="mx-auto w-full max-w-7xl px-5 py-20 md:py-24">
          <SectionHeading
            eyebrow="Why we're the elite choice"
            title="Built for brands that want the links money usually can't buy"
          />
          <div className="grid gap-6 pt-12 sm:grid-cols-2 lg:grid-cols-3">
            {ELITE_REASONS.map((r, i) => (
              <motion.div
                key={r.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: i * 0.06, ease: "easeOut" }}
                className="rounded-xl border bg-card p-7"
              >
                <div className="grid size-10 place-items-center rounded-lg bg-accent text-accent-foreground">
                  <r.icon className="size-5" />
                </div>
                <h3 className="pt-5 font-[family-name:var(--font-display)] text-lg font-semibold tracking-tight">
                  {r.title}
                </h3>
                <p className="pt-2 text-sm text-muted-foreground">{r.body}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <ComparisonTable />

      <section id="ethics" className="relative overflow-hidden border-b border-border/60 bg-sidebar text-sidebar-foreground">
        <div className="relative mx-auto w-full max-w-7xl px-5 py-20 md:py-24">
          <SectionHeading
            invert
            eyebrow="Our ethical approach"
            title="Why we don't buy link placements"
            intro="Buying a link on a site that sells them is fast. It's also the quickest way to waste your budget and put your rankings at risk."
          />
          <div className="grid gap-6 pt-12 md:grid-cols-3">
            {ETHICAL_POINTS.map((p) => (
              <div key={p.title} className="rounded-xl border border-sidebar-border bg-sidebar-accent/40 p-7">
                <p.icon className="size-6 text-accent" />
                <h3 className="pt-4 font-[family-name:var(--font-display)] text-lg font-semibold">{p.title}</h3>
                <p className="pt-2 text-sm text-sidebar-foreground/70">{p.body}</p>
              </div>
            ))}
          </div>
          <p className="pt-8 text-sm text-sidebar-foreground/70">
            Learn how to spot risky links in our{" "}
            <Link to="/blog/backlink-audit-guide" className="cursor-pointer font-medium text-accent underline underline-offset-4">
              backlink audit guide
            </Link>
            .
          </p>
        </div>
      </section>

      <Guarantee />
      <FinalCta />
    </PublicPage>
  );
}
