import {
  experience,
  link,
  markdown,
  projectSummary,
  skills,
} from "../markdown";
import { projects } from "../projects/data";
import cv from "../resume/content.json";

export const dynamic = "force-static";

export function GET() {
  return markdown(
    [
      "# " + cv.name + " — Engineering experience",
      [cv.education.description, cv.education.title, cv.education.date].join(
        " · ",
      ),
      link("Résumé", "/resume.md") +
        " · " +
        link("All projects", "/projects.md"),
      experience,
      skills,
      "## Selected work",
      ...projects.filter((p) => p.featured).map(projectSummary),
    ].join("\n\n"),
    "/",
  );
}
