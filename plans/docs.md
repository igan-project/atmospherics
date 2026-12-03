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

Now: the landing page only. It says what igan is, lists the libraries with their install command, and links to each library's README, reports and npm page.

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

## Decisions to make

1. **Hosting.** GitHub Pages serves one custom domain per repository, and `igan-project.github.io` already holds `vitest.igan.dev`. Options:
   - **Pages from this repo for `igan.dev`**, and push yuga's built docs to a Pages-enabled repository with the `yuga.igan.dev` domain (the same way the reports are pushed today). Stays on GitHub. Recommended.
   - **Cloudflare Pages**, one project per site from this repo. Simpler deploys, but a new account and DNS moved to Cloudflare.
2. **DNS.** `igan.dev` currently points at the registrar's parking address. It needs GitHub Pages' A/AAAA records (or a CNAME flattening record), and `yuga.igan.dev` a CNAME to `igan-project.github.io`.
3. **Where yuga's docs content lives.** Written here, examples could drift from the code. Options: type-check the examples against the published `yugajs` version in this repo's CI, or keep the Markdown in the yuga repo and have this repo pull it at build time.
4. **The wordmark.** The pages typeset "igan" in Unbounded next to the traced mark (`brand/logo/igan-mark.svg`). An SVG export of the real wordmark from `brand/logo/igan-banner.af` would replace it.
