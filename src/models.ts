export interface Category {
  name: string;
  slug: string;
}

export interface ProjectType {
  name: string;
  slug: string;
}

export type ProjectBadge = "new" | "updated";

export interface PostDetails {
  slug: string;
  title: string;
  excerpt: string;
  featuredImage: string;
  date: string;
  updated?: string;
  badge: ProjectBadge | null;
  categories: Category[];
  types: ProjectType[];
}
