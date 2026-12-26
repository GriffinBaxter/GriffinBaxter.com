import { pageMetadata } from "../components/metadata";
import StructuredData from "../components/structured-data";
import { SiteHome } from "../components/site/home";
import { SiteShell } from "../components/site/shell";
import { getSiteData } from "../site-data";
import { SITE_URL } from "../site";

export const metadata = pageMetadata({
  title: "Griffin Baxter - Full-Stack Software Engineer",
  path: "/",
});

export default function Page() {
  const data = getSiteData();
  const personSchema = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: data.profile.name,
    url: SITE_URL,
    jobTitle: data.profile.role,
    description: data.profile.intro,
    address: data.profile.location,
    sameAs: data.profile.socials.map((social) => social.url),
  };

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
