import { markdown, projectLinks, projectSummary } from "../markdown";
import { projects } from "../projects/data";
import cv from "../resume/content.json";

export const dynamic = "force-static";

export function GET() {
  const group = (featured: boolean) =>
    projects
      .filter((p) => p.featured === featured)
      .map((p) => projectSummary(p) + "\n\n" + projectLinks(p));
  return markdown(
    [
      "# " + cv.name + " — Projects",
      "## Featured projects",
      ...group(true),
      "## Other projects",
      ...group(false),
    ].join("\n\n"),
    "/projects",
  );
}
