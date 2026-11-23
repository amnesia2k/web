import { site } from "@/content/site";
import { getIntro } from "@/sanity/data/content";

export async function SiteFooter() {
  const { location } = await getIntro();
  return (
    <footer className="site-footer">
      <div className="shell footer-inner">
        <p>
          {site.name} <span>·</span> {location}
        </p>
      </div>
    </footer>
  );
}
