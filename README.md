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

## Holidays

Eight holidays and my birthday take over the site on the visitor’s own clock.
Their dates are in `src/app/(story)/holidays/calendar.ts`, and `today.ts` checks
them again at midnight. On any other day the browser never downloads the models or effects.

A moving model opens the story in place of the portrait. It follows the pointer,
spins when dragged, and does a trick when clicked.

| Holiday | Dates | Model | Around the page |
| --- | --- | --- | --- |
| Valentine’s Day | Feb 12–14 | A love letter that opens | Hearts to catch or draw |
| St. Patrick’s Day | Mar 16–17 | A pot of gold and a rainbow to strum | One clover with four leaves |
| Easter | Good Friday to Monday | An egg with someone inside | Six hidden eggs, one in dark mode |
| Independence Day | Jul 2–4 | The Liberty Bell | Shells to launch |
| Halloween | Oct 25–31 | A ghost that vanishes on the third click | Bats asleep at the top |
| Thanksgiving | Wednesday to Sunday | A turkey that shows off | Leaves and a turkey to catch |
| Christmas | Dec 18–26 | A sleigh that flies a loop | Snow to plow or throw |
| My birthday | Dec 29 | A cake with trick candles | Balloons, some carrying a present |
| New Year’s | Dec 31–Jan 1 | A crystal ball that drops | A countdown for the last ten seconds |

Nobody else knows whose cake it is, so `birthday.tsx` adds a line under the
introduction that day.

Each one also has a surprise that follows the rocket launch in the last chapter.
Open the debug panel and choose Holidays to preview any of them, turn them off, or
put a hat on the portrait instead of showing the model. The choices are saved on
that device and apply only while the panel is enabled.

Models live in `holidays/models`. Each one builds a mesh from named parts, then
places those parts every frame with the springs and helpers in `lattice/kit.ts`. To add a
holiday, give it dates in `calendar.ts`, a role in `models/cast.ts`, a hat in
`lattice/outfits.ts`, a show in `holidays/party.tsx`, and notes in
`holidays/controls.tsx`. TypeScript points out whichever of the last four is
missing. Drawings around the page are rows of digits in `sprites.ts`, one for each
square.

## Toys and extras

Every model on the homepage is a toy. It answers the pointer, and a click, tap or
Enter sets off its trick. The chip only answers a click. The toys are in `lattice/toys`, one for each chapter in the
order of `index.ts`. `puppet()` in `lattice/kit.ts` cuts the chapter’s finished
mesh into the parts named in `lattice/channels.ts`, and the toy moves those parts
every frame. They download after the page is up. Until then, and with reduced
motion or without WebGL 2, a click goes to the next chapter.

A few more things are left for people to find. All of them are in `extras` unless
noted.

| Extra | How to find it |
| --- | --- |
| Portrait falls asleep | Leave the homepage alone for a minute |
| Logo falls apart | Click it five times, then throw the pieces |
| Game of Life (`experience/life.ts`) | Click the darkest square in the activity legend |
| Leftover screw | Rebuild the PC five times |
| Sky over Knoxville | Look at the second-grade laptop’s wallpaper |
| Rocket countdown | Visit in the last 24 hours before a real launch |
| Game day | Visit when Tennessee plays at home |
| 404 with a visitor (`missing.tsx`) | Follow a bad link |
| Console commands | Run `mw.help()` |

The Extras tab in the debug panel previews each one, with made-up weather, a
practice countdown and a practice game.

### Game day

A Tennessee home game takes over the site like a holiday, but it comes from the
football schedule instead of the calendar. It wins over a holiday on the same day
and lasts until four in the morning in Knoxville. `currentHoliday()` returns
`"gameday"`.

- The scoreboard in `holidays/models/scoreboard.ts` replaces the portrait and shows
  the live score. A click kicks a field goal at that spot. After a win, the
  goalposts are gone.
- `score.tsx` puts the score in words under the introduction.
- The crowd in `holidays/crowd.ts` sits at the bottom of every page. Swipe across it
  to start the wave, or click the page to throw it a football. It cheers when
  Tennessee scores and takes the goalposts to the river after a win.
- Pages change behind a checkerboard (`extras/checkers.ts`).

### Live data

`/today.json` collects the weather, the launches and the football schedule, so a
visitor’s browser never contacts those services. `today.json/sources.ts` asks each
one on its own timer and keeps its last good answer when a request fails. No keys
are needed.

| Source | Used for | Refreshed |
| --- | --- | --- |
| [National Weather Service](https://www.weather.gov/documentation/services-web-api), station KTYS | Laptop sky | 10 minutes |
| [Launch Library 2](https://thespacedevs.com/llapi) from The Space Devs | Rocket countdown | 10 minutes, within its limit of 15 requests an hour |
| ESPN’s public Tennessee schedule | Game day | 6 hours |
| ESPN’s public scoreboard | Live score | 15 seconds, during a home game |

Only launches with an exact time and a confirmed date are counted down. ESPN’s
addresses are undocumented and could change without notice. If the schedule goes,
the site looks the way it does on any other day. If only the score does, the board
says “GAME DAY”.

The score has its own route, `/score.json`. Browsers ask for it only on the day of a
home game: every 20 seconds during play, less often before kickoff, and not in a
hidden tab. The CDN shares each answer for 15 seconds. A score that hasn’t been
confirmed for four minutes disappears.

## Validation

- `bun run build` generates content, type-checks, and builds the production site.
- `bun run lint` runs ESLint.
- `bun run typecheck` checks TypeScript after content has been generated.
- `bun run start` serves the production build.

Check the homepage with a continuous scroll through a morph, navigate into an
archive article and back, and open and close a screenshot. Switch appearances in
both directions and check the résumé print preview from dark mode. Preview each holiday
and extra from the debug panel after changing the portrait or the page layout.
