import { Link } from "react-router-dom";
import { KeyRound, LayoutDashboard, LogOut, ShieldCheck, User } from "lucide-react";
import { useAuth } from "@/hooks/use-auth.ts";
import { useIsAdmin } from "@/hooks/use-is-admin.ts";
import { Avatar, AvatarFallback } from "@/components/ui/avatar.tsx";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu.tsx";
import { ROLE_BADGE, ROLE_HOME, toPortalRole } from "@/lib/portal-nav.ts";
import { cn } from "@/lib/utils.ts";

function initials(name?: string, email?: string): string {
  const source = name?.trim() || email || "?";
  return source
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

export default function AccountMenu() {
  const { signout } = useAuth();
  const { user } = useIsAdmin();
  const role = toPortalRole(user?.role);
  const badge = ROLE_BADGE[role];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="cursor-pointer rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring"
        aria-label="Open account menu"
      >
        <Avatar className="size-9">
          <AvatarFallback className="bg-accent text-sm font-semibold text-accent-foreground">
            {initials(user?.name, user?.email)}
          </AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="truncate font-semibold">{user?.name ?? "Your account"}</span>
            <span className={cn("rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold", badge.className)}>
              {badge.label}
            </span>
          </div>
          <p className="truncate text-xs font-normal text-muted-foreground">{user?.email ?? ""}</p>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild className="cursor-pointer">
          <Link to={ROLE_HOME[role]}>
            <LayoutDashboard className="size-4" />
            My dashboard
          </Link>
        </DropdownMenuItem>
        {role === "admin" && (
          <>
            <DropdownMenuItem asChild className="cursor-pointer">
              <Link to="/admin/users">
                <ShieldCheck className="size-4" />
                Manage all accounts
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild className="cursor-pointer">
              <Link to="/dashboard">
                <User className="size-4" />
                Client view
              </Link>
            </DropdownMenuItem>
          </>
        )}
        <DropdownMenuItem asChild className="cursor-pointer">
          <Link to="/account">
            <KeyRound className="size-4" />
            Account and password
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="cursor-pointer" onSelect={() => void signout()}>
          <LogOut className="size-4" />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
