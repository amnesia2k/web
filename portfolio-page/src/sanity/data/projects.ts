import "server-only";

import type { CardColor, CardColorPreset, Domain, ImageAsset, Project, ProjectRole } from "@/content/types";
import { excerpt } from "@/lib/excerpt";
import { toImageAsset } from "../lib/image";
import { fetchSanity } from "../lib/live";
import { PROJECTS_QUERY } from "../queries";
import type { PROJECTS_QUERY_RESULT } from "../types";

type RawProject = PROJECTS_QUERY_RESULT[number];

const ROLES: ProjectRole[] = ["Fullstack", "Frontend", "Backend", "Mobile", "Tooling"];
const PRESETS: CardColorPreset[] = ["sage", "peach", "mint", "sand"];

/** Every published project, in display order. Incomplete projects are left out. */
export async function getProjects(): Promise<Project[]> {
  const projects = await fetchSanity({
    query: PROJECTS_QUERY,
    types: ["project", "domain"],
  });
  return projects.flatMap((project) => {
    const mapped = toProject(project);
    return mapped ? [mapped] : [];
  });
}

export async function getProject(slug: string) {
  const projects = await getProjects();
  return projects.find((project) => project.slug === slug);
}

/** The projects either side of `slug`, wrapping around, for the project page pager. */
export async function getAdjacentProjects(slug: string) {
  const projects = await getProjects();
  const index = projects.findIndex((project) => project.slug === slug);
  if (index === -1 || projects.length < 2) return null;
  const count = projects.length;
  return {
    previous: projects[(index - 1 + count) % count],
    next: projects[(index + 1) % count],
  };
}

/**
 * Static params for the /work/[slug] routes. Cache Components needs at
 * least one, so before any project is published a placeholder slug is
 * used; it renders the not-found page.
 */
export async function getProjectStaticParams() {
  const projects = await getProjects();
  const slugs = projects.length ? projects.map((project) => project.slug) : ["no-projects-yet"];
  return slugs.map((slug) => ({ slug }));
}

/**
 * A project the site can show. Projects that are missing their name,
 * description or main image are skipped instead of breaking the page; the
 * Studio's validation stops them being published that way anyway.
 */
function toProject(raw: RawProject): Project | null {
  const title = raw.title?.trim();
  const description = raw.description?.trim();
  if (!title || !description || !raw.slug) return null;

  const mainImage = toImageAsset(raw.mainImage, title);
  if (!mainImage) return null;

  const gallery: ImageAsset[] = (raw.gallery ?? []).flatMap((item, index) => {
    const image = toImageAsset(item, `${title} screen ${index + 1}`);
    return image ? [image] : [];
  });

  const domains: Domain[] = (raw.domains ?? []).flatMap((domain) =>
    domain?.slug && domain.title ? [{ slug: domain.slug, title: domain.title }] : [],
  );

  return {
    slug: raw.slug,
    title,
    description,
    excerpt: excerpt(description),
    role: raw.role && ROLES.includes(raw.role) ? raw.role : "Fullstack",
    domains,
    cardColor: toCardColor(raw.cardColor),
    mainImage,
    gallery,
    stack: (raw.stack ?? []).map((item) => item.trim()).filter(Boolean),
    links: (raw.links ?? []).flatMap((link) =>
      link.label?.trim() && link.url ? [{ label: link.label.trim(), href: link.url }] : [],
    ),
  };
}

function toCardColor(raw: RawProject["cardColor"]): CardColor {
  if (raw?.mode === "custom" && raw.background?.trim()) {
    return {
      kind: "custom",
      background: raw.background.trim(),
      pattern: raw.pattern?.trim() || undefined,
    };
  }
  const preset = raw?.preset && PRESETS.includes(raw.preset) ? raw.preset : "sage";
  return { kind: "preset", preset };
}
