"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { clearHash } from "@/lib/clear-hash";

/**
 * Floating "back to top" arrow. The header only exists at the top of the
 * page, so the arrow appears once the hero (or, on pages without one, the
 * header) has scrolled out of view.
 */
export function BackToTop() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const landmark = document.querySelector(".hero-stage") ?? document.querySelector(".site-header");
    if (!landmark || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(([entry]) => {
      // Only once it has left through the top, not before it's reached.
      setVisible(!entry.isIntersecting && entry.boundingClientRect.top < 0);
    });
    observer.observe(landmark);
    return () => observer.disconnect();
  }, [pathname]);

  function scrollToTop() {
    // Smooth or instant comes from CSS `scroll-behavior`, which is already
    // turned off for prefers-reduced-motion. Any "#section" left in the URL
    // by the nav is cleared, since the page is back at the top.
    clearHash();
    window.scrollTo({ top: 0 });
    // The button hides at the top, so hand focus to the start of the page
    // (the wordmark) for keyboard users instead of dropping it on <body>.
    document.querySelector<HTMLElement>(".site-header a")?.focus({ preventScroll: true });
  }

  return (
    <button
      type="button"
      className="back-to-top"
      onClick={scrollToTop}
      aria-label="Back to top"
      data-visible={visible}
      aria-hidden={!visible}
      tabIndex={visible ? undefined : -1}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M12 19V5M5.5 11.5 12 5l6.5 6.5" />
      </svg>
    </button>
  );
}
