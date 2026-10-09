# maxwiseman.io

Personal portfolio built with Next.js, React, Tailwind CSS, and Contentlayer2.

## Local development

Use Node.js 20.9 or newer and Bun. Install the locked dependencies with
`bun install --frozen-lockfile`, then start the development server with `bun run dev`.

The Next.js scripts use Webpack for the Contentlayer2 integration.

## Editing the portfolio

- `src/content/misc/home.mdx`: introduction, experience, open source, and contact copy.
- `src/content/projects/canvas-v5.mdx`: Canvas V5 project page.
- `src/content/projects/ascent.mdx`: Ascent project page.
- `src/content/projects/glass-operator.mdx`: GLASS Operator project page.

Project frontmatter controls the card title, description, status, and display order.
Ascent and GLASS Operator currently describe early-stage work; update their status
and personal contributions as implementation progresses. Add real screenshots and
a reviewed resume PDF when available.

Older project drafts and the sample post are retained with `published: false`.
Unpublished entries are omitted from listings and the sitemap, and their detail
routes return 404.

## Validation

- `bun run build`: generate content, type-check, and build production pages.
- `bun run lint`: run ESLint.
- `bun run typecheck`: check TypeScript after content has been generated.
- `bun run start`: preview the production build.

The dependency refresh moves Next.js to 16, React to 19, and ESLint to 9, replaces
Contentlayer with Contentlayer2, and updates other dependencies within compatible
major versions. Tailwind remains on 3.4; a Tailwind 4 styling migration is separate.
