# maxwiseman.io

A personal portfolio built with Next.js, React, WebGL 2, and Contentlayer2.

## Local development

Use Node.js 20.9 or newer and Bun. Run `bun install --frozen-lockfile`, then
`bun run dev`. The Next.js scripts use Webpack for Contentlayer2.

## Editing the site

- The home page, projects, and résumé share the layout in `src/app/(story)`.
- Edit the timeline in `story.tsx`. The seven meshes and their camera settings are in
  `lattice/scenes.ts`. Motion defaults live in `lattice/settings.ts`. The portrait
  has its own 6° limit.
- The WWDC percentage is computed on the server and refreshed daily. The optional
  server-only `STORY_BIRTH_DATE` accepts an ISO date in a local environment file
  or hosting settings. The fallback uses an age of 8½ at WWDC 2016.
- In `src/content/projects`, set `published`, `featured`, `order`, and `period` on
  each MDX file. Use `repo` for public GitHub sources and `link` for working previews
  that visitors can actually use while signed out. Omit either when unavailable.
- Register the slug in `projects/models`. Add public-safe captures in
  `projects/images` and register their light and optional dark sources in
  `projects/images.ts`. Each `Shot` in the article uses one image ID, caption, and
  alternative description. A single source keeps its original colors in both modes.
- Page titles, canonical URLs, and structured data live in `search.tsx`. Set the
  short caption in `share/render.tsx` alongside each new model. The build renders
  the square meshes into 1200 × 630 PNGs at `/share/<slug>.png`. The main cards
  use `home`, `projects`, and `resume`. Review line breaks at thumbnail size.
- The résumé uses `resume/content.json`. Update `public/max-wiseman-resume.pdf`
  alongside it. Keep private contact details out of both files. The web page has
  a one-page print layout for US Letter.

## Markdown

Request any portfolio page with `Accept: text/markdown` to get its Markdown
alternate at the same URL. For example, run
`curl -H 'Accept: text/markdown' https://maxwiseman.io/projects/ascent`.
Explicit HTML and Markdown preferences use their quality weights, with HTML
winning ties. Wildcards alone keep the normal HTML page.

The homepage maps to `/experience.md`. Append `.md` to the résumé, project
index, or project article URL to request Markdown directly. These links also
appear in `/llms.txt`.

## Appearance and development tools

The theme button after Résumé chooses the opposite appearance. Selecting the
current system appearance restores automatic switching. The preference applies to
the models, screenshots, paper colors, and page wipe.

Local development and Vercel previews show the controls. A production build hides
them until the visitor runs `mw.debug()` in the console. Drag or resize the panel,
use Controls to preview the wipe, and use Checklist to review the current features.
Reduced motion skips the wipe and the model animations.

## Validation

- `bun run build` generates content, type-checks, and builds the production site.
- `bun run lint` runs ESLint.
- `bun run typecheck` checks TypeScript after content has been generated.
- `bun run start` serves the production build.

Check the homepage with a continuous scroll through a morph, navigate into an
archive article and back, and open and close a screenshot. Switch appearances in
both directions and check the résumé print preview from dark mode.
