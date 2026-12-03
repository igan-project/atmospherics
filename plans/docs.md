# Docs plan

One look and one repository (this one) for every igan site. `igan.dev` is about igan as a whole; each library gets its own subdomain, starting with `yuga.igan.dev`.

## Sites

| Site | Domain | Status | Built with |
| --- | --- | --- | --- |
| igan | `igan.dev` | Landing page (`sites/igan.dev`) | Astro |
| yuga | `yuga.igan.dev` | Planned (`sites/yuga`) | Astro + Starlight |
| Reports | `vitest.igan.dev` | Live, published from each library's CI | `@igan/vitest-report` |

Every site imports `@igan/theme` (`packages/theme`): the palette, type, the mark and the logo's piece shape. A library's docs change nothing in the theme, they only add their own content.

## igan.dev

Now: the landing page only. It says what igan is, lists the libraries with their install command, and links to each library's README, latest report and npm page.

Later, once there is something to put there:

- **Libraries**: one card per library, linking to its subdomain once it has docs.
- **Atmospherics**: the shared principles every library follows, written for users, not contributors. Temporal first, ESM only, a published size budget, tests and benchmarks published for every commit.
- **Reports**: a pointer to `vitest.igan.dev`, explaining what each report shows.

## yuga.igan.dev

Starlight, with `@igan/theme` mapped onto Starlight's color and font variables. The content comes from yuga's README and `docs/dayjs-parity.md`, split by task rather than by Day.js's API list.

- **Start**
  - Install and requirements (native Temporal or `temporal-polyfill`)
  - First steps: create, read, change, format
- **Guides**
  - Parsing: ISO 8601, loose strings, custom formats
  - Get and set
  - Add, subtract, start and end of a unit
  - Formatting and localized formats
  - Time zones and UTC
  - Locales from `Intl`
  - Comparing and diffing
  - Durations
  - Working with Temporal: `toTemporal`, `toInstant`, `toPlainDate`
- **Migrate**
  - From Day.js: what is the same, intentional differences, plugin to extension map
  - From Moment.js
- **Extensions and plugins**: one page each, with its Day.js equivalent, size and example
- **Reference**: the API, generated from yuga's type declarations
- **Performance and size**: how yuga stays off Temporal on hot paths, linking to the reports page for current numbers. No sizes or ops/s written into the docs, they go stale on every change.

## Decisions

1. **Hosting: Cloudflare Pages**, one Pages project per site, both built from this repository with Cloudflare's Git integration (no deploy workflow here):

   | Project | Build command | Output | Domain |
   | --- | --- | --- | --- |
   | `igan-dev` | `pnpm --filter igan.dev build` | `sites/igan.dev/dist` | `igan.dev` |
   | `yuga-docs` | `pnpm --filter yuga build` | `sites/yuga/dist` | `yuga.igan.dev` |

   `vitest.igan.dev` stays on GitHub Pages (`igan-project.github.io`). `igan.dev` currently points at the registrar's parking address; its DNS moves to Cloudflare (or gets records for the Pages projects).
2. **yuga's docs content lives here**, in `sites/yuga`. CI type-checks the code examples against the published `yugajs` version, so they fail the build when the API changes rather than drifting.
3. **The wordmark**: the header uses `brand/logo/igan-banner-transparent.svg`, exported from Affinity. Affinity rasterizes the mark's gradient and shadow into an embedded PNG; `@igan/theme`'s `banner.svg` is the same file with that PNG scaled to 240 px (46 KB instead of 600 KB).
