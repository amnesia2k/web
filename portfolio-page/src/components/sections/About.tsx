import { RevealGroup, RevealItem } from "@/components/motion/Reveal";
import { Rich } from "@/components/ui/Rich";
import { AccentPeriod } from "@/components/ui/AccentPeriod";
import { about } from "@/content/site";
import { ScrollCue } from "@/components/ui/ScrollCue";

export function About() {
  const lastLine = about.statement.length - 1;

  return (
    <section className="shell portfolio-section about-section" id="about" aria-labelledby="about-title">
      <p className="eyebrow section-kicker">About</p>
      <div className="about-body">
        {/* Each line slides up from behind its own mask (.about-line clips). */}
        <RevealGroup as="h2" className="about-statement" id="about-title" interval={0.13}>
          {about.statement.map((line, index) => (
            <span className="about-line" key={line}>
              <RevealItem as="span" variant="mask">
                <Rich text={line} />
                {index === lastLine ? <AccentPeriod /> : null}
              </RevealItem>
            </span>
          ))}
        </RevealGroup>
        <RevealGroup className="about-details" interval={0.12}>
          <RevealItem className="about-graphic" variant="fade" aria-hidden="true">
            <div className="about-orbit">
              <i></i>
              <i></i>
              <i></i>
              <span>
                o<b>.</b>
              </span>
            </div>
          </RevealItem>
          <div className="about-copy">
            {about.paragraphs.map((paragraph) => (
              <RevealItem as="p" key={paragraph}>
                <Rich text={paragraph} />
              </RevealItem>
            ))}
          </div>
        </RevealGroup>
      </div>
      <ScrollCue />
    </section>
  );
}
