import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button.tsx";

// Shown once under every article (replaces the per-article "About" text for consistency)
export default function ArticleCta() {
  return (
    <section className="rounded-xl bg-sidebar p-8 text-sidebar-foreground md:p-10">
      <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-accent">About Highdalink</p>
      <h2 className="pt-3 font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight md:text-3xl">
        Editorial backlinks from DR90+ publications
      </h2>
      <p className="max-w-2xl pt-3 text-sidebar-foreground/75">
        Highdalink places white-hat editorial links on real, high-authority publications. No PBNs, no
        link farms, no automation spam: just placements that build lasting rankings.
      </p>
      <div className="flex flex-col gap-3 pt-6 sm:flex-row">
        <Button asChild className="bg-accent text-accent-foreground hover:bg-accent/90">
          <Link to="/dashboard/new" className="cursor-pointer">
            Get Started Today <ArrowRight />
          </Link>
        </Button>
        <Button asChild variant="ghost" className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground">
          <Link to="/#pricing" className="cursor-pointer">
            Learn More About Our Services
          </Link>
        </Button>
      </div>
    </section>
  );
}
