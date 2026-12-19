import { getSiteData } from "../../site-data";
import { buildSearchIndex } from "../../site-search";

export const dynamic = "force-static";

export function GET() {
  const data = getSiteData();
  return Response.json(
    buildSearchIndex(
      data.projects,
      data.recent.map((project) => project.slug),
    ),
  );
}
