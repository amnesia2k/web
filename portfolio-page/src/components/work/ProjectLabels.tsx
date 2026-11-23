import type { Project, ProjectRole } from "@/content/types";

export function RoleBadge({ role }: { role: ProjectRole }) {
  return <span className={`project-role project-role-${role.toLowerCase()}`}>{role}</span>;
}

/** Role badge plus the project's Work filters, e.g. "Fullstack  WEB · SERVER". */
export function ProjectLabels({ project }: { project: Project }) {
  const meta = project.domains.map((domain) => domain.title).join(" · ");
  return (
    <div className="project-labels">
      <RoleBadge role={project.role} />
      {meta ? <span className="project-meta">{meta}</span> : null}
    </div>
  );
}
