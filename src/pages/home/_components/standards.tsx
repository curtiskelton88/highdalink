import { motion } from "motion/react";
import { Ban, Globe2, Lock, PenTool } from "lucide-react";

const STANDARDS = [
  {
    icon: Lock,
    title: "Permanent do-follow placements",
    body: "Editorial backlinks are placed inside real, original content — not rented sidebars or expiring link lists. We never remove them and never charge a recurring fee to keep them live.",
  },
  {
    icon: PenTool,
    title: "Human-written editorial content, always",
    body: "Every word is written by a vetted native English writer with real bylines. No AI generation, no spun content, no paraphrasing tools — just genuine editorial journalism.",
  },
  {
    icon: Ban,
    title: "No PBNs, no link farms, no sponsored posts",
    body: "We never touch private blog networks, comment spam, or sites that exist only to sell links. Our link building methodology is 100% white-hat and Google-compliant.",
  },
  {
    icon: Globe2,
    title: "US and UK native writers only",
    body: "Vetted native writers with real bylines and editorial portfolios, matched to your niche before they start research — ensuring the article earns its place on a DR90+/DA90+ site.",
  },
] as const;

export default function Standards() {
  return (
    <section
      id="standards"
      aria-label="White-hat editorial link building standards"
      className="relative overflow-hidden border-b border-border/60 bg-sidebar text-sidebar-foreground"
    >
      <div className="pointer-events-none absolute inset-0 opacity-[0.08] [background-image:linear-gradient(to_right,currentColor_1px,transparent_1px),linear-gradient(to_bottom,currentColor_1px,transparent_1px)] [background-size:56px_56px]" />
      <div className="relative mx-auto w-full max-w-7xl px-5 py-20 md:py-24">
        <div className="max-w-2xl">
          <p className="font-[family-name:var(--font-mono)] text-xs font-medium uppercase tracking-[0.2em] text-accent">
            Our standards
          </p>
          <h2 className="text-balance pt-4 font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight md:text-5xl">
            The kind of high-authority backlinks you would build yourself, if you had the time
          </h2>
        </div>

        <div className="grid gap-6 pt-12 md:grid-cols-2">
          {STANDARDS.map((item, i) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: i * 0.08, ease: "easeOut" }}
              className="rounded-xl border border-sidebar-border bg-sidebar-accent/40 p-7"
            >
              <div className="grid size-10 place-items-center rounded-lg bg-accent text-accent-foreground">
                <item.icon className="size-5" />
              </div>
              <h3 className="pt-5 font-[family-name:var(--font-display)] text-lg font-semibold tracking-tight">
                {item.title}
              </h3>
              <p className="pt-2 text-sm text-sidebar-foreground/70">
                {item.body}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
