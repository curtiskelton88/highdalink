import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "convex/react";
import { format } from "date-fns";
import { ArrowUpRight, Search } from "lucide-react";
import { api } from "@/convex/_generated/api.js";
import { Input } from "@/components/ui/input.tsx";
import { Badge } from "@/components/ui/badge.tsx";
import { Skeleton } from "@/components/ui/skeleton.tsx";
import { Button } from "@/components/ui/button.tsx";
import { Card } from "@/components/ui/card.tsx";
import OrderStatusBadge from "@/components/site/order-status-badge.tsx";
import { getPackage } from "@/lib/packages.ts";
import { ORDER_STATUS_LABELS, type OrderStatus } from "@/lib/packages.ts";
import AdminShell from "./_components/admin-shell.tsx";
import { useIsAdmin } from "@/hooks/use-is-admin.ts";

const STATUS_FILTERS: Array<{ label: string; value: OrderStatus | "all" }> = [
  { label: "All", value: "all" },
  { label: ORDER_STATUS_LABELS.submitted, value: "submitted" },
  { label: ORDER_STATUS_LABELS.writer_assigned, value: "writer_assigned" },
  { label: ORDER_STATUS_LABELS.researching, value: "researching" },
  { label: ORDER_STATUS_LABELS.drafting, value: "drafting" },
  { label: ORDER_STATUS_LABELS.published, value: "published" },
  { label: ORDER_STATUS_LABELS.cancelled, value: "cancelled" },
];

// Inner component — only rendered when authenticated + admin
function AdminOrdersInner() {
  const orders = useQuery(api.admin.listAllOrders);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "all">("all");

  const filtered = orders?.filter((o) => {
    const matchesStatus = statusFilter === "all" || o.status === statusFilter;
    const q = search.toLowerCase();
    const matchesSearch =
      !q ||
      o.companyName.toLowerCase().includes(q) ||
      o.website.toLowerCase().includes(q) ||
      (o.customerName ?? "").toLowerCase().includes(q) ||
      (o.customerEmail ?? "").toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  return (
    <>
      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 pb-6">
        <div className="relative max-w-xs flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Search company, customer…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {STATUS_FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setStatusFilter(f.value)}
              className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                statusFilter === f.value
                  ? "border-transparent bg-primary text-primary-foreground"
                  : "border-border text-muted-foreground hover:text-foreground"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {orders === undefined ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      ) : filtered?.length === 0 ? (
        <p className="py-10 text-center text-sm text-muted-foreground">
          No orders match your filters.
        </p>
      ) : (
        <div className="space-y-3">
          {filtered?.map((order) => {
            const pkg = getPackage(order.packageKey);
            return (
              <Card key={order._id} className="gap-0 p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-[family-name:var(--font-display)] font-bold">
                        {order.companyName}
                      </h3>
                      <OrderStatusBadge status={order.status} />
                      <Badge variant="secondary" className="font-mono text-xs">
                        {pkg.name}
                      </Badge>
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-0.5 pt-1.5 text-xs text-muted-foreground">
                      <span>{order.customerName ?? "—"}</span>
                      <span>{order.customerEmail ?? "—"}</span>
                      <span>
                        {format(new Date(order.submittedAt), "d MMM yyyy")}
                      </span>
                      <span className="font-medium text-foreground">
                        ${order.priceUsd.toLocaleString("en-US")}
                      </span>
                    </div>
                  </div>
                  <Button variant="secondary" size="sm" asChild>
                    <Link
                      to={`/admin/orders/${order._id}`}
                      className="cursor-pointer"
                    >
                      Manage
                      <ArrowUpRight className="size-4" />
                    </Link>
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </>
  );
}

export default function AdminOrdersPage() {
  const { isAdmin } = useIsAdmin();
  return (
    <AdminShell>
      <div className="pb-8">
        <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
          Admin Console
        </p>
        <h1 className="pt-3 font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight md:text-4xl">
          All orders
        </h1>
      </div>
      {isAdmin && <AdminOrdersInner />}
    </AdminShell>
  );
}
