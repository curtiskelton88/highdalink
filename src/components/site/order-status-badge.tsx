import { Badge } from "@/components/ui/badge.tsx";
import { ORDER_STATUS_LABELS, type OrderStatus } from "@/lib/packages.ts";
import { cn } from "@/lib/utils.ts";

const STATUS_STYLES: Record<OrderStatus, string> = {
  submitted: "bg-secondary text-secondary-foreground",
  writer_assigned: "bg-chart-3/15 text-foreground",
  researching: "bg-chart-4/20 text-foreground",
  drafting: "bg-chart-5/15 text-foreground",
  published: "bg-accent text-accent-foreground",
  cancelled: "bg-destructive/15 text-foreground",
};

export default function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <Badge
      className={cn("border-transparent font-medium", STATUS_STYLES[status])}
    >
      {ORDER_STATUS_LABELS[status]}
    </Badge>
  );
}
