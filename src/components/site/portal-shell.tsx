import type { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { Authenticated, AuthLoading, Unauthenticated } from "convex/react";
import { LockKeyhole } from "lucide-react";
import Logo from "./logo.tsx";
import AccountMenu from "./account-menu.tsx";
import PortalFooter from "./portal-footer.tsx";
import { SignInButton } from "@/components/ui/signin.tsx";
import { Skeleton } from "@/components/ui/skeleton.tsx";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty.tsx";
import { PORTAL_NAV, ROLE_BADGE, type PortalRole } from "@/lib/portal-nav.ts";
import { cn } from "@/lib/utils.ts";

type PortalShellProps = {
  role: PortalRole;
  children: ReactNode;
  signedOutMessage?: string;
};

function isActive(pathname: string, to: string): boolean {
  return pathname === to;
}

// Shared frame for client, writer and admin dashboards: header nav, auth states and footer
export default function PortalShell({
  role,
  children,
  signedOutMessage = "Your campaigns, orders and live placements live here.",
}: PortalShellProps) {
  const { pathname } = useLocation();
  const nav = PORTAL_NAV[role];
  const badge = ROLE_BADGE[role];

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-5">
          <div className="flex min-w-0 items-center gap-6">
            <div className="flex items-center gap-3">
              <Logo variant="portal" />
              <span
                className={cn(
                  "hidden rounded-md px-2 py-0.5 font-mono text-xs font-semibold sm:block",
                  badge.className,
                )}
              >
                {badge.label}
              </span>
            </div>
            <Authenticated>
              <nav className="hidden items-center gap-1 md:flex">
                {nav.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={cn(
                      "cursor-pointer rounded-md px-3 py-2 text-sm font-medium transition-colors",
                      isActive(pathname, item.to)
                        ? "bg-secondary text-foreground"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
            </Authenticated>
          </div>
          <AuthLoading>
            <Skeleton className="size-9 rounded-full" />
          </AuthLoading>
          <Unauthenticated>
            <SignInButton variant="ghost" size="sm" showIcon={false} />
          </Unauthenticated>
          <Authenticated>
            <AccountMenu />
          </Authenticated>
        </div>
        <Authenticated>
          <nav className="flex overflow-x-auto border-t border-border/60 md:hidden">
            {nav.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "flex min-w-[88px] flex-1 cursor-pointer flex-col items-center justify-center gap-1 py-2.5 text-xs font-medium",
                  isActive(pathname, item.to) ? "text-foreground" : "text-muted-foreground",
                )}
              >
                <item.icon className="size-4" />
                {item.label}
              </Link>
            ))}
          </nav>
        </Authenticated>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-10">
        <AuthLoading>
          <div className="space-y-4">
            <Skeleton className="h-10 w-64" />
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-28 w-full" />
          </div>
        </AuthLoading>
        <Unauthenticated>
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <LockKeyhole />
              </EmptyMedia>
              <EmptyTitle>Sign in to continue</EmptyTitle>
              <EmptyDescription>{signedOutMessage}</EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <SignInButton size="sm" showIcon={false} />
            </EmptyContent>
          </Empty>
        </Unauthenticated>
        <Authenticated>{children}</Authenticated>
      </main>

      <PortalFooter navItems={nav} />
    </div>
  );
}

