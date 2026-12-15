import { Link } from "react-router-dom";
import { useMutation, useQuery } from "convex/react";
import { toast } from "sonner";
import { ExternalLink, Newspaper, PenSquare, Plus, Trash2 } from "lucide-react";
import { api } from "@/convex/_generated/api.js";
import type { Id } from "@/convex/_generated/dataModel";
import { Badge } from "@/components/ui/badge.tsx";
import { Button } from "@/components/ui/button.tsx";
import { Card } from "@/components/ui/card.tsx";
import { Skeleton } from "@/components/ui/skeleton.tsx";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog.tsx";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty.tsx";
import { useIsAdmin } from "@/hooks/use-is-admin.ts";
import { errorMessage } from "@/lib/errors.ts";
import { formatPostDate } from "@/pages/blog/_components/post-meta.tsx";
import AdminShell from "../_components/admin-shell.tsx";

function DeleteButton({ postId, title }: { postId: Id<"posts">; title: string }) {
  const remove = useMutation(api.blog.admin.remove);
  const handleDelete = async () => {
    try {
      await remove({ postId });
      toast.success("Article deleted");
    } catch (error) {
      toast.error(errorMessage(error, "Could not delete the article"));
    }
  };
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button size="icon" variant="ghost" aria-label="Delete article">
          <Trash2 className="text-destructive" />
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this article?</AlertDialogTitle>
          <AlertDialogDescription>
            {`"${title}" will be removed from the blog permanently.`}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={() => void handleDelete()}>Delete</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function PostList() {
  const posts = useQuery(api.blog.admin.listAll);

  if (posts === undefined) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-20 w-full" />
        ))}
      </div>
    );
  }

  if (posts.length === 0) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Newspaper />
          </EmptyMedia>
          <EmptyTitle>No articles yet</EmptyTitle>
          <EmptyDescription>Write your first article to start the blog.</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button asChild size="sm">
            <Link to="/admin/blog/new">New article</Link>
          </Button>
        </EmptyContent>
      </Empty>
    );
  }

  return (
    <div className="space-y-3">
      {posts.map((post) => (
        <Card key={post._id} className="gap-0 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="truncate font-medium">{post.title}</p>
                <Badge
                  className={
                    post.status === "published"
                      ? "border-transparent bg-accent/30 text-accent-foreground dark:text-accent"
                      : "border-transparent bg-secondary text-secondary-foreground"
                  }
                >
                  {post.status === "published" ? "Published" : "Draft"}
                </Badge>
              </div>
              <p className="truncate pt-1 text-xs text-muted-foreground">
                /blog/{post.slug} &middot; {formatPostDate(post.publishedAt)} &middot; {post.readingMinutes} min read
              </p>
            </div>
            <div className="flex items-center gap-1">
              {post.status === "published" && (
                <Button size="icon" variant="ghost" asChild aria-label="View on blog">
                  <Link to={`/blog/${post.slug}`}>
                    <ExternalLink />
                  </Link>
                </Button>
              )}
              <Button size="sm" variant="secondary" asChild>
                <Link to={`/admin/blog/${post._id}`}>
                  <PenSquare /> Edit
                </Link>
              </Button>
              <DeleteButton postId={post._id} title={post.title} />
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}

export default function AdminBlogPage() {
  const { isAdmin } = useIsAdmin();
  return (
    <AdminShell>
      <div className="flex flex-wrap items-end justify-between gap-4 pb-8">
        <div>
          <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
            Admin Console
          </p>
          <h1 className="pt-3 font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight md:text-4xl">
            Blog
          </h1>
          <p className="pt-2 text-sm text-muted-foreground">
            Changes go live on the public blog as soon as you save.
          </p>
        </div>
        <Button asChild>
          <Link to="/admin/blog/new">
            <Plus /> New article
          </Link>
        </Button>
      </div>
      {isAdmin && <PostList />}
    </AdminShell>
  );
}
