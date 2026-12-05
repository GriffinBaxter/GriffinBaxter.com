import Navbar, { NavigationPage } from "../components/navbar";
import Divider from "../components/divider";
import HomeClient from "./home-client";
import Link from "next/link";
import { pageMetadata } from "../components/metadata";
import { getAllProjects } from "../project-content";
import StructuredData from "../components/structured-data";
import { SITE_DESCRIPTION, SITE_URL } from "../site";

export const metadata = pageMetadata({
  title: "Griffin Baxter - Full-Stack Software Engineer",
  path: "/",
});

const personSchema = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Griffin Baxter",
  url: SITE_URL,
  jobTitle: "Full-Stack Software Engineer",
  description: SITE_DESCRIPTION,
  address: {
    "@type": "PostalAddress",
    addressLocality: "Christchurch",
    addressCountry: "NZ",
  },
  sameAs: [
    "https://www.linkedin.com/in/griffinbaxter/",
    "https://github.com/GriffinBaxter",
    "https://griffinbaxter.itch.io/",
  ],
};

const featuredProjectSlugs = [
  "codewof",
  "the-assembly-line",
  "griffinbaxter-com",
  "scaled-to-nothing",
  "video-speed-keys",
  "guess-it",
];

export default function Page() {
  const allProjects = getAllProjects();
  const featuredProjects = featuredProjectSlugs
    .map((slug) => allProjects.find((project) => project.slug === slug))
    .filter((project): project is NonNullable<typeof project> =>
      Boolean(project),
    );

  return (
    <>
      <StructuredData data={personSchema} />
      <Navbar currentPage={NavigationPage.Home} />

      <main
        id="main-content"
        className="container mx-auto flex max-w-300 flex-1 flex-col items-center px-8 pb-8"
      >
        <section className="flex flex-col items-center pt-4 pb-8 sm:pt-10">
          <h1 className="max-w-4xl text-center text-3xl font-medium text-balance sm:text-5xl lg:text-6xl">
            I’m <span className="font-bold">Griffin</span>, a{" "}
            <span className="font-bold whitespace-nowrap">Full-Stack</span>{" "}
            Software Engineer
          </h1>
          <p className="pt-4 text-center text-lg text-balance sm:text-xl">
            Based in{" "}
            <span className="font-bold">Christchurch, New Zealand</span>
          </p>
        </section>

        <Divider />

        <section aria-labelledby="featured-projects" className="w-full">
          <h2
            id="featured-projects"
            className="pt-8 pb-4 text-center text-2xl font-extrabold tracking-wide uppercase sm:text-3xl"
          >
            Featured Projects
          </h2>
          <HomeClient featuredProjects={featuredProjects} />
        </section>

        <Link
          href="/projects"
          className="my-2 inline-flex h-11 items-center justify-center gap-2 rounded-field bg-info px-5 text-sm font-semibold text-info-content transition hover:brightness-95 active:translate-y-px"
        >
          View all projects
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="size-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M5 12h14m-6-6 6 6-6 6"
            />
          </svg>
        </Link>
      </main>
    </>
  );
}
