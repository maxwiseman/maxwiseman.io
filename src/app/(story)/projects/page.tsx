import { projectsPage, metadataFor, StructuredData } from "../search";
import { projects } from "./data";
import { PageLink } from "../page-wipe";
import { ProjectModel } from "./project-model";
import { Arrow } from "../header";
import s from "./projects.module.css";

export const metadata = metadataFor(projectsPage);

const featured = projects.filter((p) => p.featured);
const other = projects.filter((p) => !p.featured);

function ProjectRow({
  project,
  number,
}: {
  project: (typeof projects)[number];
  number: number;
}) {
  const Title = project.featured ? "h2" : "h3";
  return (
    <PageLink href={project.url} className={s.row}>
      <ProjectModel slug={project.slug} />
      <div className={s.summary}>
        <span className={s.number}>
          <span aria-hidden="true">{String(number).padStart(2, "0")} /</span>
          {project.period}
        </span>
        <Title>
          {project.title}
          <Arrow />
        </Title>
        <p>{project.description}</p>
      </div>
    </PageLink>
  );
}

export default function Projects() {
  return (
    <main className={s.index}>
      <StructuredData page={projectsPage} list={projects} />
      <div className={s.heading}>
        <h1>Projects</h1>
        {other.length > 0 && (
          <PageLink href="#other-projects">
            Other projects ({other.length}) <Arrow direction="down" />
          </PageLink>
        )}
      </div>
      {featured.map((p, i) => (
        <ProjectRow project={p} number={i + 1} key={p.slug} />
      ))}
      {other.length > 0 && (
        <section
          id="other-projects"
          className={s.archive}
          aria-labelledby="other-title"
        >
          <h2 id="other-title">Other projects</h2>
          <div className={s.compact}>
            {other.map((p, i) => (
              <ProjectRow
                project={p}
                number={featured.length + i + 1}
                key={p.slug}
              />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
