# Igan — Atmospherics (Architecture & Design)

This repository tracks and stores the general architectural design of all libraries and repositories involved in the Igan project, along with the sites that present them.

> [!NOTE]
> This project is made and maintained by me [@michaelhazan](https://github.com/michaelhazan); the general need for it comes from my years working on calendar / scheduling systems and seeing the lack there of properly maintained / feature-full libraries

## Layout

| Path | What it holds |
| --- | --- |
| `brand/logo` | The logo's Affinity sources, PNG renders and the traced mark (`igan-mark.svg`) |
| `packages/theme` | `@igan/theme`: colors, type, the mark and the logo's piece shape, shared by every site |
| `sites/igan.dev` | The `igan.dev` landing page, on Cloudflare Workers |
| `sites/yuga` | yuga's docs at `yuga.igan.dev` (Starlight), on Cloudflare Workers |
| `sites/vitest.igan.dev` | `vitest.igan.dev`: vitest-report's page and the way into every package's reports, on Cloudflare Workers |
| `plans` | Plans for the sites and docs, starting with [the docs plan](./plans/docs.md) |

## Sites

```sh
pnpm install
pnpm dev        # igan.dev on http://localhost:4321
pnpm dev:yuga   # yuga.igan.dev's docs
pnpm dev:vitest # vitest.igan.dev's front page
pnpm check      # astro check, and the docs' examples type-checked against yugajs
pnpm build      # every site, into each site's dist/
```
