import type { Capability } from "./types";

export const capabilities: Capability[] = [
  {
    id: "build-web",
    title: "Web",
    body: "I build Next.js applications that coordinate browser capabilities, API data, and React state. In a product like Vocintervue, that means carrying a user from interview setup through a live voice session to scored feedback.",
    deliverables: [
      "Microphone access and voice session state in the browser",
      "Next.js data flows from session setup to feedback",
      "TypeScript request and response models for interview and CV workflows",
    ],
    link: { label: "Explore Vocintervue", projectSlug: "vocintervue" },
  },
  {
    id: "build-server",
    title: "Server",
    body: "I build APIs that serve multiple clients and integrations that turn third-party data into product features. That ranges from Quickli’s customer and rider backend to a sales query that starts in Telegram and pulls from Bumpa.",
    deliverables: [
      "Order and delivery state across customer and rider APIs",
      "NestJS services for Telegram commands and the Bumpa API",
      "Docker Compose service configuration and CI/CD pipelines",
    ],
    link: { label: "Explore Sales Tracka", projectSlug: "sales-tracka" },
  },
  {
    id: "build-mobile",
    title: "Mobile",
    body: "Working across BridgePay’s web app, server, and mobile app meant thinking through how an API change would affect each client. On mobile, I pay particular attention to what the app can report when a connection drops mid-flow.",
    deliverables: [
      "Typed mobile request and response models aligned with server contracts",
      "Mapping API results to pending, confirmed, and failed states",
      "Retrying reads and checking the server after an interrupted submission",
    ],
    link: { label: "Explore BridgePay", projectSlug: "bridgepay" },
  },
];
