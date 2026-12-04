---
title: Data
description: The five JSON files the page reads, and their types.
---

The page reads five JSON files next to it. Their types are exported from `@igan/vitest-report` (and `@igan/vitest-report/schema`). Each has a `schema` name and a `version` (now `1`); the version changes only when a field is removed or changes meaning.

```ts
// tests.json
interface TestsReport {
  schema: "vitest-report/tests";
  version: 1;
  date: string; // ISO 8601, when the run ended
  summary: { total: number; passed: number; failed: number; skipped: number };
  files: {
    path: string; // relative to the Vitest root
    project: string; // the Vitest project, "" without projects
    state: "passed" | "failed" | "skipped" | "pending";
    duration?: number; // ms
    errors: string[]; // outside any test: the file failed to load, a hook threw ("Suite: Error: …" for a describe block's)
    tests: {
      name: string;
      suites: string[]; // enclosing describe names, outermost first
      state: "passed" | "failed" | "skipped" | "pending";
      duration?: number; // ms
      errors: string[]; // message, stack and diff as plain text
    }[];
  }[];
  unhandledErrors: string[]; // the latest run's
}

// benchmarks.json: the same, with benchmarks on every test
interface BenchmarksReport {
  schema: "vitest-report/benchmarks";
  version: 1;
  date: string;
  files: (File & {
    tests: (Test & {
      benchmarks: {
        name: string; // "Parsing > ISO 8601"
        tasks: {
          name: string; // the bench() name
          hz: number; // mean operations per second
          rme: number; // relative margin of error, %
          mean: number; // mean ms per operation
          p99: number; // 99th percentile ms per operation
          samples: number;
          rank: number; // 1 is the fastest
        }[];
      }[];
    })[];
  })[];
  unhandledErrors: string[];
}

// sizes.json
interface SizesReport {
  schema: "vitest-report/sizes";
  version: 1;
  bundle: string; // the bundle's file name
  total: number; // minified bytes
  brotli: number; // brotli bytes, maximum quality
  files: [file: string, items: [label: string, bytes: number][]][]; // largest first
}

// profiles.json: from a profiling pass, read after the page is drawn
interface ProfilesReport {
  schema: "vitest-report/profiles";
  version: 1;
  date: string;
  settings: {
    time: number;
    interval: number;
    heapInterval: number;
    threshold: number;
    inlining: boolean;
  };
  frames: [label: string, group: "own" | "dependency" | "runner" | "node"][]; // "src/format.ts:Yuga.format"
  files: {
    path: string;
    project: string;
    benchmarks: {
      name: string; // as in benchmarks.json, which it's matched to by file, project and name
      tasks: {
        name: string; // the bench() name
        // Folded stacks: ";"-separated indexes into frames, outermost measured frame first, with the
        // frame's own weight: microseconds of CPU time or bytes allocated, over `calls` calls.
        cpu?: { calls: number; stacks: [stack: string, weight: number][] };
        memory?: { calls: number; stacks: [stack: string, weight: number][] };
      }[];
    }[];
  }[];
}

// meta.json
interface Meta {
  schema: "vitest-report/meta";
  version: 1;
  sha?: string;
  branch?: string;
  date: string; // the last run
  runs: { tests?: string; benchmarks?: string; profiles?: string }; // when each file was written
  node: string;
  vitest: string;
}
```
