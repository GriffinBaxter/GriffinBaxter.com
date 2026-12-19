import { pageMetadata } from "../components/metadata";
import StructuredData from "../components/structured-data";
import { SiteHome } from "../components/site/home";
import { SiteShell } from "../components/site/shell";
import { getSiteData } from "../site-data";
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

export default function Page() {
  const data = getSiteData();

  return (
    <>
      <StructuredData data={personSchema} />
      <SiteShell data={data} section="home">
        <SiteHome
          profile={data.profile}
          projects={data.projects}
          types={data.types}
        />
      </SiteShell>
    </>
  );
}
