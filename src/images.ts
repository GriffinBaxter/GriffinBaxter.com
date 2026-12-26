const APP_ID = process.env.NEXT_PUBLIC_UPLOADTHING_APP_ID;

export function isLocalPreviewMode(
  contentSource: string | undefined = process.env.NEXT_PUBLIC_CONTENT_SOURCE,
  nodeEnv: string | undefined = process.env.NODE_ENV,
): boolean {
  return contentSource === "local" && nodeEnv !== "production";
}

const LOCAL = isLocalPreviewMode();

export const isLocalPreview = LOCAL;

export const uploadThingUrl = (file: string): string => {
  if (LOCAL) {
    if (file.startsWith("local:")) {
      return `/content-media/${file.slice("local:".length)}`;
    }
    return `/content-media/by-id/${encodeURIComponent(file)}`;
  }
  return APP_ID ? `https://${APP_ID}.ufs.sh/f/${file}` : "";
};
