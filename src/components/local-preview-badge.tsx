import { isLocalPreview } from "../images";

export function LocalPreviewBadge() {
  if (!isLocalPreview) return null;

  return (
    <div className="local-preview-badge">
      <p className="local-preview-badge__label">Local preview</p>
      <p className="local-preview-badge__path">
        {process.env.LOCAL_CONTENT_DIR ?? "LOCAL_CONTENT_DIR is not set"}
      </p>
    </div>
  );
}
