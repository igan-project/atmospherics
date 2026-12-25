---
title: CLI
description: vitest-report size, merge, serve and open.
---

```text
vitest-report size <bundle.js> [--out <dir>] [--output <file>] [--map <file>] [--fold <names>] [--no-fold-objects]
vitest-report merge <dir...> --out <dir>
vitest-report serve [dir] [--port 4173] [--open]
vitest-report open [dir]
```

## size

`size` attributes every byte of a minified bundle to the source file and declaration that produced it, and writes `<out>/sizes.json` (default `vitest-report/sizes.json`). It needs the bundle's source map with `sourcesContent`, found through the `sourceMappingURL` comment or at `<bundle>.map`. With tsdown: `tsdown --sourcemap -d .size`.

Run it before `vitest run` and `vitest bench`: the page reads the file whenever it's opened, but the report's [banner](/docs/#the-banner) is drawn during those runs and has the size only if the file is there.

- Declarations are top-level `const`, `let`, `function`, `class`, `enum` and `namespace`, assignments like `a.b = …`, and the members of classes and object literals.
- The data members of object literals (`const units = { day: 1, hour: 2 }`) fold into one tile named after the object; methods and functions keep their own tiles. `--no-fold-objects` keeps every member apart.
- `--fold tokens,en` folds every member of the named declarations into one tile, e.g. for lookup tables made of functions or built by assignment.
- The bytes add up to the bundle's UTF-8 size exactly; bytes without a mapping show as `(bundler output)`.

The same analyzer is available as a function:

```ts
import { analyzeFile } from "@igan/vitest-report/size";

const sizes = await analyzeFile("dist/index.js", { fold: ["tokens"] });
```

## merge

`merge` joins reports made on several machines, for example CI shards, into one folder with its page and banner:

```sh
npx vitest-report merge site shard-0 shard-1 --out site
```

A later folder wins where two have the same file (same project and path), and `--out` may be one of the folders. `tests.json`, `benchmarks.json`, `profiles.json` and `meta.json` are merged. A folder that isn't a valid report is an error, not skipped.

## serve and open

`serve` serves a report folder on `http://127.0.0.1:4173/`; the page fetches its data files, so it doesn't work from `file://`. `open` also opens it in your browser.
