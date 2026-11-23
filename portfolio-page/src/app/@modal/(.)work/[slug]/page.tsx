import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProjectDetails } from "@/components/work/ProjectDetails";
import { RoleBadge } from "@/components/work/ProjectLabels";
import { ProjectModal } from "@/components/work/ProjectModal";
import { projectHref } from "@/lib/routes";
import { getProject, getProjectStaticParams } from "@/sanity/data/projects";

export function generateStaticParams() {
  return getProjectStaticParams();
}

/**
 * Client-side navigation to /work/[slug] from the home page lands here and
 * shows the project in a dialog over the page. A direct visit or refresh
 * renders app/work/[slug]/page.tsx instead.
 *
 * `params` is read behind <Suspense> so the route's App Shell stays shared
 * across links; the dialog opens as soon as its content has streamed in.
 */
export default function InterceptedProjectPage({ params }: PageProps<"/work/[slug]">) {
  return (
    <Suspense fallback={null}>
      <InterceptedProject params={params} />
    </Suspense>
  );
}

async function InterceptedProject({ params }: Pick<PageProps<"/work/[slug]">, "params">) {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) notFound();

  const titleId = `dialog-title-${project.slug}`;
  return (
    <ProjectModal href={projectHref(project.slug)} titleId={titleId}>
      <div className="dialog-top">
        <div className="project-labels">
          <p className="eyebrow section-label">Project details</p>
          <span className="dialog-role">
            <RoleBadge role={project.role} />
          </span>
        </div>
        <form method="dialog">
          <button className="dialog-close" type="submit" aria-label="Close project details">
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />
            </svg>
          </button>
        </form>
      </div>
      <ProjectDetails project={project} titleId={titleId} />
    </ProjectModal>
  );
}
