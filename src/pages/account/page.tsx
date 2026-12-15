import { ExternalLink, KeyRound, LogOut, Mail, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import AppShell from "@/components/site/app-shell.tsx";
import { Button } from "@/components/ui/button.tsx";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card.tsx";
import { Skeleton } from "@/components/ui/skeleton.tsx";
import { useAuth } from "@/hooks/use-auth.ts";
import { useIsAdmin } from "@/hooks/use-is-admin.ts";
import { ROLE_BADGE, authPortalSettingsUrl, toPortalRole } from "@/lib/portal-nav.ts";
import { cn } from "@/lib/utils.ts";

const RESET_STEPS = [
  "Click Sign out and reset below.",
  "On the sign-in screen, enter your email and click Forgot password?",
  "Open the reset link we email you and choose a new password.",
] as const;

function AccountInner() {
  const { user } = useIsAdmin();
  const { signout } = useAuth();

  if (user === undefined) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  const role = toPortalRole(user?.role);
  const badge = ROLE_BADGE[role];

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle className="flex flex-wrap items-center gap-2 font-[family-name:var(--font-display)]">
            {user?.name ?? "Your account"}
            <span className={cn("rounded px-2 py-0.5 font-mono text-xs font-semibold", badge.className)}>
              {badge.label}
            </span>
          </CardTitle>
          <CardDescription className="break-all">{user?.email ?? "No email on file"}</CardDescription>
        </CardHeader>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <KeyRound className="size-4" />
            Change password
          </CardTitle>
          <CardDescription>
            Open your secure account settings to change your password, or to email yourself a link to set one.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild>
            <a href={authPortalSettingsUrl()} target="_blank" rel="noreferrer" className="cursor-pointer">
              Open account settings
              <ExternalLink className="size-4" />
            </a>
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Mail className="size-4" />
            Reset password by email
          </CardTitle>
          <CardDescription>Forgot your password? Get a reset link sent to your inbox.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <ol className="list-decimal space-y-1.5 pl-5 text-sm text-muted-foreground">
            {RESET_STEPS.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <Button variant="secondary" onClick={() => void signout()}>
            <LogOut className="size-4" />
            Sign out and reset
          </Button>
        </CardContent>
      </Card>

      {role === "admin" && (
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ShieldCheck className="size-4" />
              Admin: manage all accounts
            </CardTitle>
            <CardDescription>
              Change any account's role (client, writer or admin) and see every user from the Users page.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link to="/admin/users" className="cursor-pointer">
                Go to Users
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default function AccountPage() {
  return (
    <AppShell>
      <div className="pb-8">
        <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
          Account
        </p>
        <h1 className="pt-3 font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight md:text-4xl">
          Profile and security
        </h1>
      </div>
      <AccountInner />
    </AppShell>
  );
}
