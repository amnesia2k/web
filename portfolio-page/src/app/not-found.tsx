import Link from "next/link";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { AccentPeriod } from "@/components/ui/AccentPeriod";

export default function NotFound() {
  return (
    <>
      <SiteHeader variant="page" />
      <main id="main" tabIndex={-1} className="project-page not-found-page">
        <div className="shell project-page-shell">
          <p className="eyebrow section-kicker">404</p>
          <div className="not-found-body">
            <h1>
              Nothing here
              <AccentPeriod />
            </h1>
            <p>That page doesn’t exist, or it moved.</p>
            <Link className="button button-ink" href="/">
              Back to the portfolio
            </Link>
          </div>
        </div>
      </main>
      <div className="project-page-footer">
        <SiteFooter />
      </div>
    </>
  );
}
