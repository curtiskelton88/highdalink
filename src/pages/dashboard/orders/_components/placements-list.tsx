import { format } from "date-fns";
import { ExternalLink, Link2 } from "lucide-react";
import { Badge } from "@/components/ui/badge.tsx";
import { Card } from "@/components/ui/card.tsx";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty.tsx";
import type { Doc } from "@/convex/_generated/dataModel";

type Placement = Doc<"placements">;

export default function PlacementsList({ placements }: { placements: Placement[] }) {
  if (placements.length === 0) {
    return (
      <Empty className="py-10">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Link2 />
          </EmptyMedia>
          <EmptyTitle>No placements yet</EmptyTitle>
          <EmptyDescription>
            Live links will appear here as our editorial team publishes articles.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <div className="space-y-4">
      {placements.map((p) => (
        <Card key={p._id} className="gap-0 p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <a
                href={p.articleUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-start gap-1.5 font-semibold text-foreground underline-offset-2 hover:underline"
              >
                <span className="break-words">{p.articleTitle}</span>
                <ExternalLink className="mt-0.5 size-3.5 shrink-0 text-muted-foreground group-hover:text-foreground" />
              </a>
              <p className="pt-1 text-sm text-muted-foreground">
                {p.publicationName}
              </p>
            </div>
            <Badge className="shrink-0 bg-accent/30 text-accent-foreground border-transparent font-mono text-xs">
              DR {p.domainRating}
            </Badge>
          </div>

          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 border-t border-border pt-4 text-xs text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <span className="font-medium text-foreground">Anchor:</span>
              <span className="font-mono">{p.anchorText}</span>
            </div>
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="shrink-0 font-medium text-foreground">→</span>
              <a
                href={p.targetUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="truncate hover:underline underline-offset-2"
              >
                {p.targetUrl}
              </a>
            </div>
            <div className="ml-auto shrink-0">
              {format(new Date(p.publishedAt), "d MMM yyyy")}
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
