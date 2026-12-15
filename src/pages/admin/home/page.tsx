import { Link } from "react-router-dom";
import { useQuery } from "convex/react";
import { format } from "date-fns";
import {
  ArrowUpRight,
  DollarSign,
  LayoutList,
  PenLine,
  ShoppingCart,
  Users,
} from "lucide-react";
import { api } from "@/convex/_generated/api.js";
import { Card } from "@/components/ui/card.tsx";
import { Badge } from "@/components/ui/badge.tsx";
import { Button } from "@/components/ui/button.tsx";
import { Skeleton } from "@/components/ui/skeleton.tsx";
import OrderStatusBadge from "@/components/site/order-status-badge.tsx";
import { getPackage, ORDER_STATUS_LABELS, type OrderStatus } from "@/lib/packages.ts";
import AdminShell from "../_components/admin-shell.tsx";
import { useIsAdmin } from "@/hooks/use-is-admin.ts";
import CheckoutProblems from "./_components/checkout-problems.tsx";

const KANBAN_COLS: { status: OrderStatus; label: string }[] = [
  { status: "submitted", label: "Submitted" },
  { status: "writer_assigned", label: "Writer Assigned" },
  { status: "researching", label: "Researching" },
  { status: "drafting", label: "Drafting" },
  { status: "published", label: "Published" },
];

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  sub?: string;
}) {
  return (
    <Card className="gap-0 p-5">
      <div className="flex items-center justify-between pb-3">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <div className="grid size-8 place-items-center rounded-lg bg-accent/20 text-accent-foreground">
          <Icon className="size-4" />
        </div>
      </div>
      <p className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight">
        {value}
      </p>
      {sub && <p className="pt-1 text-xs text-muted-foreground">{sub}</p>}
    </Card>
  );
}

function AdminHomeInner() {
  const stats = useQuery(api.admin.getAdminStats);
  const orders = useQuery(api.admin.listAllOrders);

  const activeOrders = orders?.filter(
    (o) => o.status !== "published" && o.status !== "cancelled",
  );

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-[family-name:var(--font-mono)] text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
            Admin Console
          </p>
          <h1 className="pt-3 font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight md:text-4xl">
            Dashboard
          </h1>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" asChild>
            <Link to="/admin/orders" className="cursor-pointer">
              <LayoutList className="size-4" />
              All orders
            </Link>
          </Button>
          <Button variant="secondary" size="sm" asChild>
            <Link to="/admin/users" className="cursor-pointer">
              <Users className="size-4" />
              Users
            </Link>
          </Button>
        </div>
      </div>

      {/* Stats */}
      {stats === undefined ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 w-full" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            icon={DollarSign}
            label="Total Revenue"
            value={`$${stats.totalRevenue.toLocaleString("en-US")}`}
            sub={`${stats.totalOrders} orders total`}
          />
          <StatCard
            icon={ShoppingCart}
            label="Active Campaigns"
            value={String(
              (stats.byStatus["submitted"] ?? 0) +
                (stats.byStatus["writer_assigned"] ?? 0) +
                (stats.byStatus["researching"] ?? 0) +
                (stats.byStatus["drafting"] ?? 0),
            )}
            sub="In progress right now"
          />
          <StatCard
            icon={Users}
            label="Total Users"
            value={String(stats.totalUsers)}
            sub={`${stats.writers} writers · ${stats.clients} clients`}
          />
          <StatCard
            icon={PenLine}
            label="Live links"
            value={String(stats.liveLinks)}
            sub={`${stats.byStatus["published"] ?? 0} orders fully delivered`}
          />
        </div>
      )}

      <CheckoutProblems />

      {/* Kanban Pipeline */}
      <div>
        <h2 className="pb-4 font-[family-name:var(--font-display)] text-xl font-bold tracking-tight">
          Active pipeline
        </h2>
        {orders === undefined ? (
          <div className="grid gap-4 md:grid-cols-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-48 w-full" />
            ))}
          </div>
        ) : (
          <div className="grid gap-3 md:grid-cols-5">
            {KANBAN_COLS.map((col) => {
              const colOrders = (activeOrders ?? []).filter(
                (o) => o.status === col.status,
              );
              return (
                <div key={col.status} className="rounded-xl border border-border bg-secondary/30">
                  <div className="flex items-center justify-between border-b border-border px-3 py-2.5">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                      {col.label}
                    </p>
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
                          to={`/admin/orders/${order._id}`}
                          className="block cursor-pointer rounded-lg border border-border bg-card p-3 transition-shadow hover:shadow-sm"
                        >
                          <p className="truncate text-sm font-semibold">
                            {order.companyName}
                          </p>
                          <p className="truncate pt-0.5 text-xs text-muted-foreground">
                            {order.customerName ?? "—"}
                          </p>
                          <div className="flex items-center justify-between pt-2">
                            <Badge
                              variant="secondary"
                              className="font-mono text-xs"
                            >
                              {pkg.name}
                            </Badge>
                            <span className="font-mono text-xs font-bold text-foreground">
                              ${order.priceUsd.toLocaleString("en-US")}
                            </span>
                          </div>
                          <p className="pt-1 text-xs text-muted-foreground">
                            {format(new Date(order.submittedAt), "d MMM")} · {Math.min(order.placementCount ?? 0, pkg.links)}/{pkg.links} links
                          </p>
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

      {/* Recent orders table */}
      <div>
        <div className="flex items-center justify-between pb-4">
          <h2 className="font-[family-name:var(--font-display)] text-xl font-bold tracking-tight">
            Recent orders
          </h2>
          <Button variant="ghost" size="sm" asChild>
            <Link to="/admin/orders" className="cursor-pointer text-muted-foreground hover:text-foreground">
              View all
              <ArrowUpRight className="size-4" />
            </Link>
          </Button>
        </div>
        {orders === undefined ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-border">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-secondary/40">
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Campaign
                  </th>
                  <th className="hidden px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground md:table-cell">
                    Client
                  </th>
                  <th className="hidden px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground sm:table-cell">
                    Status
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Value
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {orders.slice(0, 8).map((order) => (
                  <tr
                    key={order._id}
                    className="cursor-pointer transition-colors hover:bg-secondary/30"
                    onClick={() =>
                      (window.location.href = `/admin/orders/${order._id}`)
                    }
                  >
                    <td className="px-4 py-3">
                      <p className="font-medium">{order.companyName}</p>
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(order.submittedAt), "d MMM yyyy")}
                      </p>
                    </td>
                    <td className="hidden px-4 py-3 text-muted-foreground md:table-cell">
                      {order.customerName ?? "—"}
                    </td>
                    <td className="hidden px-4 py-3 sm:table-cell">
                      <OrderStatusBadge status={order.status} />
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-bold">
                      ${order.priceUsd.toLocaleString("en-US")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default function AdminHomePage() {
  const { isAdmin } = useIsAdmin();
  return (
    <AdminShell>
      {isAdmin && <AdminHomeInner />}
    </AdminShell>
  );
}
