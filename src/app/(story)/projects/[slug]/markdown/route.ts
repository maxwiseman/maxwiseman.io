import { markdown, projectLinks } from "../../../markdown";
import { origin } from "../../../search";
import cv from "../../../resume/content.json";
import { projects } from "../../data";
import { images } from "../../images";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

// The published articles are Markdown with two gallery components. Keep
// their captions and link to the same public assets as the HTML edition.
function article(raw: string) {
  return raw
    .replace(/^\s*<\/?Screens>\s*$/gm, "\n")
    .replace(/\]\(\/(?!\/)/g, "](" + origin + "/")
    .replace(/^[ \t]*<Shot\s+([^>]+)\/>/gm, (_, attributes: string) => {
      const { id, caption, alt } = Object.fromEntries(
        Array.from(
          attributes.matchAll(/(\w+)="([^"]*)"/g),
          ([, key, value]) => [key, value],
        ),
      );
      const shot = images[id as keyof typeof images];
      if (!shot || !caption || !alt)
        throw new Error("Invalid shot: " + attributes);
      return (
        "![" + alt + "](" + origin + shot.light.src + ")\n\n" + caption + "\n"
      );
    })
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  if (!project) return new Response(null, { status: 404 });
  return markdown(
    [
      "# " + project.title,
      [cv.name, project.period].filter(Boolean).join(" · "),
      projectLinks(project),
      project.tech.length
        ? "**Technologies** · " + project.tech.join(", ")
        : "",
      article(project.body.raw),
    ]
      .filter(Boolean)
      .join("\n\n"),
    project.url,
  );
}
