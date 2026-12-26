# Max Wiseman · A story in square lattices

A computer takes shape out of hundreds of small black squares. As the reader scrolls, the screen tips back, the keyboard comes into view, then the same squares lift away and assemble into a tower. The shapes change. The type, the white space and the little squares stay familiar.

**The square is the basic unit.** A single square can mark the current chapter. A row can lead the eye. A field can describe a three-dimensional surface. Use the same flat, sharp-edged mark at all three scales.

This direction starts from the supplied monochrome print and Max’s story brief. The print is a visual reference only. The website gets its own subjects, words, navigation and composition. Keep the reference image out of the site, including loading states and backgrounds.

## 1. Reading the reference

Measurements below come from the supplied 1638 × 2048 PNG at its original resolution. They describe the print. The web values in later sections are proposed starting points.

| Feature | Evidence in the print | What gives it character |
| --- | --- | --- |
| Ink and paper | The dominant pixels are pure white and RGB 20, 20, 20. About 95.4% of the entire image is pure white. | White separates almost every mark. The image feels light even though the ink is nearly black. |
| Outer margin | The printed area begins about 236 px from the left and 271 px from the top. The right and bottom margins are about 216 and 270 px. | The whole composition has room to breathe before any internal spacing begins. |
| Composition | A narrow vertical band sits beside a much wider field. The main form spans approximately x 448–1400 and y 573–1528. | The object is centered in its own field, slightly right of the page center. Asymmetry comes from the space allocated to each element. |
| Scale | The object is roughly 953 × 956 px. The solid rule above it is about 996 px long. There is over 220 px of air above and below the form. | The object nearly fills the available width. The generous vertical clearance makes it feel suspended. |
| Typography | The small upper line has a capital height of 30 px and a character advance near 25 px. The large rotated title has a capital height near 59 px. | A restrained 2:1 change in cap height and a change of orientation create hierarchy within one typographic voice. |
| Rules | The continuous horizontal rule is about 3 px thick. The heavy broken rule is about 6 px thick, with 20–21 px of ink and 11–12 px of paper per repeat. | Weight and cadence distinguish different kinds of information without extra colors. |
| Small marks | An arrow measures about 57 × 68 px. Two groups of three radial marks use diameters of about 30 and 40 px. A much finer dotted leader runs vertically. | The marks have different weights and clear alignments. Groups occupy finite spans and leave wide intervals empty. |
| Surface | The print uses round points. Representative small, middle and large marks measure about 7, 14–15 and 26 px across, reaching about 30 px in the broadest region. Some converge near the pole. | The eye follows ordered rows around a curved surface. Local size changes and foreshortening create volume without shading. |

The most useful relationship is between the straight type and the bending rows of points. **Keep the rows free to curve in space while the individual marks stay square.** The print’s sphere, vertical title, specimen numbers, axis text, triple ornaments and border arrangement belong to that particular artwork. Leave those behind.

## 2. Typography

### What the letters suggest

The letterforms look like a sturdy technical monospace. The capital I has full horizontal bars, the numeral 1 has a prominent foot, and the zero has a small central dot. The O is relatively narrow, the A has a sharp apex, and the strokes hold a fairly even weight. Punctuation occupies a deliberate amount of space. The labels look compact because the letter spacing is close to the font’s natural pitch.

The screenshot does not establish the exact font family. It also contains no paragraph sample. Treat the following as a type selection for the story.

### Type specification

Use **IBM Plex Mono** for the story, projects, share cards and controls. Use weight 600 for the name and chapter titles, 500 for navigation and small markers, and 400 for prose. Compare the capital I, numeral 1, zero, slash and period together at actual size when changing the scale. Use **Geist Sans** for the résumé’s small print, where more words have to fit on a line.

| Role | Desktop | Phone | Line height | Tracking and case |
| --- | --- | --- | --- | --- |
| Name | 56–84 px | 36–48 px | 1.02 | −0.035em, mixed case |
| Chapter title | 32–48 px | 24–32 px | 1.12 | −0.025em, sentence case |
| Student role and school | 17–20 px | 15–17 px | 1.45 | Normal, mixed case |
| Story | 16–18 px | 15–17 px | 1.55 | Normal, sentence case |
| Navigation | 14–16 px | 14–15 px | 1.25 | Normal, title case |
| Stage or count | 12–14 px | 12–13 px | 1.3 | 0.025em, uppercase |

- Set the name on one line when it fits naturally. If it breaks, break between the words. Keep the two lines aligned.
- Let the monospace cell determine spacing. Use a one-character gap between related items and two or more between independent groups. Align numerals in changing values.
- Reserve uppercase for short information, such as SECOND GRADE. Keep the narrative in Max’s speaking voice. Aim for 40–54 characters per line on wide screens and 30–40 on phones.
- Keep reading text horizontal. The print’s rotated text works because it is short and peripheral. A chapter title, navigation link or story paragraph should never require turning the device.
- Test with real strings including “University of Tennessee, Knoxville”, “$200”, “WWDC” and “GLASS Operator”. Avoid artificial stretching, outlined letters and exaggerated tracking.

## 3. Color and contrast

| Token | Value | Use |
| --- | --- | --- |
| Paper | `#FFFFFF` | Entire page and empty space between particles |
| Ink | `#141414` | Type, particles, selected state, arrows, focus outlines and rules |
| Secondary ink | `#454545` | Supporting text such as the name of the university |
| Dark paper | `#111111` | Entire surface in dark mode |
| Dark mode ink | `#F0F0F0` | Foreground marks and text in dark mode |
| Dark mode secondary ink | `#BDBDBD` | Supporting text in dark mode |

Use paper and ink first. The greys visible around the printed edges are primarily antialiasing. Keep particles opaque and the canvas background continuous with the page. Avoid shadows, glow, grain, tinted panels and decorative gradients. Use the same ground across chapters.

Follow the system appearance on first visit. Keep the square sun or moon button after Résumé. A click chooses the opposite appearance. Choosing the current system appearance again returns to automatic switching. Use light paper for print and share cards.

## 4. Geometry and marks

Use a 4 px spacing unit for interface geometry. Text follows its own line metrics. A small set of marks should be enough for the whole experience.

| Element | Construction | Purpose |
| --- | --- | --- |
| Particle | Solid 1:1 square with zero corner radius | Smallest unit of a model |
| Current position | One filled 6–8 px square aligned to the text’s optical center | Indicates the current chapter |
| Inactive position | Short horizontal tick or open square, only if needed | Offers a direct jump to another chapter |
| Rule | 1 px solid ink, square ends | Separates two specific areas of information |
| Broken rule | 2 px weight, 7 px on and 4 px off | Connects separated information, such as a stage and a count |
| Leader | 2 px squares on a 6 px pitch | A quieter alternative to a broken rule |
| Arrow | Straight shaft, two 45° strokes, square caps and miter joins | Indicates an actual direction or action |

Choose one kind of divider for a given relationship. Leave the remaining edges open. Keep controls rectangular and unboxed where possible. Use a straight underline for a text link and a square focus outline with visible offset for keyboard navigation. Give small marks a comfortably large hit area of at least 44 × 44 CSS px.

Avoid circles, pills, rounded cards, decorative starbursts, repeated crosshairs and ornamental serial numbers. Keep the natural curves of letters and the objects themselves. A round fan can be made from rows of squares.

## 5. Building the lattice

### Shape and projection

Build each subject as a 3D model with deliberate sample positions on its surfaces. Project the positions through an orthographic camera first. Use a shallow perspective only if two planes are difficult to distinguish. Render a filled, screen-aligned square centered at each projected position. The model rotates beneath the marks, so every square remains upright, including during a transition.

The square replaces the round point throughout the site. At equal width, a square puts about 27% more ink on the page than a circle. A useful first match is **square side = 0.886 × original dot diameter**. Judge the result at normal viewing distance.

| Surface region | Square side relative to projected model width | Example at 480 px wide |
| --- | --- | --- |
| Receding edge | 0.6–0.9% | 3–4 px |
| Typical surface | 1.2–1.6% | 6–8 px |
| Closest or most prominent feature | 2.2–2.8% | 11–13 px |

These ratios come from the reference’s mark sizes and are a starting range for the redesign. Give narrow details their own sampling pitch. A laptop key and the edge of its lid need different densities.

### Making the surface legible

1. Establish the silhouette with a few rows. Check it at thumbnail size before adding interior detail.
2. Sample along the object’s construction. Follow keyboard rows, fan rings, screen edges and the length of a fuselage. A random scatter loses the directional quality of the print.
3. Vary square size smoothly with depth and surface orientation. Keep ink color constant. Let the largest squares lead the eye toward one identifiable feature.
4. Hide occluded surfaces. A rear edge showing through a solid face can flatten an otherwise convincing model.
5. Preserve white channels between rows. On broad faces, begin with a center spacing of 1.8–2.5 square widths. Near a tight curve, reduce the sample count before the marks merge into a black stripe.
6. Check the entire camera path. When several rows converge, redistribute or thin the samples consistently across frames to prevent flicker.
7. On a small screen, reduce the number of rows while preserving landmarks. Keep meaningful squares around 2 CSS px or larger. Use the device’s pixel density for sharp edges and continuous coordinates for smooth movement.

A good resting frame should read as an object from across the room and as an ordered set of individual squares up close.

## 6. Page composition

The reader should see a person first, then discover how that person learned to build things. Keep only one subject and one piece of the story in focus.

**Wide screens.** Start with 7–10% outer margins. Within that area, reserve roughly 40% for words, 8% for uninterrupted white space and 52% for the model. Let the text and object share an optical center. Balance their visible weight, especially if the object’s mass sits low. Keep navigation quiet and place Projects and Résumé where they remain easy to find.

**Phones.** Place the graphic first and the words below. Start with 20–24 px side margins. Give the model roughly 40–50% of the available height, then let the story take the space it needs. On short screens allow the text to scroll naturally. Preserve readable type before preserving a fixed scene height.

**At every size.** Give the graphic and copy independent layout regions. Include the widest point of the morph, camera rotation and the largest particle in the model’s bounds. Keep at least 24 px of clear space between the animated bounds and text. Never place copy on top of the model. If a chapter needs more room, remove a secondary mark or shrink the model before shrinking the story.

## 7. Applying the style to Max’s story

These six scenes each have a distinctive feature that should survive even at phone size.

| Stage | Visual idea | Detail to preserve |
| --- | --- | --- |
| Introduction | A shallow relief of Max in an aviation headset | A recognizable personal silhouette beside Max’s name and UT Knoxville role |
| Second grade | A hand-me-down laptop opening toward the reader | Thin lid, hinge gap, register of keys and a distinct trackpad. Put the WWDC percentage in the story text. |
| Sixth grade | A PC assembling from a few separated planes | Case depth, fan rings and drive bays. Let the $200 build and home server share one scene. |
| Eighth grade | An angled browser window forming from the side panel | A clear pair of HTML angle brackets. Leave the space between them open. |
| High school | Several small app windows separating in depth | One recognizable flashcard or game element in front. A few specific projects tell more than a wall of logos. |
| College | A rocket on a test stand with a separate operator display | The relationship between the physical system and the software. Use the story to explain Ascent and GLASS Operator. |

Use stage names, years, prices and measurements only where they communicate something real. Keep the first-person details, including being bored in class. Avoid filling the page with invented instrument readings.

## 8. Motion

Scroll moves the camera within each chapter. Crossing a chapter boundary starts a complete particle transition, like a drone formation changing shape. The reader can stop scrolling and watch it finish.

- Turn the model **60° over 0.9 viewport heights**. Limit the relief portrait to **6°**. Use a **90% speed ramp**. The first quarter of a full turn rotates about 7°, halfway gives 30° and the last quarter starts at about 53°. Keep mouse tilt subtle, up to **3.3°** horizontally.
- Use a **750 ms morph**. Let neighboring rows depart slightly apart, follow shallow arcs and settle together. Discard scroll input during the morph. As soon as the model settles, accept the next movement, even from the same continuous gesture.
- Start with grid density and square size at **100%**. Keep idle motion on. Spin the fans, move the cursor, blink the question mark or refresh the trace. Let parts give under the pointer. Save the larger animations for a click, tap or keyboard activation.
- Match nearby regions between models where possible. A laptop hinge can become the vertical edge of the PC. Avoid routing every square through the center.
- Keep the type anchored. Change the stage and story once per boundary. A short opacity change is sufficient.
- Reverse from the currently visible positions when the reader changes direction. On a large jump go directly to the requested chapter. Never queue a succession of missed transitions.
- Support normal scrolling, keyboard navigation and direct chapter selection. With reduced motion, present the settled model for each chapter without camera travel or particle flight.

## 9. Projects and transitions

Alternate the model and summary from side to side across the seven featured rows. On phones, put each model above its summary. Use a smaller model and less vertical space in the archive. Draw the pointer tilt from the entire window. On hover, underline only the title and shift its arrow. The project number, date and description stay still.

An article starts with its model, headline, dates and available source and preview links. Keep paragraphs and screenshots within a reading width of about 66 characters. Keep the headings free of hash marks. Offer previews only for working public workflows that can be used without signing in.

Use a **5 px** square pitch for screenshots. Begin with a small square landscape while loading. Reveal from the point selected by the reader, letting the squares move outward as the photo expands. At full size, show the authentic screenshot. Use the corresponding light or dark capture where both exist and preserve original colors otherwise. Closing the viewer returns the photograph to its place in the article, where it stays revealed.

Use a **700 ms** upward wipe between pages and for manual theme changes. Keep each cell stationary. Grow and shrink squares along an uneven front. Most of the wave stays fine, with the largest marks close to its center. Ease in and out. Keep part of the page visible throughout. Respect the reduced motion preference.

The draggable, resizable debug panel uses the same paper, ink, spacing and rules. Separate editable Controls, Holidays and Extras from the Checklist. Show the current build’s features and keep pending items distinct. Keep the panel hidden on production visits until explicitly opened.

## 10. Résumé

Keep the name and contact links clear of illustrations. Align the links at the right on wide screens and stack them below the name on a phone. Let section labels interrupt a fine dashed line. Their uppercase type is smaller than the mixed-case project and organization names. Use square bullets and maintain a hanging indent for wrapped lines.

Set the web body in Geist Sans at 17 px with a 1.55 line height. Use 14 px Plex Mono for the section labels and 21–26 px for the entry titles on wide screens. One small square ribbon can occupy the gap to the right of the final project. Remove it where the copy needs the width.

Set the PDF on a single US Letter page. Use 12 pt entry titles, about 10 pt body copy and a consistent second column for the five skill descriptions. Keep contact links and project names clickable. Only public contact information belongs in the website and downloadable PDF.

## 11. Share cards

Use a 1200 × 630 white field with 64 px side margins. Align the MW mark and domain above a thin rule. Set the headline and a short caption on the left. Sample the project’s actual 3D geometry into a still image of upright squares on the right. Give the homepage a laptop, the index a PC tower and the résumé a folded sheet. End the lower dashed rule with three growing squares. Check the title and silhouette at chat thumbnail size before export.

## 12. Holidays

A holiday is a guest on the page. It brings one model for the introduction, one kind of weather and one surprise, then leaves without a trace. Build all three from the same upright squares, in paper and ink. Leave seasonal colors, emoji and music out.

- **Make a toy.** The model should notice the pointer before anyone clicks, then answer a click with one trick that takes about two seconds. Give its parts weight. Loose pieces arrive late, overshoot a little and settle.
- **Name it at a glance.** Judge the silhouette at phone size first, with no label. The hats remain in the debug panel, where each one is geometry added to the portrait.
- **Light it for the paper.** A lit surface takes smaller squares on white and larger ones on black. Eyes stay dark in both, so a face never turns into a negative.
- **Leave the scroll alone.** A sideways drag spins the model, and it winds back to face the reader. A vertical swipe always scrolls the page.
- **Keep the words calm.** Weather shrinks to nothing as it comes within **28 px** of text, a control or a screenshot. The game-day crowd stays in its seats, so it may sit in the margin below them. Only a surprise the reader asked for may cross the words, and only briefly.
- **Stay sparse.** Aim for 5–15 drawings on screen, or up to 190 single squares of snow. Something should respond to the pointer, and nothing should need to be noticed.
- **Invert over ink.** Blend the weather by difference so a square stays visible in front of a dark model and in both appearances.
- **Rest for reduced motion.** Show the model at rest and keep the hidden eggs. Leave out everything that moves.

## 13. Play and extras

The models should feel like things on a desk. People will push them before they read anything, so each one needs to push back.

- **Move real parts.** Flick a fan, press a key, throw a card. Give every part a spring, a limit and a place to return to. Cut the finished model apart rather than building a second one.
- **Tell a little of the story.** A trick should belong to its chapter. The $200 PC has a screw left over. The laptop shows the sky over Knoxville.
- **Hide it, then make it obvious.** An extra never asks for attention or blocks the way. Once someone sets it off, it should fill the space, react to the pointer and clean up after itself.
- **Let it be stopped.** Clicking a link, pressing Escape or waiting always gets the page back. Skip extras with reduced motion.
- **Only claim what’s true.** Count down to real launches with a confirmed time. Show the real sky and the real score. When a source is unavailable, show the ordinary model and say nothing.
- **Rest when nobody is looking.** A settled model draws no frames. Load extras when they’re asked for.
- **Fit letters to the squares.** Lettering on a model uses dots exactly two squares wide at desktop size, on a face that’s nearly square to the reader. Half a square of error turns an N into an H.
- **Stay in the lattice.** Use upright squares in paper and ink, with no confetti colors, emoji, sound or badges.

## 14. Review before release

- [ ] The opening image belongs to Max. No part of the supplied poster appears on the page.
- [ ] Every particle has four sharp corners and remains upright at every camera angle.
- [ ] The object still reads with all labels hidden. Its depth comes from spacing, scale and visibility.
- [ ] The type feels related to the lattice. Paragraphs stay easy to read without relying on all caps.
- [ ] Every line, arrow and square outside the model has a navigational or structural purpose.
- [ ] At 320 px, 390 px, tablet width, desktop width and 200% zoom, the model and copy remain separate throughout the transition.
- [ ] The chapter remains understandable with the animation disabled. Fast scrolling and reversing do not strand the model between forms.
- [ ] Every holiday reads in light and dark, and no weather touches the type.
- [ ] Every toy settles where it started, and nothing leaves its canvas along the way.
- [ ] The page has enough empty paper to let the eye move directly between the words and the object.
