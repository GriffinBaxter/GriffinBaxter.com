import "../styles/globals.css";
import { Inter } from "next/font/google";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";
import FooterComponent from "../components/footer";
import { ContentRefresh } from "../components/content-refresh";
import { LocalPreviewBadge } from "../components/local-preview-badge";
import type { ReactNode } from "react";
import type { Viewport } from "next";
import { themeInitScript } from "../theme";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "../site";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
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
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#1f2937" },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  const isVercel = process.env.VERCEL === "1";

  return (
    <html lang="en-NZ" data-theme="light" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className={`${inter.variable} font-sans`}>
        <div className="flex min-h-screen flex-col">
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-100 focus:rounded-field focus:bg-base-100 focus:px-4 focus:py-2 focus:text-base-content focus:shadow-lg"
          >
            Skip to content
          </a>
          {children}
          <FooterComponent />
        </div>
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
