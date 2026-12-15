import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { Badge } from "@/components/ui/badge.tsx";
import { Card } from "@/components/ui/card.tsx";
import PostMeta from "./post-meta.tsx";

export type PostCardData = {
  slug: string;
  title: string;
  excerpt: string;
  tags: string[];
  publishedAt?: string;
  readingMinutes: number;
};

export default function PostCard({ post }: { post: PostCardData }) {
  return (
    <Link to={`/blog/${post.slug}`} className="group block h-full cursor-pointer">
      <Card className="h-full gap-4 p-6 transition-all group-hover:-translate-y-0.5 group-hover:border-accent group-hover:shadow-lg">
        <div className="flex flex-wrap gap-2">
          {post.tags.slice(0, 3).map((tag) => (
            <Badge key={tag} variant="secondary" className="font-mono text-[10px] uppercase tracking-wider">
              {tag}
            </Badge>
          ))}
        </div>
        <h2 className="font-[family-name:var(--font-display)] text-xl font-bold leading-snug tracking-tight">
          {post.title}
        </h2>
        <p className="line-clamp-3 flex-1 text-sm text-muted-foreground">{post.excerpt}</p>
        <div className="flex items-center justify-between gap-3 border-t border-border pt-4">
          <PostMeta publishedAt={post.publishedAt} readingMinutes={post.readingMinutes} />
          <ArrowUpRight className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-foreground" />
        </div>
      </Card>
    </Link>
  );
}
