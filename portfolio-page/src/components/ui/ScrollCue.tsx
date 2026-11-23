"use client";

import type { MouseEvent } from "react";
import { HeroItem } from "@/components/motion/HeroItem";

/**
 * Mouse-shaped scroll cue at the foot of a section. The wheel dot drifts
 * down on a loop; clicking it scrolls to the next section (no #hash, so
 * the URL stays clean). It takes the section's text colour, so it works
 * on light and dark sections alike.
 *
 * In the hero, pass `heroIndex` so it springs in with the rest of the hero
 * copy after the intro doors.
 */
export function ScrollCue({ heroIndex }: { heroIndex?: number }) {
  const button = (
    <button type="button" aria-label="Scroll to the next section" onClick={scrollToNextSection}>
      <span className="scroll-mouse" aria-hidden="true">
        <span className="scroll-wheel" />
      </span>
    </button>
  );

  if (heroIndex === undefined) return <div className="scroll-cue">{button}</div>;
  return (
    <HeroItem index={heroIndex} className="scroll-cue hero-scroll-cue">
      {button}
    </HeroItem>
  );
}

function scrollToNextSection(event: MouseEvent<HTMLButtonElement>) {
  const next = event.currentTarget.closest("section")?.nextElementSibling;
  next?.scrollIntoView({ block: "start" });
}
