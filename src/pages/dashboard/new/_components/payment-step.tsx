import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAction, useQuery } from "convex/react";
import { toast } from "sonner";
import { ArrowLeft, CreditCard, LifeBuoy, ShieldCheck, Repeat, CheckCircle2 } from "lucide-react";
import { PayPalScriptProvider, PayPalButtons } from "@paypal/react-paypal-js";
import { api } from "@/convex/_generated/api.js";
import type { Id } from "@/convex/_generated/dataModel.d.ts";
import { Button } from "@/components/ui/button.tsx";
import { Spinner } from "@/components/ui/spinner.tsx";
import type { PackageInfo } from "@/lib/packages.ts";
import { clearDraft } from "../_lib/draft.ts";

type CheckoutResult = { status: "completed"; orderId: Id<"orders"> } | { status: "needs_attention" };

type Props = {
  checkoutId: Id<"checkouts">;
  pkg: PackageInfo;
  companyName?: string;
  back: () => void;
};

function Notice({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-border bg-secondary/40 p-5 text-sm">
      <div className="flex items-center gap-2 font-semibold text-foreground">
        {icon}
        {title}
      </div>
      <div className="pt-2 text-muted-foreground">{children}</div>
    </div>
  );
}

export default function PaymentStep({ checkoutId, pkg, companyName, back }: Props) {
  const navigate = useNavigate();
  const clientId = useQuery(api.payments.getPaypalClientId, {});
  const createPaypalOrder = useAction(api.payments.createPaypalOrder);
  const captureOneTimePayment = useAction(api.payments.captureOneTimePayment);
  const createPaypalSubscription = useAction(api.payments.createPaypalSubscription);
  const activatePaypalSubscription = useAction(api.payments.activatePaypalSubscription);
  const [isProcessing, setIsProcessing] = useState(false);
  const [needsAttention, setNeedsAttention] = useState(false);
  const isMonthly = pkg.billing === "monthly";

  const finish = async (run: () => Promise<CheckoutResult>) => {
    setIsProcessing(true);
    try {
      const result = await run();
      clearDraft();
      if (result.status === "completed") {
        toast.success(isMonthly ? "Subscription active! Your first month has started." : "Payment confirmed! Your campaign is live.");
        void navigate(`/dashboard/orders/${result.orderId}`);
      } else {
        setNeedsAttention(true);
      }
    } catch {
      // Payment may have gone through; the backend flags it for the team either way
      clearDraft();
      setNeedsAttention(true);
    } finally {
      setIsProcessing(false);
    }
  };

  if (needsAttention) {
    return (
      <div className="space-y-6">
        <Notice icon={<LifeBuoy className="size-4 text-primary" />} title="We're finishing your order">
          <p>
            Your payment went through and your brief is saved. Something small needs a manual check on our side, so our team has
            been alerted and will set up your campaign shortly. You will get an email as soon as it is ready. No need to pay again.
          </p>
        </Notice>
        <Button type="button" onClick={() => void navigate("/dashboard")}>
          Go to dashboard
        </Button>
      </div>
    );
  }

  if (clientId === undefined) {
    return (
      <div className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
        <Spinner /> Loading payment…
      </div>
    );
  }

  if (clientId === null) {
    return (
      <div className="space-y-6">
        <Notice icon={<CreditCard className="size-4 text-primary" />} title="Payments are temporarily unavailable">
          <p>
            We can&apos;t take payments right now. Your brief is saved on this device, so you can come back later and pick up right
            here. Questions? Email us at info@highdalink.com.
          </p>
        </Notice>
        <Button type="button" variant="secondary" onClick={back}>
          <ArrowLeft className="size-4" />
          Back
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2 rounded-xl border border-border bg-secondary/40 p-5 text-sm">
        <p className="text-base font-semibold">Order summary</p>
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">
            {pkg.name} · {pkg.links} {pkg.links === 1 ? "link" : "links"}
            {isMonthly ? " per month" : ""}
          </span>
          <span className="text-lg font-bold">
            ${pkg.price.toLocaleString("en-US")}
            <span className="ml-1 text-xs font-normal text-muted-foreground">{pkg.cadence}</span>
          </span>
        </div>
        {companyName && (
          <div className="flex items-center justify-between text-muted-foreground">
            <span>Campaign for</span>
            <span className="font-medium text-foreground">{companyName}</span>
          </div>
        )}
        <div className="flex flex-col gap-1.5 border-t border-border pt-2 text-xs text-muted-foreground">
          {isMonthly && (
            <span className="flex items-center gap-2">
              <Repeat className="size-3.5 text-primary" />
              Billed monthly. Cancel anytime from your dashboard.
            </span>
          )}
          <span className="flex items-center gap-2">
            <CheckCircle2 className="size-3.5 text-primary" />
            Your brief is saved before you pay
          </span>
          <span className="flex items-center gap-2">
            <ShieldCheck className="size-3.5 text-primary" />
            Secure payment processed by PayPal
          </span>
        </div>
      </div>

      <div>
        <p className="flex items-center gap-2 pb-3 text-sm font-medium text-muted-foreground">
          <CreditCard className="size-4" />
          {isMonthly ? "Start your monthly plan with PayPal" : "Complete payment with PayPal"}
        </p>
        {isProcessing ? (
          <div className="flex items-center justify-center gap-2 rounded-lg border border-border bg-secondary/40 py-8 text-sm text-muted-foreground">
            <Spinner /> Confirming payment…
          </div>
        ) : isMonthly ? (
          <PayPalScriptProvider
            key="subscription"
            options={{ clientId, vault: true, intent: "subscription", components: "buttons" }}
          >
            <PayPalButtons
              style={{ layout: "vertical", color: "gold", shape: "rect", label: "subscribe" }}
              createSubscription={async () => (await createPaypalSubscription({ checkoutId })).paypalSubscriptionId}
              onApprove={async (data) => {
                const paypalSubscriptionId = data.subscriptionID;
                if (!paypalSubscriptionId) {
                  toast.error("PayPal did not confirm the subscription. Please try again.");
                  return;
                }
                await finish(() => activatePaypalSubscription({ checkoutId, paypalSubscriptionId }));
              }}
              onError={() => toast.error("PayPal could not start the subscription. Please try again.")}
              onCancel={() => toast.info("Payment cancelled.")}
            />
          </PayPalScriptProvider>
        ) : (
          <PayPalScriptProvider
            key="capture"
            options={{ clientId, currency: "USD", intent: "capture", components: "buttons" }}
          >
            <PayPalButtons
              style={{ layout: "vertical", color: "gold", shape: "rect", label: "pay" }}
              createOrder={async () => (await createPaypalOrder({ checkoutId })).paypalOrderId}
              onApprove={async (data) => {
                await finish(() => captureOneTimePayment({ checkoutId, paypalOrderId: data.orderID }));
              }}
              onError={() => toast.error("PayPal returned an error. Please try again.")}
              onCancel={() => toast.info("Payment cancelled.")}
            />
          </PayPalScriptProvider>
        )}
      </div>

      <Button type="button" variant="secondary" onClick={back} disabled={isProcessing}>
        <ArrowLeft className="size-4" />
        Back
      </Button>
    </div>
  );
}
