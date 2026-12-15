import {
  KeyRound,
  LayoutDashboard,
  LayoutList,
  Newspaper,
  PenLine,
  Plus,
  User,
  Users,
  type LucideIcon,
} from "lucide-react";

export type PortalRole = "admin" | "writer" | "user";

export type PortalNavItem = { label: string; to: string; icon: LucideIcon };

const ACCOUNT_ITEM: PortalNavItem = { label: "Account", to: "/account", icon: KeyRound };

// Navigation shown in the header and footer for each signed-in role
export const PORTAL_NAV: Record<PortalRole, PortalNavItem[]> = {
  user: [
    { label: "Orders", to: "/dashboard", icon: LayoutDashboard },
    { label: "New order", to: "/dashboard/new", icon: Plus },
    ACCOUNT_ITEM,
  ],
  writer: [
    { label: "Assignments", to: "/writer", icon: PenLine },
    ACCOUNT_ITEM,
  ],
  admin: [
    { label: "Dashboard", to: "/admin", icon: LayoutDashboard },
    { label: "Orders", to: "/admin/orders", icon: LayoutList },
    { label: "Users", to: "/admin/users", icon: Users },
    { label: "Blog", to: "/admin/blog", icon: Newspaper },
    { label: "Client view", to: "/dashboard", icon: User },
    ACCOUNT_ITEM,
  ],
};

export const ROLE_BADGE: Record<PortalRole, { label: string; className: string }> = {
  user: { label: "Client", className: "bg-secondary text-secondary-foreground" },
  writer: { label: "Writer", className: "bg-primary/10 text-primary" },
  admin: { label: "Admin", className: "bg-destructive/10 text-destructive" },
};

// Home route for each role, used by the account menu
export const ROLE_HOME: Record<PortalRole, string> = {
  user: "/dashboard",
  writer: "/writer",
  admin: "/admin",
};

export function toPortalRole(role: PortalRole | undefined): PortalRole {
  return role ?? "user";
}

// Account settings route inside the app
export function authPortalSettingsUrl(): string {
  return "/account";
}
