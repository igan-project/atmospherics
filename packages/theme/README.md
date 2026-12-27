# @igan/theme

The look every igan site shares, in light and dark. A site changes no type, spacing, borders, states or the shape of a docs part. It sets its **voice**, its **hero**, its **links**, its **band**, and for the 404 a **tool image**, a line and links.

## CSS

| Import | For |
| --- | --- |
| `page.css` | A page made by hand: tokens, shared parts, reset and type |
| `starlight.css` | Docs: first in `customCss`, then the voice |
| `voices/magenta.css`, `blue.css`, `green.css`, `yellow.css` | igan.dev and yuga, pora, vitest-report, hidori. Import after the above. Also brings the tool of the docs title block (`--tool*`) |
| `base.css` | What both of the first two share (`page.css` and `starlight.css` import it) |
| `tokens.css` | Fonts and tokens only |

`legacy.css` and `legacy-page.css` keep the home pages and the playground that aren't rebuilt yet (black in both themes). Remove a page's imports of them when it is rebuilt.

## Tokens

- Grounds: `--paper` (posters, bars, sidebar), `--sheet` (reading), `--well` (code, hover), `--strip` / `--on-strip`.
- Text: `--ink`, `--ink-2`, `--ink-3`, `--rule`.
- Colour: `--magenta` (shapes, type over 24px), `--magenta-text`, `--blue`, `--green`, `--yellow-text`, `--pass`, `--fail`.
- Plates, the same in both themes: `--plate-magenta`, `--plate-blue`, `--plate-green`, `--plate-yellow`, `--on-plate`, `--on-yellow`. Only ink goes on yellow.
- Voice: `--voice`, `--on-voice`, `--voice-text`, `--voice-line`. Parts use these, never a colour by name.
- Faces: `--loud`, `--text`, `--code`. Sizes `--t-small` to `--t-h1`, `--t-loud-1`, `--t-loud-2`. Space `--s1` to `--s9`, `--gutter`, `--page`, `--measure`, `--bar`, `--control`.
- `.paper` puts the light values back inside a dark page.

Classes: `.wrap`, `.btn`, `.btn.line`, `.lead`, `.loud1`, `.loud2`, `.h2`, `.smp` (API mark), `.vh`, `.skip`, `.band` and `.on-ink` (the focus ring on a plate or on ink), `.ht` (a halftone picture), `.poster`, `.cut` with `.magenta` `.blue` `.green` `.yellow` `.ink`. Breakpoints: homes 48rem and 64rem, docs 50rem and 72rem.

## Components (`components/`)

| Component | Props |
| --- | --- |
| `Bar` | `name` (`igan` draws the wordmark), `label`, `links: {label, href, current?, wide?, wider?}[]` (`wide` leaves under 48rem, `wider` under 24rem). Slots: default (before the links), `nav-start` (inside the nav, say igan's Projects button). `--bar-ground` changes its paper |
| `Footer` | Default slot: the line about the site. Slot `run`: the name in `CutLetters`, running off the foot. Lists every library itself |
| `Poster` | `as`, `ground` (`paper` or `yellow`), `id`, `class` |
| `CutLetters` | `letters: {glyph, quad, ink?}[]`, `viewBox`, `preserveAspectRatio?`, `class?`, `label?` (without it, hidden from screen readers). Add `class` styles with `:global` |
| `NotFound` | The whole 404 page: `name`, `links` (as `Bar`), `line`, `actions: {label, href}[]`, `tool: {src, width, height, style?}`, `title?`, slot `head`. Import the voice beside it |
| `Logo` | `name`: a library's. Its `logo-cut.svg` from `brand/logos`, 28px in a header |
| `Icons`, `By` | A library site's favicon links; the docs' "is an igan library" line (`name`) |
| `Mark` | `class?`, `label?`. 22px in the voice |
| `Wordmark` | `id?` (one per page), `class?`. Set the height |
| `Install` | `command` (one command) or `pkg` and `dev?` (with the package managers) |
| `Run` | `files: {name, tests}[]`, `stack?`, `fill?` |
| `ThemeScript`, `ThemeSwitch` | The script goes in `<head>`; `Bar` and the docs have the switch |
| `Preload`, `Prefetch`, `ClientNav`, `Slash` | As before (`Slash` is only for the old heroes) |

`cut.ts` has `cut(glyph, quad)` and `glyphs`, for SVG of your own. A quad is top left, top right, bottom right, bottom left. A new name may need new glyphs.

Images: `img/scissors.png` (874×588), `clock.png` (425×562), `caliper.png` (868×394), `hand.webp` and `hand-edge.webp` (hidori's hand, 1187×1374, the second with its cut edge), `grain.png`, `fleck.png`, and `dots-narrow.png` and `dots-wide.png` (the docs margin's still print, made by `scripts/dots.py`). A site's other pictures live in the site.

## Docs sites

```js
import { expressiveCode } from "@igan/theme/expressive-code.mjs";
import { fontLicences } from "@igan/theme/licences.mjs"; // ships the fonts' licences, in integrations

customCss: ["@igan/theme/starlight.css", "@igan/theme/voices/blue.css"],
components: {
  ThemeProvider: "@igan/theme/components/starlight/ThemeProvider.astro",
  ThemeSelect: "@igan/theme/components/starlight/ThemeSelect.astro",
  PageTitle: "@igan/theme/components/starlight/PageTitle.astro",
  SiteTitle: "@igan/theme/components/starlight/SiteTitle.astro",
  Footer: "@igan/theme/components/starlight/Footer.astro",
  SocialIcons: "./src/components/SiteLinks.astro", // passes links to components/starlight/Links.astro
},
expressiveCode,
```

- The title block takes the page's `description` as its lead, and ends at the contents column.
- `PageTitle`'s default slot stands above the block: an older version's `<p class="old-version">` turns the page grey.
- A before and after table: wrap it in `<div class="ba">` with blank lines around the table. On a phone it stacks, labelled `--ba-before` and `--ba-after`.
