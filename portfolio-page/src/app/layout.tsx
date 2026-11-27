import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { BackToTop } from "@/components/effects/BackToTop";
import { CustomCursor } from "@/components/effects/CustomCursor";
import { PageScrollbar } from "@/components/effects/PageScrollbar";
import { SupportWidget } from "@/components/effects/SupportWidget";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { Toaster } from "@/components/ui/Toast";
import { site } from "@/content/site";
import { getSiteUrl, isIndexable } from "@/lib/site-url";
import { SanityLive } from "@/sanity/lib/live";
import "./globals.css";

// URW Gothic Demi (AGPL-3 with font exception, see src/fonts/LICENSE-urw-gothic.txt).
const gothic = localFont({
  src: "../fonts/urw-gothic-demi.woff2",
  weight: "600",
  style: "normal",
  display: "swap",
  variable: "--font-gothic",
  fallback: ["Century Gothic", "system-ui", "sans-serif"],
});

const indexable = isIndexable();

export const metadata: Metadata = {
  metadataBase: getSiteUrl(),
  title: { default: site.title, template: `%s | ${site.name}` },
  description: site.description,
  applicationName: site.name,
  authors: [{ name: site.name }],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: site.name,
    title: site.title,
    description: site.description,
    url: "/",
    locale: "en_NG",
  },
  twitter: { card: "summary_large_image", creator: "@olathedev_" },
  robots: indexable ? { index: true, follow: true } : { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: site.themeColor,
};

// Runs before the first paint, so nothing flashes on load. Without
// JavaScript it never runs: native scrollbar, no opening animation.
//
// 1. Hide the native scrollbar when PageScrollbar will replace it (same
//    condition; that component then takes over).
// 2. Decide whether the opening animation plays: home page only, no #hash
//    deep link, motion allowed, and not yet seen this browser session.
//    Sets <html data-intro="play" | "skip"> (see components/intro).
const prePaintScript = `(function(){var d=document.documentElement;
if(matchMedia("(any-pointer: fine) and (forced-colors: none)").matches)d.classList.add("has-page-scrollbar");
var seen=null;try{seen=sessionStorage.getItem("ola-intro-seen")}catch(e){}
var play=location.pathname==="/"&&!location.hash&&!seen&&!matchMedia("(prefers-reduced-motion: reduce)").matches;
d.dataset.intro=play?"play":"skip";})()`;

// With JavaScript off, Motion's starting styles (opacity 0) would never be
// animated away, so force revealed content visible.
const noScriptStyle = `[data-reveal]{opacity:1!important;transform:none!important}`;

export default function RootLayout({ children, modal }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: the inline script adds a class and
    // data-intro to <html> before React hydrates.
    <html
      lang="en"
      className={gothic.variable}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: prePaintScript }} />
        <noscript>
          <style>{noScriptStyle}</style>
        </noscript>
      </head>
      <body id="top">
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <MotionProvider>
          {children}
          {modal}
        </MotionProvider>
        <BackToTop />
        <Toaster />
        <PageScrollbar />
        <CustomCursor />
        <SupportWidget />
        {/* Refreshes cached content within seconds of a publish in the Studio. */}
        <SanityLive />
      </body>
    </html>
  );
}
