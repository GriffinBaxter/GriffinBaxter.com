import type { Category } from "../models";

export const categoryColours: Record<string, string> = {
  c: "border-base-200 bg-base-100 text-base-content",
  cpp: "border-base-200 bg-base-100 text-base-content",
  gdscript: "border-neutral bg-neutral text-neutral-content",
  html: "border-error bg-error text-error-content",
  css: "border-error bg-error text-error-content",
  "html-css": "border-error bg-error text-error-content",
  java: "border-accent bg-accent text-accent-content",
  javascript: "border-warning bg-warning text-warning-content",
  kotlin: "border-secondary bg-secondary text-secondary-content",
  python: "border-info bg-info text-info-content",
  sql: "border-success bg-success text-success-content",
  typescript: "border-primary bg-primary text-primary-content",
};

const badgeSizes = {
  md: "h-6 px-2.5 text-sm",
  lg: "h-7 px-3 text-base",
} as const;

export const categoryBadgeClasses = (
  slug: string,
  size: keyof typeof badgeSizes = "md",
) => {
  const colours =
    slug === "all"
      ? "border-base-content/20 bg-base-200 text-base-content"
      : (categoryColours[slug] ??
        "border-base-200 bg-base-100 text-base-content");

  return `inline-flex shrink-0 items-center justify-center gap-2 rounded-selector border font-normal ${badgeSizes[size]} ${colours}`;
};

interface Props {
  category: Category;
  size?: keyof typeof badgeSizes;
}

export default function CategoryBadge({ category, size = "md" }: Props) {
  return (
    <div className={categoryBadgeClasses(category.slug, size)}>
      {category.name}
    </div>
  );
}
