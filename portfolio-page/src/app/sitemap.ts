import type { MetadataRoute } from "next";
import { projectHref } from "@/lib/routes";
import { getSiteUrl } from "@/lib/site-url";
import { getProjects } from "@/sanity/data/projects";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getSiteUrl();
  const projects = await getProjects();
  return [
    { url: new URL("/", base).toString(), changeFrequency: "monthly", priority: 1 },
    ...projects.map((project) => ({
      url: new URL(projectHref(project.slug), base).toString(),
      changeFrequency: "yearly" as const,
      priority: 0.7,
    })),
  ];
}
