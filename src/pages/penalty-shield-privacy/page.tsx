import { ShieldCheck } from "lucide-react";
import PublicPage from "@/components/site/public-page.tsx";
import { Card } from "@/components/ui/card.tsx";
import { POLICY_META, POLICY_SECTIONS, POLICY_SUMMARY } from "./_lib/policy.ts";
import type { PolicyBlock } from "./_lib/policy.ts";

const META_ROWS = [
  { label: "Last Updated", value: POLICY_META.lastUpdated },
  { label: "Extension", value: POLICY_META.extension },
  { label: "Developer", value: POLICY_META.developer },
];

const linkClass = "font-medium text-foreground underline decoration-accent decoration-2 underline-offset-4 cursor-pointer";

function Block({ block }: { block: PolicyBlock }) {
  return (
    <div className="space-y-3">
      {block.heading && (
        <h3 className="font-[family-name:var(--font-display)] text-base font-semibold">{block.heading}</h3>
      )}
      {block.intro && <p className="text-muted-foreground">{block.intro}</p>}
      {block.items && (
        <ul className="space-y-2">
          {block.items.map((item) => (
            <li key={item.label ?? item.text} className="flex gap-3 text-muted-foreground">
              <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-accent" />
              <span>
                {item.label && <span className="font-semibold text-foreground">{item.label}: </span>}
                {item.text}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function PenaltyShieldPrivacyPage() {
  return (
    <PublicPage>
      <section className="border-b border-border/60 bg-sidebar text-sidebar-foreground">
        <div className="mx-auto w-full max-w-3xl px-5 py-16 md:py-20">
          <div className="flex size-12 items-center justify-center rounded-lg bg-accent text-accent-foreground">
            <ShieldCheck className="size-6" />
          </div>
          <p className="pt-6 font-mono text-xs font-medium uppercase tracking-[0.2em] text-accent">
            Penalty Shield Privacy
          </p>
          <h1 className="pt-3 font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-balance md:text-5xl">
            {POLICY_META.title}
          </h1>
          <dl className="grid gap-4 pt-8 sm:grid-cols-3">
            {META_ROWS.map((row) => (
              <div key={row.label}>
                <dt className="text-xs uppercase tracking-widest text-sidebar-foreground/60">{row.label}</dt>
                <dd className="pt-1 text-sm font-medium">{row.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <div className="mx-auto w-full max-w-3xl space-y-12 px-5 py-14">
        {POLICY_SECTIONS.map((section) => (
          <section key={section.title} className="space-y-5">
            <h2 className="border-b border-border pb-3 font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight">
              {section.title}
            </h2>
            {section.blocks.map((block, i) => (
              <Block key={block.heading ?? i} block={block} />
            ))}
          </section>
        ))}

        <section className="space-y-5">
          <h2 className="border-b border-border pb-3 font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight">
            Contact Information
          </h2>
          <div className="space-y-3">
            <h3 className="font-[family-name:var(--font-display)] text-base font-semibold">Privacy Questions:</h3>
            <ul className="space-y-2 text-muted-foreground">
              <li>
                <span className="font-semibold text-foreground">Email: </span>
                <a href="mailto:info@highdalink.com" className={linkClass}>
                  info@highdalink.com
                </a>
              </li>
              <li>
                <span className="font-semibold text-foreground">Website: </span>
                <a href="https://highdalink.com" target="_blank" rel="noopener noreferrer" className={linkClass}>
                  https://highdalink.com
                </a>
              </li>
              <li>
                <span className="font-semibold text-foreground">Response Time: </span>
                48-72 hours for privacy inquiries
              </li>
              <li>
                <span className="font-semibold text-foreground">Data Requests: </span>
                Contact us for data access, correction, or deletion requests.
              </li>
            </ul>
          </div>
        </section>

        <Card className="gap-2 border-accent/50 bg-accent/10 p-6">
          <p className="font-[family-name:var(--font-display)] font-semibold">Summary</p>
          <p className="text-muted-foreground">{POLICY_SUMMARY}</p>
        </Card>
      </div>
    </PublicPage>
  );
}
