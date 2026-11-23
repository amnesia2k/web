import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { site } from "@/content/site";
import { getIntro } from "@/sanity/data/content";

export const alt = `${site.name}, ${site.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// ImageResponse can't read woff2, so the OG card uses the original .otf.
export default async function OpenGraphImage() {
  const [gothic, { location }] = await Promise.all([
    readFile(join(process.cwd(), "src/fonts/urw-gothic-demi.otf")),
    getIntro(),
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "#191f18",
          color: "#f8f7f1",
          fontFamily: "Gothic",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", fontSize: 44, letterSpacing: "-0.07em" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 64,
              height: 64,
              marginRight: 18,
              borderRadius: 16,
              background: "#dce88f",
              color: "#253224",
              fontSize: 40,
            }}
          >
            o.
          </div>
          ola<span style={{ color: "#dce88f" }}>.</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              fontSize: 26,
              color: "#dce88f",
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              marginBottom: 18,
            }}
          >
            {site.role}
          </div>
          <div style={{ fontSize: 112, lineHeight: 1, letterSpacing: "-0.065em" }}>{site.name}</div>
          <div style={{ fontSize: 34, marginTop: 28, color: "#d6dfcf", letterSpacing: "-0.02em" }}>
            {`${site.heroTicker} · ${location}`}
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Gothic", data: gothic, style: "normal", weight: 600 }] },
  );
}
