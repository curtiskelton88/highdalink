import { motion } from "motion/react";
import { FileText, Link2, Search, UserCheck } from "lucide-react";

const STEPS = [
  {
    icon: FileText,
    title: "Submit your link building brief",
    body: "Fill out one brief: your product, target pages, preferred anchor text, tone and audience. Takes about five minutes.",
  },
  {
    icon: UserCheck,
    title: "A vetted writer is matched to your niche",
    body: "Our system pairs your industry with a native US or UK writer who has real subject-matter experience and confirms the DR90+ or DA90+ target publication.",
  },
  {
    icon: Search,
    title: "Research, writing and editorial review",
    body: "They research the topic, craft a genuine 800–1,200+ word editorial piece that earns its place on a high-authority site, with your backlink woven in naturally.",
  },
  {
    icon: Link2,
    title: "Live DR90+ backlink delivered to your dashboard",
    body: "The article goes live on a DR90+/DA90+ publication. You receive the live URL, authority metrics and a full placement report in your campaign dashboard.",
  },
] as const;

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="border-b border-border/60">
      <div className="mx-auto w-full max-w-7xl px-5 py-20 md:py-24">
        <div className="max-w-2xl">
          <p className="font-[family-name:var(--font-mono)] text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
            How it works
          </p>
          <h2 className="text-balance pt-4 font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight md:text-5xl">
            One brief. A real writer. A permanent DR90+ editorial backlink.
          </h2>
          <p className="pt-4 text-muted-foreground">
            Our end-to-end editorial link building service handles every step —
            from research to publication on tier-1, high-authority sites.
          </p>
        </div>

        <ol className="grid gap-6 pt-12 md:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, i) => (
            <motion.li
              key={step.title}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: i * 0.08, ease: "easeOut" }}
              className="relative rounded-xl border border-border bg-card p-6"
            >
              <span className="font-[family-name:var(--font-mono)] text-xs text-muted-foreground">
                0{i + 1}
              </span>
              <div className="mt-4 grid size-10 place-items-center rounded-lg bg-accent/25 text-accent-foreground dark:bg-accent/20 dark:text-accent">
                <step.icon className="size-5" />
              </div>
              <h3 className="pt-4 font-[family-name:var(--font-display)] text-lg font-semibold tracking-tight">
                {step.title}
              </h3>
              <p className="pt-2 text-sm text-muted-foreground">{step.body}</p>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}
