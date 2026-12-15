import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, PenLine } from "lucide-react";
import { Button } from "@/components/ui/button.tsx";
import { Card } from "@/components/ui/card.tsx";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form.tsx";
import { Input } from "@/components/ui/input.tsx";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select.tsx";
import { Spinner } from "@/components/ui/spinner.tsx";
import { Textarea } from "@/components/ui/textarea.tsx";
import ArticleBody from "@/pages/blog/_components/article-body.tsx";
import { postFormSchema, slugify, type PostFormValues } from "../_lib/post-form.ts";

type PostFormProps = {
  defaultValues: PostFormValues;
  isNew: boolean;
  onSubmit: (values: PostFormValues) => Promise<void>;
};

export default function PostForm({ defaultValues, isNew, onSubmit }: PostFormProps) {
  const [preview, setPreview] = useState(false);
  const form = useForm<PostFormValues>({ resolver: zodResolver(postFormSchema), defaultValues });
  const content = form.watch("content");

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Title</FormLabel>
                <FormControl>
                  <Input
                    placeholder="Complete Backlink Audit Guide"
                    {...field}
                    onChange={(e) => {
                      field.onChange(e);
                      // Suggest a slug for new articles until the admin edits it
                      if (isNew && !form.getFieldState("slug").isDirty) {
                        form.setValue("slug", slugify(e.target.value));
                      }
                    }}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="excerpt"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Excerpt</FormLabel>
                <FormControl>
                  <Textarea rows={3} placeholder="A one or two sentence summary shown on the blog page" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="content"
            render={({ field }) => (
              <FormItem>
                <div className="flex items-center justify-between">
                  <FormLabel>Article</FormLabel>
                  <Button type="button" size="sm" variant="ghost" onClick={() => setPreview((p) => !p)}>
                    {preview ? <PenLine /> : <Eye />}
                    {preview ? "Edit" : "Preview"}
                  </Button>
                </div>
                {preview ? (
                  <Card className="p-6">
                    <ArticleBody content={content} />
                  </Card>
                ) : (
                  <FormControl>
                    <Textarea rows={24} className="font-mono text-sm" placeholder="## Introduction" {...field} />
                  </FormControl>
                )}
                <FormDescription>
                  {"Markdown: ## for headings, **bold**, - for lists, [text](/blog/slug) for links."}
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <Card className="h-fit gap-5 p-5 lg:sticky lg:top-24">
          <FormField
            control={form.control}
            name="status"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Status</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger className="w-full cursor-pointer">
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="draft">Draft (hidden)</SelectItem>
                    <SelectItem value="published">Published (live)</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="slug"
            render={({ field }) => (
              <FormItem>
                <FormLabel>URL slug</FormLabel>
                <FormControl>
                  <Input placeholder="backlink-audit-guide" {...field} />
                </FormControl>
                <FormDescription className="break-all">/blog/{field.value || "..."}</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="tags"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Tags</FormLabel>
                <FormControl>
                  <Input placeholder="Link Building, SEO" {...field} />
                </FormControl>
                <FormDescription>Comma separated, up to 8.</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting && <Spinner />}
            {isNew ? "Create article" : "Save changes"}
          </Button>
        </Card>
      </form>
    </Form>
  );
}
