import { useQuery, useMutation } from "convex/react";
import { toast } from "sonner";
import { ConvexError } from "convex/values";
import { format } from "date-fns";
import { ShieldCheck, PenLine, User } from "lucide-react";
import { api } from "@/convex/_generated/api.js";
import type { Id } from "@/convex/_generated/dataModel";
import { Badge } from "@/components/ui/badge.tsx";
import { Card } from "@/components/ui/card.tsx";
import { Skeleton } from "@/components/ui/skeleton.tsx";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select.tsx";
import AdminShellLayout from "../_components/admin-shell.tsx";
import { useIsAdmin } from "@/hooks/use-is-admin.ts";

type Role = "admin" | "writer" | "user";

const ROLE_CONFIG: Record<
  Role,
  { label: string; icon: React.ReactNode; badgeClass: string }
> = {
  admin: {
    label: "Admin",
    icon: <ShieldCheck className="size-4 text-accent-foreground" />,
    badgeClass:
      "bg-accent/30 text-accent-foreground border-transparent text-xs",
  },
  writer: {
    label: "Writer",
    icon: <PenLine className="size-4 text-primary" />,
    badgeClass: "bg-primary/10 text-primary border-transparent text-xs",
  },
  user: {
    label: "User",
    icon: <User className="size-4 text-muted-foreground" />,
    badgeClass:
      "bg-secondary text-secondary-foreground border-transparent text-xs",
  },
};

function AdminUsersInner() {
  const users = useQuery(api.admin.listUsers);
  const setRole = useMutation(api.admin.setUserRole);

  const handleRoleChange = async (userId: Id<"users">, role: Role) => {
    try {
      await setRole({ userId, role });
      toast.success(`Role updated to ${role}`);
    } catch (err) {
      if (err instanceof ConvexError) {
        const { message } = err.data as { message: string };
        toast.error(message);
      } else {
        toast.error("Failed to update role");
      }
    }
  };

  if (users === undefined) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-16 w-full" />
        ))}
      </div>
    );
  }

  if (users.length === 0) {
    return (
      <p className="py-10 text-center text-sm text-muted-foreground">
        No users yet.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {users.map((user) => {
        const role: Role = (user.role as Role) ?? "user";
        const cfg = ROLE_CONFIG[role];
        return (
          <Card key={user._id} className="gap-0 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary">
                  {cfg.icon}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="truncate font-medium">
                      {user.name ?? "Unnamed user"}
                    </p>
                    <Badge className={cfg.badgeClass}>{cfg.label}</Badge>
                  </div>
                  <p className="truncate text-xs text-muted-foreground">
                    {user.email ?? "—"} &middot; joined{" "}
                    {format(new Date(user._creationTime), "d MMM yyyy")}
                  </p>
                </div>
              </div>
              <Select
                value={role}
                onValueChange={(val) =>
                  void handleRoleChange(user._id, val as Role)
                }
              >
                <SelectTrigger className="w-32 cursor-pointer text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin" className="text-xs">
                    Admin
                  </SelectItem>
                  <SelectItem value="writer" className="text-xs">
                    Writer
                  </SelectItem>
                  <SelectItem value="user" className="text-xs">
                    User
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </Card>
        );
      })}
    </div>
  );
}

export default function AdminUsersPage() {
  const { isAdmin } = useIsAdmin();
  return (
    <AdminShellLayout>
      <div className="pb-8">
        <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
          Admin Console
        </p>
        <h1 className="pt-3 font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight md:text-4xl">
          Users
        </h1>
      </div>
      {isAdmin && <AdminUsersInner />}
    </AdminShellLayout>
  );
}
