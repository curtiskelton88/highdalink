import { Link, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery } from "convex/react";
import { toast } from "sonner";
import { ArrowLeft, FileQuestion } from "lucide-react";
import { api } from "@/convex/_generated/api.js";
import type { Doc } from "@/convex/_generated/dataModel";
import { Button } from "@/components/ui/button.tsx";
import { Skeleton } from "@/components/ui/skeleton.tsx";
import { Empty, EmptyContent, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty.tsx";
import { useIsAdmin } from "@/hooks/use-is-admin.ts";
import { errorMessage } from "@/lib/errors.ts";
import AdminShell from "../../_components/admin-shell.tsx";
import PostForm from "../_components/post-form.tsx";
import { parseTags, type PostFormValues } from "../_lib/post-form.ts";

const EMPTY_VALUES: PostFormValues = { title: "", slug: "", excerpt: "", content: "", tags: "", status: "draft" };

function toFormValues(post: Doc<"posts">): PostFormValues {
  return {
    title: post.title,
    slug: post.slug,
    excerpt: post.excerpt,
    content: post.content,
    tags: post.tags.join(", "),
    status: post.status,
  };
}

function toArgs(values: PostFormValues) {
  return { ...values, tags: parseTags(values.tags) };
}

function NewPost() {
  const create = useMutation(api.blog.admin.create);
  const navigate = useNavigate();
  const handleSubmit = async (values: PostFormValues) => {
    try {
      await create(toArgs(values));
      toast.success(values.status === "published" ? "Article published" : "Draft saved");
      void navigate("/admin/blog");
    } catch (error) {
      toast.error(errorMessage(error, "Could not create the article"));
    }
  };
  return <PostForm isNew defaultValues={EMPTY_VALUES} onSubmit={handleSubmit} />;
}

function EditPost({ postId }: { postId: string }) {
  const post = useQuery(api.blog.admin.get, { postId });
  const update = useMutation(api.blog.admin.update);

  if (post === undefined) return <Skeleton className="h-[600px] w-full" />;
  if (post === null) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <FileQuestion />
          </EmptyMedia>
          <EmptyTitle>Article not found</EmptyTitle>
        </EmptyHeader>
        <EmptyContent>
          <Button asChild size="sm">
            <Link to="/admin/blog">Back to articles</Link>
          </Button>
        </EmptyContent>
      </Empty>
    );
  }

  const handleSubmit = async (values: PostFormValues) => {
    try {
      await update({ postId: post._id, ...toArgs(values) });
      toast.success("Article saved");
    } catch (error) {
      toast.error(errorMessage(error, "Could not save the article"));
    }
  };
  // key resets the form if the admin switches between articles
  return <PostForm key={post._id} isNew={false} defaultValues={toFormValues(post)} onSubmit={handleSubmit} />;
}

export default function AdminBlogEditorPage() {
  const { postId } = useParams();
  const { isAdmin } = useIsAdmin();
  const isNew = !postId || postId === "new";

  return (
    <AdminShell>
      <div className="pb-8">
        <Link
          to="/admin/blog"
          className="inline-flex cursor-pointer items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" /> All articles
        </Link>
        <h1 className="pt-3 font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight md:text-4xl">
          {isNew ? "New article" : "Edit article"}
        </h1>
      </div>
      {isAdmin && (isNew ? <NewPost /> : <EditPost postId={postId} />)}
    </AdminShell>
  );
}
