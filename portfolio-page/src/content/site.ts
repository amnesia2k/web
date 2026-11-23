import type { SocialLink } from "./types";

export const site = {
  name: "Olatilewa Olatoye",
  shortName: "Ola",
  role: "Fullstack Engineer",
  title: "Olatilewa Olatoye | Fullstack Software Engineer",
  description:
    "Olatilewa Olatoye is a TypeScript fullstack software engineer working across web, server, and mobile.",
  heroTicker: "Web · Server · Mobile",
  themeColor: "#f8f7f1",
} as const;

export const socials: SocialLink[] = [
  { label: "GitHub", href: "https://github.com/amnesia2k", icon: "github" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/olatilewaolatoye/", icon: "linkedin" },
  { label: "X", href: "https://x.com/olathedev_", icon: "x" },
];

export const navigation = [
  { label: "Work", hash: "work" },
  { label: "What I build", hash: "build" },
  { label: "About", hash: "about" },
  { label: "Contact", hash: "contact" },
] as const;

/** The Introduction's heading. Location, statement and body come from Sanity. */
export const introSection = {
  heading: "Hi, I’m ~Ola~",
};

export const workSection = {
  heading: "My Work",
  body: "Things I’ve ~built and shipped~, on the web, on mobile and behind the scenes.",
};

export const buildSection = {
  heading: "What I build",
  body: "From browser audio and delivery APIs to the way a mobile app handles a ==dropped connection==.",
};

export const about = {
  statement: ["I look for the part", "that can be ~simpler~"],
  paragraphs: [
    "Before working in software, I worked in administration at Woollen & Synthetic Textile Mfg. Ltd. That experience taught me to pay attention to ==how a task gets done==, where it slows down, and who has to pick it up next.",
    "I bring that same ~curiosity~ to engineering. I enjoy moving between an interface, the API behind it, and the deployment that gets it into someone’s hands. I also like tinkering with new tools just to see what I can make with them.",
  ],
};

export const contact = {
  heading: ["Let’s build", "something."],
  body: "Have a project in mind or a team I should meet? I’d love to hear ==what you’re building==.",
};
