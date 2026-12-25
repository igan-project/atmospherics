---
title: "@igan/vitest-report"
description: The reporter, the profiler, their options, and the types of the data files the page reads.
---

Imported from `@igan/vitest-report`.

```ts
// vitest.config.ts
import { defineConfig } from "vitest/config";
import { benchmarkProfiler, vitestReport } from "@igan/vitest-report";

export default defineConfig({
  test: {
    reporters: [
      "default",
      vitestReport({
        outDir: "site",
        subject: "yugajs",
        sizes: ".size/sizes.json",
        links: [{ label: "Docs", href: "https://yuga.igan.dev" }],
      }),
    ],
    benchmark: { provider: benchmarkProfiler() },
  },
});
```

## vitestReport

```ts
function vitestReport(options?: VitestReportOptions): VitestReportReporter;
```

A Vitest reporter that writes the report page and its data files into `outDir`. Add it to `test.reporters`, next to the reporters you already use. Test runs and benchmark runs into the same folder build one page.

### VitestReportOptions

All options are optional.

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `outDir` | `string` | `"vitest-report"` | The folder the page and its data files are written to, relative to the Vitest root. |
| `title` | `string` | package.json `name`, or `"Vitest report"` | The page title, in the bar at the top. |
| `subject` | `string \| false` | package.json `name` | The `bench()` name to compare against the others. Its rows are highlighted and every scenario says how much faster or slower it is than the fastest other one. `"<subject> (…)"` is the subject in another setting, never an opponent. `false` compares nothing. See [How benchmarks are compared](/docs/#how-benchmarks-are-compared). |
| `floor` | `string` | off | The `bench()` name of the task that measures the harness's own cost, e.g. `"baseline"` for `bench("baseline", () => {})`. A scenario with a task of that name is compared by net time per operation, with the floor's time taken off. See [Benchmark floor](/docs/#benchmark-floor). |
| `theme` | [`ThemeOptions`](#themeoptions) | [`IGAN_THEME`](#igan_theme) | The subject's colors. Light and dark mode both follow them. |
| `logo` | `string \| false` | the igan banner | An image for the footer, relative to the Vitest root. `false` for none. |
| `logoHref` | `string` | igan's GitHub for the banner, none for your own logo | Where the logo links to. |
| `logoAlt` | `string` | `"igan"` for the banner, otherwise the title | The logo's alternative text. |
| `links` | [`ReportLink[]`](#reportlink) | `[]` | Extra links at the foot of the page. |
| `repository` | `string` | package.json `repository`, or GitHub Actions' environment | The repository's web URL, for commit links and the footer's source link. |
| `footer` | `string` | `"<title> test, benchmark and size report."` | The footer text. |
| `sizes` | `string \| false` | keep a `sizes.json` already in `outDir` | A `sizes.json` from [`vitest-report size`](/docs/cli/), relative to the Vitest root, copied in on every run. If it's missing, the reporter warns and keeps the one in `outDir`. `false` removes the size section. |
| `vitestHtml` | `string` | none | A link to a Vitest HTML report (`--reporter=html`), e.g. `"./html/"`. |
| `descriptions` | `{ tests?: string; benchmarks?: string; size?: string }` | generic | The paragraph under each section heading. |

### ThemeOptions

Any CSS color. A color you leave out keeps igan's.

| Option | Default | Description |
| --- | --- | --- |
| `accent` | `"#dd0055"` | The subject and its bundle size, in the top, the chart, the bars and the treemap. A color too light or too dark to see on the page is shown darker or lighter. |
| `accentShade` | `"#c2004a"` | A darker accent for small text: the default for `highlight` when `accent` is set too. |
| `highlight` | `"#c2004a"` | The subject's name in tables and lists in light mode. |
| `highlightDark` | `"#ff3d85"` | The accent and the subject's name in dark mode. |
| `bandText` | `"#000000"` | No effect: the page has no text on the accent. Kept so configurations stay valid. |

### ReportLink

```ts
interface ReportLink {
  label: string;
  href: string; // http(s):, mailto: or relative; other schemes are dropped
}
```

### IGAN_THEME

```ts
const IGAN_THEME: Required<ThemeOptions>;
```

igan's colors, the defaults of [`ThemeOptions`](#themeoptions). Use it to change one color and keep the rest, or to build a theme from igan's.

### VitestReportReporter

```ts
class VitestReportReporter implements Reporter {
  readonly options: VitestReportOptions;
  constructor(options?: VitestReportOptions);
}
```

The reporter that `vitestReport()` returns. Vitest calls its hooks; there is nothing to call on it yourself. `options` are the options it was made with.

## benchmarkProfiler

```ts
function benchmarkProfiler(options?: ProfilerOptions): string | undefined;
```

The `benchmark.provider` that profiles benchmarks instead of measuring them. It returns the provider's path when profiling is on (`VITEST_REPORT_PROFILE=1`, or `enabled`) and `undefined` otherwise, so Vitest measures with its own provider. The reporter writes the profiles to `profiles.json` and keeps the measured `benchmarks.json`. Node.js only. See [Profiles](/docs/profiles/).

```sh
vitest bench --run                          # measures: benchmarks.json
VITEST_REPORT_PROFILE=1 vitest bench --run  # profiles: profiles.json
```

### ProfilerOptions

Each option can also be set through its environment variable.

| Option | Type | Environment variable | Default | Description |
| --- | --- | --- | --- | --- |
| `enabled` | `boolean` | `VITEST_REPORT_PROFILE` | off | Profile this run. The variable is on unless it's `0` or `false`. |
| `time` | `number` | `VITEST_REPORT_PROFILE_TIME` | `100` | The CPU profiling time per `bench()` function in milliseconds. Allocations get half of it. |
| `threshold` | `number` | `VITEST_REPORT_PROFILE_THRESHOLD` | `0.005` | Frames below this share of a profile fold into their parent. |
| `inlining` | `boolean` | `VITEST_REPORT_PROFILE_INLINING=1` | `false` | Let V8 inline functions while profiling. Inlined calls don't show in profiles. |
| `harness` | `boolean` | `VITEST_REPORT_PROFILE_HARNESS=1` | `false` | Keep the benchmark's own frames: the bench file and the files in its folder and below. |

## Data files

The page reads five JSON files beside it. Their types are exported from `@igan/vitest-report` and `@igan/vitest-report/schema`:

```ts
import { readFile } from "node:fs/promises";
import type { TestsReport } from "@igan/vitest-report/schema";

const tests: TestsReport = JSON.parse(await readFile("vitest-report/tests.json", "utf8"));

tests.summary.failed; // the failed tests of the run
```

Each file has a `schema` name and a `version`. The version changes only when a field is removed or changes meaning; new optional fields can appear in any version.

### SCHEMA_VERSION

```ts
const SCHEMA_VERSION = 1;
```

The version of every data file this release writes.

### TestsReport

`tests.json`: the results of `vitest run`. In watch mode, of every file the session has run.

```ts
interface TestsReport {
  schema: "vitest-report/tests";
  version: 1;
  date: string; // ISO 8601, when the run ended
  summary: { total: number; passed: number; failed: number; skipped: number };
  files: FileEntry[];
  unhandledErrors: string[]; // errors outside every test file, the latest run's
}

interface FileEntry<Test extends TestEntry = TestEntry> {
  path: string; // relative to the Vitest root, with forward slashes
  project: string; // the Vitest project, "" without projects
  state: State;
  duration?: number; // ms, the file's tests and hooks
  errors: string[]; // outside any test: the file failed to load, a hook threw ("Parsing › ISO: Error: …" for a describe block's)
  tests: Test[];
}

interface TestEntry {
  name: string;
  suites: string[]; // enclosing describe names, outermost first
  state: State;
  duration?: number; // ms
  errors: string[]; // message and stack as plain text
}

type State = "passed" | "failed" | "skipped" | "pending";
```

### BenchmarksReport

`benchmarks.json`: the results of `vitest bench`. Files and tests are the same as in `tests.json`, and each test has the benchmarks it ran.

```ts
interface BenchmarksReport {
  schema: "vitest-report/benchmarks";
  version: 1;
  date: string; // ISO 8601, when the run ended
  files: FileEntry<BenchmarkTest>[];
  unhandledErrors: string[]; // errors outside every benchmark file, the latest run's
}

interface BenchmarkTest extends TestEntry {
  benchmarks: Benchmark[];
}

// One bench.compare() (or a single bench().run()) inside a test.
interface Benchmark {
  name: string; // the scenario: the test's name and its suites joined with " > "
  tasks: BenchmarkTask[];
}

// One bench() function.
interface BenchmarkTask {
  name: string; // the name given to bench(), e.g. a library
  hz: number; // mean operations per second
  rme: number; // relative margin of error of hz, in percent
  mean: number; // ms per operation
  p99: number; // ms per operation, 99th percentile
  samples: number;
  rank: number; // 1 is the fastest in its benchmark
}
```

### SizesReport

`sizes.json`: every byte of a minified bundle, by source file and declaration. Written by [`vitest-report size`](/docs/cli/) or [`analyzeFile`](/reference/size/#analyzefile).

```ts
interface SizesReport {
  schema: "vitest-report/sizes";
  version: 1;
  bundle: string; // the bundle's file name
  total: number; // minified bytes, without the source map comment
  brotli: number; // bytes after brotli at maximum quality
  // Source files, largest first, each with its declarations, largest first. All bytes add up to total.
  files: [file: string, items: [label: string, bytes: number][]][];
}
```

### ProfilesReport

`profiles.json`: the CPU and allocation profiles of every benchmark, from a [profiling pass](/docs/profiles/).

```ts
interface ProfilesReport {
  schema: "vitest-report/profiles";
  version: 1;
  date: string; // ISO 8601, when the profiling run ended
  settings: ProfileSettings;
  // Every frame of every stack. A label is file:function for your code, package/file:function for
  // dependencies, node:module:function for Node.js and "function (native)" for builtins.
  frames: [label: string, group: FrameGroup][];
  files: {
    path: string; // relative to the Vitest root, with forward slashes
    project: string;
    benchmarks: BenchmarkProfile[];
  }[];
}

// Matched to benchmarks.json by file, project and name.
interface BenchmarkProfile {
  name: string; // the scenario, as in benchmarks.json
  tasks: TaskProfile[];
}

interface TaskProfile {
  name: string; // the name given to bench(), as in benchmarks.json
  cpu?: Flame; // sampled CPU time
  memory?: Flame; // sampled allocations, including objects already collected
}

interface Flame {
  calls: number; // calls while profiled: divide a weight by it for the weight per call
  // Folded stacks, root first. stack is ";"-separated indexes into frames; weight is the frame's
  // own weight in that stack, in microseconds of CPU time or bytes allocated, over all calls.
  stacks: [stack: string, weight: number][];
}

// Your code (or the subject package), another package, the test runner, or Node.js and V8.
type FrameGroup = "own" | "dependency" | "runner" | "node";

interface ProfileSettings {
  time: number; // ms of CPU profiling per function, allocations get half
  interval: number; // µs between CPU samples
  heapInterval: number; // average bytes between allocation samples
  threshold: number; // frames below this share fold into their parent
  inlining: boolean; // whether V8 could inline functions
  harness?: boolean; // whether the benchmark's own frames were kept
}
```

### Meta

`meta.json`: where and when the report was made.

```ts
interface Meta {
  schema: "vitest-report/meta";
  version: 1;
  sha?: string; // the commit, from CI environment variables or git
  branch?: string;
  date: string; // ISO 8601, when the last run ended
  runs: { tests?: string; benchmarks?: string; profiles?: string }; // ISO 8601, when each kind of run last wrote its file
  node: string; // process.version, e.g. "v26.13.0"
  vitest: string;
  summary?: string; // the report's top in one sentence, the alternative text for banner.svg
}
```
