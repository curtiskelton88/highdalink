import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button.tsx";

export default function FinalCta() {
  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_bottom,color-mix(in_oklab,var(--accent)_26%,transparent),transparent_65%)]" />
      <div className="mx-auto w-full max-w-4xl px-5 py-24 text-center md:py-32">
        <h2 className="text-balance font-[family-name:var(--font-display)] text-4xl font-extrabold tracking-tight md:text-6xl">
          Ready to earn DR90+ editorial backlinks that actually move rankings?
        </h2>
        <p className="mx-auto max-w-2xl text-balance pt-5 text-lg text-muted-foreground">
          Submit one brief and let a vetted writer build you a permanent,
          white-hat editorial backlink on a high-authority site. Starter
          placements from $499, no contracts.
        </p>
        <div className="flex flex-col items-center justify-center gap-3 pt-9 sm:flex-row">
          <Button size="lg" asChild>
            <Link to="/dashboard/new" className="cursor-pointer">
              Start a campaign
              <ArrowRight className="size-4" />
            </Link>
          </Button>
          <Button size="lg" variant="secondary" className="cursor-pointer" asChild>
            <Link to="/#pricing">Compare packages</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
