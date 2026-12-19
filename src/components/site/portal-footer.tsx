import { Link } from "react-router-dom";
import Logo from "./logo.tsx";
import type { PortalNavItem } from "@/lib/portal-nav.ts";

const SITE_LINKS = [
  { label: "Home", to: "/" },
  { label: "How it works", to: "/#how-it-works" },
  { label: "Pricing", to: "/#pricing" },
  { label: "FAQ", to: "/#faq" },
  { label: "Blog", to: "/blog" },
  { label: "Penalty Shield Privacy", to: "/penalty-shield-privacy" },
] as const;

const linkClass =
  "cursor-pointer text-sm text-sidebar-foreground/70 transition-colors hover:text-sidebar-foreground";

type PortalFooterProps = { navItems: PortalNavItem[] };

// Footer for signed-in dashboards: role navigation, site links and support
export default function PortalFooter({ navItems }: PortalFooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border/60 bg-sidebar text-sidebar-foreground">
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-5 py-12 sm:grid-cols-2 md:grid-cols-4">
        <div className="md:col-span-1">
          <Logo variant="footer" className="text-sidebar-foreground" />
          <p className="max-w-xs pt-4 text-sm text-sidebar-foreground/70">
            DR90+ editorial backlinks from real publications. White hat only.
          </p>
        </div>

        <div>
          <h2 className="font-[family-name:var(--font-display)] text-sm font-semibold uppercase tracking-widest text-accent">
            Your workspace
          </h2>
          <ul className="space-y-3 pt-4">
            {navItems.map((item) => (
              <li key={item.to}>
                <Link to={item.to} className={linkClass}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="font-[family-name:var(--font-display)] text-sm font-semibold uppercase tracking-widest text-accent">
            Highdalink
          </h2>
          <ul className="space-y-3 pt-4">
            {SITE_LINKS.map((link) => (
              <li key={link.to}>
                <Link to={link.to} className={linkClass}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="font-[family-name:var(--font-display)] text-sm font-semibold uppercase tracking-widest text-accent">
            Support
          </h2>
          <ul className="space-y-3 pt-4">
            <li>
              <a href="mailto:info@highdalink.com" className={linkClass}>
                info@highdalink.com
              </a>
            </li>
            <li>
              <Link to="/account" className={linkClass}>
                Reset password
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-sidebar-border">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-2 px-5 py-5 text-xs text-sidebar-foreground/50 sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; {year} Highdalink. All rights reserved.</p>
          <p>No PBNs, no link farms, no automation spam.</p>
        </div>
      </div>
    </footer>
  );
}

