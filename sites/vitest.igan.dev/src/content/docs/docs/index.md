---
title: Get started
description: Install @igan/vitest-report, add it to Vitest, and open the page of a run.
---

A [Vitest](https://vitest.dev) reporter that turns your test results, benchmarks and bundle size into one static page, ready to publish from CI.

- **Headline:** one sentence on top, e.g. "2,414 tests passing. Fastest in 136 of 177 benchmarks. 5.91 kB brotli." It never calls a run with errors passing: errors outside tests (a hook that throws, an unhandled rejection) show up as "2,414 tests passing, 1 error outside tests."
- **Tests:** one square per test, one strip per file, with every failure listed underneath, including files that fail to load, hooks that throw and unhandled errors.
- **Bundle size:** a squarified treemap of the minified bundle, every byte traced through the source map to the file and declaration that produced it. It sits beside the tests on wide screens.
- **Benchmarks:** one card per scenario, one section per top-level `describe`. Each card ranks the libraries with bars relative to the fastest, highlights yours, and says how much faster or slower it is than the fastest other one. Benchmarks that throw are listed at the top, with errors outside benchmarks counted apart ("1 benchmark failed, 2 errors outside benchmarks"). Filtering moves matches to the front and grays out the rest; it never hides anything. Without benchmark results the section isn't shown.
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

## How a run is classified

Vitest 5 runs benchmarks as tests in a benchmark project (`<project> (bench)`, created for `vitest bench` or `benchmark.enabled`). The reporter looks at each test module's project: modules from benchmark projects go to `benchmarks.json`, all others to `tests.json`. A run that has both kinds (`vitest run` with `benchmark.enabled: true`) writes both files.

Failed tests, benchmarks that throw and files that fail to load are always written, so the page can list them. Keep failing runs from stopping your CI job before the deploy (`vitest run || true`) and let a separate job gate on the tests.

## Options and data

`vitestReport()` takes [`VitestReportOptions`](/reference/#vitestreportoptions), all optional. The page reads five JSON files next to it, `tests.json`, `benchmarks.json`, `sizes.json`, `profiles.json` and `meta.json`, whose types ([`TestsReport`](/reference/#testsreport), [`BenchmarksReport`](/reference/#benchmarksreport), [`SizesReport`](/reference/#sizesreport), [`ProfilesReport`](/reference/#profilesreport) and [`Meta`](/reference/#meta)) are exported from `@igan/vitest-report` and `@igan/vitest-report/schema`. Each has a `schema` name and a `version` (now `1`); the version changes only when a field is removed or changes meaning. The [API reference](/reference/) has every option and field.
