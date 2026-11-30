import { SectionTracker } from "@/components/effects/SectionTracker";
import { IntroDoors } from "@/components/intro/IntroDoors";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { About } from "@/components/sections/About";
import { Build } from "@/components/sections/Build";
import { Contact } from "@/components/sections/Contact";
import { Hero } from "@/components/sections/Hero";
import { Intro } from "@/components/sections/Intro";
import { Testimonials } from "@/components/sections/Testimonials";
import { Work } from "@/components/sections/Work";
import { WorkFilterProvider } from "@/components/work/WorkFilterContext";
import { getDomains, getIntro, getTestimonials } from "@/sanity/data/content";
import { getProjects } from "@/sanity/data/projects";

/**
 * Content comes from Sanity through cached fetches, so the whole page is
 * prerendered; <SanityLive /> in the root layout refreshes it on publish.
 */
export default async function HomePage() {
  const [intro, projects, domains, testimonials] = await Promise.all([
    getIntro(),
    getProjects(),
    getDomains(),
    getTestimonials(),
  ]);

  return (
    <>
      <IntroDoors />
      <SiteHeader />
      <WorkFilterProvider>
        <main id="main" tabIndex={-1}>
          <Hero />
          <Intro intro={intro} />
          <Work projects={projects} domains={domains} />
          <Build projects={projects} />
          <About />
          {testimonials.length ? <Testimonials testimonials={testimonials} projects={projects} /> : null}
          <Contact />
        </main>
      </WorkFilterProvider>
      <SectionTracker />
    </>
  );
}
