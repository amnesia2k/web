"use client";

import type { PointerEvent, ReactNode } from "react";

/**
 * A hero social link with a small magnetic pull: while a mouse is over it,
 * the button leans towards the cursor (via --mx / --my, read by hero.css).
 * Touch and pen are ignored, and reduced motion turns the lean off in CSS.
 */
export function HeroSocialLink({ href, children }: { href: string; children: ReactNode }) {
  function lean(event: PointerEvent<HTMLAnchorElement>) {
    if (event.pointerType !== "mouse") return;
    const link = event.currentTarget;
    const box = link.getBoundingClientRect();
    const x = (event.clientX - (box.left + box.width / 2)) * 0.25;
    const y = (event.clientY - (box.top + box.height / 2)) * 0.35;
    link.style.setProperty("--mx", `${x.toFixed(1)}px`);
    link.style.setProperty("--my", `${y.toFixed(1)}px`);
  }

  function settle(event: PointerEvent<HTMLAnchorElement>) {
    event.currentTarget.style.removeProperty("--mx");
    event.currentTarget.style.removeProperty("--my");
  }

  return (
    <a href={href} target="_blank" rel="noopener noreferrer" onPointerMove={lean} onPointerLeave={settle}>
      {children}
    </a>
  );
}
