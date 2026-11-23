import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * Status chip: tinted pill, the full status colour as text. Works on Papel and
 * on Plancha because the status tokens are re-inked inside `.plancha`.
 */
const TONES = {
  neutral: "bg-ink-100 text-ink-700",
  pending: "bg-status-pending-soft text-status-pending",
  confirmed: "bg-status-confirmed-soft text-status-confirmed",
  kitchen: "bg-status-kitchen-soft text-status-kitchen",
  transit: "bg-status-transit-soft text-status-transit",
  done: "bg-status-done-soft text-status-done",
  cancelled: "bg-status-cancelled-soft text-status-cancelled",
  danger: "bg-danger-soft text-danger",
  warning: "bg-warning-soft text-warning",
  success: "bg-success-soft text-success",
  brand: "bg-brand-soft text-brand",
  hot: "bg-ember/15 text-ember-ink",
} as const;

export type ChipTone = keyof typeof TONES;

export function Chip({
  tone = "neutral",
  dot,
  mono,
  className,
  children,
}: {
  tone?: ChipTone;
  /** A small leading dot; "live" makes it breathe. */
  dot?: boolean | "live";
  mono?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap",
        mono && "num tracking-tight",
        TONES[tone],
        className,
      )}
    >
      {dot && (
        <span
          aria-hidden
          className={cn("size-1.5 rounded-full bg-current", dot === "live" && "animate-breathe")}
        />
      )}
      {children}
    </span>
  );
}
