import { Check, Minus, X } from "lucide-react";
import { cn } from "@/lib/utils.ts";
import { COMPARISON, COMPETITORS, type CellValue } from "../_lib/content.ts";
import SectionHeading from "./section-heading.tsx";

const MARK_ICON = { yes: Check, partial: Minus, no: X } as const;
const MARK_LABEL = { yes: "Yes", partial: "Partly", no: "No" } as const;

function Cell({ value, highlight }: { value: CellValue; highlight: boolean }) {
  const Icon = MARK_ICON[value.mark];
  return (
    <td className={cn("px-4 py-4 align-top", highlight && "bg-accent/15")}>
      <div className="flex items-start gap-2">
        <span
          className={cn(
            "grid size-6 shrink-0 place-items-center rounded-full",
            value.mark === "yes" && "bg-accent text-accent-foreground",
            value.mark === "partial" && "bg-secondary text-muted-foreground",
            value.mark === "no" && "bg-destructive/10 text-destructive",
          )}
        >
          <Icon className="size-3.5" aria-label={MARK_LABEL[value.mark]} />
        </span>
        <span className={cn("text-sm", highlight ? "font-semibold" : "text-muted-foreground")}>{value.note}</span>
      </div>
    </td>
  );
}

export default function ComparisonTable() {
  return (
    <section id="comparison" className="border-b border-border/60">
      <div className="mx-auto w-full max-w-7xl px-5 py-20 md:py-24">
        <SectionHeading
          eyebrow="How we compare"
          title="Highdalink vs. Respona, uSERP.io and LinkBuilder.io"
          intro="Seven things that decide whether a backlink is worth paying for, side by side."
        />
        <div className="mt-12 overflow-x-auto rounded-xl border bg-card">
          <table className="w-full min-w-[820px] border-collapse text-left">
            <thead>
              <tr className="border-b">
                <th className="w-[28%] px-4 py-4 text-xs font-medium uppercase tracking-widest text-muted-foreground">
                  Feature
                </th>
                {COMPETITORS.map((name, i) => (
                  <th
                    key={name}
                    className={cn(
                      "px-4 py-4 font-[family-name:var(--font-display)] text-base font-bold",
                      i === 0 && "bg-accent/15",
                    )}
                  >
                    {name}
                    {i === 0 && (
                      <span className="ml-2 rounded-full bg-accent px-2 py-0.5 align-middle text-[10px] font-semibold uppercase tracking-wider text-accent-foreground">
                        Us
                      </span>
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {COMPARISON.map((row) => (
                <tr key={row.feature} className="border-b last:border-b-0">
                  <th scope="row" className="px-4 py-4 align-top text-sm font-semibold">
                    {row.feature}
                  </th>
                  {row.values.map((value, i) => (
                    <Cell key={COMPETITORS[i]} value={value} highlight={i === 0} />
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="pt-4 text-xs text-muted-foreground">
          Comparison based on publicly available information as of December 2026. Other providers' offerings may
          change; check their websites for current details. All trademarks belong to their owners.
        </p>
      </div>
    </section>
  );
}
