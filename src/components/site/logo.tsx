import { Link } from "react-router-dom";
import { cn } from "@/lib/utils.ts";

type LogoVariant = "header" | "footer" | "portal";

type LogoProps = {
  className?: string;
  /** Renders as a plain element instead of a link (for footers/dark headers) */
  asLink?: boolean;
  variant?: LogoVariant;
};

const variantClasses: Record<LogoVariant, string> = {
  header: "h-10 sm:h-11 w-auto max-w-[200px] dark:brightness-110 dark:contrast-105",
  footer: "h-11 w-auto max-w-[220px] rounded-md bg-white/95 px-2.5 py-1.5 shadow-sm",
  portal: "h-9 w-auto max-w-[180px] dark:brightness-110",
};

export default function Logo({
  className,
  asLink = true,
  variant = "header",
}: LogoProps) {
  const content = (
    <span className={cn("inline-flex items-center shrink-0", className)}>
      <img
        src="/logo.png"
        alt="Highdalink"
        className={cn("object-contain select-none", variantClasses[variant])}
      />
    </span>
  );

  if (!asLink) return content;
  return (
    <Link to="/" className="inline-flex items-center cursor-pointer shrink-0">
      {content}
    </Link>
  );
}
