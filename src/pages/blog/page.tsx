import { usePaginatedQuery } from "convex/react";
import { Newspaper } from "lucide-react";
import { api } from "@/convex/_generated/api.js";
import PublicPage from "@/components/site/public-page.tsx";
import { Button } from "@/components/ui/button.tsx";
import { Skeleton } from "@/components/ui/skeleton.tsx";
import { Spinner } from "@/components/ui/spinner.tsx";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty.tsx";
import PostCard from "./_components/post-card.tsx";

const PAGE_SIZE = 12;

function PostGrid() {
  const { results, status, loadMore } = usePaginatedQuery(api.blog.posts.list, {}, { initialNumItems: PAGE_SIZE });

  if (status === "LoadingFirstPage") {
    return (
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-72 w-full rounded-xl" />
        ))}
      </div>
    );
  }

  if (status === "Exhausted" && results.length === 0) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Newspaper />
          </EmptyMedia>
          <EmptyTitle>No articles yet</EmptyTitle>
          <EmptyDescription>New guides are on the way. Check back soon.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <div className="space-y-10">
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {results.map((post) => (
          <PostCard key={post._id} post={post} />
        ))}
      </div>
      {(status === "CanLoadMore" || status === "LoadingMore") && (
        <div className="flex justify-center">
          <Button variant="secondary" disabled={status === "LoadingMore"} onClick={() => loadMore(PAGE_SIZE)}>
            {status === "LoadingMore" && <Spinner />}
            Load more articles
          </Button>
        </div>
      )}
    </div>
  );
}

export default function BlogPage() {
  return (
    <PublicPage>
      <title>SEO & Link Building Blog | Highdalink</title>
      <meta
        name="description"
        content="Guides on backlink audits, the Google Disavow Tool, enterprise link building and SERP strategy from the Highdalink team."
      />
      <link rel="canonical" href="https://highdalink.com/blog" />

      <section className="border-b border-border/60 bg-sidebar text-sidebar-foreground">
        <div className="mx-auto w-full max-w-7xl px-5 py-16 md:py-20">
          <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-accent">The Highdalink Blog</p>
          <h1 className="max-w-3xl pt-3 font-[family-name:var(--font-display)] text-4xl font-bold tracking-tight text-balance md:text-5xl">
            Link building and SEO guides that move rankings
          </h1>
          <p className="max-w-2xl pt-4 text-sidebar-foreground/75">
            Practical playbooks on backlink audits, disavowing toxic links, enterprise outreach and
            winning more of the search results page.
          </p>
        </div>
      </section>

      <div className="mx-auto w-full max-w-7xl px-5 py-14">
        <PostGrid />
      </div>
    </PublicPage>
  );
}
