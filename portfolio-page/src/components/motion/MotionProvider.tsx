"use client";

import { domMax, LazyMotion, MotionConfig } from "motion/react";
import type { ReactNode } from "react";

/**
 * - LazyMotion + `m` components keep Motion's bundle small; `domMax` is
 *   needed for the layout animation on the Work filter.
 * - reducedMotion="user": visitors who ask for less motion get fades only,
 *   no movement.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={domMax} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}
