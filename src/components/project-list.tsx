import { allProjects } from "contentlayer/generated";
import Link from "next/link";
import { Card } from "./ui/card";

export function ProjectList({ featuredOnly = false }: { featuredOnly?: boolean }) {
  const projects = allProjects
    .filter((project) => project.published && (!featuredOnly || project.featured))
    .sort((a, b) => a.order - b.order);

  return (
    <div className="mt-6 flex flex-col gap-4">
      {projects.map((project) => (
        <Link
          key={project._id}
          href={project.url}
          className="rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4"
        >
          <Card className="p-5 transition-colors hover:bg-muted/50">
            {project.status && (
              <span className="text-xs font-medium text-muted-foreground">
                {project.status}
              </span>
            )}
            <h3 className="mt-2 text-xl font-semibold">{project.title}</h3>
            <p className="mt-2 leading-relaxed text-muted-foreground">
              {project.description}
            </p>
            <span className="mt-4 inline-block text-sm font-medium">
              About the project <span aria-hidden="true">→</span>
            </span>
          </Card>
        </Link>
      ))}
    </div>
  );
}
