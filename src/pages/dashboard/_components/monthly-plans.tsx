import { useState } from "react";
import { Link } from "react-router-dom";
import { useAction, useQuery } from "convex/react";
import { ConvexError } from "convex/values";
import { format } from "date-fns";
import { toast } from "sonner";
import { Repeat } from "lucide-react";
import { api } from "@/convex/_generated/api.js";
import type { Id } from "@/convex/_generated/dataModel.d.ts";
import { Button } from "@/components/ui/button.tsx";
import { Card } from "@/components/ui/card.tsx";
import { Badge } from "@/components/ui/badge.tsx";
import { Spinner } from "@/components/ui/spinner.tsx";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog.tsx";
import { getPackage } from "@/lib/packages.ts";

const STATUS_LABELS = {
  active: { label: "Active", variant: "default" },
  payment_issue: { label: "Payment issue", variant: "destructive" },
  cancelled: { label: "Cancelled", variant: "secondary" },
} as const;

export default function MonthlyPlans() {
  const plans = useQuery(api.subscriptions.listMine, {});
  const cancel = useAction(api.payments.cancelMySubscription);
  const [confirmId, setConfirmId] = useState<Id<"subscriptions"> | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);

  // Hide the section entirely for clients without monthly plans
  if (!plans || plans.length === 0) return null;

  const handleCancel = async () => {
    if (!confirmId) return;
    setIsCancelling(true);
    try {
      await cancel({ subscriptionId: confirmId });
      toast.success("Plan cancelled. You will not be charged again.");
      setConfirmId(null);
    } catch (error) {
      const message =
        error instanceof ConvexError && typeof error.data?.message === "string"
          ? error.data.message
          : "Could not cancel the plan. Please try again.";
      toast.error(message);
    } finally {
      setIsCancelling(false);
    }
  };

  return (
    <div>
      <h2 className="pb-4 font-[family-name:var(--font-display)] text-lg font-bold tracking-tight">Monthly plans</h2>
      <div className="grid gap-4 md:grid-cols-2">
        {plans.map((plan) => {
          const pkg = getPackage(plan.packageKey);
          const status = STATUS_LABELS[plan.status];
          return (
            <Card key={plan._id} className="gap-0 p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="grid size-9 shrink-0 place-items-center rounded-lg bg-accent/20 text-accent-foreground">
                    <Repeat className="size-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{plan.companyName}</p>
                    <p className="text-sm text-muted-foreground">
                      {pkg.name} · {pkg.links} links/month · ${plan.priceUsd.toLocaleString("en-US")}/mo
                    </p>
                  </div>
                </div>
                <Badge variant={status.variant}>{status.label}</Badge>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 text-sm">
                <span className="text-muted-foreground">
                  {plan.periodsDelivered} {plan.periodsDelivered === 1 ? "month" : "months"} paid
                  {plan.status !== "cancelled" && plan.nextBillingAt
                    ? ` · next charge ${format(new Date(plan.nextBillingAt), "d MMM yyyy")}`
                    : ""}
                </span>
                <div className="flex gap-2">
                  {plan.latestOrderId && (
                    <Button size="sm" variant="secondary" asChild>
                      <Link to={`/dashboard/orders/${plan.latestOrderId}`} className="cursor-pointer">
                        This month
                      </Link>
                    </Button>
                  )}
                  {plan.status !== "cancelled" && (
                    <Button size="sm" variant="ghost" onClick={() => setConfirmId(plan._id)}>
                      Cancel plan
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <Dialog open={confirmId !== null} onOpenChange={(open) => !open && !isCancelling && setConfirmId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel this monthly plan?</DialogTitle>
            <DialogDescription>
              You will not be charged again. Links already paid for this month will still be delivered.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setConfirmId(null)} disabled={isCancelling}>
              Keep plan
            </Button>
            <Button variant="destructive" onClick={() => void handleCancel()} disabled={isCancelling}>
              {isCancelling && <Spinner />}
              Cancel plan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
