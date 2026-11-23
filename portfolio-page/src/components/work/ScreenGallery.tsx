"use client";

import { useEffect, useRef, useState } from "react";
import { SanityImage } from "@/components/ui/SanityImage";
import type { ImageAsset } from "@/content/types";
import { useCustomScrollbar } from "@/lib/use-custom-scrollbar";

/**
 * A project's screenshots as one horizontal strip, in the order set in the
 * Studio. Every screen opens full size in a new tab.
 */
export function ScreenGallery({ title, screens }: { title: string; screens: ImageAsset[] }) {
  return (
    <div className="screen-gallery">
      <ScreenPanel screens={screens} label={`${title} screens`} />
    </div>
  );
}

function ScreenPanel({ screens, label }: { screens: ImageAsset[]; label: string }) {
  const [edges, setEdges] = useState({ atStart: true, atEnd: true });
  const stripRef = useRef<HTMLUListElement>(null);
  const scrollbarRef = useRef<HTMLDivElement>(null);
  useCustomScrollbar(scrollbarRef, stripRef, "x");

  // Arrows show only while the strip overflows, and disable at either end.
  useEffect(() => {
    const strip = stripRef.current;
    if (!strip) return;
    const update = () => {
      const max = strip.scrollWidth - strip.clientWidth;
      setEdges({ atStart: strip.scrollLeft <= 1, atEnd: strip.scrollLeft >= max - 1 });
    };
    update();
    strip.addEventListener("scroll", update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(strip);
    for (const item of strip.children) observer.observe(item);
    return () => {
      strip.removeEventListener("scroll", update);
      observer.disconnect();
    };
  }, []);

  function scrollStrip(direction: 1 | -1) {
    const strip = stripRef.current;
    if (!strip) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    strip.scrollBy({ left: direction * strip.clientWidth * 0.8, behavior: reduced ? "instant" : "smooth" });
  }

  const overflowing = !(edges.atStart && edges.atEnd);

  return (
    <div className="screen-panel" role="region" aria-label={label}>
      <ul className="screen-strip" ref={stripRef}>
        {screens.map((screen, index) => {
          const wide = screen.width > screen.height;
          return (
            <li key={screen.src} className={wide ? "screen screen-wide" : "screen"}>
              <a
                href={screen.src}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open screen ${index + 1} of ${screens.length} full size`}
              >
                <SanityImage
                  image={screen}
                  sizes={wide ? "(max-width: 46rem) 100vw, 46rem" : "16rem"}
                />
              </a>
            </li>
          );
        })}
      </ul>
      <div className="screen-scrollbar custom-scrollbar" ref={scrollbarRef} aria-hidden="true" hidden />
      {overflowing ? (
        <div className="screen-arrows">
          <button
            type="button"
            aria-label="Scroll screens back"
            disabled={edges.atStart}
            onClick={() => scrollStrip(-1)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M19 12H5M11 6l-6 6 6 6" />
            </svg>
          </button>
          <button
            type="button"
            aria-label="Scroll screens forward"
            disabled={edges.atEnd}
            onClick={() => scrollStrip(1)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </button>
        </div>
      ) : null}
    </div>
  );
}
