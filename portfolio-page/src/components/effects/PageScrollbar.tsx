"use client";

import { useRef } from "react";
import { useCustomScrollbar } from "@/lib/use-custom-scrollbar";

/**
 * Slim custom scrollbar for the page on fine pointers. It replaces the
 * native one only when it can be shown, stays keyboard-operable, and turns
 * itself off in forced-colors mode. Logic: lib/use-custom-scrollbar.ts.
 */
export function PageScrollbar() {
  const barRef = useRef<HTMLDivElement>(null);
  useCustomScrollbar(barRef);

  return (
    <div
      ref={barRef}
      className="page-scrollbar custom-scrollbar"
      role="scrollbar"
      aria-label="Scroll page"
      aria-controls="top"
      aria-orientation="vertical"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={0}
      tabIndex={0}
      hidden
    />
  );
}
