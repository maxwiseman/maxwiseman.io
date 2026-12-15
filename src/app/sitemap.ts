import type { MetadataRoute } from "next";
import { projects } from "./(story)/projects/data";
import { origin } from "./(story)/search";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "/",
    "/projects",
    "/experience",
    "/resume",
    ...projects.map((project) => project.url),
  ].map((path) => ({ url: origin + path }));
}
