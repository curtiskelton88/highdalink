import { Link } from "react-router-dom";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { Components } from "react-markdown";

// Internal links ("/blog/...", "/#pricing") stay in the app; external ones open in a new tab
const components: Components = {
  a: ({ href = "", children }) => {
    if (href.startsWith("/")) {
      return (
        <Link to={href} className="cursor-pointer">
          {children}
        </Link>
      );
    }
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className="cursor-pointer">
        {children}
      </a>
    );
  },
};

export default function ArticleBody({ content }: { content: string }) {
  return (
    <div className="prose prose-lg max-w-none dark:prose-invert prose-headings:font-[family-name:var(--font-display)] prose-headings:tracking-tight prose-a:decoration-accent prose-a:decoration-2 prose-a:underline-offset-4 prose-table:text-sm">
      <Markdown remarkPlugins={[remarkGfm]} components={components}>
        {content}
      </Markdown>
    </div>
  );
}
