"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useSearchParams } from "react-router-dom";
import { useMutation } from "convex/react";
import { ConvexError } from "convex/values";
import { toast } from "sonner";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { api } from "@/convex/_generated/api.js";
import type { Id } from "@/convex/_generated/dataModel.d.ts";
import { Button } from "@/components/ui/button.tsx";
import { Input } from "@/components/ui/input.tsx";
import { Textarea } from "@/components/ui/textarea.tsx";
import { Label } from "@/components/ui/label.tsx";
import { Spinner } from "@/components/ui/spinner.tsx";
import { cn } from "@/lib/utils.ts";
import { PACKAGES, getPackage, type PackageKey } from "@/lib/packages.ts";
import { loadDraft, saveDraft, splitLines, type OrderDraft } from "../_lib/draft.ts";
import PaymentStep from "./payment-step.tsx";

// ── Validation schemas per step ──────────────────────────────────────────────

const step1Schema = z.object({
  companyName: z.string().min(1, "Company name is required"),
  website: z.string().url("Enter a valid URL, e.g. https://example.com"),
  industry: z.string().min(1, "Industry is required"),
  contactEmail: z.string().email("Enter a valid email address"),
});

const step2Schema = z.object({
  offerDescription: z.string().min(30, "Please describe your offer in at least 30 characters"),
  audience: z.string().min(10, "Describe your target audience"),
  competitors: z.string().optional(),
});

const step3Schema = z.object({
  targetUrlsRaw: z.string().min(1, "Enter at least one target URL"),
  anchorKeywordsRaw: z.string().min(1, "Enter at least one anchor keyword"),
  notes: z.string().optional(),
});

const step4Schema = z.object({
  packageKey: z.enum(["starter", "growth", "authority"] as const),
});

type Step1 = z.infer<typeof step1Schema>;
type Step2 = z.infer<typeof step2Schema>;
type Step3 = z.infer<typeof step3Schema>;
type Step4 = z.infer<typeof step4Schema>;
type FormData = Step1 & Step2 & Step3 & Step4;

const STEPS = ["Business", "Offer", "Targets", "Package", "Payment"] as const;

// ── Step indicator ────────────────────────────────────────────────────────────

function StepIndicator({ current }: { current: number }) {
  return (
    <div className="flex items-center gap-1.5 pb-8 sm:gap-2">
      {STEPS.map((label, i) => (
        <div key={label} className="flex items-center gap-1.5 sm:gap-2">
          <div
            className={cn(
              "flex size-7 items-center justify-center rounded-full text-xs font-bold transition-colors",
              i < current
                ? "bg-primary text-primary-foreground"
                : i === current
                  ? "bg-accent text-accent-foreground"
                  : "bg-secondary text-muted-foreground",
            )}
          >
            {i + 1}
          </div>
          <span
            className={cn(
              "hidden text-sm font-medium sm:block",
              i === current ? "text-foreground" : "text-muted-foreground",
            )}
          >
            {label}
          </span>
          {i < STEPS.length - 1 && (
            <div
              className={cn(
                "h-px w-4 transition-colors sm:w-6",
                i < current ? "bg-primary/50" : "bg-border",
              )}
            />
          )}
        </div>
      ))}
    </div>
  );
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="pt-1 text-xs text-destructive">{message}</p>;
}

function isPackageKey(value: string | null): value is PackageKey {
  return value === "starter" || value === "growth" || value === "authority";
}

// ── Main form ─────────────────────────────────────────────────────────────────

export default function OrderForm() {
  const [searchParams] = useSearchParams();
  const startCheckout = useMutation(api.checkouts.startCheckout);
  const [initialDraft] = useState(loadDraft);
  // Payment step needs a saved checkout, so a restored draft resumes at most at the package step
  const [step, setStep] = useState(() => Math.min(initialDraft.step ?? 0, 3));
  const [checkoutId, setCheckoutId] = useState<Id<"checkouts"> | undefined>(initialDraft.checkoutId);
  const [isSaving, setIsSaving] = useState(false);

  // Persisted cross-step data
  const [data, setData] = useState<Partial<FormData>>(() => {
    const pkg = searchParams.get("package");
    const { step: _step, checkoutId: _checkoutId, ...fields } = initialDraft;
    return isPackageKey(pkg) ? { ...fields, packageKey: pkg } : fields;
  });

  // ── Step 1 ──
  const form1 = useForm<Step1>({
    resolver: zodResolver(step1Schema),
    defaultValues: {
      companyName: data.companyName ?? "",
      website: data.website ?? "",
      industry: data.industry ?? "",
      contactEmail: data.contactEmail ?? "",
    },
  });

  // ── Step 2 ──
  const form2 = useForm<Step2>({
    resolver: zodResolver(step2Schema),
    defaultValues: {
      offerDescription: data.offerDescription ?? "",
      audience: data.audience ?? "",
      competitors: data.competitors ?? "",
    },
  });

  // ── Step 3 ──
  const form3 = useForm<Step3>({
    resolver: zodResolver(step3Schema),
    defaultValues: {
      targetUrlsRaw: data.targetUrlsRaw ?? "",
      anchorKeywordsRaw: data.anchorKeywordsRaw ?? "",
      notes: data.notes ?? "",
    },
  });

  // ── Step 4 ──
  const form4 = useForm<Step4>({
    resolver: zodResolver(step4Schema),
    defaultValues: { packageKey: data.packageKey ?? "starter" },
  });

  const selectedPackage = form4.watch("packageKey");

  // Autosave every keystroke so a refresh or closed tab never loses the brief
  useEffect(() => {
    const persist = (values: Partial<OrderDraft>) => saveDraft(values);
    const subs = [
      form1.watch((v) => persist(v)),
      form2.watch((v) => persist(v)),
      form3.watch((v) => persist(v)),
      form4.watch((v) => persist(v)),
    ];
    return () => subs.forEach((s) => s.unsubscribe());
  }, [form1, form2, form3, form4]);

  const goTo = (nextStep: number) => {
    setStep(nextStep);
    saveDraft({ step: nextStep });
  };

  // ── Navigation ──

  const next1 = form1.handleSubmit((values) => {
    setData((d) => ({ ...d, ...values }));
    goTo(1);
  });

  const next2 = form2.handleSubmit((values) => {
    setData((d) => ({ ...d, ...values }));
    goTo(2);
  });

  const next3 = form3.handleSubmit((values) => {
    setData((d) => ({ ...d, ...values }));
    goTo(3);
  });

  // Save the brief on the server before payment so a paid order is never lost
  const next4 = form4.handleSubmit(async (values) => {
    const merged = { ...data, ...values };
    setData(merged);
    setIsSaving(true);
    try {
      const id = await startCheckout({
        checkoutId,
        packageKey: values.packageKey,
        brief: {
          companyName: merged.companyName ?? "",
          website: merged.website ?? "",
          industry: merged.industry ?? "",
          contactEmail: merged.contactEmail ?? "",
          offerDescription: merged.offerDescription ?? "",
          audience: merged.audience ?? "",
          competitors: merged.competitors || undefined,
          targetUrls: splitLines(merged.targetUrlsRaw),
          anchorKeywords: splitLines(merged.anchorKeywordsRaw),
          notes: merged.notes || undefined,
        },
      });
      setCheckoutId(id);
      saveDraft({ checkoutId: id });
      goTo(4);
    } catch (error) {
      const message =
        error instanceof ConvexError && typeof error.data?.message === "string"
          ? error.data.message
          : "We couldn't save your brief. Please try again.";
      toast.error(message);
    } finally {
      setIsSaving(false);
    }
  });

  const back = () => goTo(Math.max(0, step - 1));

  // ── Render ──

  return (
    <div className="max-w-2xl">
      <StepIndicator current={step} />

      {/* Step 1 — Business details */}
      {step === 0 && (
        <form onSubmit={next1} className="space-y-5">
          <div>
            <Label htmlFor="companyName">Company name</Label>
            <Input id="companyName" placeholder="Acme Inc." className="mt-1.5" {...form1.register("companyName")} />
            <FieldError message={form1.formState.errors.companyName?.message} />
          </div>
          <div>
            <Label htmlFor="website">Website URL</Label>
            <Input id="website" placeholder="https://example.com" className="mt-1.5" {...form1.register("website")} />
            <FieldError message={form1.formState.errors.website?.message} />
          </div>
          <div>
            <Label htmlFor="industry">Industry / niche</Label>
            <Input id="industry" placeholder="e.g. SaaS, Finance, eCommerce" className="mt-1.5" {...form1.register("industry")} />
            <FieldError message={form1.formState.errors.industry?.message} />
          </div>
          <div>
            <Label htmlFor="contactEmail">Contact email</Label>
            <Input id="contactEmail" type="email" placeholder="john@example.com" className="mt-1.5" {...form1.register("contactEmail")} />
            <FieldError message={form1.formState.errors.contactEmail?.message} />
          </div>
          <div className="flex justify-end pt-2">
            <Button type="submit">Next: Offer details <ArrowRight className="size-4" /></Button>
          </div>
        </form>
      )}

      {/* Step 2 — Offer & audience */}
      {step === 1 && (
        <form onSubmit={next2} className="space-y-5">
          <div>
            <Label htmlFor="offerDescription">What do you sell? Describe your product or service.</Label>
            <Textarea id="offerDescription" placeholder="We provide cloud-based project management software for remote engineering teams…" rows={4} className="mt-1.5" {...form2.register("offerDescription")} />
            <FieldError message={form2.formState.errors.offerDescription?.message} />
          </div>
          <div>
            <Label htmlFor="audience">Who is your target audience?</Label>
            <Textarea id="audience" placeholder="CTOs and engineering managers at Series A–C startups…" rows={3} className="mt-1.5" {...form2.register("audience")} />
            <FieldError message={form2.formState.errors.audience?.message} />
          </div>
          <div>
            <Label htmlFor="competitors">Main competitors <span className="text-muted-foreground">(optional)</span></Label>
            <Input id="competitors" placeholder="e.g. Asana, Monday.com" className="mt-1.5" {...form2.register("competitors")} />
          </div>
          <div className="flex justify-between pt-2">
            <Button type="button" variant="secondary" onClick={back}><ArrowLeft className="size-4" />Back</Button>
            <Button type="submit">Next: Target pages <ArrowRight className="size-4" /></Button>
          </div>
        </form>
      )}

      {/* Step 3 — Target URLs & anchors */}
      {step === 2 && (
        <form onSubmit={next3} className="space-y-5">
          <div>
            <Label htmlFor="targetUrlsRaw">Target URLs <span className="text-muted-foreground">(one per line)</span></Label>
            <Textarea id="targetUrlsRaw" placeholder={`https://example.com/pricing\nhttps://example.com/features`} rows={4} className="mt-1.5 font-mono text-sm" {...form3.register("targetUrlsRaw")} />
            <FieldError message={form3.formState.errors.targetUrlsRaw?.message} />
            <p className="pt-1 text-xs text-muted-foreground">These are the pages you want backlinks pointing to.</p>
          </div>
          <div>
            <Label htmlFor="anchorKeywordsRaw">Anchor text / keywords <span className="text-muted-foreground">(one per line)</span></Label>
            <Textarea id="anchorKeywordsRaw" placeholder={`project management software\nbest tools for remote teams`} rows={4} className="mt-1.5 font-mono text-sm" {...form3.register("anchorKeywordsRaw")} />
            <FieldError message={form3.formState.errors.anchorKeywordsRaw?.message} />
            <p className="pt-1 text-xs text-muted-foreground">Preferred anchor phrases. Our editors may suggest adjustments for editorial fit.</p>
          </div>
          <div>
            <Label htmlFor="notes">Additional notes <span className="text-muted-foreground">(optional)</span></Label>
            <Textarea id="notes" placeholder="Sites to avoid, tone preferences, any specific requirements…" rows={3} className="mt-1.5" {...form3.register("notes")} />
          </div>
          <div className="flex justify-between pt-2">
            <Button type="button" variant="secondary" onClick={back}><ArrowLeft className="size-4" />Back</Button>
            <Button type="submit">Next: Choose package <ArrowRight className="size-4" /></Button>
          </div>
        </form>
      )}

      {/* Step 4 — Package selection */}
      {step === 3 && (
        <form onSubmit={next4} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-3">
            {PACKAGES.map((pkg) => (
              <button
                key={pkg.key}
                type="button"
                onClick={() => form4.setValue("packageKey", pkg.key)}
                className={cn(
                  "cursor-pointer rounded-xl border p-5 text-left transition-all",
                  selectedPackage === pkg.key
                    ? "border-transparent bg-sidebar text-sidebar-foreground ring-2 ring-accent"
                    : "border-border bg-card hover:border-primary/30",
                )}
              >
                <p className="font-[family-name:var(--font-display)] text-lg font-bold">{pkg.name}</p>
                <p className="pt-0.5 text-2xl font-extrabold tracking-tight font-[family-name:var(--font-display)]">
                  ${pkg.price.toLocaleString("en-US")}
                  <span className="text-sm font-normal opacity-60 ml-1">{pkg.cadence}</span>
                </p>
                <p className={cn("pt-2 text-sm", selectedPackage === pkg.key ? "text-sidebar-foreground/70" : "text-muted-foreground")}>
                  {pkg.summary}
                </p>
                <p className={cn("pt-2 text-xs font-medium", selectedPackage === pkg.key ? "text-sidebar-foreground/70" : "text-muted-foreground")}>
                  {pkg.billing === "monthly" ? "Billed monthly · cancel anytime" : "Pay once"}
                </p>
              </button>
            ))}
          </div>
          <FieldError message={form4.formState.errors.packageKey?.message} />
          <div className="flex justify-between pt-2">
            <Button type="button" variant="secondary" onClick={back} disabled={isSaving}><ArrowLeft className="size-4" />Back</Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving ? <Spinner /> : null}
              Continue to payment <ArrowRight className="size-4" />
            </Button>
          </div>
        </form>
      )}

      {/* Step 5 — Payment */}
      {step === 4 && checkoutId && (
        <PaymentStep
          checkoutId={checkoutId}
          pkg={getPackage(data.packageKey ?? "starter")}
          companyName={data.companyName}
          back={back}
        />
      )}
    </div>
  );
}
