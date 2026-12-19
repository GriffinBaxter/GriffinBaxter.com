import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { SITE_NAME } from "../site";
import { getSiteData } from "../site-data";

export const alt = `${SITE_NAME} - Pick a project.`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const unboundedSemiBold = await readFile(
  join(process.cwd(), "assets/fonts/Unbounded-SemiBold.ttf"),
);
const spaceGroteskRegular = await readFile(
  join(process.cwd(), "assets/fonts/SpaceGrotesk-Regular.ttf"),
);

export default function OpengraphImage() {
  const data = getSiteData();
  const intro = data.profile.intro;
  const projectCount = `${String(data.projects.length)} projects`.toUpperCase();

  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        width: "100%",
        height: "100%",
        padding: "56px 72px 48px",
        borderBottom: "14px solid #c8ff00",
        backgroundColor: "#f4f2e9",
        color: "#0e0e0e",
        fontFamily: "Space Grotesk",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "24px",
          paddingBottom: "24px",
          borderBottom: "1px solid rgba(14, 14, 14, 0.32)",
        }}
      >
        <span
          style={{
            fontFamily: "Unbounded",
            fontSize: "26px",
            fontWeight: 600,
            letterSpacing: "-0.03em",
          }}
        >
          {SITE_NAME.toUpperCase()}
        </span>
        <span
          style={{
            display: "flex",
            alignItems: "center",
            padding: "8px 14px",
            border: "2px solid #0e0e0e",
            backgroundColor: "#c8ff00",
            fontSize: "18px",
            fontWeight: 600,
            letterSpacing: "0.1em",
          }}
        >
          {projectCount}
        </span>
      </div>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          marginTop: "24px",
          fontFamily: "Unbounded",
          fontSize: "102px",
          fontWeight: 600,
          letterSpacing: "-0.055em",
          lineHeight: 0.9,
        }}
      >
        <span>PICK A</span>
        <span>PROJECT.</span>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-between",
          gap: "40px",
          marginTop: "16px",
          paddingTop: "22px",
          borderTop: "2px solid #0e0e0e",
        }}
      >
        <span
          style={{
            maxWidth: "680px",
            fontSize: "24px",
            lineHeight: 1.35,
          }}
        >
          {intro}
        </span>
        <span
          style={{
            fontFamily: "Unbounded",
            fontSize: "18px",
            fontWeight: 600,
            letterSpacing: "-0.02em",
            whiteSpace: "nowrap",
          }}
        >
          griffinbaxter.com
        </span>
      </div>
    </div>,
    {
      ...size,
      fonts: [
        {
          name: "Unbounded",
          data: unboundedSemiBold,
          style: "normal",
          weight: 600,
        },
        {
          name: "Space Grotesk",
          data: spaceGroteskRegular,
          style: "normal",
          weight: 400,
        },
      ],
    },
  );
}
