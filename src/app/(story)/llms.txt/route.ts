import { link } from "../markdown";
import { projects } from "../projects/data";
import cv from "../resume/content.json";

export const dynamic = "force-static";

export function GET() {
  const featured = projects.filter((p) => p.featured);
  const archive = projects.filter((p) => !p.featured);
  const body = [
    "# " + cv.name,
    "> Computer engineering student at " +
      cv.education.title +
      ". Portfolio of software projects, engineering experience, and technical articles.",
    "## Profile",
    [
      "- " + link("Experience and technologies", "/experience.md"),
      "- " + link("Résumé", "/resume.md"),
      "- " + link("Project index", "/projects.md"),
      "- " + link("Personal website", "/"),
    ].join("\n"),
    "## Featured projects",
    featured
      .map((p) => "- " + link(p.title, p.url + ".md") + ": " + p.description)
      .join("\n"),
    "## Optional",
    archive.map((p) => "- " + link(p.title, p.url + ".md")).join("\n"),
  ].join("\n\n");
  return new Response(body + "\n", {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
