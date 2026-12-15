import { Link } from "react-router-dom";
import { Plus, BarChart3, LinkIcon, ShoppingCart } from "lucide-react";
import { Authenticated, AuthLoading, Unauthenticated } from "convex/react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api.js";
import AppShell from "@/components/site/app-shell.tsx";
import { Button } from "@/components/ui/button.tsx";
import { Card } from "@/components/ui/card.tsx";
import { Skeleton } from "@/components/ui/skeleton.tsx";
import { SignInButton } from "@/components/ui/signin.tsx";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty.tsx";
import { LockKeyhole } from "lucide-react";
import OrdersList from "./_components/orders-list.tsx";
import MonthlyPlans from "./_components/monthly-plans.tsx";

function StatsRow() {
  const stats = useQuery(api.orders.getMyStats);

  if (stats === undefined) {
    return (
      <div className="grid gap-4 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-24 w-full" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <Card className="gap-0 p-5">
        <div className="flex items-center gap-3">
          <div className="grid size-9 place-items-center rounded-lg bg-accent/20 text-accent-foreground">
            <ShoppingCart className="size-4" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Active campaigns</p>
            <p className="font-[family-name:var(--font-display)] text-2xl font-bold">
              {stats.active}
            </p>
          </div>
        </div>
      </Card>
      <Card className="gap-0 p-5">
        <div className="flex items-center gap-3">
          <div className="grid size-9 place-items-center rounded-lg bg-accent/20 text-accent-foreground">
            <LinkIcon className="size-4" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Live backlinks</p>
            <p className="font-[family-name:var(--font-display)] text-2xl font-bold">
              {stats.liveLinks}
            </p>
          </div>
        </div>
      </Card>
      <Card className="gap-0 p-5">
        <div className="flex items-center gap-3">
          <div className="grid size-9 place-items-center rounded-lg bg-accent/20 text-accent-foreground">
            <BarChart3 className="size-4" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Total invested</p>
            <p className="font-[family-name:var(--font-display)] text-2xl font-bold">
              ${stats.totalSpend.toLocaleString("en-US")}
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}

function DashboardInner() {
  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-[family-name:var(--font-mono)] text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
            Dashboard
          </p>
          <h1 className="pt-3 font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight md:text-4xl">
            Your campaigns
          </h1>
        </div>
        <Button asChild>
          <Link to="/dashboard/new" className="cursor-pointer">
            <Plus className="size-4" />
            New order
          </Link>
        </Button>
      </div>
      <StatsRow />
      <MonthlyPlans />
      <div>
        <h2 className="pb-4 font-[family-name:var(--font-display)] text-lg font-bold tracking-tight">
          All orders
        </h2>
        <OrdersList />
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <AppShell>
      <DashboardInner />
    </AppShell>
  );
}
