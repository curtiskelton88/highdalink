import { Link } from "react-router-dom";
import Logo from "./logo.tsx";

// Homepage anchors use "/#..." so they work from every page, not just the homepage
const FOOTER_COLUMNS = [
  {
    title: "Service",
    links: [
      { label: "How it works", to: "/#how-it-works" },
      { label: "Placements", to: "/#placements" },
      { label: "Pricing", to: "/#pricing" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "Why Choose Us", to: "/why-choose-us" },
      { label: "Blog", to: "/blog" },
      { label: "FAQ", to: "/#faq" },
      { label: "Our standards", to: "/#standards" },
    ],
  },
  {
    title: "Legal",
    links: [{ label: "Penalty Shield Privacy", to: "/penalty-shield-privacy" }],
  },
] as const;

export default function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border/60 bg-sidebar text-sidebar-foreground">
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-5 py-14 sm:grid-cols-2 md:grid-cols-5">
        <div className="sm:col-span-2">
          <Logo asLink={false} variant="footer" className="text-sidebar-foreground" />
          <p className="max-w-sm pt-4 text-sm text-sidebar-foreground/70">
            Premium DR90+ DA90+ editorial backlinks and high-authority link building services. We
            help businesses dominate search rankings with white-hat SEO strategies, quality content
            creation, and organic link acquisition from top-tier publications.
          </p>
        </div>

        {FOOTER_COLUMNS.map((col) => (
          <div key={col.title}>
            <h3 className="font-[family-name:var(--font-display)] text-sm font-semibold uppercase tracking-widest text-accent">
              {col.title}
            </h3>
            <ul className="space-y-3 pt-4">
              {col.links.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    className="cursor-pointer text-sm text-sidebar-foreground/70 transition-colors hover:text-sidebar-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-sidebar-border">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-2 px-5 py-6 text-xs text-sidebar-foreground/50 sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; {year} Highdalink. All rights reserved.</p>
          <p>White hat only. No PBNs, no link farms, no automation spam.</p>
        </div>
      </div>
    </footer>
  );
}

