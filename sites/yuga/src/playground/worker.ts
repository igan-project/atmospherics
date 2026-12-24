/*
 * Runs the playground's code, off the page: yuga with every addon installed, and a
 * `console` whose lines are posted back. The page ends a run that doesn't finish by ending the worker.
 */
import { yuga as base } from "yugajs";
import {
  advancedFormat,
  bounds,
  buddhistEra,
  businessDays,
  calendar,
  chronology,
  customChronology,
  customParseFormat,
  dayOfYear,
  diff,
  duration,
  durationFormat,
  format,
  get,
  inputs,
  interval,
  isBetween,
  isDST,
  isLeapYear,
  iso,
  isToday,
  lenientParse,
  localeData,
  locales,
  localizedFormat,
  minMax,
  observable,
  parseFormat,
  parseZone,
  periods,
  preciseDiff,
  preParsePostFormat,
  recurrence,
  recurrenceConflicts,
  relativeTime,
  rfc2822,
  round,
  setters,
  toArray,
  toObject,
  weeks,
  zoneNames,
} from "yugajs/addons";

export type Line = { level: "log" | "error"; text: string };
export type Run = { id: number; code: string };
export type Result = { id: number; lines: Line[] };

if (!("Temporal" in globalThis)) await import("temporal-polyfill/global");

const yuga = base.with(
  advancedFormat,
  bounds,
  buddhistEra,
  businessDays,
  calendar,
  chronology,
  customChronology,
  customParseFormat,
  dayOfYear,
  diff,
  duration,
  durationFormat,
  format,
  get,
  inputs,
  interval,
  isBetween,
  isDST,
  isLeapYear,
  iso,
  isToday,
  lenientParse,
  localeData,
  locales,
  localizedFormat,
  minMax,
  observable,
  parseFormat,
  parseZone,
  periods,
  preciseDiff,
  preParsePostFormat,
  recurrence,
  recurrenceConflicts,
  relativeTime,
  rfc2822,
  round,
  setters,
  toArray,
  toObject,
  weeks,
  zoneNames
);

/** A value as the playground shows it: instances by what they stand for, the rest as JSON. */
const show = (value: unknown): string => {
  if (typeof value === "string") return value;
  if (yuga.isYuga(value)) {
    // NOTE: `isYuga` narrows to core's type, and `format` is an addon of this factory.
    const day = value as ReturnType<typeof yuga>;

    return day.isValid() ? `yuga(${day.format()})` : "yuga(Invalid Date)";
  }
  if (yuga.isDuration(value)) return `duration(${value.toISOString()})`;
  if (value instanceof Error) return `${value.name}: ${value.message}`;
  if (typeof value === "function") return `[function ${value.name || "anonymous"}]`;
  if (typeof value === "bigint") return `${value}n`;
  if (value === undefined) return "undefined";

  try {
    return JSON.stringify(
      value,
      (_, inner: unknown) =>
        yuga.isYuga(inner) || yuga.isDuration(inner) || typeof inner === "bigint" ? show(inner) : inner,
      2
    );
  } catch {
    return String(value);
  }
};

const AsyncFunction = (async () => {}).constructor as new (...args: string[]) => (
  ...values: unknown[]
) => Promise<unknown>;

self.addEventListener("message", async ({ data: { id, code } }: MessageEvent<Run>) => {
  const lines: Line[] = [];
  const log =
    (level: Line["level"]) =>
    (...values: unknown[]) =>
      lines.push({ level, text: values.map(show).join(" ") });
  const sandboxConsole = { log: log("log"), info: log("log"), warn: log("error"), error: log("error") };

  try {
    const result = await new AsyncFunction("yuga", "console", code)(yuga, sandboxConsole);

    if (result !== undefined) lines.push({ level: "log", text: `← ${show(result)}` });
  } catch (error) {
    lines.push({ level: "error", text: show(error) });
  }

  self.postMessage({ id, lines } satisfies Result);
});

self.postMessage("ready");
