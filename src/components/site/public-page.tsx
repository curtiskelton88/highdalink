import type { ReactNode } from "react";
import SiteFooter from "./site-footer.tsx";
import SiteHeader from "./site-header.tsx";

// Shared frame for public content pages (blog, legal)
export default function PublicPage({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}
