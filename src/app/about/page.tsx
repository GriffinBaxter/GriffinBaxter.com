import { pageMetadata } from "../../components/metadata";
import { SiteAbout } from "../../components/site/about";
import { SiteShell } from "../../components/site/shell";
import { getSiteData } from "../../site-data";

export const metadata = pageMetadata({
  title: "About",
  path: "/about",
});

export default function Page() {
  const data = getSiteData();

  return (
    <SiteShell data={data} section="about" footer>
      <SiteAbout profile={data.profile} />
    </SiteShell>
  );
}
