import { format } from "date-fns";
import { Clock } from "lucide-react";

type PostMetaProps = { publishedAt?: string; readingMinutes: number; className?: string };

export function formatPostDate(iso?: string) {
  return iso ? format(new Date(iso), "MMMM d, yyyy") : "Unpublished";
}

export default function PostMeta({ publishedAt, readingMinutes, className }: PostMetaProps) {
  return (
    <div className={className ?? "flex flex-wrap items-center gap-3 text-xs text-muted-foreground"}>
      <time dateTime={publishedAt}>{formatPostDate(publishedAt)}</time>
      <span aria-hidden>&middot;</span>
      <span className="inline-flex items-center gap-1">
        <Clock className="size-3.5" />
        {readingMinutes} min read
      </span>
    </div>
  );
}
