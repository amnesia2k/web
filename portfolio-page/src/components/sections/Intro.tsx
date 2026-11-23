import { RevealGroup, RevealItem } from "@/components/motion/Reveal";
import { AccentPeriod } from "@/components/ui/AccentPeriod";
import { introSection } from "@/content/site";
import type { Intro as IntroContent } from "@/content/types";
import { ScrollCue } from "@/components/ui/ScrollCue";

export function Intro({ intro }: { intro: IntroContent }) {
  return (
    <section
      className="shell portfolio-section intro-section"
      id="intro"
      aria-labelledby="intro-title"
    >
      <p className="eyebrow section-kicker">Introduction</p>
      <RevealGroup className="intro-layout" interval={0.1}>
        <RevealItem as="h2" id="intro-title">
          {introSection.heading}
          <AccentPeriod />
        </RevealItem>
        <div className="intro-copy">
          <RevealItem as="p" className="eyebrow">
            <span className="location-mark" aria-hidden="true"></span>
            {intro.location}
          </RevealItem>
          <RevealItem as="p" className="intro-statement">
            {intro.statement}
          </RevealItem>
          <RevealItem as="p">{intro.body}</RevealItem>
        </div>
      </RevealGroup>
      <ScrollCue />
    </section>
  );
}
