import { projects } from "./projects/data";
import cv from "./resume/content.json";
import { origin } from "./search";

type Project = (typeof projects)[number];

export function markdown(content: string, canonical: string) {
  return new Response(content.trim() + "\n", {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      Vary: "Accept",
      Link: "<" + origin + canonical + '>; rel="canonical"',
    },
  });
}

export function link(title: string, href: string) {
  return "[" + title + "](" + new URL(href, origin).href + ")";
}

export function projectLinks(project: Project) {
  return [
    link("Article", project.url),
    project.repo && link("Source", "https://github.com/" + project.repo),
    project.link && link("Preview", project.link),
  ]
    .filter(Boolean)
    .join(" · ");
}

export function projectSummary(project: Project) {
  return [
    "### " + link(project.title, project.url + ".md"),
    project.period,
    project.description,
    project.tech.length ? "**Technologies** · " + project.tech.join(", ") : "",
  ]
    .filter(Boolean)
    .join("\n\n");
}

// Only the published résumé is a source for these exports.
type Entry = {
  title: string;
  role?: string;
  href?: string;
  date?: string;
  description?: string;
  bullets?: (string | { text: string; label: string; href: string })[];
};
export function entry(item: Entry) {
  const heading = item.href ? link(item.title, item.href) : item.title;
  const bullets = item.bullets?.map((point) => {
    if (typeof point === "string") return "- " + point;
    return (
      "- " + point.text.replace(point.label, link(point.label, point.href))
    );
  });
  return [
    "### " + [heading, item.role, item.date].filter(Boolean).join(" · "),
    item.description,
    bullets?.join("\n"),
  ]
    .filter(Boolean)
    .join("\n\n");
}

export const experience = [
  "## Professional experience",
  entry(cv.experience),
  "## Involvement",
  entry(cv.involvement),
].join("\n\n");

export const skills = [
  "## Key skills",
  cv.skills
    .map(({ label, description }) => "- **" + label + "** · " + description)
    .join("\n"),
].join("\n\n");
