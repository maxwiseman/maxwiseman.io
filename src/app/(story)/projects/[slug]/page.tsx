import { projectPage, metadataFor, StructuredData } from "../../search";
import { PageLink as Link } from "../../page-wipe";
import { notFound } from "next/navigation";
import { ProjectModel } from "../project-model";
import { projects } from "../data";
import { Article } from "../article";
import { Arrow } from "../../header";
import s from "../projects.module.css";

type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}
async function find({ params }: Props) {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  if (!project) notFound();
  return project;
}
export async function generateMetadata(props: Props) {
  return metadataFor(projectPage(await find(props)));
}
export default async function ProjectPage(props: Props) {
  const project = await find(props);
  const next = projects[(projects.indexOf(project) + 1) % projects.length]!;
  return (
    <main className={s.detail}>
      <StructuredData page={projectPage(project)} project={project} />
      <article>
        <ProjectModel slug={project.slug} article />
        <div className={s.story}>
          <h1>{project.title}</h1>
          <div className={s.byline}>
            <span>{project.period}</span>
            <span className={s.resources}>
              {project.repo ? (
                <a
                  href={`https://github.com/${project.repo}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  View source <Arrow />
                </a>
              ) : (
                <span>Private source</span>
              )}
              {project.link && (
                <a href={project.link} target="_blank" rel="noreferrer">
                  Preview <Arrow />
                </a>
              )}
            </span>
          </div>
          <Article code={project.body.code} />
        </div>
      </article>
      <nav className={s.more} aria-label="More projects">
        <Link href="/projects">
          <Arrow />
          All projects
        </Link>
        <Link href={next.url} aria-label={"Next project, " + next.title}>
          {next.title}
          <Arrow />
        </Link>
      </nav>
    </main>
  );
}
