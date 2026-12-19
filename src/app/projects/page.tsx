import { Suspense } from "react";
import { pageMetadata } from "../../components/metadata";
import { ProjectsExplorer } from "../../components/site/projects-explorer";
import { SiteShell } from "../../components/site/shell";
import { getSiteData } from "../../site-data";

export const metadata = pageMetadata({
  title: "Projects",
  path: "/projects",
});

export default function Page() {
  const data = getSiteData();
  const presentTechSlugs = new Set(
    data.projects.flatMap((project) => project.tech.map((tech) => tech.slug)),
  );
  const availableTechGroups = data.techGroups.filter((group) =>
    group.techSlugs.some((techSlug) => presentTechSlugs.has(techSlug)),
  );

  return (
    <SiteShell data={data} section="projects" footer>
      <Suspense
        fallback={
          <main id="main-content" className="site-page">
            <p className="site-page__loading">Loading projects…</p>
          </main>
        }
      >
        <ProjectsExplorer
          projects={data.projects}
          techGroups={availableTechGroups}
          types={data.types}
        />
      </Suspense>
    </SiteShell>
  );
}
