---
title: Get started
description: Install @igan/vitest-report, add it to Vitest, and open the page of a run.
---

A [Vitest](https://vitest.dev) reporter that turns your test results, benchmarks and bundle size into one static page, ready to publish from CI.

- **Headline:** one sentence on top, e.g. "2,414 tests passing. Fastest in 136 of 177 benchmarks. 5.91 kB brotli." It never calls a run with errors passing: errors outside tests (a hook that throws, an unhandled rejection) show up as "2,414 tests passing, 1 error outside tests."
- **Tests:** one square per test, one strip per file, with every failure listed underneath, including files that fail to load, hooks that throw and unhandled errors. The files are grouped into collapsible folders by their relative paths, collapsed except a folder with a failing test or a file that failed to load, so a failure is never hidden.
- **Bundle size:** a squarified treemap of the minified bundle, every byte traced through the source map to the file and declaration that produced it. It sits beside the tests on wide screens.
- **Benchmarks:** one card per scenario, one section per top-level `describe`. Each card ranks the libraries with bars relative to the fastest, highlights yours, and says how much faster or slower it is than the fastest other one. Benchmarks that throw are listed at the top, with errors outside benchmarks counted apart ("1 benchmark failed, 2 errors outside benchmarks"). Each section is collapsible, and the search above them opens the sections with a match (library or benchmark names, case-insensitive) and hides the others. Without benchmark results the section isn't shown.
- **Profiles:** with a profiling pass, every benchmark row gets a button that opens a CPU flame graph and an allocation flame graph of that function, to see why one library's case is slower than another's. Hover a frame for its share and time (or bytes) per call, click to zoom, switch between CPU and memory and between the libraries of the scenario.

The page is a single HTML file and a small script with no dependencies (fonts come from Google Fonts). It follows light and dark mode and works on phones. igan's theme is the default, and every color, the logo, the links and the copy can be changed.

[![yugajs's report: the headline, the tests and the bundle size treemap](../../../assets/screenshot.png)](https://vitest.igan.dev/yuga/)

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

Both runs write into `vitest-report/`, and together they build one page. In benchmarks, name each `bench()` after its library; the one matching your package name is highlighted (see `subject`):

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

## Benchmark floor

Every benchmark run pays for the harness itself, a cost that is in each task's time. It hides the difference between very fast tasks: two functions that take a few nanoseconds each look alike when the loop around them takes more. To see it, add a task that measures the harness, an empty function run the same way as the others, and name it in the [`floor`](/reference/#vitestreportoptions) option. It is off by default, and needs `@igan/vitest-report` 0.3.0 or later.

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

- A task's noise is the floor's absolute error plus its own (`1 / hz` times `rme`), or 2% of the floor's time, whichever is larger. A task whose net time is at or below its noise is clamped to it: its row reads "≤" and its speedup "at least".
- Two tasks are "about as fast" when their net times differ by no more than their own errors added, or 2% of the floor's time.
- The floor task is never picked as the rival or as the best, and a task without a usable rate is left out.
- A floor task that is not the fastest in its scenario (or within noise of it) is an ordinary task, and the scenario is compared by `hz`: it is a slow reference implementation, not a measure of the harness.

## How a run is classified

Vitest 5 runs benchmarks as tests in a benchmark project (`<project> (bench)`, created for `vitest bench` or `benchmark.enabled`). The reporter looks at each test module's project: modules from benchmark projects go to `benchmarks.json`, all others to `tests.json`. A run that has both kinds (`vitest run` with `benchmark.enabled: true`) writes both files.

Failed tests, benchmarks that throw and files that fail to load are always written, so the page can list them. Keep failing runs from stopping your CI job before the deploy (`vitest run || true`) and let a separate job gate on the tests.

## Options and data

`vitestReport()` takes [`VitestReportOptions`](/reference/#vitestreportoptions), all optional. The page reads five JSON files next to it, `tests.json`, `benchmarks.json`, `sizes.json`, `profiles.json` and `meta.json`, whose types ([`TestsReport`](/reference/#testsreport), [`BenchmarksReport`](/reference/#benchmarksreport), [`SizesReport`](/reference/#sizesreport), [`ProfilesReport`](/reference/#profilesreport) and [`Meta`](/reference/#meta)) are exported from `@igan/vitest-report` and `@igan/vitest-report/schema`. Each has a `schema` name and a `version` (now `1`); the version changes only when a field is removed or changes meaning. The [API reference](/reference/) has every option and field.
