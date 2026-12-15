import { Link, useParams } from "react-router-dom";
import { useQuery } from "convex/react";
import { format } from "date-fns";
import { ArrowLeft, ExternalLink, FileQuestion } from "lucide-react";
import { api } from "@/convex/_generated/api.js";
import { Button } from "@/components/ui/button.tsx";
import { Card } from "@/components/ui/card.tsx";
import { Badge } from "@/components/ui/badge.tsx";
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
import { getPackage } from "@/lib/packages.ts";
import { useIsAdmin } from "@/hooks/use-is-admin.ts";
import { DetailRow } from "@/pages/admin/orders/_components/order-panels.tsx";
import WriterShell from "../_components/writer-shell.tsx";

function BackLink() {
  return (
    <Button variant="ghost" size="sm" asChild className="-ml-3">
      <Link to="/writer" className="cursor-pointer">
        <ArrowLeft className="size-4" />
        My orders
      </Link>
    </Button>
  );
}

function NotAvailable() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <FileQuestion />
        </EmptyMedia>
        <EmptyTitle>Order not available</EmptyTitle>
        <EmptyDescription>
          This order doesn&apos;t exist or isn&apos;t assigned to you.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button size="sm" asChild>
          <Link to="/writer" className="cursor-pointer">Back to my orders</Link>
        </Button>
      </EmptyContent>
    </Empty>
  );
}

function WriterOrderDetail({ orderId }: { orderId: string }) {
  const { user } = useIsAdmin();
  const isWriter = user?.role === "writer";
  const data = useQuery(api.writer.getAssignedOrder, isWriter ? { orderId } : "skip");

  if (user !== undefined && !isWriter) return <NotAvailable />;
  if (data === undefined) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-72" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }
  if (data === null) return <NotAvailable />;

  const { order, placements } = data;
  const pkg = getPackage(order.packageKey);

  return (
    <div className="space-y-8">
      <div>
        <BackLink />
        <div className="flex flex-wrap items-center gap-4 pt-4">
          <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight">
            {order.companyName}
          </h1>
          <OrderStatusBadge status={order.status} />
        </div>
        <p className="pt-2 text-sm text-muted-foreground">
          {pkg.name} package &middot; submitted{" "}
          {format(new Date(order.submittedAt), "d MMM yyyy")}
        </p>
      </div>

      <Card className="gap-0 p-6">
        <h2 className="pb-2 font-[family-name:var(--font-display)] text-lg font-bold tracking-tight">
          Brief
        </h2>
        <div className="divide-y divide-border">
          <DetailRow label="Website" value={order.website} />
          <DetailRow label="Industry" value={order.industry} />
          <DetailRow label="What they sell" value={order.offerDescription} />
          <DetailRow label="Target audience" value={order.audience} />
          {order.competitors && <DetailRow label="Competitors" value={order.competitors} />}
          <DetailRow label="Target URLs" value={order.targetUrls.join("\n")} />
          <DetailRow label="Anchor keywords" value={order.anchorKeywords.join("\n")} />
          {order.notes && <DetailRow label="Notes" value={order.notes} />}
        </div>
      </Card>

      <div>
        <h2 className="pb-4 font-[family-name:var(--font-display)] text-xl font-bold tracking-tight">
          Placements
        </h2>
        {placements.length === 0 ? (
          <p className="text-sm text-muted-foreground">No placements published yet.</p>
        ) : (
          <div className="space-y-3">
            {placements.map((p) => (
              <div key={p._id} className="rounded-lg border border-border p-4">
                <a
                  href={p.articleUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-1.5 font-medium underline-offset-2 hover:underline"
                >
                  <span className="break-words">{p.articleTitle}</span>
                  <ExternalLink className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
                </a>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="text-sm text-muted-foreground">{p.publicationName}</span>
                  <Badge className="border-transparent bg-accent/30 font-mono text-xs text-accent-foreground">
                    DR {p.domainRating}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function WriterOrderPage() {
  const { orderId } = useParams<{ orderId: string }>();
  return (
    <WriterShell>
      {orderId ? <WriterOrderDetail orderId={orderId} /> : <NotAvailable />}
    </WriterShell>
  );
}
