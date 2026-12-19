export interface Tech {
  name: string;
  slug: string;
}

export interface ProjectType {
  name: string;
  slug: string;
}

export type ProjectBadge = "new" | "updated";

export interface ProjectLink {
  label: string;
  url: string;
}

export interface PostDetails {
  slug: string;
  title: string;
  summary: string;
  period?: string;
  context: string;
  featuredImage: string;
  date: string;
  updated?: string;
  badge: ProjectBadge | null;
  tech: Tech[];
  types: ProjectType[];
}
