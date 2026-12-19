import type { ProjectBadge } from "../../models";

export function SiteBadge({
  badge,
  className = "",
}: {
  badge: ProjectBadge;
  className?: string;
}) {
  return (
    <span className={`site-badge site-badge--${badge} ${className}`}>
      {badge === "new" ? "New" : "Updated"}
    </span>
  );
}
