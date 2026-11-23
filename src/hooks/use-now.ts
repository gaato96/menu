"use client";

import { useEffect, useState } from "react";

/**
 * One shared clock per interval for the whole page: every timer on the board
 * reads the same tick instead of mounting its own setInterval.
 */
const listeners = new Map<number, Set<(n: number) => void>>();
const timers = new Map<number, number>();

function subscribe(intervalMs: number, fn: (n: number) => void) {
  let set = listeners.get(intervalMs);
  if (!set) {
    set = new Set();
    listeners.set(intervalMs, set);
    timers.set(
      intervalMs,
      window.setInterval(() => {
        const n = Date.now();
        listeners.get(intervalMs)?.forEach((l) => l(n));
      }, intervalMs),
    );
  }
  set.add(fn);
  return () => {
    set!.delete(fn);
    if (set!.size === 0) {
      window.clearInterval(timers.get(intervalMs));
      timers.delete(intervalMs);
      listeners.delete(intervalMs);
    }
  };
}

export function useNow(intervalMs = 1000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => subscribe(intervalMs, setNow), [intervalMs]);
  return now;
}
