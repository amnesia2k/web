import { SiteFooter } from "@/components/layout/SiteFooter";
import { Rich } from "@/components/ui/Rich";
import { RevealGroup, RevealItem } from "@/components/motion/Reveal";
import { contact } from "@/content/site";
import { ContactForm } from "./ContactForm";

export function Contact() {
  const [lead, emphasis] = contact.heading;

  return (
    <section className="portfolio-section contact-section" id="contact" aria-labelledby="contact-title">
      <div className="shell">
        <p className="eyebrow section-kicker">Contact</p>
        <RevealGroup className="contact-card" interval={0.1}>
          <div className="section-head">
            <RevealItem as="h2" id="contact-title">
              {lead} <span>{emphasis}</span>
            </RevealItem>
            <RevealItem as="p">
              <Rich text={contact.body} />
            </RevealItem>
          </div>
          <RevealItem>
            <ContactForm />
          </RevealItem>
        </RevealGroup>
      </div>
      <SiteFooter />
    </section>
  );
}
