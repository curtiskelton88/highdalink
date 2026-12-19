import { Link } from "react-router-dom";
import { cn } from "@/lib/utils.ts";

type LogoProps = {
  className?: string;
  /** Renders as a plain element instead of a link (for footers/dark headers) */
  asLink?: boolean;
};

export default function Logo({ className, asLink = true }: LogoProps) {
  const content = (
    <span className={cn("inline-flex items-center", className)}>
      <img
        src="/logo.png"
        alt="Highdalink"
        className="h-8 w-auto object-contain"
      />
    </span>
  );

  if (!asLink) return content;
  return (
    <Link to="/" className="cursor-pointer">
      {content}
    </Link>
  );
}