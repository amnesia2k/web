import { RevealGroup, RevealItem } from "@/components/motion/Reveal";
import { Rich } from "@/components/ui/Rich";
import { AccentPeriod } from "@/components/ui/AccentPeriod";
import { FilterBar } from "@/components/work/FilterBar";
import { WorkShowcase } from "@/components/work/WorkShowcase";
import { workSection } from "@/content/site";
import type { Domain, Project } from "@/content/types";
import { ScrollCue } from "@/components/ui/ScrollCue";

export function Work({ projects, domains }: { projects: Project[]; domains: Domain[] }) {
  return (
    <section className="shell portfolio-section work-section" id="work" aria-labelledby="work-title">
      <p className="eyebrow section-kicker">Work</p>
      <RevealGroup className="section-head work-head">
        <div>
          <RevealItem as="h2" id="work-title">
            {workSection.heading}
            <AccentPeriod />
          </RevealItem>
          <RevealItem as="p">
            <Rich text={workSection.body} />
          </RevealItem>
        </div>
        <RevealItem>
          <FilterBar projects={projects} domains={domains} />
        </RevealItem>
      </RevealGroup>
      <RevealGroup>
        <RevealItem>
          <WorkShowcase projects={projects} />
        </RevealItem>
      </RevealGroup>
      <ScrollCue />
    </section>
  );
}
