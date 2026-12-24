/*
 * The front page's numbers, read at build from the reports the Worker serves, never typed in. A file
 * that can't be read (no network, a changed schema) leaves its numbers out of the page: the build
 * doesn't fail for it.
 */
import type { Meta, SizesReport, TestsReport } from "@igan/vitest-report/schema";

const origin = "https://vitest.igan.dev";

async function read<T extends { schema: string; version: number }>(
  name: string,
  file: "meta" | "tests" | "sizes",
): Promise<T | undefined> {
  const url = `${origin}/${name}/${file}.json`;

  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(15_000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const data = (await response.json()) as T;
    if (data.schema !== `vitest-report/${file}` || data.version !== 1) throw new Error("unknown schema");

    return data;
  } catch (error) {
    console.warn(`The front page leaves out numbers from ${url}: ${String(error)}`);
    return undefined;
  }
}

/** A package's latest published run, as much of it as could be read. */
export async function published(name: string) {
  const [meta, tests, sizes] = await Promise.all([
    read<Meta>(name, "meta"),
    read<TestsReport>(name, "tests"),
    read<SizesReport>(name, "sizes"),
  ]);
  const when =
    meta &&
    new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeStyle: "short", timeZone: "UTC" }).format(
      new Date(meta.date),
    );

  return {
    // NOTE: A commit's hash is only there when the run had one.
    commit: meta?.sha?.slice(0, 7),
    when,
    passed: tests?.summary.passed.toLocaleString("en"),
    failed: tests?.summary.failed,
    // NOTE: The longest files first, so the blocks run from wide to narrow.
    files: tests?.files.map((file) => ({ tests: file.tests.length })).sort((a, b) => b.tests - a.tests),
    // NOTE: Cut, not rounded, to two places: a size is never shown smaller than it is by more than 10 B.
    size: sizes?.brotli === undefined ? undefined : `${(Math.floor(sizes.brotli / 10) / 100).toFixed(2)} kB`,
  };
}
