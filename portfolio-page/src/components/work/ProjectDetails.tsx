import type { Project } from "@/content/types";
import { ScreenGallery } from "./ScreenGallery";

type ProjectDetailsProps = {
  project: Project;
  titleId: string;
  /** `h2` inside the dialog, `h1` on the standalone project page. */
  headingLevel?: "h1" | "h2";
};

/**
 * Everything about a project, shared by the dialog and the project page:
 * name and description, the screenshots, tech stack and links.
 */
export function ProjectDetails({ project, titleId, headingLevel = "h2" }: ProjectDetailsProps) {
  const Heading = headingLevel;

  return (
    <>
      <div className="dialog-head">
        <Heading id={titleId}>{project.title}</Heading>
        <p className="dialog-about">{project.description}</p>
      </div>
      {project.gallery.length ? <ScreenGallery title={project.title} screens={project.gallery} /> : null}
      {project.stack.length || project.links.length ? (
        <div className="dialog-content">
          {project.stack.length ? (
            <div className="project-facts">
              <h3>Tech stack</h3>
              <ul className="project-tech">
                {project.stack.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ) : null}
          {project.links.length ? (
            <div className="project-facts">
              <h3>Links</h3>
              <div className="project-links">
                {project.links.map((link, index) => (
                  <a
                    key={link.href}
                    className={`project-link ${index === 0 ? "project-link-ink" : "project-link-outline"}`}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                      <path d="M14 5h5v5M19 5l-8 8M17 14v4a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1h4" />
                    </svg>
                    {link.label}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
    </>
  );
}
