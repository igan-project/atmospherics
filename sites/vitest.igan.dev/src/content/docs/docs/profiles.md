---
title: Profiles
description: CPU and allocation flame graphs of every benchmark, from a separate profiling pass.
---

With a profiling pass, each library in an open benchmark result opens the CPU and memory flame graphs of its function:

![The flame graph of yugajs's isSame by unit: 426 ns of CPU time per call, with switches for the library and for CPU or memory, and one frame's share and time](../../../assets/flame-graph.png)

Profiling is a separate, opt-in pass: the sampling profiler skews timings, so it runs instead of measuring, never during it. Set the profiler as the benchmark provider; it's off unless `VITEST_REPORT_PROFILE` is set, so Vitest measures with its own provider otherwise:

```ts
// vitest.config.ts
import { defineConfig } from "vitest/config";
import { benchmarkProfiler, vitestReport } from "@igan/vitest-report";

export default defineConfig({
  test: {
    reporters: ["default", vitestReport()],
    benchmark: { provider: benchmarkProfiler() },
  },
});
```

```sh
vitest bench --run                          # measures: benchmarks.json
VITEST_REPORT_PROFILE=1 vitest bench --run  # profiles: profiles.json, benchmarks.json stays
```

For every `bench()` function, the profiler finds how many calls fill the profiling time (100 ms by default), then profiles that many calls with V8's CPU profiler and as many again (half) with its sampling heap profiler, through `node:inspector`. Each profile is folded into stacks cut below the runner, labeled `file:function` and grouped into your code, other packages, and Node.js and V8; frames under 0.5% fold into their parent. The page shows the time or the bytes per call.

- **Graphs start at the measured library.** The benchmark's own frames are stripped: the bench file Vitest is running and every file in its folder or below (other bench files, helpers like a shared `libraries.ts`), unless that folder is the project root. Stacks that become the same merge. The bench function's own time and bytes (its closure, the call) show as one `(benchmark overhead)` frame at the top, so the shares still add up to 100%. If your bench files sit next to the library's source, set `harness: true` to keep those frames.

- **Inlining is off while profiling** (`--no-turbo-inlining --no-maglev-inlining`): V8 doesn't show inlined functions in profiles, and small functions almost always are, so a benchmark would show as one frame. Every call is a frame of its own instead, which adds call overhead to the profile but not to `benchmarks.json`. `inlining: true` profiles the optimized code as is.
- **Names come from source maps.** Vitest's module graph has the maps of the modules it transforms; files that load natively use their `sourceMappingURL` comment or `<file>.map`. A minified bundle without a map shows its minified names (class methods keep theirs), so build the bundle with source maps for the profiling pass, e.g. `tsdown --sourcemap`.
- Builtins that V8 runs inside the calling function (most of `Array.prototype`, `Intl`, `Date`) count as that function's own time in CPU profiles; allocation profiles do show them.
- Async functions are profiled, but time after an `await` shows under the microtask queue rather than under the function.
- `beforeEach` and `afterEach` hooks run around each call and show up beside the function.
- Node.js only: in browser mode the provider measures like Vitest's own and profiles nothing.

| Option      | Environment variable               | Default | Description                                                                |
| ----------- | ---------------------------------- | ------- | -------------------------------------------------------------------------- |
| `enabled`   | `VITEST_REPORT_PROFILE`            | off     | Profile this run.                                                          |
| `time`      | `VITEST_REPORT_PROFILE_TIME`       | `100`   | The CPU profiling time per function in milliseconds, allocations get half. |
| `threshold` | `VITEST_REPORT_PROFILE_THRESHOLD`  | `0.005` | Frames below this share of a profile fold into their parent.               |
| `inlining`  | `VITEST_REPORT_PROFILE_INLINING=1` | `false` | Let V8 inline functions while profiling.                                   |
| `harness`   | `VITEST_REPORT_PROFILE_HARNESS=1`  | `false` | Keep the benchmark's own frames (the bench file's folder).                 |

`benchmarkProfiler()` returns the provider's path when profiling is on and `undefined` otherwise. Its options go to the profiler through the environment variables. A profiling run never writes `benchmarks.json`; its benchmarks still fail when they throw, and a function that throws while profiled just has no profile.
