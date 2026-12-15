import type { ReactNode } from "react";
import PortalShell from "@/components/site/portal-shell.tsx";

// Shared frame for writer portal pages
export default function WriterShell({ children }: { children: ReactNode }) {
  return (
    <PortalShell role="writer" signedOutMessage="Sign in to access your writer portal.">
      {children}
    </PortalShell>
  );
}
