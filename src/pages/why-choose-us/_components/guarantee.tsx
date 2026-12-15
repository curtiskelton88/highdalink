import { Check, X } from "lucide-react";
import { Card } from "@/components/ui/card.tsx";
import { CLAIM_STEPS, GUARANTEES, NOT_GUARANTEED } from "../_lib/content.ts";
import SectionHeading from "./section-heading.tsx";

export default function Guarantee() {
  return (
    <section id="guarantee" className="border-b border-border/60">
      <div className="mx-auto w-full max-w-7xl px-5 py-20 md:py-24">
        <SectionHeading
          eyebrow="Our guarantee"
          title="What we guarantee, and what no honest provider can"
          intro="We put our promises in writing and we're equally clear about the limits."
        />

        <div className="grid gap-6 pt-12 lg:grid-cols-[3fr_2fr]">
          <Card className="gap-5 border-accent/60 p-7">
            <div className="flex items-center gap-2 font-[family-name:var(--font-display)] text-lg font-bold">
              <span className="grid size-7 place-items-center rounded-full bg-accent text-accent-foreground">
                <Check className="size-4" />
              </span>
              What we guarantee
            </div>
            <div className="grid gap-5 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
              {GUARANTEES.map((g) => (
                <div key={g.title}>
                  <g.icon className="size-5 text-accent-foreground dark:text-accent" />
                  <h3 className="pt-3 font-semibold">{g.title}</h3>
                  <p className="pt-1 text-sm text-muted-foreground">{g.body}</p>
                </div>
              ))}
            </div>
          </Card>

          <Card className="gap-5 border-destructive/40 bg-destructive/5 p-7">
            <div className="flex items-center gap-2 font-[family-name:var(--font-display)] text-lg font-bold">
              <span className="grid size-7 place-items-center rounded-full bg-destructive/15 text-destructive">
                <X className="size-4" />
              </span>
              What we don't guarantee
            </div>
            {NOT_GUARANTEED.map((g) => (
              <div key={g.title}>
                <h3 className="flex items-center gap-2 font-semibold">
                  <g.icon className="size-4 text-destructive" />
                  No {g.title}
                </h3>
                <p className="pt-1 text-sm text-muted-foreground">{g.body}</p>
              </div>
            ))}
          </Card>
        </div>

        <div className="pt-16">
          <h3 className="font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight md:text-3xl">
            How to claim your guarantee
          </h3>
          <ol className="grid gap-6 pt-8 md:grid-cols-3">
            {CLAIM_STEPS.map((step, i) => (
              <li key={step.title} className="relative rounded-xl border bg-card p-6">
                <span className="font-mono text-4xl font-bold text-accent-foreground/30 dark:text-accent/40">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="flex items-center gap-2 pt-3">
                  <step.icon className="size-5" />
                  <h4 className="font-semibold">{step.title}</h4>
                </div>
                <p className="pt-2 text-sm text-muted-foreground">
                  {i === 0 ? (
                    <>
                      Send your order details and the live article URL to{" "}
                      <a
                        href="mailto:info@highdalink.com?subject=Guarantee%20claim"
                        className="cursor-pointer font-medium text-foreground underline decoration-accent decoration-2 underline-offset-4"
                      >
                        info@highdalink.com
                      </a>{" "}
                      with the subject {"'Guarantee claim'"}.
                    </>
                  ) : (
                    step.body
                  )}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
