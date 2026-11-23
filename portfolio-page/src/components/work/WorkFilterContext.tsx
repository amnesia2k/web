"use client";

import { createContext, use, useState, type ReactNode } from "react";
/** A Work filter slug (see the Studio’s Work filters), or "all". */
export type WorkFilter = string;

export const ALL_WORK = "all";

type WorkFilterValue = {
  filter: WorkFilter;
  setFilter: (filter: WorkFilter) => void;
  /** Project on show in the Work showcase; null means the first one. */
  activeSlug: string | null;
  setActiveSlug: (slug: string | null) => void;
};

const WorkFilterContext = createContext<WorkFilterValue | null>(null);

/**
 * Shares the Work filter and the project on show, so the capability links
 * in "What I build" can bring a project to the front.
 */
export function WorkFilterProvider({ children }: { children: ReactNode }) {
  const [filter, setFilter] = useState<WorkFilter>(ALL_WORK);
  const [activeSlug, setActiveSlug] = useState<string | null>(null);
  return (
    <WorkFilterContext value={{ filter, setFilter, activeSlug, setActiveSlug }}>
      {children}
    </WorkFilterContext>
  );
}

export function useWorkFilter() {
  const value = use(WorkFilterContext);
  if (!value) throw new Error("useWorkFilter must be used inside <WorkFilterProvider>.");
  return value;
}

/** True when a project with these filter slugs shows under `filter`. */
export function matchesFilter(domainSlugs: string[], filter: WorkFilter) {
  return filter === ALL_WORK || domainSlugs.includes(filter);
}
