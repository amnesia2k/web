import { stagger, type Transition, type Variants } from "motion/react";

/**
 * Shared motion tokens. Every Motion animation on the site pulls from here
 * so timing stays consistent and can be tuned in one place.
 */

/** Same curve as the CSS `--ease-out` token. */
export const easeOut = [0.2, 0.7, 0.22, 1] as const;

/** Soft, well-damped spring for the hero entrance. */
export const heroSpring: Transition = { type: "spring", stiffness: 240, damping: 26, mass: 0.9 };

/** Reveal once, when a fifth of the element is on screen. */
export const viewportOnce = { once: true, amount: 0.2 } as const;

/** Parent of a staggered group: orchestrates its children only. */
export function revealGroup(interval = 0.08, startDelay = 0): Variants {
  return {
    hidden: {},
    shown: { transition: { delayChildren: stagger(interval, { startDelay }) } },
  };
}

/** Default item: fade and rise. */
export const rise: Variants = {
  hidden: { opacity: 0, y: 18 },
  shown: { opacity: 1, y: 0, transition: { duration: 0.6, ease: easeOut } },
};

/** Fade only, for graphics that shouldn't move. */
export const fade: Variants = {
  hidden: { opacity: 0 },
  shown: { opacity: 1, transition: { duration: 0.7, ease: easeOut } },
};

/** Text line sliding up from behind a mask (parent clips overflow). */
export const maskLine: Variants = {
  hidden: { y: "108%" },
  shown: { y: "0%", transition: { duration: 0.85, ease: easeOut } },
};

/** Hero copy: hidden behind the doors, springs in as they open. */
export const heroItem: Variants = {
  hidden: { opacity: 0, y: 26, transition: { duration: 0 } },
  shown: (index: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { ...heroSpring, delay: index * 0.08 },
  }),
};

/**
 * Work showcase slides. `custom` is the direction of travel (1 = next,
 * -1 = previous), so a slide enters from the side it is coming from.
 * Exits are a plain fade: they must not depend on a stale direction.
 */
export const slideVisual: Variants = {
  hidden: (direction: number = 1) => ({ opacity: 0, x: direction * 56, scale: 0.98 }),
  shown: { opacity: 1, x: 0, scale: 1, transition: { duration: 0.7, ease: easeOut } },
  exit: { opacity: 0, transition: { duration: 0.22, ease: "easeIn" } },
};

export const slideCopy: Variants = {
  hidden: {},
  shown: { transition: { delayChildren: stagger(0.06, { startDelay: 0.08 }) } },
  exit: { opacity: 0, transition: { duration: 0.18, ease: "easeIn" } },
};

export const slideItem: Variants = {
  hidden: (direction: number = 1) => ({ opacity: 0, x: direction * 22 }),
  shown: { opacity: 1, x: 0, transition: { duration: 0.55, ease: easeOut } },
};
