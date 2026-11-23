"use client";

import { Volume2, VolumeX } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * Browsers block audio until a real tap, so a silent tablet needs an obvious
 * reason why: a full-width strip that stays until somebody touches it. Once
 * unlocked it shrinks to a small sound toggle on the board's toolbar.
 */
export function SoundUnlockBanner({
  unlocked,
  muted,
  onUnlock,
  onToggleMuted,
}: {
  unlocked: boolean;
  muted: boolean;
  onUnlock: () => void;
  onToggleMuted: () => void;
}) {
  if (!unlocked) {
    return (
      <button
        type="button"
        onClick={onUnlock}
        className="flex min-h-touch w-full items-center gap-3 rounded-xl border border-ember/40 bg-ember/10 px-4 text-left text-sm font-semibold text-ink-900"
      >
        <VolumeX className="size-5 shrink-0 text-ember" aria-hidden />
        <span className="flex-1">Tocá para activar el sonido de los pedidos</span>
        <span className="eyebrow !text-ember">Activar</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onToggleMuted}
      aria-pressed={muted}
      aria-label={muted ? "Activar el sonido" : "Silenciar"}
      className={cn(
        "flex size-touch items-center justify-center rounded-lg border",
        muted ? "border-danger/50 text-danger" : "border-ink-200 text-ink-700 hover:bg-ink-100",
      )}
    >
      {muted ? <VolumeX className="size-5" aria-hidden /> : <Volume2 className="size-5" aria-hidden />}
    </button>
  );
}
