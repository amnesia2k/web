"use client";

import type { ReactNode } from "react";
import { ALL_WORK, matchesFilter, useWorkFilter } from "./WorkFilterContext";

/**
 * Link from "What I build" to a project: brings that project to the front
 * of the Work showcase (resetting a filter that hides it), then scrolls to
 * the section. The href keeps it working before hydration.
 */
export function ProjectAnchorLink({
  slug,
  domains,
  children,
}: {
  slug: string;
  /** Slugs of the project’s Work filters. */
  domains: string[];
  children: ReactNode;
}) {
  const { filter, setFilter, setActiveSlug } = useWorkFilter();

  return (
    <a
      className="text-link"
      href="#work"
      onClick={(event) => {
        const section = document.getElementById("work");
        if (!section) return;
        event.preventDefault();
        if (!matchesFilter(domains, filter)) setFilter(ALL_WORK);
        setActiveSlug(slug);
        section.scrollIntoView({ block: "start" }); // smooth unless reduced motion (base.css)
      }}
    >
      {children}
    </a>
  );
}
