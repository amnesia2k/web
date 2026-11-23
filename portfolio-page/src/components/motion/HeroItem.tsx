"use client";

import { m, type HTMLMotionProps } from "motion/react";
import { useIntroPhase } from "@/lib/intro-store";
import { heroItem } from "@/lib/motion";

type Tag = "div" | "p" | "h1" | "li";

/**
 * Hero copy that waits behind the intro doors and springs in, staggered by
 * `index`, as they open. When the intro doesn't play it simply renders in
 * place (the CSS entrance in motion.css covers that case).
 */
export function HeroItem({
  as = "div",
  index = 0,
  ...rest
}: Omit<HTMLMotionProps<"div">, "variants" | "initial" | "animate" | "custom"> & {
  as?: Tag;
  index?: number;
}) {
  const phase = useIntroPhase();
  const Component = m[as] as typeof m.div;
  return (
    <Component
      variants={heroItem}
      custom={index}
      initial={false}
      animate={phase === "playing" ? "hidden" : "shown"}
      {...rest}
    />
  );
}
