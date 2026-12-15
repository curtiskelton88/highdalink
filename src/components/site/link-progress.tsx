import { Progress } from "@/components/ui/progress.tsx";
import { cn } from "@/lib/utils.ts";
import { getPackage, type PackageKey } from "@/lib/packages.ts";

type Props = {
  packageKey: PackageKey;
  placementCount?: number;
  className?: string;
};

// Shows real delivery progress so a 4- or 12-link plan never looks "done" after one link
export default function LinkProgress({ packageKey, placementCount, className }: Props) {
  const total = getPackage(packageKey).links;
  const live = Math.min(placementCount ?? 0, total);
  return (
    <div className={cn("space-y-1.5", className)}>
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-foreground">
          {live} of {total} {total === 1 ? "link" : "links"} live
        </span>
        <span className="text-muted-foreground">{Math.round((live / total) * 100)}%</span>
      </div>
      <Progress value={(live / total) * 100} className="h-1.5" />
    </div>
  );
}
