import "../styles/globals.css";
import "../styles/base.css";
import "../styles/shell.css";
import "../styles/home.css";
import "../styles/projects.css";
import "../styles/project.css";
import "../styles/about.css";
import "../styles/contact.css";
import "../styles/system.css";
import "../styles/responsive.css";
import { JetBrains_Mono, Space_Grotesk, Unbounded } from "next/font/google";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { ContentRefresh } from "../components/content-refresh";
import { LocalPreviewBadge } from "../components/local-preview-badge";
import type { ReactNode } from "react";
import type { Viewport } from "next";
import { themeInitScript } from "../theme";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "../site";

const unbounded = Unbounded({
  subsets: ["latin"],
  variable: "--font-unbounded",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_NAME,
    template: `%s - ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  authors: [{ name: "Griffin Baxter", url: SITE_URL }],
  creator: "Griffin Baxter",
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "en_NZ",
    url: SITE_URL,
  },
  twitter: {
    card: "summary_large_image",
  },
};

export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4f2e9" },
    { media: "(prefers-color-scheme: dark)", color: "#0e0e0e" },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  const isVercel = process.env.VERCEL === "1";

  return (
    <html lang="en-NZ" data-theme="light" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <noscript>
          <style>{`.site-reveal { opacity: 1; filter: none; transform: none; }`}</style>
        </noscript>
      </head>
      <body
        className={`${unbounded.variable} ${spaceGrotesk.variable} ${jetbrains.variable}`}
      >
        {children}
        <ContentRefresh />
        <LocalPreviewBadge />
        {isVercel ? (
          <>
            <Analytics />
            <SpeedInsights />
          </>
        ) : null}
      </body>
    </html>
  );
}
