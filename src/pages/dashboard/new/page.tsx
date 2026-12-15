import AppShell from "@/components/site/app-shell.tsx";
import OrderForm from "./_components/order-form.tsx";

export default function NewOrderPage() {
  return (
    <AppShell>
      <div className="pb-8">
        <p className="font-[family-name:var(--font-mono)] text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
          New order
        </p>
        <h1 className="pt-3 font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight md:text-4xl">
          Start a campaign
        </h1>
        <p className="max-w-2xl pt-3 text-muted-foreground">
          Tell us about your business and targets. Our editorial team handles
          research, writing, outreach and publication.
        </p>
      </div>
      <OrderForm />
    </AppShell>
  );
}
