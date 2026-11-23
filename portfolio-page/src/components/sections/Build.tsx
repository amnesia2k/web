import { RevealGroup, RevealItem } from "@/components/motion/Reveal";
import { Rich } from "@/components/ui/Rich";
import { AccentPeriod } from "@/components/ui/AccentPeriod";
import { ProjectAnchorLink } from "@/components/work/ProjectAnchorLink";
import { capabilities } from "@/content/capabilities";
import { buildSection } from "@/content/site";
import type { Project } from "@/content/types";

/**
 * "What I build". Each capability links to a project in the Work showcase;
 * the link is hidden if that project isn't published.
 */
export function Build({ projects }: { projects: Project[] }) {
  return (
    <section className="portfolio-section build-section" id="build" aria-labelledby="build-title">
      <div className="shell">
        <p className="eyebrow section-kicker">Capabilities</p>
        <div className="build-grid">
          <RevealGroup className="section-head build-index">
            <RevealItem as="h2" id="build-title">
              {buildSection.heading}
              <AccentPeriod />
            </RevealItem>
            <RevealItem as="p">
              <Rich text={buildSection.body} />
            </RevealItem>
            <RevealItem as="nav" className="build-links" aria-label="Engineering areas">
              {capabilities.map((capability) => (
                <a key={capability.id} href={`#${capability.id}`}>
                  {capability.title}
                </a>
              ))}
            </RevealItem>
          </RevealGroup>
          <div className="cap-panels">
            {capabilities.map((capability) => {
              const project = projects.find((item) => item.slug === capability.link.projectSlug);
              return (
                <RevealGroup
                  as="article"
                  className="cap-panel"
                  id={capability.id}
                  key={capability.id}
                  interval={0.07}
                >
                  <RevealItem as="h3">{capability.title}</RevealItem>
                  <RevealItem as="p">{capability.body}</RevealItem>
                  <ul className="cap-deliverables">
                    {capability.deliverables.map((item) => (
                      <RevealItem as="li" key={item}>
                        {item}
                      </RevealItem>
                    ))}
                  </ul>
                  {project ? (
                    <RevealItem>
                      <ProjectAnchorLink
                        slug={project.slug}
                        domains={project.domains.map((domain) => domain.slug)}
                      >
                        {capability.link.label}
                      </ProjectAnchorLink>
                    </RevealItem>
                  ) : null}
                </RevealGroup>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
