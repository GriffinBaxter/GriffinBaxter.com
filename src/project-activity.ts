import type { PostDetails, ProjectBadge } from "./models";

export const RECENT_WINDOW_DAYS = 60;

const recentWindowMs = RECENT_WINDOW_DAYS * 24 * 60 * 60 * 1000;

export function projectActivityDate(project: PostDetails): number {
  return Math.max(
    Date.parse(project.date),
    project.updated ? Date.parse(project.updated) : 0,
  );
}

export function recentProjectBadge(
  date: string,
  updated: string | undefined,
  now = Date.now(),
): ProjectBadge | null {
  if (now - Date.parse(date) <= recentWindowMs) return "new";
  if (updated && now - Date.parse(updated) <= recentWindowMs) return "updated";
  return null;
}

export function sortProjectsByActivity(a: PostDetails, b: PostDetails): number {
  return (
    projectActivityDate(b) - projectActivityDate(a) ||
    a.title.localeCompare(b.title)
  );
}

export function sortProjectsByPublished(
  a: PostDetails,
  b: PostDetails,
): number {
  return (
    Date.parse(b.date) - Date.parse(a.date) || a.title.localeCompare(b.title)
  );
}
