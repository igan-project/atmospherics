---
title: Get started
description: Install @igan/vitest-report, add it to Vitest, and open the page of a run.
---

A [Vitest](https://vitest.dev) reporter that turns your test results, benchmarks and bundle size into one static page, ready to publish from CI.

- **Top:** the benchmarks your library is first in, of all compared, around a caliper that holds the bundle size, e.g. 192 of 230 and 6.09 kB. Without a comparison it counts the tests that passed. When anything failed, it shows the number of things to fix instead, with each error: failed tests, benchmarks that throw, files that fail to load, hooks that throw and unhandled errors.
- **Benchmarks:** your library against the best other one, or against an opponent you pick. Every top-level `describe` is a section with one mark per benchmark, from slower to faster. Open a section for its first three libraries and how much faster or slower yours is, and a result for every library's bar and margin of error. A search and a filter (faster, slower, too close to call) open the sections with a match and hide the others. Without benchmark results the section isn't shown. See [how benchmarks are compared](#how-benchmarks-are-compared).
- **Profiles:** with a profiling pass, click a library in an open result for its CPU and allocation flame graphs, to see why one library's case is slower than another's. Hover a frame for its share and time (or bytes) per call, click to zoom, switch between CPU and memory and between the libraries of the benchmark.
- **Tests:** folders and files by their relative paths, each with its number of tests, how long it took and a row of blocks, one per file and as wide as its tests. Open a file for a list of its tests with their durations. The ten slowest tests and the skipped ones have lists of their own. A folder starts closed, except one with a failing test or a file with errors, so a failure is never hidden.
- **Bundle size:** a treemap of the minified bundle, every byte traced through the source map to the file and declaration that produced it, and a table of the files.

The page is static files: `index.html`, a small script with no dependencies, the data files, and `assets/` with its fonts and pictures. Nothing is loaded from another server. It follows the system's light or dark mode and has a switch of its own, and it works on phones and with the keyboard. igan's theme is the default, and the subject's colors, the footer logo, the links and the copy can be changed.

[![yugajs's report: first in 192 of 230 benchmarks around a caliper on 6.09 kB, and below it the opponents to compare with](../../../assets/screenshot.png)](https://vitest.igan.dev/yuga/)

[yugajs's report](https://vitest.igan.dev/yuga/), published from its CI.

## Install

```sh
pnpm add -D @igan/vitest-report
```

It needs Vitest 5 and Node.js `^22.12.0 || ^24.0.0 || >=26.0.0` (the same range as Vitest 5). It's ESM only.

## Use

```ts
// vitest.config.ts
import { defineConfig } from "vitest/config";
import { vitestReport } from "@igan/vitest-report";

export default defineConfig({
  test: {
    reporters: ["default", vitestReport()],
  },
});
```

```sh
vitest run && vitest bench
npx vitest-report open
```

Both runs write into `vitest-report/`, and together they build one page. In benchmarks, name each `bench()` after its library; the one matching your package name is yours (see `subject`):

```ts
test("parse", async ({ bench }) => {
  await bench.compare(
    bench("my-lib", () => mine.parse(iso)),
    bench("other-lib", () => other.parse(iso))
  );
});
```

The reporter never fails the run: a missing `sizes` file is a warning, and other write errors are logged. In watch mode the report keeps every file the session has run.

The page has a flame graph of every benchmark with a [profiling pass](/docs/profiles/), and [publishes from CI](/docs/ci/).

## How benchmarks are compared

- **Your library** is the task named by the [`subject`](/reference/#vitestreportoptions) option, by default the package's name. The other tasks of the same benchmark are its opponents. A benchmark with no other library is shown but isn't counted.
- **`subject (variant)`**, for example `yugajs (fr)` or `yugajs (cached)`, is your library in another setting. It is shown, but it is never an opponent.
- **Too close to call** is a difference within the two margins of error added, or one that rounds to 1.0×. It is never called faster or slower. In the count of firsts it goes to the library that measured faster, and the page says how many firsts were that close.
- **No result** is a task without a usable rate or margin of error. It is listed, but it isn't compared.

## Benchmark floor

Every benchmark run pays for the harness itself, a cost that is in each task's time. It hides the difference between very fast tasks: two functions that take a few nanoseconds each look alike when the loop around them takes more. To see it, add a task that measures the harness, an empty function run the same way as the others, and name it in the [`floor`](/reference/#vitestreportoptions) option. It is off by default.

```ts
// vitest.config.ts
reporters: ["default", vitestReport({ floor: "baseline" })],
```

```ts
// a.bench.ts
test("parse", async ({ bench }) => {
  await bench.compare(
    bench("baseline", () => {}),
    bench("yugajs", () => yuga(date))
  );
});
```

A scenario with a task of that name is compared by net time per operation, `1 / hz` minus the floor's, and its row reads "harness floor". The page says "At the harness floor" when every task is within noise of it, and a verdict that compares net times says so ("net of the harness floor"). Without the option every scenario is compared by `hz`, whatever its tasks are called, so a task named `baseline` is an ordinary task.

The noise rules:

- A task's noise is the floor's absolute error plus its own (`1 / hz` times `rme`), or 2% of the floor's time, whichever is larger. A task whose net time is at or below its noise is clamped to it: the time in its tooltip reads "≤" and its speedup "at least".
- Two tasks are too close to call when their net times differ by no more than their own errors added, or 2% of the floor's time, or when their factor rounds to 1.0×.
- The floor task is never an opponent.
- When the floor task is not the fastest in its scenario (or within noise of it), it can't be the harness's cost: nothing is taken off and the scenario is compared by `hz`.

## The banner

Every report has its top as a picture beside the page, `banner.svg`, and the same in one sentence, `summary` in `meta.json`:

```text
yugajs: first in 192 of 230 benchmarks, 8 too close to call, 9,151 tests passed, 6.09 kB brotlied
```

The picture needs no fonts or scripts, so it also shows where a page can't, for example in a [pull request comment](/docs/ci/#comment-on-a-pull-request). It is drawn when a run writes the report, so write `sizes.json` [before the tests](/docs/cli/#size) to have the size on it. A banner that can't be drawn is a warning: the report is complete without it and has no `banner.svg`, so check for the file before you link to it.

## How a run is classified

Vitest 5 runs benchmarks as tests in a benchmark project (`<project> (bench)`, created for `vitest bench` or `benchmark.enabled`). The reporter looks at each test module's project: modules from benchmark projects go to `benchmarks.json`, all others to `tests.json`. A run that has both kinds (`vitest run` with `benchmark.enabled: true`) writes both files.

Failed tests, benchmarks that throw and files that fail to load are always written, so the page can list them. Keep failing runs from stopping your CI job before the deploy (`vitest run || true`) and let a separate job gate on the tests.

## Options and data

`vitestReport()` takes [`VitestReportOptions`](/reference/#vitestreportoptions), all optional. The page reads five JSON files beside it, `tests.json`, `benchmarks.json`, `sizes.json`, `profiles.json` and `meta.json`, whose types ([`TestsReport`](/reference/#testsreport), [`BenchmarksReport`](/reference/#benchmarksreport), [`SizesReport`](/reference/#sizesreport), [`ProfilesReport`](/reference/#profilesreport) and [`Meta`](/reference/#meta)) are exported from `@igan/vitest-report` and `@igan/vitest-report/schema`. Each has a `schema` name and a `version` (now `1`); the version changes only when a field is removed or changes meaning. The [API reference](/reference/) has every option and field.

A browser blocks the page's script and data when `index.html` is opened from disk, so a report needs a web server: `npx vitest-report open` is one.
