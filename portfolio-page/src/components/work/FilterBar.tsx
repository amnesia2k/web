"use client";

import { useState } from "react";
import type { Domain, Project } from "@/content/types";
import { track } from "@/lib/analytics";
import { useHydrated } from "@/lib/use-hydrated";
import { ALL_WORK, matchesFilter, useWorkFilter } from "./WorkFilterContext";

/**
 * "All work" plus one button per Work filter that has projects. Hidden
 * until hydration, since filtering needs JavaScript.
 */
export function FilterBar({ projects, domains }: { projects: Project[]; domains: Domain[] }) {
  const { filter, setFilter } = useWorkFilter();
  const hydrated = useHydrated();
  const [status, setStatus] = useState("");

  // One filter would only ever show "everything", so skip the bar.
  if (domains.length < 2) return null;

  const options = [{ slug: ALL_WORK, title: "All work" }, ...domains];

  return (
    <>
      <div className="filter-bar" role="group" aria-label="Filter projects" hidden={!hydrated}>
        {options.map((option) => (
          <button
            key={option.slug}
            type="button"
            aria-pressed={filter === option.slug}
            onClick={() => {
              if (filter === option.slug) return;
              setFilter(option.slug);
              const count = projects.filter((project) =>
                matchesFilter(project.domains.map((domain) => domain.slug), option.slug),
              ).length;
              setStatus(`Showing ${count} ${count === 1 ? "project" : "projects"}.`);
              track("work_filter_changed", { filter: option.slug, project_count: count });
            }}
          >
            {option.title}
          </button>
        ))}
      </div>
      <p id="project-count" className="sr-only" role="status">
        {status}
      </p>
    </>
  );
}
