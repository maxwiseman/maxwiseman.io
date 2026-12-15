import type { Metadata } from "next";
import { markdownPath } from "@/markdown-path";
import { models } from "./projects/models";
import type { projects } from "./projects/data";

export const origin = "https://maxwiseman.io";
export const cardSize = { width: 1200, height: 630 };
const author = {
  "@type": "Person",
  "@id": origin + "/#max",
  name: "Max Wiseman",
  url: origin + "/",
};

type Project = (typeof projects)[number];
type Page = {
  title: string;
  description: string;
  path: string;
  card: string;
  alt: string;
};

export const homePage = {
  path: "/",
  card: "home",
  title: "Max Wiseman — Computer Engineering at UT Knoxville",
  description:
    "I’m Max Wiseman, a computer engineering student at UT Knoxville. Here’s how a hand-me-down laptop got me into software, from game mods to rocket test consoles.",
  alt: "Max Wiseman, computer engineering student at UT Knoxville, beside a laptop rendered in a lattice of squares.",
};
export const projectsPage = {
  path: "/projects",
  card: "projects",
  title: "Projects — Max Wiseman",
  description:
    "Explore Max Wiseman’s software projects, from Canvas V5 and Overture to rocket test software at UT Knoxville. See screenshots, source code and working demos.",
  alt: "Max Wiseman’s projects, illustrated by a computer tower made of small squares.",
};
export const experiencePage = {
  path: "/experience",
  card: "experience",
  title: "Experience — Max Wiseman",
  description:
    "My work at Aminara Technologies and UT Knoxville, the tools I use, and my experience building web, desktop, and simulation software.",
  alt: "Three stacked layers rendered in a square lattice beside Max Wiseman’s experience.",
};
export const resumePage = {
  path: "/resume",
  card: "resume",
  title: "Résumé — Max Wiseman",
  description:
    "Max Wiseman’s résumé covers software engineering at Aminara Technologies, UT Knoxville’s rocketry team, Canvas V5 and Quotes. Download the one-page PDF.",
  alt: "Max Wiseman’s résumé with a folded corner, illustrated in a lattice of squares.",
};

export function projectPage(p: Project): Page {
  return {
    path: p.url,
    card: p.slug,
    title: p.title + " — Max Wiseman",
    description: p.description ?? p.title + " by Max Wiseman",
    alt:
      p.title +
      " by Max Wiseman. " +
      models[p.slug].subject +
      " rendered in a square lattice.",
  };
}

export function metadataFor(page: Page): Metadata {
  const { title, description, path, alt } = page;
  const picture = {
    url: "/share/" + page.card + ".png",
    alt,
    type: "image/png",
    ...cardSize,
  };
  return {
    title,
    description,
    alternates: {
      canonical: path,
      types: {
        "text/markdown": markdownPath(path),
      },
    },
    openGraph: {
      type: path.startsWith("/projects/") ? "article" : "website",
      title,
      description,
      siteName: author.name,
      url: path,
      locale: "en_US",
      images: [picture],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [picture],
    },
  };
}

export function StructuredData({
  page,
  project,
  list,
}: {
  page: Page;
  project?: Project;
  list?: readonly Project[];
}) {
  const url = origin + page.path;
  const site = {
    "@type": "WebSite",
    "@id": origin + "/#website",
    name: author.name,
    url: origin + "/",
  };
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      ...(page === homePage ? [site] : []),
      {
        "@type":
          page === homePage
            ? "ProfilePage"
            : project
              ? "Article"
              : list
                ? "CollectionPage"
                : "WebPage",
        "@id": url + "#page",
        url,
        name: page.title,
        description: page.description,
        isPartOf: { "@id": site["@id"] },
        image: origin + "/share/" + page.card + ".png",
        ...(page === homePage
          ? {
              mainEntity: {
                ...author,
                affiliation: {
                  "@type": "CollegeOrUniversity",
                  name: "University of Tennessee, Knoxville",
                },
                sameAs: [
                  "https://github.com/maxwiseman",
                  "https://linkedin.com/in/max-wiseman0",
                ],
              },
            }
          : { author }),
        ...(project && {
          headline: project.title,
          mainEntityOfPage: url,
          ...(project.tech.length && { keywords: project.tech }),
        }),
        ...(list && {
          mainEntity: {
            "@type": "ItemList",
            numberOfItems: list.length,
            itemListElement: list.map((item, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: item.title,
              url: origin + item.url,
            })),
          },
        }),
      },
    ],
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
