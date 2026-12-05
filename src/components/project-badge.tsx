import type { ProjectBadge as ProjectBadgeType } from "../models";

interface Props {
  badge: ProjectBadgeType;
}

export default function ProjectBadge({ badge }: Props) {
  const isNew = badge === "new";

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-bold whitespace-nowrap shadow-sm ring-1 ring-black/5 ring-inset ${
        isNew ? "bg-success text-success-content" : "bg-info text-info-content"
      }`}
    >
      <span
        aria-hidden="true"
        className={`size-1.5 rounded-full ${
          isNew ? "bg-success-content" : "bg-info-content"
        }`}
      />
      {isNew ? "New" : "Updated"}
    </span>
  );
}
