import { pageMetadata } from "../../components/metadata";
import Navbar, { NavigationPage } from "../../components/navbar";
import { getAllProjects } from "../../project-content";
import Divider from "../../components/divider";
import ProjectsClient from "./projects-client";
import { Suspense } from "react";
import { techGroups } from "../../tech-groups";
import { projectTypes } from "../../project-types";

export const metadata = pageMetadata({
  title: "Projects",
  path: "/projects",
});

export default function Page() {
  const projects = getAllProjects();
  const presentCategorySlugs = new Set(
    projects.flatMap((project) =>
      project.categories.map((category) => category.slug),
    ),
  );
  const availableTechGroups = techGroups.filter((group) =>
    group.categorySlugs.some((categorySlug) =>
      presentCategorySlugs.has(categorySlug),
    ),
  );

  return (
    <>
      <Navbar currentPage={NavigationPage.Projects} />

      <main
        id="main-content"
        className="container mx-auto flex max-w-300 flex-1 flex-col items-center px-8 pb-8"
      >
        <h1 className="py-8 text-center text-3xl font-bold sm:text-5xl">
          Projects
        </h1>
        <Divider />
        <Suspense
          fallback={
            <p className="py-10 text-base-content/70">Loading projects…</p>
          }
        >
          <ProjectsClient
            techGroups={availableTechGroups}
            types={projectTypes}
            projects={projects}
          />
        </Suspense>
      </main>
    </>
  );
}
