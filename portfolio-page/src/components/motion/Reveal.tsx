"use client";

import { m, type HTMLMotionProps } from "motion/react";
import { fade, maskLine, revealGroup, rise, viewportOnce } from "@/lib/motion";

type Tag = "div" | "section" | "article" | "nav" | "ul" | "li" | "h2" | "h3" | "p" | "span" | "figure";

type BaseProps = Omit<
  HTMLMotionProps<"div">,
  "variants" | "initial" | "animate" | "whileInView" | "viewport"
> & { as?: Tag };

const itemVariants = { rise, fade, mask: maskLine } as const;

/**
 * Staggers the RevealItems inside it the first time it scrolls into view.
 * Items can sit at any depth inside the group (plain wrappers in between
 * are fine); they animate in the order they appear.
 */
export function RevealGroup({
  as = "div",
  interval,
  delay,
  ...rest
}: BaseProps & { interval?: number; delay?: number }) {
  const Component = m[as] as typeof m.div;
  return (
    <Component
      initial="hidden"
      whileInView="shown"
      viewport={viewportOnce}
      variants={revealGroup(interval, delay)}
      {...rest}
    />
  );
}

/**
 * One animated element inside a RevealGroup. `data-reveal` lets the
 * <noscript> style in the layout show it when JavaScript is off.
 */
export function RevealItem({
  as = "div",
  variant = "rise",
  ...rest
}: BaseProps & { variant?: keyof typeof itemVariants }) {
  const Component = m[as] as typeof m.div;
  return <Component data-reveal variants={itemVariants[variant]} {...rest} />;
}
