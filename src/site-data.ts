import { getAllProjects, getProject } from "./project-content";
import type { ProjectPost } from "./project-content";
import type { PostDetails, ProjectType } from "./models";
import { projectTypes } from "./project-types";
import { techGroups, type TechGroup } from "./tech-groups";
import { formatYear } from "./format";
import {
  projectActivityDate,
  sortProjectsByActivity,
} from "./project-activity";
import { getSiteProfile, type SiteProfile } from "./site-profile";
import { isLocalContent } from "./content-source";

export interface SiteProject extends PostDetails {
  summary: string;
  year: string;
  dateLabel: string;
  activity: number;
}

export interface SiteProjectPost extends Omit<ProjectPost, "project"> {
  project: SiteProject;
}

export interface SiteData {
  profile: SiteProfile;
  projects: SiteProject[];
  recent: SiteProject[];
  types: ProjectType[];
  techGroups: TechGroup[];
}

const RECENT_PROJECT_LIMIT = 8;
let cachedSiteData: SiteData | null = null;

export function toSiteProject(project: PostDetails): SiteProject {
  const year = formatYear(project.date);
  const updatedYear = project.updated ? formatYear(project.updated) : null;
  const dateLabel =
    project.period ??
    (updatedYear && updatedYear !== year ? `${year} - ${updatedYear}` : year);

  return {
    ...project,
    year,
    dateLabel,
    activity: projectActivityDate(project),
  };
}

export function getSiteProject(slug: string): SiteProjectPost | null {
  const post = getProject(slug);
  if (!post) return null;

  return {
    ...post,
    project: toSiteProject(post.project),
  };
}

export function getSiteData(): SiteData {
  if (cachedSiteData && !isLocalContent()) return cachedSiteData;

  const allProjects = getAllProjects().map(toSiteProject);

  const sortedProjects = [...allProjects].sort(sortProjectsByActivity);
  const recent = sortedProjects.slice(0, RECENT_PROJECT_LIMIT);

  const data: SiteData = {
    profile: getSiteProfile(),
    projects: sortedProjects,
    recent,
    types: projectTypes,
    techGroups,
  };
  if (!isLocalContent()) cachedSiteData = data;
  return data;
}

export function getProjectNeighbours(
  projects: SiteProject[],
  slug: string,
): { previous: SiteProject | null; next: SiteProject | null } {
  const index = projects.findIndex((project) => project.slug === slug);
  if (index === -1) return { previous: null, next: null };

  return {
    previous: index > 0 ? (projects[index - 1] ?? null) : null,
    next: index < projects.length - 1 ? (projects[index + 1] ?? null) : null,
  };
}
