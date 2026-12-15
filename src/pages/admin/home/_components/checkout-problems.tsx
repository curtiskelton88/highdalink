import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { ConvexError } from "convex/values";
import { useNavigate } from "react-router-dom";
import { format } from "date-fns";
import { toast } from "sonner";
import { AlertTriangle } from "lucide-react";
import { api } from "@/convex/_generated/api.js";
import type { Id } from "@/convex/_generated/dataModel.d.ts";
import { Button } from "@/components/ui/button.tsx";
import { Card } from "@/components/ui/card.tsx";
import { Spinner } from "@/components/ui/spinner.tsx";
import { getPackage } from "@/lib/packages.ts";

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof ConvexError && typeof error.data?.message === "string" ? error.data.message : fallback;
}

// Paid checkouts that failed to become orders. Hidden when there is nothing to fix.
export default function CheckoutProblems() {
  const navigate = useNavigate();
  const problems = useQuery(api.admin.listCheckoutProblems, {});
  const resolve = useMutation(api.checkouts.resolveFlaggedCheckout);
  const dismiss = useMutation(api.checkouts.dismissFlaggedCheckout);
  const [busyId, setBusyId] = useState<Id<"checkouts"> | null>(null);

  if (!problems || problems.length === 0) return null;

  const handleResolve = async (checkoutId: Id<"checkouts">) => {
    setBusyId(checkoutId);
    try {
      const orderId = await resolve({ checkoutId });
      toast.success("Order created from the saved brief.");
      void navigate(`/admin/orders/${orderId}`);
    } catch (error) {
      toast.error(errorMessage(error, "Could not create the order."));
    } finally {
      setBusyId(null);
    }
  };

  const handleDismiss = async (checkoutId: Id<"checkouts">) => {
    setBusyId(checkoutId);
    try {
      await dismiss({ checkoutId });
      toast.success("Marked as handled.");
    } catch (error) {
      toast.error(errorMessage(error, "Could not update this payment."));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <Card className="gap-0 border-destructive/40 p-5">
      <div className="flex items-center gap-2 pb-1">
        <AlertTriangle className="size-4 text-destructive" />
        <h2 className="font-[family-name:var(--font-display)] text-lg font-bold tracking-tight">
          Payments needing attention
        </h2>
      </div>
      <p className="pb-4 text-sm text-muted-foreground">
        These clients paid but their order was not created automatically. Create the order from their saved brief, or mark
        it handled if you sorted it out another way (for example a refund).
      </p>
      <div className="divide-y divide-border">
        {problems.map((c) => (
          <div key={c._id} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <div className="min-w-0">
              <p className="truncate font-medium">
                {c.companyName} · {getPackage(c.packageKey).name} · ${c.priceUsd.toLocaleString("en-US")}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {c.contactEmail} · {format(new Date(c.updatedAt), "d MMM yyyy, h:mm a")}
                {c.problem ? ` · ${c.problem}` : ""}
              </p>
            </div>
            <div className="flex gap-2">
              <Button size="sm" onClick={() => void handleResolve(c._id)} disabled={busyId !== null}>
                {busyId === c._id && <Spinner />}
                Create order
              </Button>
              <Button size="sm" variant="ghost" onClick={() => void handleDismiss(c._id)} disabled={busyId !== null}>
                Mark handled
              </Button>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
