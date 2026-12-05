import { pageMetadata } from "../../components/metadata";
import Navbar, { NavigationPage } from "../../components/navbar";
import { getAllProjects } from "../../project-content";
import Divider from "../../components/divider";
import ProjectsClient from "./projects-client";
import { Suspense } from "react";

export const metadata = pageMetadata({
  title: "Projects",
  path: "/projects",
});

export default function Page() {
  const projects = getAllProjects();
  const categories = [
    ...new Map(
      projects
        .flatMap((project) => project.categories)
        .map((item) => [item.slug, item]),
    ).values(),
  ]
    .filter((category) => category.slug !== "projects")
    .sort((a, b) => a.name.localeCompare(b.name));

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
          <ProjectsClient categories={categories} projects={projects} />
        </Suspense>
      </main>
    </>
  );
}
