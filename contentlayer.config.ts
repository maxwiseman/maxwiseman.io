import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import { defineDocumentType, makeSource } from "contentlayer2/source-files";
import rehypePrettyCode, { type Options } from "rehype-pretty-code";
import { promises as fs } from "fs";
import path from "path";

export const Misc = defineDocumentType(() => ({
  name: "Misc",
  filePathPattern: "misc/**/*.mdx",
  contentType: "mdx",
}));

export const Post = defineDocumentType(() => ({
  name: "Post",
  filePathPattern: "posts/**/*.mdx",
  contentType: "mdx",
  fields: {
    published: { type: "boolean", required: false, default: true },
    title: { type: "string", required: true },
    date: { type: "date", required: true },
  },
  computedFields: {
    url: {
      type: "string",
      resolve: (post) => `/${post._raw.flattenedPath}`,
    },
  },
}));

export const UI = defineDocumentType(() => ({
  name: "UIComponent",
  filePathPattern: "experiments/ui/*/component.mdx",
  contentType: "mdx",
  fields: {
    title: { type: "string", required: true },
    description: { type: "string", required: true },
    dependencies: { type: "list", of: { type: "string" }, required: false },
    registryDependencies: {
      type: "list",
      of: { type: "string" },
      required: false,
    },
    colSpan: { type: "number", required: false },
    rowSpan: { type: "number", required: false },
  },
  computedFields: {
    componentId: {
      type: "string",
      resolve: (component): string =>
        // eslint-disable-next-line @typescript-eslint/no-non-null-asserted-optional-chain
        component._raw.flattenedPath.match(
          /(?<=^experiments\/ui\/).*(?=\/component)/g,
        )?.[0]!,
    },
    componentCode: {
      type: "string",
      resolve: async (component): Promise<string> => {
        const code = await fs.readFile(
          path.join(
            process.cwd(),
            "src/components/ui",
            `${
              component._raw.flattenedPath.match(
                /(?<=^experiments\/ui\/).*(?=\/component)/g,
              )?.[0]
            }.tsx`,
          ),
        );
        return code.toString();
      },
    },
    examples: {
      type: "list",
      resolve: async (component): Promise<string[]> => {
        const data = await fs
          .readdir(
            path.join(
              process.cwd(),
              "src/content/experiments/ui",
              // eslint-disable-next-line @typescript-eslint/no-non-null-asserted-optional-chain
              component._raw.flattenedPath.match(
                /(?<=^experiments\/ui\/).*(?=\/component)/g,
              )?.[0]!,
            ),
          )
          .then((files) =>
            files
              .filter((file) => file.endsWith(".tsx") && file !== "example.tsx")
              .map((file) => file.replace(".tsx", ""))
              .filter((file) => file !== "mini-example"),
          );
        return data;
      },
    },
    url: {
      type: "string",
      resolve: (component) => `/${component._raw.flattenedPath}`,
    },
  },
}));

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
    status: { type: "string", required: false },
    order: { type: "number", required: false, default: 100 },
    tech: {
      type: "list",
      required: true,
      of: {
        type: "enum",
        options: [
          "react",
          "next",
          "cloudflare",
          "drizzle",
          "tailwind",
          "vercel",
          "shadcn",
          "turso",
          "postgresql",
          "sqlite",
        ],
      },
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
  contentDirExclude: ["experiments/ui/README.md"],
  documentTypes: [Post, Project, Misc, UI],
  mdx: {
    remarkPlugins: [remarkGfm],
    rehypePlugins: [
      rehypeSlug,
      [
        rehypeAutolinkHeadings,
        {
          properties: {
            className: ["subheading-anchor"],
            ariaLabel: "Link to section",
          },
        },
      ],
      [
        rehypePrettyCode as (options: Options) => undefined,
        {
          theme: {
            light: "github-light",
            dark: "github-dark",
          },
          keepBackground: false,
          defaultLang: "plaintext",
        },
      ],
    ],
  },
});
