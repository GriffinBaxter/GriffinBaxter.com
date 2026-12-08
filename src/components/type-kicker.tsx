import Link from "next/link";
import type { ProjectType } from "../models";

interface Props {
  types: ProjectType[];
  linkTypes?: boolean;
  className?: string;
}

export default function TypeKicker({
  types,
  linkTypes = false,
  className = "",
}: Props) {
  if (types.length === 0) return null;

  return (
    <p
      className={`flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold tracking-[0.14em] text-base-content/55 uppercase ${className}`}
    >
      {types.map((type, index) => (
        <span key={type.slug} className="inline-flex items-center gap-2">
          {index > 0 ? (
            <span aria-hidden="true" className="text-base-content/30">
              ·
            </span>
          ) : null}
          {linkTypes ? (
            <Link
              href={`/projects?type=${type.slug}`}
              className="transition-colors hover:text-base-content focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              {type.name}
            </Link>
          ) : (
            <span>{type.name}</span>
          )}
        </span>
      ))}
    </p>
  );
}
