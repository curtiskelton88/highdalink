import { Link } from "react-router-dom";
import { cn } from "@/lib/utils.ts";

type LogoProps = {
  className?: string;
  /** Renders as a plain element instead of a link (for footers/dark headers) */
  asLink?: boolean;
};

export default function Logo({ className, asLink = true }: LogoProps) {
  const content =
  <span
    className={cn(
      "inline-flex items-center gap-2 font-[family-name:var(--font-display)] text-lg font-extrabold tracking-tight",
      className
    )}>
    
      <span className="grid size-8 place-items-center rounded-md bg-accent text-accent-foreground font-[family-name:var(--font-mono)] font-bold text-lg">
        H
      </span>
      Highdalink
    </span>;


  if (!asLink) return content;
  return (
    <Link to="/" className="cursor-pointer">
      {content}
    </Link>);

}