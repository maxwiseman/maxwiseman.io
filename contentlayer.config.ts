import { defineDocumentType, makeSource } from "contentlayer2/source-files";
import rehypeSlug from "rehype-slug";

export const Project = defineDocumentType(() => ({
  name: "Project",
  filePathPattern: "projects/**/*.mdx",
  contentType: "mdx",
  fields: {
    published: { type: "boolean", required: false, default: true },
    featured: { type: "boolean", required: false, default: false },
    title: { type: "string", required: true },
    repo: { type: "string", required: false },
    period: { type: "string", required: false },
    link: { type: "string", required: false },
    description: { type: "string", required: false },
    order: { type: "number", required: false, default: 100 },
    tech: {
      type: "list",
      required: true,
      of: { type: "string" },
    },
  },
  computedFields: {
    url: {
      type: "string",
      resolve: (project) => `/${project._raw.flattenedPath}`,
    },
  },
}));

export default makeSource({
  contentDirPath: "src/content",
  documentTypes: [Project],
  mdx: { rehypePlugins: [rehypeSlug] },
});
