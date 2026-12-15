import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { ShieldAlert } from "lucide-react";
import PortalShell from "@/components/site/portal-shell.tsx";
import { Skeleton } from "@/components/ui/skeleton.tsx";
import { useIsAdmin } from "@/hooks/use-is-admin.ts";

function AdminGuard({ children }: { children: ReactNode }) {
  const { isAdmin, isLoading, user } = useIsAdmin();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoading && user !== undefined && !isAdmin) {
      void navigate("/dashboard");
    }
  }, [isAdmin, isLoading, user, navigate]);

  if (isLoading || user === undefined) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 py-20 text-muted-foreground">
        <ShieldAlert className="size-10" />
        <p className="text-sm">Admin access required</p>
      </div>
    );
  }

  return <>{children}</>;
}

export default function AdminShell({ children }: { children: ReactNode }) {
  return (
    <PortalShell role="admin" signedOutMessage="Sign in to access the admin console.">
      <AdminGuard>{children}</AdminGuard>
    </PortalShell>
  );
}
