import { ConvexError } from "convex/values";

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const LIMITS = {
  title: 160,
  excerpt: 400,
  content: 100_000,
  tags: 8,
  tag: 40,
} as const;

export type PostInput = {
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  tags: string[];
};

function fail(message: string): never {
  throw new ConvexError({ code: "BAD_REQUEST", message });
}

// Trims and checks every post field so direct callers cannot bypass the editor's rules
export function cleanPostInput(input: PostInput): PostInput {
  const slug = input.slug.trim().toLowerCase();
  const title = input.title.trim();
  const excerpt = input.excerpt.trim();
  const content = input.content.trim();
  const tags = [...new Set(input.tags.map((t) => t.trim()).filter(Boolean))];

  if (!title) fail("Title is required");
  if (title.length > LIMITS.title) fail(`Title must be under ${LIMITS.title} characters`);
  if (!SLUG_PATTERN.test(slug)) fail("URL slug can only use lowercase letters, numbers and hyphens");
  if (slug.length > 120) fail("URL slug is too long");
  if (!excerpt) fail("Summary is required");
  if (excerpt.length > LIMITS.excerpt) fail(`Summary must be under ${LIMITS.excerpt} characters`);
  if (!content) fail("Article content is required");
  if (content.length > LIMITS.content) fail("Article is too long");
  if (tags.length > LIMITS.tags) fail(`Use at most ${LIMITS.tags} tags`);
  if (tags.some((t) => t.length > LIMITS.tag)) fail(`Each tag must be under ${LIMITS.tag} characters`);

  return { slug, title, excerpt, content, tags };
}
