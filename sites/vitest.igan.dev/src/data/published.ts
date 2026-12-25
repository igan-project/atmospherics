/*
 * The front page's numbers, read at build from the reports the Worker serves, never typed in. A file
 * that can't be read (no network, a changed schema) leaves its numbers out of the page: the build
 * doesn't fail for it.
 */
import type { Meta as RunMeta, SizesReport, TestsReport } from "@igan/vitest-report/schema";
import sampleBanner from "../assets/yuga/banner.svg?raw";
import sampleMeta from "../assets/yuga/meta.json";

/** NOTE: `summary` came with `banner.svg`, the report's top as a picture and in one sentence. */
type Meta = RunMeta & { summary?: string };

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

const dated = (date: string) =>
  new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeStyle: "short", timeZone: "UTC" }).format(
    new Date(date),
  );

/**
 * The top of yuga's report: the latest run's, or the one in `src/assets/yuga/` (a real run too, both
 * files as the report has them) when that run has none. `own` is whether it is the latest run's.
 */
async function topOf(meta: Meta | undefined) {
  if (meta?.summary) {
    try {
      const response = await fetch(`${origin}/yuga/banner.svg`, { signal: AbortSignal.timeout(15_000) });
      const svg = await response.text();
      if (response.ok && svg.startsWith("<svg")) return { svg, alt: meta.summary, own: true };
    } catch (error) {
      console.warn(`The front page shows an earlier banner of yuga: ${String(error)}`);
    }
  }

  const { summary, sha, date } = sampleMeta;

  return { svg: sampleBanner, alt: summary, own: false, commit: sha.slice(0, 7), when: dated(date) };
}

// NOTE: Read once for the page and the picture (src/pages/yuga-banner.svg.ts), so they show one run.
const metas = new Map<string, Promise<Meta | undefined>>();
const metaOf = (name: string) => {
  if (!metas.has(name)) metas.set(name, read<Meta>(name, "meta"));
  return metas.get(name)!;
};

let top: ReturnType<typeof topOf> | undefined;

export const yugaTop = () => (top ??= metaOf("yuga").then(topOf));

/** A package's latest published run, as much of it as could be read. */
export async function published(name: string) {
  const [meta, tests, sizes] = await Promise.all([
    metaOf(name),
    read<TestsReport>(name, "tests"),
    read<SizesReport>(name, "sizes"),
  ]);
  const when = meta && dated(meta.date);

  return {
    // NOTE: A commit's hash is only there when the run had one.
    commit: meta?.sha?.slice(0, 7),
    when,
    passed: tests?.summary.passed.toLocaleString("en"),
    // NOTE: Cut, not rounded, to two places: a size is never shown smaller than it is by more than 10 B.
    size: sizes?.brotli === undefined ? undefined : `${(Math.floor(sizes.brotli / 10) / 100).toFixed(2)} kB`,
  };
}
