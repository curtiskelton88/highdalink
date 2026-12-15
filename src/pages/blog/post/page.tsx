import { Link, useParams } from "react-router-dom";
import { useQuery } from "convex/react";
import { ArrowLeft, FileQuestion } from "lucide-react";
import { api } from "@/convex/_generated/api.js";
import PublicPage from "@/components/site/public-page.tsx";
import { Badge } from "@/components/ui/badge.tsx";
import { Button } from "@/components/ui/button.tsx";
import { Skeleton } from "@/components/ui/skeleton.tsx";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty.tsx";
import ArticleBody from "../_components/article-body.tsx";
import ArticleCta from "../_components/article-cta.tsx";
import PostCard from "../_components/post-card.tsx";
import PostMeta from "../_components/post-meta.tsx";

const SITE_URL = "https://highdalink.com";

function ArticleSkeleton() {
  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 px-5 py-16">
      <Skeleton className="h-5 w-32" />
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-5 w-48" />
      {Array.from({ length: 5 }).map((_, i) => (
        <Skeleton key={i} className="h-24 w-full" />
      ))}
    </div>
  );
}

function ArticleNotFound() {
  return (
    <div className="mx-auto w-full max-w-3xl px-5 py-24">
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <FileQuestion />
          </EmptyMedia>
          <EmptyTitle>Article not found</EmptyTitle>
          <EmptyDescription>This article may have moved or is no longer published.</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button asChild size="sm">
            <Link to="/blog" className="cursor-pointer">
              Browse all articles
            </Link>
          </Button>
        </EmptyContent>
      </Empty>
    </div>
  );
}

export default function BlogPostPage() {
  const { slug = "" } = useParams();
  const data = useQuery(api.blog.posts.getBySlug, { slug });

  if (data === undefined) {
    return (
      <PublicPage>
        <ArticleSkeleton />
      </PublicPage>
    );
  }
  if (data === null) {
    return (
      <PublicPage>
        <title>Article not found | Highdalink</title>
        <ArticleNotFound />
      </PublicPage>
    );
  }

  const { post, related } = data;
  const url = `${SITE_URL}/blog/${post.slug}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    mainEntityOfPage: url,
    keywords: post.tags.join(", "),
    author: { "@type": "Organization", name: "Highdalink", url: SITE_URL },
    publisher: { "@type": "Organization", name: "Highdalink", url: SITE_URL },
  };

  return (
    <PublicPage>
      <title>{`${post.title} | Highdalink`}</title>
      <meta name="description" content={post.excerpt} />
      <link rel="canonical" href={url} />
      <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>

      <article>
        <header className="border-b border-border/60 bg-sidebar text-sidebar-foreground">
          <div className="mx-auto w-full max-w-3xl px-5 py-14 md:py-20">
            <Link
              to="/blog"
              className="inline-flex cursor-pointer items-center gap-2 text-sm text-sidebar-foreground/70 transition-colors hover:text-sidebar-foreground"
            >
              <ArrowLeft className="size-4" /> All articles
            </Link>
            <div className="flex flex-wrap gap-2 pt-6">
              {post.tags.map((tag) => (
                <Badge key={tag} className="bg-accent/20 font-mono text-[10px] uppercase tracking-wider text-accent">
                  {tag}
                </Badge>
              ))}
            </div>
            <h1 className="pt-4 font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-balance md:text-5xl">
              {post.title}
            </h1>
            <p className="pt-4 text-lg text-sidebar-foreground/75">{post.excerpt}</p>
            <PostMeta
              publishedAt={post.publishedAt}
              readingMinutes={post.readingMinutes}
              className="flex flex-wrap items-center gap-3 pt-6 text-sm text-sidebar-foreground/60"
            />
          </div>
        </header>

        <div className="mx-auto w-full max-w-3xl space-y-14 px-5 py-14">
          <ArticleBody content={post.content} />
          <ArticleCta />
        </div>
      </article>

      {related.length > 0 && (
        <section className="border-t border-border/60 bg-muted/40">
          <div className="mx-auto w-full max-w-7xl px-5 py-14">
            <h2 className="pb-8 font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight">
              Keep reading
            </h2>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => (
                <PostCard key={p._id} post={p} />
              ))}
            </div>
          </div>
        </section>
      )}
    </PublicPage>
  );
}
