import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { ProjectDetails } from "@/components/work/ProjectDetails";
import { ProjectLabels } from "@/components/work/ProjectLabels";
import { RevealGroup, RevealItem } from "@/components/motion/Reveal";
import { projectHref } from "@/lib/routes";
import { getAdjacentProjects, getProject, getProjectStaticParams } from "@/sanity/data/projects";

export function generateStaticParams() {
  return getProjectStaticParams();
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) return {};

  const description = project.excerpt;
  const imageUrl = new URL(project.mainImage.src);
  imageUrl.search += `${imageUrl.search ? "&" : "?"}w=1200&h=630&fit=crop&auto=format`;
  const image = {
    url: imageUrl.href,
    width: 1200,
    height: 630,
    alt: project.mainImage.alt,
  };
  return {
    title: project.title,
    description,
    alternates: { canonical: projectHref(project.slug) },
    openGraph: {
      title: project.title,
      description,
      url: projectHref(project.slug),
      type: "article",
      images: [image],
    },
    twitter: { card: "summary_large_image", images: [image] },
  };
}

/**
 * Full page for a project: shown on direct visits, refreshes and shared links.
 *
 * The header, footer and "All work" link don't depend on the URL, so they
 * form the instant App Shell. Only the project content reads `params`, and
 * it sits behind <Suspense> (every project is prerendered, so the fallback
 * is rarely seen).
 */
export default function ProjectPage({ params }: PageProps<"/work/[slug]">) {
  return (
    <>
      <SiteHeader variant="page" />
      <main id="main" tabIndex={-1} className="project-page">
        <div className="shell project-page-shell">
          <p className="eyebrow section-kicker">
            <Link href="/#work">All work</Link>
          </p>
          <Suspense fallback={<div className="project-page-article project-page-placeholder" />}>
            <ProjectContent params={params} />
          </Suspense>
        </div>
      </main>
      <div className="project-page-footer">
        <SiteFooter />
      </div>
    </>
  );
}

async function ProjectContent({ params }: Pick<PageProps<"/work/[slug]">, "params">) {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) notFound();

  const adjacent = await getAdjacentProjects(project.slug);

  return (
    <RevealGroup interval={0.12}>
      <RevealItem as="article" className="project-page-article" aria-labelledby="project-title">
        <div className="project-page-labels">
          <p className="eyebrow section-label">Project details</p>
          <ProjectLabels project={project} />
        </div>
        <ProjectDetails project={project} titleId="project-title" headingLevel="h1" />
      </RevealItem>
      {/* Plain links (not <Link>) so moving between projects loads the
          full page rather than being intercepted into the dialog. */}
      {adjacent ? (
        <RevealItem as="nav" className="project-pager" aria-label="More projects">
          <a href={projectHref(adjacent.previous.slug)} rel="prev">
            <span className="eyebrow">Previous</span>
            <strong>{adjacent.previous.title}</strong>
          </a>
          <a href={projectHref(adjacent.next.slug)} rel="next">
            <span className="eyebrow">Next</span>
            <strong>{adjacent.next.title}</strong>
          </a>
        </RevealItem>
      ) : null}
    </RevealGroup>
  );
}
