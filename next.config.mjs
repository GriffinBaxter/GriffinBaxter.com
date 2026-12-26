// @ts-check

const requiredEnv = [
  "NEXT_PUBLIC_UPLOADTHING_APP_ID",
  "NEXT_PUBLIC_WEB3FORMS_KEY",
];

if (process.env.SKIP_ENV_VALIDATION !== "1") {
  const missing = requiredEnv.filter((key) => !process.env[key]);
  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(", ")}`,
    );
  }
}

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  {
    key: "Strict-Transport-Security",
    value: "max-age=31536000",
  },
];

const isDevelopment = process.env.NODE_ENV === "development";
const uploadThingAppId = process.env.NEXT_PUBLIC_UPLOADTHING_APP_ID || "";
const uploadThingSource = uploadThingAppId
  ? `https://${uploadThingAppId}.ufs.sh`
  : "https://*.ufs.sh";

const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDevelopment ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: ${uploadThingSource}`,
  "font-src 'self'",
  `connect-src 'self' https://api.web3forms.com${isDevelopment ? " ws: wss:" : ""}`,
  "frame-src https://www.youtube.com https://www.youtube-nocookie.com",
  "media-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isDevelopment ? [] : ["upgrade-insecure-requests"]),
].join("; ");

/** @type {import("next").NextConfig} */
const config = {
  distDir: process.env.NEXT_DIST_DIR || ".next",
  reactStrictMode: true,
  poweredByHeader: false,
  allowedDevOrigins: ["127.0.0.1", "localhost"],
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 60 * 60 * 24 * 31,
    remotePatterns: [
      {
        protocol: "https",
        hostname: `${process.env.NEXT_PUBLIC_UPLOADTHING_APP_ID || ""}.ufs.sh`,
        pathname: "/f/*",
      },
    ],
  },
  headers() {
    return Promise.resolve([
      {
        source: "/(.*)",
        headers: [
          ...securityHeaders,
          { key: "Content-Security-Policy", value: contentSecurityPolicy },
        ],
      },
    ]);
  },
  redirects() {
    return Promise.resolve([
      {
        source: "/contact",
        destination: "/about#contact",
        permanent: true,
      },
    ]);
  },
};
export default config;
