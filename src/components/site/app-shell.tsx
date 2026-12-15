import type { ReactNode } from "react";
import PortalShell from "./portal-shell.tsx";
import { useIsAdmin } from "@/hooks/use-is-admin.ts";
import { toPortalRole } from "@/lib/portal-nav.ts";

// Client dashboard frame. Shows the signed-in user's own role nav (admins keep admin links).
export default function AppShell({ children }: { children: ReactNode }) {
  const { user } = useIsAdmin();
  return <PortalShell role={toPortalRole(user?.role)}>{children}</PortalShell>;
}
