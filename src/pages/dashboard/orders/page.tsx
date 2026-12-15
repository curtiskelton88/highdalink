import { Link, useParams } from "react-router-dom";
import { useQuery } from "convex/react";
import { format } from "date-fns";
import { ArrowLeft } from "lucide-react";
import { api } from "@/convex/_generated/api.js";
import type { Id } from "@/convex/_generated/dataModel";
import AppShell from "@/components/site/app-shell.tsx";
import OrderStatusBadge from "@/components/site/order-status-badge.tsx";
import LinkProgress from "@/components/site/link-progress.tsx";
import { Button } from "@/components/ui/button.tsx";
import { Card } from "@/components/ui/card.tsx";
import { Skeleton } from "@/components/ui/skeleton.tsx";
import { Separator } from "@/components/ui/separator.tsx";
import { getPackage } from "@/lib/packages.ts";
import StatusTimeline from "./_components/status-timeline.tsx";
import PlacementsList from "./_components/placements-list.tsx";

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid gap-1 py-4 sm:grid-cols-[200px_1fr] sm:gap-6">
      <p className="text-sm font-medium text-muted-foreground">{label}</p>
      <p className="text-sm break-words whitespace-pre-line">{value}</p>
    </div>
  );
}

function OrderDetail({ orderId }: { orderId: Id<"orders"> }) {
  const order = useQuery(api.orders.getMyOrder, { orderId });
  const events = useQuery(api.placements.listEventsForOrder, { orderId });
  const placements = useQuery(api.placements.listForOrder, { orderId });

  if (order === undefined || events === undefined || placements === undefined) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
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
          <Link to="/dashboard" className="cursor-pointer">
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
          {pkg.name} package
          {order.periodNumber ? ` · month ${order.periodNumber}` : ""} &middot; $
          {order.priceUsd.toLocaleString("en-US")} {pkg.cadence} &middot; submitted{" "}
          {format(new Date(order.submittedAt), "d MMM yyyy, h:mm a")}
        </p>
        {order.status !== "cancelled" && (
          <LinkProgress
            packageKey={order.packageKey}
            placementCount={placements.length}
            className="max-w-sm pt-4"
          />
        )}
      </div>

      {/* Two-column layout on large screens */}
      <div className="grid gap-8 lg:grid-cols-[1fr_300px] lg:items-start">
        {/* Left column: placements + brief */}
        <div className="space-y-8">
          {/* Live placements */}
          <div>
            <h2 className="font-[family-name:var(--font-display)] text-xl font-bold tracking-tight">
              Live placements
              {placements.length > 0 && (
                <span className="ml-2 font-mono text-sm font-normal text-muted-foreground">
                  {placements.length}
                </span>
              )}
            </h2>
            <div className="pt-4">
              <PlacementsList placements={placements} />
            </div>
          </div>

          {/* Order brief */}
          <Card className="gap-0 p-7">
            <h2 className="font-[family-name:var(--font-display)] text-lg font-bold tracking-tight">
              Order brief
            </h2>
            <div className="divide-y divide-border pt-2">
              <DetailRow label="Website" value={order.website} />
              <DetailRow label="Industry" value={order.industry} />
              <DetailRow label="Contact email" value={order.contactEmail} />
              <DetailRow label="What they sell" value={order.offerDescription} />
              <DetailRow label="Target audience" value={order.audience} />
              {order.competitors && (
                <DetailRow label="Competitors" value={order.competitors} />
              )}
              <DetailRow label="Target URLs" value={order.targetUrls.join("\n")} />
              <DetailRow
                label="Anchor keywords"
                value={order.anchorKeywords.join("\n")}
              />
              {order.notes && <DetailRow label="Notes" value={order.notes} />}
            </div>
            {order.status !== "published" && (
              <>
                <Separator className="my-6" />
                <p className="text-sm text-muted-foreground">
                  Live placement links and the full status timeline arrive here as
                  your campaign progresses.
                </p>
              </>
            )}
          </Card>
        </div>

        {/* Right column: status timeline */}
        <div className="lg:sticky lg:top-24">
          <Card className="gap-0 p-6">
            <h2 className="pb-6 font-[family-name:var(--font-display)] text-lg font-bold tracking-tight">
              Campaign status
            </h2>
            <StatusTimeline currentStatus={order.status} events={events} />
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function OrderDetailPage() {
  const { orderId } = useParams<{ orderId: string }>();

  return (
    <AppShell>
      {orderId ? (
        <OrderDetail orderId={orderId as Id<"orders">} />
      ) : (
        <p className="text-muted-foreground">Order not found.</p>
      )}
    </AppShell>
  );
}
