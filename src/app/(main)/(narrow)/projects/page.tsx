import { BreadcrumbGroup } from "@/components/ui/breadcrumb";
import { ProjectList } from "@/components/project-list";
import { type Metadata } from "next";

export const metadata: Metadata = {
  title: "Projects - Max Wiseman",
  description:
    "Application development, rocket operations, and hardware-in-the-loop testing projects.",
};

export default function ProjectsPage() {
  return (
    <>
      <BreadcrumbGroup
        items={[
          { title: "Home", href: "/" },
          { title: "Projects", href: "/projects" },
        ]}
      />
      <h1 className="mt-4 text-4xl font-bold tracking-tight">Projects</h1>
      <p className="mt-4 leading-7 text-muted-foreground">
        Current work and earlier projects across applications, rocket software,
        research tools, and media processing.
      </p>
      <ProjectList />
    </>
  );
}
