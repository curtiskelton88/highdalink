import { Link } from "react-router-dom";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api.js";
import { ArrowUpRight, FilePlus2, Link2 } from "lucide-react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button.tsx";
import { Card } from "@/components/ui/card.tsx";
import { Skeleton } from "@/components/ui/skeleton.tsx";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty.tsx";
import OrderStatusBadge from "@/components/site/order-status-badge.tsx";
import LinkProgress from "@/components/site/link-progress.tsx";
import { getPackage } from "@/lib/packages.ts";

export default function OrdersList() {
  const orders = useQuery(api.orders.listMyOrders, {});

  if (orders === undefined) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-28 w-full" />
        ))}
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <FilePlus2 />
          </EmptyMedia>
          <EmptyTitle>No orders yet</EmptyTitle>
          <EmptyDescription>
            Start your first campaign and we will place your links on 90+ DA/DR
            publications.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button size="sm" asChild>
            <Link to="/dashboard/new" className="cursor-pointer">
              Start an order
            </Link>
          </Button>
        </EmptyContent>
      </Empty>
    );
  }

  return (
    <div className="space-y-4">
      {orders.map((order) => {
        const pkg = getPackage(order.packageKey);
        return (
          <Card key={order._id} className="gap-0 p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-3">
                  <h3 className="truncate font-[family-name:var(--font-display)] text-lg font-bold tracking-tight">
                    {order.companyName}
                  </h3>
                  <OrderStatusBadge status={order.status} />
                </div>
                <p className="truncate pt-1 text-sm text-muted-foreground">
                  {pkg.name} package
                  {order.periodNumber ? ` · month ${order.periodNumber}` : ""} &middot; $
                  {order.priceUsd.toLocaleString("en-US")} &middot; ordered{" "}
                  {format(new Date(order.submittedAt), "d MMM yyyy, h:mm a")}
                </p>
                {order.status !== "cancelled" && (
                  <LinkProgress
                    packageKey={order.packageKey}
                    placementCount={order.placementCount}
                    className="max-w-xs pt-3"
                  />
                )}
                <div className="flex flex-wrap gap-2 pt-4">
                  {order.anchorKeywords.slice(0, 4).map((anchor) => (
                    <span
                      key={anchor}
                      className="rounded-full bg-secondary px-3 py-1 font-[family-name:var(--font-mono)] text-xs text-secondary-foreground"
                    >
                      {anchor}
                    </span>
                  ))}
                </div>
                <p className="flex items-center gap-2 pt-3 text-xs text-muted-foreground">
                  <Link2 className="size-3.5 shrink-0" />
                  <span className="truncate">{order.targetUrls.join(", ")}</span>
                </p>
              </div>
              <Button variant="secondary" size="sm" asChild>
                <Link
                  to={`/dashboard/orders/${order._id}`}
                  className="cursor-pointer"
                >
                  View order
                  <ArrowUpRight className="size-4" />
                </Link>
              </Button>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
