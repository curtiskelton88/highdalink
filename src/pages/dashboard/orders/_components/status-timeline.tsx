import { format } from "date-fns";
import { CheckCircle2, Circle, XCircle } from "lucide-react";
import { cn } from "@/lib/utils.ts";
import { ORDER_STATUS_LABELS, type OrderStatus } from "@/lib/packages.ts";
import type { Doc } from "@/convex/_generated/dataModel";

const ACTIVE_STATUSES: OrderStatus[] = [
  "submitted",
  "writer_assigned",
  "researching",
  "drafting",
  "published",
];

type TimelineEvent = Doc<"orderEvents">;

type StatusTimelineProps = {
  currentStatus: OrderStatus;
  events: TimelineEvent[];
};

export default function StatusTimeline({ currentStatus, events }: StatusTimelineProps) {
  const isCancelled = currentStatus === "cancelled";
  const currentIndex = ACTIVE_STATUSES.indexOf(
    isCancelled ? "submitted" : currentStatus,
  );

  // Build a map of status → first event for quick lookup
  const eventByStatus = new Map<OrderStatus, TimelineEvent>();
  for (const event of events) {
    if (!eventByStatus.has(event.status)) {
      eventByStatus.set(event.status, event);
    }
  }

  const steps = isCancelled
    ? [...ACTIVE_STATUSES.slice(0, 1), "cancelled" as const]
    : ACTIVE_STATUSES;

  return (
    <div>
      {steps.map((status, i) => {
        const isLast = i === steps.length - 1;
        const stepIndex = ACTIVE_STATUSES.indexOf(status as OrderStatus);
        const isDone = !isCancelled && stepIndex < currentIndex;
        const isCurrent = status === currentStatus;
        const isPending = !isDone && !isCurrent;
        const isCancelledStep = status === "cancelled";

        const event = eventByStatus.get(status as OrderStatus);

        return (
          <div key={status} className="flex gap-4">
            {/* Icon + connector */}
            <div className="flex flex-col items-center">
              <div
                className={cn(
                  "flex size-7 shrink-0 items-center justify-center rounded-full transition-colors",
                  isCancelledStep
                    ? "bg-destructive/10 text-destructive"
                    : isCurrent
                      ? "bg-accent text-accent-foreground"
                      : isDone
                        ? "bg-accent/25 text-accent-foreground"
                        : "bg-muted text-muted-foreground/40",
                )}
              >
                {isCancelledStep ? (
                  <XCircle className="size-3.5" />
                ) : isDone || isCurrent ? (
                  <CheckCircle2 className="size-3.5" />
                ) : (
                  <Circle className="size-3.5" />
                )}
              </div>
              {!isLast && (
                <div
                  className={cn(
                    "my-1 w-px",
                    isDone ? "bg-accent/40" : "bg-border",
                  )}
                  style={{ minHeight: "1.75rem" }}
                />
              )}
            </div>

            {/* Text */}
            <div className={cn("min-w-0 pb-5", isLast && "pb-0")}>
              <p
                className={cn(
                  "text-sm font-semibold leading-7",
                  isPending && !isCancelledStep && "text-muted-foreground/50",
                  isCancelledStep && "text-destructive",
                )}
              >
                {ORDER_STATUS_LABELS[status as OrderStatus]}
              </p>
              {event && (
                <p className="text-xs text-muted-foreground">
                  {format(new Date(event.occurredAt), "d MMM yyyy, h:mm a")}
                </p>
              )}
              {event?.note && (
                <p className="mt-1 text-sm text-muted-foreground">{event.note}</p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
