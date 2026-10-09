import { Mdx } from "@/components/mdx";
import { allProjects } from "contentlayer/generated";
import { notFound } from "next/navigation";
import { type Metadata } from "next";
import { BreadcrumbGroup } from "@/components/ui/breadcrumb";

type Props = { params: Promise<{ slug: string[] }> };

async function getProject(params: Props["params"]) {
  const { slug } = await params;
  const project = allProjects.find(
    (project) =>
      project.published && project.url === `/projects/${slug.join("/")}`,
  );
  if (!project) notFound();
  return project;
}

export function generateStaticParams() {
  return allProjects
    .filter((project) => project.published)
    .map((project) => ({
      slug: project._raw.flattenedPath.replace("projects/", "").split("/"),
    }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = await getProject(params);
  return {
    title: `${project.title} - Max Wiseman`,
    description: project.description,
  };
}

export default async function Page({ params }: Props) {
  const project = await getProject(params);
  return (
    <div>
      <BreadcrumbGroup
        items={[
          { title: "Home", href: "/" },
          { title: "Projects", href: "/projects" },
          { title: project.title },
        ]}
      />
      <h1 className="mt-6 text-4xl font-bold tracking-tight">
        {project.title}
      </h1>
      {project.status && (
        <p className="mb-8 mt-3 text-sm text-muted-foreground">
          {project.status}
        </p>
      )}
      <Mdx code={project.body.code} />
    </div>
  );
}
