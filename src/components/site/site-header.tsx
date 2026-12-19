import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Link } from "react-router-dom";
import { Authenticated, AuthLoading, Unauthenticated } from "convex/react";
import { Button } from "@/components/ui/button.tsx";
import { Skeleton } from "@/components/ui/skeleton.tsx";
import { SignInButton } from "@/components/ui/signin.tsx";
import Logo from "./logo.tsx";
import AccountMenu from "./account-menu.tsx";

// "/#..." anchors work from every page, not just the homepage
const NAV_LINKS = [
  { label: "How it works", href: "/#how-it-works" },
  { label: "Placements", href: "/#placements" },
  { label: "Pricing", href: "/#pricing" },
  { label: "Why Choose Us", href: "/why-choose-us" },
  { label: "FAQ", href: "/#faq" },
] as const;

export default function SiteHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-5">
        <Logo variant="header" />

        <nav className="hidden items-center gap-8 md:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              to={link.href}
              className="cursor-pointer text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <AuthLoading>
            <Skeleton className="h-9 w-40" />
          </AuthLoading>
          <Unauthenticated>
            <SignInButton variant="ghost" size="sm" showIcon={false} />
            <Button size="sm" asChild>
              <Link to="/dashboard/new" className="cursor-pointer">
                Start a campaign
              </Link>
            </Button>
          </Unauthenticated>
          <Authenticated>
            <Button size="sm" asChild>
              <Link to="/dashboard" className="cursor-pointer">
                Dashboard
              </Link>
            </Button>
            <AccountMenu />
          </Authenticated>
        </div>

        <button
          type="button"
          aria-label="Toggle menu"
          className="cursor-pointer md:hidden"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-border/60 bg-background px-5 py-4 md:hidden">
          <div className="flex flex-col gap-4">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                onClick={() => setOpen(false)}
                className="cursor-pointer text-sm font-medium text-muted-foreground"
              >
                {link.label}
              </Link>
            ))}
            <div className="flex flex-col gap-2 pt-2">
              <SignInButton variant="secondary" size="sm" showIcon={false} />
              <Button size="sm" asChild>
                <Link
                  to="/dashboard/new"
                  onClick={() => setOpen(false)}
                  className="cursor-pointer"
                >
                  Start a campaign
                </Link>
              </Button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

