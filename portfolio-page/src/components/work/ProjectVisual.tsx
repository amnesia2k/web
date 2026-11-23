import clsx from "clsx";
import type { CSSProperties, ReactNode } from "react";
import type { CardColor } from "@/content/types";

/**
 * The coloured box behind a project's main image. Presets use the designed
 * `.visual-<preset>` classes; a custom colour sets `--visual-bg` (and
 * optionally `--visual-pattern`, the dot colour) inline.
 */
export function ProjectVisual({
  color,
  className,
  children,
}: {
  color: CardColor;
  className?: string;
  children: ReactNode;
}) {
  if (color.kind === "preset") {
    return (
      <div className={clsx("project-visual", `visual-${color.preset}`, className)}>{children}</div>
    );
  }

  const style = {
    "--visual-bg": color.background,
    ...(color.pattern ? { "--visual-pattern": color.pattern } : {}),
  } as CSSProperties;

  return (
    <div className={clsx("project-visual", "visual-custom", className)} style={style}>
      {children}
    </div>
  );
}
