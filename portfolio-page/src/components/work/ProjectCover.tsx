"use client";

import type { Project } from "@/content/types";
import { SanityImage } from "@/components/ui/SanityImage";
import { ProjectVisual } from "./ProjectVisual";

/** The showcase visual for a project: its main image in its coloured box. */
export function ProjectCover({ project, preload = false }: { project: Project; preload?: boolean }) {
  return (
    <ProjectVisual color={project.cardColor} className="cover-single">
      <SanityImage
        image={project.mainImage}
        sizes="(max-width: 46rem) 100vw, 55vw"
        preload={preload}
      />
    </ProjectVisual>
  );
}
