# Docs plan

One look and one repository (this one) for every igan site. `igan.dev` is about igan as a whole; each library gets its own subdomain, starting with `yuga.igan.dev`.

## Sites

| Site | Domain | Status | Built with |
| --- | --- | --- | --- |
| igan | `igan.dev` | Landing page (`sites/igan.dev`) | Astro |
| yuga | `yuga.igan.dev` | Docs (`sites/yuga`) | Astro + Starlight |
| vitest-report and reports | `vitest.igan.dev` | Front page and vitest-report's docs at `/docs/` and API reference at `/reference/` (`sites/vitest.igan.dev`); every package's reports from R2 ([`hosting.md`](hosting.md)) | Astro + Starlight, `@igan/vitest-report` |

Every site imports `@igan/theme` (`packages/theme`, see its README): the tokens in light and dark, the fonts, the mark and the shared parts. Docs on Starlight also share `starlight.css` and the overrides in `components/starlight/` (the title block, the header's links, the light and dark switch). A library's docs change nothing in the theme: they pick their voice and add their own content.

## igan.dev

Now: the landing page only. It says what igan is, lists the libraries with their install command, and links to each library's docs, metrics (latest report) and npm page.

Later, once there is something to put there:

- **Libraries**: one card per library, linking to its subdomain once it has docs.
- **Atmospherics**: the shared principles every library follows, written for users, not contributors. Temporal first, ESM only, a published size budget, tests and benchmarks published for every commit.
- **Reports**: a pointer to `vitest.igan.dev`, explaining what each report shows.

## yuga.igan.dev

Starlight, with `@igan/theme`'s docs look, light and dark: the system's theme until the switch in the bar picks one. The content comes from yuga's README and its Day.js parity document (now the site's own page, `about/dayjs-parity.md`), split by task rather than by Day.js's API list.

The design is the one in `@igan/theme`: a title block on each docs page is the one loud thing, and text and code sit on flat colour. The home pages (posters on light paper in both themes) are being rebuilt; until then the old dark ones stay.

- **Start**
  - Install and requirements (native Temporal or `temporal-polyfill`)
  - First steps: create, read, change, format
  - Extensions and plugins: how they install, and a table per area of what each adds, linking to each one's page in the reference (the Day.js mapping is in Migrate from Day.js)
  - Migrate from Day.js: what is the same, intentional differences, plugin to extension map, and a section on Moment.js
- **Guides**
  - Parsing: ISO 8601, loose strings, custom formats
  - Get and set
  - Add, subtract, start and end of a unit
  - Formatting and localized formats
  - Time zones and UTC
  - Locales from `Intl`
  - Comparing and diffing
  - Working with Temporal: `toTemporal`, `toInstant`, `toPlainDate`
- **Reference**: the API, written by hand: core at `/reference/`, and a page per extension and plugin (how it's imported and installed, an example, what it adds, how it differs from Day.js). Only the public API, none of yuga's internals. Every example is type-checked like the guides'
- **About**
  - Performance and size: how yuga stays off Temporal on hot paths, linking to the reports page for current numbers. No sizes or ops/s written into the docs, they go stale on every change.
  - Day.js parity: every Day.js core API, its status and each difference, moved here from yuga's `docs/`
  - Changelog: yuga's `CHANGELOG.md`, fetched from GitHub on every build

## Decisions

1. **Hosting: Cloudflare Workers**, one Worker per site, deployed from this repository by Workers Builds. `vitest.igan.dev` moves too, and nothing stays on GitHub Pages: see [`hosting.md`](hosting.md).
2. **yuga's docs content lives here**, in `sites/yuga`. CI type-checks the code examples against the published `yugajs` version, so they fail the build when the API changes rather than drifting. `pnpm check` runs `scripts/check-examples.ts`: every ` ```ts ` block is a module of its own, with the imports of every block on its page (` ```ts nocheck ` skips one).
3. **The wordmark**: the header uses `brand/logo/igan-banner-transparent.svg`, exported from Affinity. Affinity rasterizes the mark's gradient and shadow into an embedded PNG; `@igan/theme`'s `banner.svg` is the same file with that PNG scaled to 240 px (46 KB instead of 600 KB).
4. **Moving between docs pages** (yuga, pora) swaps the content with Astro's router and keeps the sidebar and search (`@igan/theme`'s `ClientNav.astro`): Starlight has no client-side navigation of its own. A script that has to run on every docs page listens for `astro:page-load`, or is a custom element.
