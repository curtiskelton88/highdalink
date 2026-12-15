import { cn } from "@/lib/utils.ts";

type SectionHeadingProps = { eyebrow: string; title: string; intro?: string; className?: string; invert?: boolean };

export default function SectionHeading({ eyebrow, title, intro, className, invert }: SectionHeadingProps) {
  return (
    <div className={cn("max-w-3xl", className)}>
      <p
        className={cn(
          "font-mono text-xs font-medium uppercase tracking-[0.2em]",
          invert ? "text-accent" : "text-accent-foreground dark:text-accent",
        )}
      >
        {eyebrow}
      </p>
      <h2 className="text-balance pt-4 font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight md:text-5xl">
        {title}
      </h2>
      {intro && (
        <p className={cn("pt-4 text-lg", invert ? "text-sidebar-foreground/75" : "text-muted-foreground")}>{intro}</p>
      )}
    </div>
  );
}
