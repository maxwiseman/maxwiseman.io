import { allPosts, allProjects, allUIComponents } from "contentlayer/generated";
import { type MetadataRoute } from "next";
import { allExperiments } from "./experiments/experiments";

const origin = "https://maxwiseman.io";

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = allPosts
    .filter((post) => post.published)
    .sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
  const experiments = allExperiments.filter(
    (entry) => entry.published !== false,
  );

  const pages: MetadataRoute.Sitemap = [
    { url: origin + "/" },
    { url: origin + "/projects" },
    { url: origin + "/resume" },
    ...allProjects
      .filter((project) => project.published)
      .map((project) => ({ url: origin + project.url })),
  ];

  if (posts.length) {
    pages.push(
      { url: origin + "/posts", lastModified: posts[0]?.date },
      ...posts.map((post) => ({
        url: origin + post.url,
        lastModified: post.date,
      })),
    );
  }
  if (experiments.length) {
    pages.push(
      { url: origin + "/experiments" },
      ...experiments.map((experiment) => ({
        url: origin + experiment.url,
        lastModified: experiment.date,
      })),
    );
    if (experiments.some((item) => item.url === "/experiments/ui")) {
      pages.push(
        ...allUIComponents.map((component) => ({
          url: origin + "/experiments/ui/" + component.componentId,
        })),
      );
    }
  }
  return pages;
}
