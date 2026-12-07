---
title: "@igan/vitest-report/profiler"
description: The benchmark provider of a profiling pass, which benchmarkProfiler() points Vitest to.
---

Imported from `@igan/vitest-report/profiler`.

This is the benchmark provider that profiles instead of measuring. You don't import it yourself: [`benchmarkProfiler()`](/reference/#benchmarkprofiler) returns its path when profiling is on, and Vitest loads it from there.

```ts
// vitest.config.ts
import { defineConfig } from "vitest/config";
import { benchmarkProfiler, vitestReport } from "@igan/vitest-report";

export default defineConfig({
  test: {
    reporters: ["default", vitestReport()],
    benchmark: { provider: benchmarkProfiler({ time: 200 }) },
  },
});
```

```sh
VITEST_REPORT_PROFILE=1 vitest bench --run
```

See [Profiles](/docs/profiles/) for what it measures and how.

## default

```ts
const provider: BenchmarkProvider;
export default provider;
```

The Vitest benchmark provider. With profiling on, it profiles each `bench()` function with V8's CPU and sampling heap profilers and leaves the profiles for the reporter, which writes them to `profiles.json`. In browser mode it measures like Vitest's own provider and profiles nothing.

## settings

```ts
const settings: ProfileSettings;
```

The settings of this profiling pass, read from the environment that `benchmarkProfiler()` set up. They are written to `profiles.json` as its [`settings`](/reference/#profilesreport).
