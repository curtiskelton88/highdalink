import { Link, useParams } from "react-router-dom";
import { useQuery } from "convex/react";
import { format } from "date-fns";
import { ArrowLeft } from "lucide-react";
import { api } from "@/convex/_generated/api.js";
import type { Id } from "@/convex/_generated/dataModel";
import { Button } from "@/components/ui/button.tsx";
import { Card } from "@/components/ui/card.tsx";
import { Skeleton } from "@/components/ui/skeleton.tsx";
import OrderStatusBadge from "@/components/site/order-status-badge.tsx";
import LinkProgress from "@/components/site/link-progress.tsx";
import { getPackage } from "@/lib/packages.ts";
import AdminShell from "../_components/admin-shell.tsx";
import { useIsAdmin } from "@/hooks/use-is-admin.ts";
import {
  StatusUpdatePanel,
  WriterAssignPanel,
  AddPlacementDialog,
  AdminPlacementsList,
  AdminEventsList,
  DetailRow,
  Separator,
} from "./_components/order-panels.tsx";

function AdminOrderDetail({ orderId }: { orderId: Id<"orders"> }) {
  const order = useQuery(api.admin.getOrder, { orderId });

  if (order === undefined) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-72" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  const pkg = getPackage(order.packageKey);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <Button variant="ghost" size="sm" asChild className="-ml-3">
          <Link to="/admin" className="cursor-pointer">
            <ArrowLeft className="size-4" />
            All orders
          </Link>
        </Button>
        <div className="flex flex-wrap items-center gap-4 pt-4">
          <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight">
            {order.companyName}
          </h1>
          <OrderStatusBadge status={order.status} />
        </div>
        <p className="pt-2 text-sm text-muted-foreground">
          {pkg.name}
          {order.periodNumber ? ` (month ${order.periodNumber})` : ""} &middot; ${order.priceUsd.toLocaleString("en-US")} {pkg.cadence} &middot;{" "}
          {order.customerName ?? "Unknown"} &middot; {order.customerEmail ?? "—"} &middot; submitted{" "}
          {format(new Date(order.submittedAt), "d MMM yyyy, h:mm a")}
        </p>
        {order.status !== "cancelled" && (
          <LinkProgress packageKey={order.packageKey} placementCount={order.placementCount} className="max-w-sm pt-4" />
        )}
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_320px] lg:items-start">
        {/* Left: placements + brief */}
        <div className="space-y-8">
          {/* Placements */}
          <div>
            <div className="flex items-center justify-between pb-4">
              <h2 className="font-[family-name:var(--font-display)] text-xl font-bold tracking-tight">
                Placements
              </h2>
              <AddPlacementDialog orderId={orderId} />
            </div>
            <AdminPlacementsList orderId={orderId} />
          </div>

          {/* Brief */}
          <Card className="gap-0 p-6">
            <h2 className="pb-2 font-[family-name:var(--font-display)] text-lg font-bold tracking-tight">
              Order brief
            </h2>
            <div className="divide-y divide-border">
              <DetailRow label="Website" value={order.website} />
              <DetailRow label="Industry" value={order.industry} />
              <DetailRow label="Contact email" value={order.contactEmail} />
              <DetailRow label="What they sell" value={order.offerDescription} />
              <DetailRow label="Target audience" value={order.audience} />
              {order.competitors && (
                <DetailRow label="Competitors" value={order.competitors} />
              )}
              <DetailRow label="Target URLs" value={order.targetUrls.join("\n")} />
              <DetailRow label="Anchor keywords" value={order.anchorKeywords.join("\n")} />
              {order.notes && <DetailRow label="Notes" value={order.notes} />}
            </div>
          </Card>
        </div>

        {/* Right: status + timeline */}
        <div className="space-y-6 lg:sticky lg:top-24">
          <WriterAssignPanel orderId={orderId} writerId={order.writerId} />
          <StatusUpdatePanel orderId={orderId} currentStatus={order.status} />

          <Card className="gap-0 p-6">
            <h3 className="pb-4 font-[family-name:var(--font-display)] font-bold tracking-tight">
              Timeline
            </h3>
            <AdminEventsList orderId={orderId} />
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function AdminOrderDetailPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const { isAdmin } = useIsAdmin();
  return (
    <AdminShell>
      {isAdmin && orderId ? (
        <AdminOrderDetail orderId={orderId as Id<"orders">} />
      ) : null}
    </AdminShell>
  );
}
