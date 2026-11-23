"use client";

import type { ReactNode } from "react";
import { clearHash } from "@/lib/clear-hash";

/**
 * The wordmark on the home page. It links to "/" (so the URL stays clean,
 * with no "#top" in the status bar or address bar) but, as a plain click,
 * scrolls back to the top instead of reloading the page.
 */
export function HomeLink({ className, label, children }: { className: string; label: string; children: ReactNode }) {
  return (
    <a
      className={className}
      href="/"
      aria-label={label}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
        event.preventDefault();
        clearHash();
        window.scrollTo({ top: 0 });
      }}
    >
      {children}
    </a>
  );
}
