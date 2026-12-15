import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "convex/react";
import { useEffect } from "react";
import { format } from "date-fns";
import {
  CheckCircle2,
  Clock,
  PenLine,
  User,
} from "lucide-react";
import { api } from "@/convex/_generated/api.js";
import { Card } from "@/components/ui/card.tsx";
import { Badge } from "@/components/ui/badge.tsx";
import { Button } from "@/components/ui/button.tsx";
import { Skeleton } from "@/components/ui/skeleton.tsx";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty.tsx";
import OrderStatusBadge from "@/components/site/order-status-badge.tsx";
import { getPackage, type OrderStatus } from "@/lib/packages.ts";
import { useIsAdmin } from "@/hooks/use-is-admin.ts";
import WriterShell from "./_components/writer-shell.tsx";

const WRITER_KANBAN: { status: OrderStatus; label: string; icon: React.ElementType }[] = [
  { status: "writer_assigned", label: "Assigned", icon: User },
  { status: "researching", label: "Researching", icon: Clock },
  { status: "drafting", label: "Drafting", icon: PenLine },
  { status: "published", label: "Completed", icon: CheckCircle2 },
];

function WriterDashboardInner() {
  const { user, isLoading } = useIsAdmin();
  const navigate = useNavigate();
  // Only orders assigned to this writer; skip until we know the user is a writer
  const orders = useQuery(
    api.writer.listMyAssignedOrders,
    user?.role === "writer" ? {} : "skip",
  );

  // If user is not a writer, redirect appropriately
  useEffect(() => {
    if (!isLoading && user !== undefined) {
      if (user?.role === "admin") void navigate("/admin");
      else if (user?.role !== "writer") void navigate("/dashboard");
    }
  }, [user, isLoading, navigate]);

  if (isLoading || user === undefined) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  const writerOrders = orders ?? [];
  const activeOrders = writerOrders.filter(
    (o) =>
      o.status === "writer_assigned" ||
      o.status === "researching" ||
      o.status === "drafting",
  );
  const completedOrders = writerOrders.filter((o) => o.status === "published");
  const totalEarnings = completedOrders.length * 150; // illustrative per-placement earnings

  return (
    <div className="space-y-10">
      {/* Header */}
      <div>
        <p className="font-[family-name:var(--font-mono)] text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
          Writer Portal
        </p>
        <h1 className="pt-3 font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight md:text-4xl">
          Welcome back, {user?.name?.split(" ")[0] ?? "Writer"}
        </h1>
      </div>

      {/* Stats row */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="gap-0 p-5">
          <div className="flex items-center gap-3">
            <div className="grid size-9 place-items-center rounded-lg bg-accent/20 text-accent-foreground">
              <PenLine className="size-4" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Active projects</p>
              <p className="font-[family-name:var(--font-display)] text-2xl font-bold">
                {orders === undefined ? "—" : activeOrders.length}
              </p>
            </div>
          </div>
        </Card>
        <Card className="gap-0 p-5">
          <div className="flex items-center gap-3">
            <div className="grid size-9 place-items-center rounded-lg bg-accent/20 text-accent-foreground">
              <CheckCircle2 className="size-4" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Completed</p>
              <p className="font-[family-name:var(--font-display)] text-2xl font-bold">
                {orders === undefined ? "—" : completedOrders.length}
              </p>
            </div>
          </div>
        </Card>
        <Card className="gap-0 p-5">
          <div className="flex items-center gap-3">
            <div className="grid size-9 place-items-center rounded-lg bg-accent/20 text-accent-foreground">
              <span className="text-sm font-bold">$</span>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Est. Earnings</p>
              <p className="font-[family-name:var(--font-display)] text-2xl font-bold">
                ${totalEarnings.toLocaleString("en-US")}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Kanban board */}
      <div>
        <h2 className="pb-4 font-[family-name:var(--font-display)] text-xl font-bold tracking-tight">
          Project pipeline
        </h2>
        {orders === undefined ? (
          <div className="grid gap-4 md:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-40 w-full" />
            ))}
          </div>
        ) : (
          <div className="grid gap-3 md:grid-cols-4">
            {WRITER_KANBAN.map((col) => {
              const colOrders = writerOrders.filter(
                (o) => o.status === col.status,
              );
              return (
                <div
                  key={col.status}
                  className="rounded-xl border border-border bg-secondary/30"
                >
                  <div className="flex items-center justify-between border-b border-border px-3 py-2.5">
                    <div className="flex items-center gap-1.5">
                      <col.icon className="size-3.5 text-muted-foreground" />
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                        {col.label}
                      </p>
                    </div>
                    <span className="rounded-full bg-primary/10 px-2 py-0.5 font-mono text-xs font-bold text-primary">
                      {colOrders.length}
                    </span>
                  </div>
                  <div className="space-y-2 p-2">
                    {colOrders.length === 0 && (
                      <p className="py-4 text-center text-xs text-muted-foreground">
                        Empty
                      </p>
                    )}
                    {colOrders.map((order) => {
                      const pkg = getPackage(order.packageKey);
                      return (
                        <Link
                          key={order._id}
                          to={`/writer/orders/${order._id}`}
                          className="block cursor-pointer rounded-lg border border-border bg-card p-3 transition-shadow hover:shadow-sm"
                        >
                          <p className="truncate text-sm font-semibold">
                            {order.companyName}
                          </p>
                          <p className="truncate pt-0.5 text-xs text-muted-foreground">
                            {order.industry}
                          </p>
                          <div className="flex items-center justify-between pt-2">
                            <Badge
                              variant="secondary"
                              className="font-mono text-xs"
                            >
                              {pkg.name}
                            </Badge>
                            <span className="text-xs text-muted-foreground">
                              {format(
                                new Date(order.submittedAt),
                                "d MMM",
                              )}
                            </span>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* All assigned orders list */}
      <div>
        <h2 className="pb-4 font-[family-name:var(--font-display)] text-xl font-bold tracking-tight">
          My assigned orders
        </h2>
        {orders === undefined ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-20 w-full" />
            ))}
          </div>
        ) : writerOrders.length === 0 ? (
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <PenLine />
              </EmptyMedia>
              <EmptyTitle>No assigned orders yet</EmptyTitle>
              <EmptyDescription>
                When an admin assigns you an order, it will appear here.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <div className="space-y-3">
            {writerOrders.slice(0, 20).map((order) => {
              const pkg = getPackage(order.packageKey);
              return (
                <Card key={order._id} className="gap-0 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold">{order.companyName}</p>
                        <OrderStatusBadge status={order.status} />
                        <Badge variant="secondary" className="font-mono text-xs">
                          {pkg.name}
                        </Badge>
                      </div>
                      <p className="pt-1 text-xs text-muted-foreground">
                        {order.industry} · submitted{" "}
                        {format(new Date(order.submittedAt), "d MMM yyyy")}
                      </p>
                    </div>
                    <Button variant="secondary" size="sm" asChild>
                      <Link
                        to={`/writer/orders/${order._id}`}
                        className="cursor-pointer"
                      >
                        Open
                      </Link>
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default function WriterPage() {
  return (
    <WriterShell>
      <WriterDashboardInner />
    </WriterShell>
  );
}
