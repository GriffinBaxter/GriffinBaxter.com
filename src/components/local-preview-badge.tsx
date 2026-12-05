import { isLocalPreview } from "../images";

export function LocalPreviewBadge() {
  if (!isLocalPreview) return null;

  return (
    <div className="fixed right-4 bottom-4 z-50 max-w-md rounded-lg bg-neutral px-4 py-3 text-xs text-neutral-content shadow-lg">
      <p className="font-semibold">Local preview</p>
      <p className="break-all opacity-80">
        {process.env.LOCAL_CONTENT_DIR ?? "LOCAL_CONTENT_DIR is not set"}
      </p>
    </div>
  );
}
