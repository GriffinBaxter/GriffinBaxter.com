/* eslint-disable @next/next/no-img-element */
import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { SITE_DESCRIPTION, SITE_NAME } from "../site";

export const alt = SITE_NAME;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  const iconData = await readFile(
    join(process.cwd(), "public", "brand", "icon-circle.png"),
  );
  const iconSrc = `data:image/png;base64,${iconData.toString("base64")}`;

  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        width: "100%",
        height: "100%",
        padding: "72px",
        backgroundColor: "#111827",
        color: "#f9fafb",
        fontFamily: "sans-serif",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
        <img src={iconSrc} width={64} height={64} alt="" />
        <span style={{ fontSize: "30px", fontWeight: 600 }}>{SITE_NAME}</span>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
        <div
          style={{
            maxWidth: "920px",
            fontSize: "72px",
            fontWeight: 800,
            lineHeight: 1.05,
            letterSpacing: "-0.03em",
          }}
        >
          Full-Stack Software Engineer
        </div>
        <div
          style={{
            maxWidth: "880px",
            fontSize: "30px",
            lineHeight: 1.35,
            color: "#9ca3af",
          }}
        >
          {SITE_DESCRIPTION}
        </div>
      </div>

      <div
        style={{
          display: "flex",
          fontSize: "24px",
          color: "#9ca3af",
        }}
      >
        <span>griffinbaxter.com</span>
      </div>
    </div>,
    size,
  );
}
