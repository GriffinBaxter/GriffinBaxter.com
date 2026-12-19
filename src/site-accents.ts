export const siteAccents = [
  "#c8ff00",
  "#7cc8ff",
  "#ff8a3d",
  "#c9a7ff",
  "#ff7eb6",
  "#ffe14d",
  "#7ef0c0",
  "#ff7a6b",
] as const;

export function siteAccentFor(
  projects: { slug: string }[],
  slug: string,
): string {
  const index = projects.findIndex((project) => project.slug === slug);
  return siteAccents[(index < 0 ? 0 : index) % siteAccents.length] ?? "#c8ff00";
}
