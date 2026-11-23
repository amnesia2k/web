"use client";

import { useSyncExternalStore } from "react";

/**
 * Shared state for the opening intro, so the GSAP doors (IntroDoors) can tell
 * the Motion hero when to come in.
 *
 *   playing -> the doors are closed; hero copy waits, hidden behind them
 *   opening -> the doors are parting; hero copy springs in
 *   done    -> intro finished, or never played (skipped / returning visit)
 *
 * The starting value comes from `data-intro` on <html>, which the inline
 * script in app/layout.tsx sets before the first paint.
 */
export type IntroPhase = "playing" | "opening" | "done";

function readInitialPhase(): IntroPhase {
  if (typeof document === "undefined") return "done";
  return document.documentElement.dataset.intro === "play" ? "playing" : "done";
}

let phase: IntroPhase = readInitialPhase();
const listeners = new Set<() => void>();

export function setIntroPhase(next: IntroPhase) {
  if (phase === next) return;
  phase = next;
  if (next === "done") document.documentElement.dataset.intro = "done";
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** The server always renders the finished state; the client then catches up. */
export function useIntroPhase() {
  return useSyncExternalStore(
    subscribe,
    () => phase,
    () => "done" as const,
  );
}
