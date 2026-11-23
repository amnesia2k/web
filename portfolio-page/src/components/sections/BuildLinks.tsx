"use client";

import { useEffect, useRef, useState } from "react";

type Link = { id: string; title: string };

/**
 * The Web / Server / Mobile pills in "What I build". The heading block they
 * sit in is sticky, so this keeps two things in sync while the panels scroll
 * underneath it:
 * - `--build-index-h` on the grid: the sticky block's height, so a pill jump
 *   lands the panel just below it instead of hidden behind it.
 * - the pill for the panel currently in view is marked `aria-current`.
 */
export function BuildLinks({ links }: { links: Link[] }) {
  const navRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const index = navRef.current?.closest<HTMLElement>(".build-index");
    const grid = index?.parentElement;
    if (!index || !grid) return;

    const panels = links
      .map((link) => document.getElementById(link.id))
      .filter((panel): panel is HTMLElement => panel !== null);

    const measure = () => grid.style.setProperty("--build-index-h", `${index.offsetHeight}px`);
    measure();
    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(index);

    let frame = 0;
    const update = () => {
      frame = 0;
      const gridBox = grid.getBoundingClientRect();
      // Outside the section: nothing is current.
      if (gridBox.bottom <= 0 || gridBox.top >= innerHeight) {
        setActive(null);
        return;
      }
      // A panel is current once its top passes a line a third of the way
      // down the visible space for panels: below the sticky heading on
      // phones (where it sits on top of them), the whole screen on desktop
      // (where it sits beside them).
      const stacked = getComputedStyle(grid).gridTemplateColumns.split(" ").length === 1;
      const stuckBottom = stacked ? Math.max(index.getBoundingClientRect().bottom, 0) : 0;
      const line = stuckBottom + (innerHeight - stuckBottom) / 3;
      let current: string | null = null;
      for (const panel of panels) {
        if (panel.getBoundingClientRect().top <= line) current = panel.id;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);

    return () => {
      resizeObserver.disconnect();
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [links]);

  return (
    <nav ref={navRef} className="build-links" aria-label="Engineering areas">
      {links.map((link) => (
        <a key={link.id} href={`#${link.id}`} aria-current={active === link.id ? "true" : undefined}>
          {link.title}
        </a>
      ))}
    </nav>
  );
}
