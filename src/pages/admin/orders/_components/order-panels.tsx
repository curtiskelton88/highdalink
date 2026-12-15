import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "convex/react";
import { ConvexError } from "convex/values";
import { toast } from "sonner";
import { format } from "date-fns";
import { z } from "zod";
import { ExternalLink, Plus, Trash2 } from "lucide-react";
import { api } from "@/convex/_generated/api.js";
import type { Id } from "@/convex/_generated/dataModel";
import { Button } from "@/components/ui/button.tsx";
import { Input } from "@/components/ui/input.tsx";
import { Textarea } from "@/components/ui/textarea.tsx";
import { Spinner } from "@/components/ui/spinner.tsx";
import { Badge } from "@/components/ui/badge.tsx";
import { Card } from "@/components/ui/card.tsx";
import { Separator } from "@/components/ui/separator.tsx";
import { Skeleton } from "@/components/ui/skeleton.tsx";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select.tsx";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form.tsx";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog.tsx";
import { ORDER_STATUS_LABELS, type OrderStatus } from "@/lib/packages.ts";

// ── Status update form ────────────────────────────────────────────────────────

const STATUS_OPTIONS: OrderStatus[] = [
  "submitted",
  "writer_assigned",
  "researching",
  "drafting",
  "published",
  "cancelled",
];

const statusSchema = z.object({
  status: z.enum([
    "submitted",
    "writer_assigned",
    "researching",
    "drafting",
    "published",
    "cancelled",
  ]),
  note: z.string().optional(),
});
type StatusFormValues = z.infer<typeof statusSchema>;

export function StatusUpdatePanel({ orderId, currentStatus }: { orderId: Id<"orders">; currentStatus: OrderStatus }) {
  const updateStatus = useMutation(api.admin.updateOrderStatus);
  const [saving, setSaving] = useState(false);

  const form = useForm<StatusFormValues>({
    resolver: zodResolver(statusSchema),
    defaultValues: { status: currentStatus, note: "" },
  });

  const onSubmit = async (values: StatusFormValues) => {
    setSaving(true);
    try {
      await updateStatus({ orderId, status: values.status, note: values.note || undefined });
      toast.success("Status updated");
      form.setValue("note", "");
    } catch (err) {
      if (err instanceof ConvexError) {
        const { message } = err.data as { message: string };
        toast.error(message);
      } else {
        toast.error("Failed to update status");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card className="gap-0 p-6">
      <h3 className="font-[family-name:var(--font-display)] font-bold tracking-tight">
        Update status
      </h3>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
          <FormField
            control={form.control}
            name="status"
            render={({ field }) => (
              <FormItem>
                <FormLabel>New status</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger className="cursor-pointer">
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {STATUS_OPTIONS.map((s) => (
                      <SelectItem key={s} value={s} className="cursor-pointer">
                        {ORDER_STATUS_LABELS[s]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="note"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Note for customer (optional)</FormLabel>
                <FormControl>
                  <Textarea rows={2} placeholder="Writer assigned and brief reviewed…" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit" size="sm" disabled={saving} className="cursor-pointer w-full">
            {saving && <Spinner />}
            Save status
          </Button>
        </form>
      </Form>
    </Card>
  );
}

// ── Add placement form ────────────────────────────────────────────────────────

const placementSchema = z.object({
  articleTitle: z.string().min(3, "Enter the article title"),
  articleUrl: z.string().url("Enter a valid URL"),
  publicationName: z.string().min(2, "Enter the publication name"),
  domainRatingStr: z
    .string()
    .min(1, "Enter DR")
    .refine((v) => !isNaN(Number(v)) && Number(v) >= 1 && Number(v) <= 100, {
      message: "Enter DR between 1 and 100",
    }),
  anchorText: z.string().min(2, "Enter the anchor text"),
  targetUrl: z.string().url("Enter the target URL"),
  publishedAt: z.string().min(1, "Enter the publish date"),
});
type PlacementFormValues = z.infer<typeof placementSchema>;

export function AddPlacementDialog({ orderId }: { orderId: Id<"orders"> }) {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const addPlacement = useMutation(api.admin.addPlacement);

  const form = useForm<PlacementFormValues>({
    resolver: zodResolver(placementSchema),
    defaultValues: {
      articleTitle: "",
      articleUrl: "",
      publicationName: "",
      domainRatingStr: "70",
      anchorText: "",
      targetUrl: "",
      publishedAt: new Date().toISOString().split("T")[0] ?? "",
    },
  });

  const onSubmit = async (values: PlacementFormValues) => {
    setSaving(true);
    try {
      await addPlacement({
        orderId,
        articleTitle: values.articleTitle,
        articleUrl: values.articleUrl,
        publicationName: values.publicationName,
        domainRating: Number(values.domainRatingStr),
        anchorText: values.anchorText,
        targetUrl: values.targetUrl,
        publishedAt: new Date(values.publishedAt).toISOString(),
      });
      toast.success("Placement added");
      form.reset();
      setOpen(false);
    } catch (err) {
      if (err instanceof ConvexError) {
        const { message } = err.data as { message: string };
        toast.error(message);
      } else {
        toast.error("Failed to add placement");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" className="cursor-pointer">
          <Plus className="size-4" />
          Add placement
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Add live placement</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField control={form.control} name="articleTitle" render={({ field }) => (
                <FormItem className="sm:col-span-2">
                  <FormLabel>Article title</FormLabel>
                  <FormControl><Input placeholder="10 Best SaaS Tools for Retailers" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="articleUrl" render={({ field }) => (
                <FormItem className="sm:col-span-2">
                  <FormLabel>Article URL</FormLabel>
                  <FormControl><Input placeholder="https://publication.com/article" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="publicationName" render={({ field }) => (
                <FormItem>
                  <FormLabel>Publication</FormLabel>
                  <FormControl><Input placeholder="Forbes" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="domainRatingStr" render={({ field }) => (
                <FormItem>
                  <FormLabel>Domain Rating (DR)</FormLabel>
                  <FormControl><Input type="number" min={1} max={100} {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="anchorText" render={({ field }) => (
                <FormItem>
                  <FormLabel>Anchor text</FormLabel>
                  <FormControl><Input placeholder="inventory software" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="targetUrl" render={({ field }) => (
                <FormItem>
                  <FormLabel>Target URL</FormLabel>
                  <FormControl><Input placeholder="https://client.com/pricing" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="publishedAt" render={({ field }) => (
                <FormItem>
                  <FormLabel>Published date</FormLabel>
                  <FormControl><Input type="date" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="ghost" onClick={() => setOpen(false)} className="cursor-pointer">
                Cancel
              </Button>
              <Button type="submit" disabled={saving} className="cursor-pointer">
                {saving && <Spinner />}
                Add placement
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

// ── Placements list for admin ─────────────────────────────────────────────────

export function AdminPlacementsList({ orderId }: { orderId: Id<"orders"> }) {
  const placements = useQuery(api.admin.listPlacementsForOrder, { orderId });
  const deletePlacement = useMutation(api.admin.deletePlacement);

  if (placements === undefined) {
    return <Spinner />;
  }

  if (placements.length === 0) {
    return (
      <p className="py-4 text-sm text-muted-foreground">
        No placements yet. Add the first one above.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {placements.map((p) => (
        <div key={p._id} className="flex items-start justify-between gap-3 rounded-lg border border-border p-4">
          <div className="min-w-0 flex-1">
            <a
              href={p.articleUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-start gap-1.5 font-medium hover:underline underline-offset-2"
            >
              <span className="break-words">{p.articleTitle}</span>
              <ExternalLink className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
            </a>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-sm text-muted-foreground">{p.publicationName}</span>
              <Badge className="bg-accent/30 text-accent-foreground border-transparent font-mono text-xs">
                DR {p.domainRating}
              </Badge>
            </div>
            <p className="pt-1 font-mono text-xs text-muted-foreground">
              {p.anchorText} → {p.targetUrl}
            </p>
            <p className="pt-0.5 text-xs text-muted-foreground">
              Published {format(new Date(p.publishedAt), "d MMM yyyy")}
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="cursor-pointer shrink-0 text-muted-foreground hover:text-destructive"
            onClick={async () => {
              try {
                await deletePlacement({ placementId: p._id });
                toast.success("Placement removed");
              } catch {
                toast.error("Failed to remove placement");
              }
            }}
          >
            <Trash2 className="size-4" />
          </Button>
        </div>
      ))}
    </div>
  );
}

// ── Events timeline for admin ─────────────────────────────────────────────────

export function AdminEventsList({ orderId }: { orderId: Id<"orders"> }) {
  const events = useQuery(api.admin.listEventsForOrder, { orderId });

  if (events === undefined) return <Spinner />;
  if (events.length === 0) return <p className="text-sm text-muted-foreground">No events yet.</p>;

  return (
    <div className="space-y-3">
      {events.map((e) => (
        <div key={e._id} className="flex gap-3">
          <div className="mt-1 size-2 shrink-0 rounded-full bg-accent" />
          <div>
            <p className="text-sm font-medium">{ORDER_STATUS_LABELS[e.status]}</p>
            <p className="text-xs text-muted-foreground">
              {format(new Date(e.occurredAt), "d MMM yyyy, h:mm a")}
            </p>
            {e.note && <p className="pt-0.5 text-sm text-muted-foreground">{e.note}</p>}
          </div>
        </div>
      ))}
    </div>
  );
}

// ── Writer assignment ─────────────────────────────────────────────────────────

const UNASSIGNED = "none";

export function WriterAssignPanel({
  orderId,
  writerId,
}: {
  orderId: Id<"orders">;
  writerId: Id<"users"> | undefined;
}) {
  const writers = useQuery(api.admin.listWriters);
  const assignWriter = useMutation(api.admin.assignWriter);
  const [saving, setSaving] = useState(false);

  const handleChange = async (value: string) => {
    const next = writers?.find((w) => w._id === value)?._id ?? null;
    setSaving(true);
    try {
      await assignWriter({ orderId, writerId: next });
      toast.success(next ? "Writer assigned" : "Writer unassigned");
    } catch (err) {
      const message =
        err instanceof ConvexError && typeof (err.data as { message?: unknown })?.message === "string"
          ? (err.data as { message: string }).message
          : "Failed to assign writer";
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card className="gap-0 p-6">
      <div className="flex items-center justify-between">
        <h3 className="font-[family-name:var(--font-display)] font-bold tracking-tight">
          Assigned writer
        </h3>
        {saving && <Spinner />}
      </div>
      <div className="pt-4">
        {writers === undefined ? (
          <Skeleton className="h-9 w-full" />
        ) : writers.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No writers yet. Give a user the Writer role on the Users page first.
          </p>
        ) : (
          <Select
            value={writerId ?? UNASSIGNED}
            onValueChange={(v) => void handleChange(v)}
            disabled={saving}
          >
            <SelectTrigger className="w-full cursor-pointer">
              <SelectValue placeholder="Choose a writer" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={UNASSIGNED} className="cursor-pointer">
                Unassigned
              </SelectItem>
              {writers.map((w) => (
                <SelectItem key={w._id} value={w._id} className="cursor-pointer">
                  {w.name ?? w.email ?? "Unnamed writer"}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>
    </Card>
  );
}

// ── Brief detail row ──────────────────────────────────────────────────────────

export function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid gap-1 py-3 sm:grid-cols-[180px_1fr] sm:gap-4">
      <p className="text-sm font-medium text-muted-foreground">{label}</p>
      <p className="text-sm break-words whitespace-pre-line">{value}</p>
    </div>
  );
}

export { Separator };
