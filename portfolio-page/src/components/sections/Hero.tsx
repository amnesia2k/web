import Image from "next/image";
import portrait from "@/assets/ola-portrait.webp";
import { HeroItem } from "@/components/motion/HeroItem";
import { HeroSocialLink } from "@/components/sections/HeroSocialLink";
import { ScrollCue } from "@/components/ui/ScrollCue";
import { SocialIcon } from "@/components/ui/SocialIcon";
import { site, socials } from "@/content/site";

export function Hero() {
  // Split so phones can stack the first and last name.
  const [firstName, ...rest] = site.name.split(" ");

  return (
    <section className="hero" aria-labelledby="hero-name">
      <div className="hero-stage">
        <figure className="hero-portrait">
          <Image
            src={portrait}
            alt={`Portrait of ${site.name}`}
            sizes="(max-width: 46rem) 100vw, min(76vw, 72rem, 100vh)"
            loading="eager"
            fetchPriority="high"
          />
        </figure>
        <div className="hero-type" aria-hidden="true">
          <div className="hero-type-track">
            {[0, 1].map((copy) => (
              <span key={copy}>
                {site.heroTicker}
                <span className="hero-type-divider"> · </span>
              </span>
            ))}
          </div>
        </div>
        <div className="shell hero-copy">
          <div className="hero-identity">
            <HeroItem as="p" index={0} className="eyebrow">
              {site.role}
            </HeroItem>
            <HeroItem as="h1" index={1} id="hero-name">
              <span>{firstName}</span> <span>{rest.join(" ")}</span>
            </HeroItem>
          </div>
          <ul className="hero-socials" role="list" aria-label="Social profiles">
            {socials.map((social, index) => (
              <HeroItem as="li" index={index + 2} key={social.href}>
                <HeroSocialLink href={social.href}>
                  <SocialIcon icon={social.icon} />
                  <span>{social.label}</span>
                </HeroSocialLink>
              </HeroItem>
            ))}
          </ul>
        </div>
        <ScrollCue heroIndex={socials.length + 2} />
      </div>
    </section>
  );
}
