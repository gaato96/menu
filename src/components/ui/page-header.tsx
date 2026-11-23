import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * The top of every Papel screen: a mono eyebrow, one Big Shoulders headline
 * (the only display line in the section), an optional line of context, and
 * the actions on the right. Left-aligned on purpose — no centered heroes in
 * the back office.
 */
export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  className,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <header
      className={cn("flex flex-wrap items-end justify-between gap-x-6 gap-y-4", className)}
    >
      <div className="min-w-0">
        {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
        <h1 className="display text-4xl text-ink-900 sm:text-5xl">{title}</h1>
        {description && <p className="mt-2 max-w-[65ch] text-sm text-ink-500">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}

/** A section title inside a page: small display caps with an optional aside. */
export function SectionTitle({
  children,
  aside,
  className,
}: {
  children: ReactNode;
  aside?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex items-baseline justify-between gap-3", className)}>
      <h2 className="display text-xl text-ink-900">{children}</h2>
      {aside && <div className="eyebrow">{aside}</div>}
    </div>
  );
}

/**
 * A figure laid out like a receipt line: the label printed small above, the
 * number big in mono. Used instead of a row of identical stat cards.
 */
export function Figure({
  label,
  value,
  hint,
  size = "md",
  className,
}: {
  label: ReactNode;
  value: ReactNode;
  hint?: ReactNode;
  size?: "md" | "lg" | "xl";
  className?: string;
}) {
  return (
    <div className={cn("min-w-0", className)}>
      <p className="eyebrow">{label}</p>
      <p
        className={cn(
          "num mt-1 leading-none font-semibold text-ink-900",
          size === "md" && "text-2xl",
          size === "lg" && "text-4xl",
          size === "xl" && "text-5xl sm:text-6xl",
        )}
      >
        {value}
      </p>
      {hint && <div className="mt-1.5 text-xs text-ink-500">{hint}</div>}
    </div>
  );
}

/** Empty state: a blank ticket outline on a faded dot grid, one line, one action. */
export function EmptyState({
  title,
  description,
  action,
  className,
}: {
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "dot-grid flex flex-col items-center justify-center gap-3 rounded-card px-6 py-12 text-center",
        className,
      )}
    >
      <div
        aria-hidden
        className="relative h-16 w-12 rounded-t-md border-2 border-dashed border-ink-300 bg-surface/60"
      />
      <p className="relative font-semibold text-ink-900">{title}</p>
      {description && (
        <p className="relative max-w-sm text-sm text-ink-500">{description}</p>
      )}
      {action && <div className="relative mt-1">{action}</div>}
    </div>
  );
}

/** The content frame of every Papel screen: contained, generous gutters. */
export function PageFrame({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("mx-auto w-full max-w-[1280px] px-4 py-6 sm:px-8 sm:py-9", className)}>{children}</div>
  );
}
