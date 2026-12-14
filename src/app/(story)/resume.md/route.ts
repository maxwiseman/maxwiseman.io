import { entry, experience, link, markdown, skills } from "../markdown";
import cv from "../resume/content.json";

export const dynamic = "force-static";

export function GET() {
  return markdown(
    [
      "# " + cv.name,
      cv.contact.map(({ text, href }) => link(text, href)).join(" · "),
      link("One-page PDF", "/max-wiseman-resume.pdf"),
      "## Education",
      entry(cv.education),
      experience,
      "## Projects",
      ...cv.projects.map(entry),
      skills,
    ].join("\n\n"),
    "/resume",
  );
}
