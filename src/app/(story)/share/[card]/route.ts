import { projects } from "../../projects/data";
import { renderCard } from "../render";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return [
    "home",
    "projects",
    "experience",
    "resume",
    ...projects.map((p) => p.slug),
  ].map((slug) => ({ card: slug + ".png" }));
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ card: string }> },
) {
  const { card } = await params;
  if (!card.endsWith(".png")) return new Response(null, { status: 404 });
  const slug = card.slice(0, -4);
  if (
    slug === "experience" ||
    slug === "home" ||
    slug === "projects" ||
    slug === "resume"
  ) {
    return renderCard(slug);
  }
  const project = projects.find((p) => p.slug === slug);
  if (!project) return new Response(null, { status: 404 });
  return renderCard(project.slug, project.title);
}
