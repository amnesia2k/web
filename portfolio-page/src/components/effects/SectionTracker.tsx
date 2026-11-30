"use client";

import { useEffect } from "react";
import { track } from "@/lib/analytics";

/** Shorter glimpses (scrolling past) aren't worth an event. */
const MIN_SECONDS = 1;

/**
 * Sends `section_viewed` with how long each home page section (a
 * `main section[id]`) was on screen. A section counts as viewed while it
 * fills at least 40% of the viewport, or at least half of it is visible
 * (for sections shorter than that). The timer pauses while the tab is
 * hidden, and time is sent when a section leaves view or the page closes.
 */
export function SectionTracker() {
  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>("main section[id]"));
    if (!sections.length) return;

    /** When each section came into view, while it is in view. */
    const startedAt = new Map<string, number>();
    /** Sections in view right now, kept while the tab is hidden. */
    const inView = new Set<string>();

    const flush = (id: string, beacon = false) => {
      const start = startedAt.get(id);
      if (start === undefined) return;
      startedAt.delete(id);
      const seconds = (performance.now() - start) / 1000;
      if (seconds >= MIN_SECONDS) {
        track("section_viewed", { section: id, seconds: Math.round(seconds * 10) / 10 }, { beacon });
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = entry.target.id;
          const visible =
            entry.isIntersecting &&
            (entry.intersectionRect.height >= innerHeight * 0.4 || entry.intersectionRatio >= 0.5);
          if (visible && !inView.has(id)) {
            inView.add(id);
            if (document.visibilityState === "visible") startedAt.set(id, performance.now());
          } else if (!visible && inView.has(id)) {
            inView.delete(id);
            flush(id);
          }
        }
      },
      { threshold: Array.from({ length: 21 }, (_, i) => i / 20) },
    );
    sections.forEach((section) => observer.observe(section));

    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        // The tab may never come back, so send now (a beacon survives unload).
        for (const id of inView) flush(id, true);
      } else {
        for (const id of inView) startedAt.set(id, performance.now());
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      for (const id of inView) flush(id);
    };
  }, []);

  return null;
}
