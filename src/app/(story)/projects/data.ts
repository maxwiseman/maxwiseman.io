import { allProjects } from "contentlayer/generated";
import type { ProjectSlug } from "./models";

export const projects = allProjects
  .filter((p) => p.published)
  .sort((a, b) => a.order - b.order)
  .map((project) => ({
    ...project,
    slug: project._raw.sourceFileName.replace(/\.mdx$/, "") as ProjectSlug,
  }));
