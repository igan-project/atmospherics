/*
 * Runs the playground's code, off the page: yuga with every extension and plugin installed, and a
 * `console` whose lines are posted back. The page ends a run that doesn't finish by ending the worker.
 */
import { yuga } from "yugajs";
import { advancedFormat } from "yugajs/extension/advanced-format";
import { arraySupport } from "yugajs/extension/array-support";
import { bigIntSupport } from "yugajs/extension/big-int-support";
import { buddhistEra } from "yugajs/extension/buddhist-era";
import { calendar } from "yugajs/extension/calendar";
import { customParseFormat } from "yugajs/extension/custom-parse-format";
import { dayOfYear } from "yugajs/extension/day-of-year";
import { isBetween } from "yugajs/extension/is-between";
import { isLeapYear } from "yugajs/extension/is-leap-year";
import { isToday } from "yugajs/extension/is-today";
import { iso } from "yugajs/extension/iso";
import { localeDataExtension } from "yugajs/extension/locale-data";
import { localizedFormat } from "yugajs/extension/localized-format";
import { objectSupport } from "yugajs/extension/object-support";
import { plainDateSupport } from "yugajs/extension/plain-date-support";
import { pluralGetSet } from "yugajs/extension/plural-get-set";
import { preParsePostFormat } from "yugajs/extension/pre-parse-post-format";
import { relativeTime } from "yugajs/extension/relative-time";
import { toArray } from "yugajs/extension/to-array";
import { toObject } from "yugajs/extension/to-object";
import { weeks } from "yugajs/extension/weeks";
import { duration } from "yugajs/plugin/duration";
import { localeData } from "yugajs/plugin/locale-data";
import { minMax } from "yugajs/plugin/min-max";

export type Line = { level: "log" | "error"; text: string };
export type Run = { id: number; code: string };
export type Result = { id: number; lines: Line[] };

if (!("Temporal" in globalThis)) await import("temporal-polyfill/global");

for (const extension of [
  advancedFormat,
  arraySupport,
  bigIntSupport,
  buddhistEra,
  calendar,
  customParseFormat,
  dayOfYear,
  isBetween,
  isLeapYear,
  isToday,
  iso,
  localeDataExtension,
  localizedFormat,
  objectSupport,
  plainDateSupport,
  pluralGetSet,
  preParsePostFormat,
  relativeTime,
  toArray,
  toObject,
  weeks,
]) {
  yuga.extend(extension as yuga.Extension<never>);
}

for (const plugin of [duration, localeData, minMax]) yuga.plug(plugin as yuga.Plugin<never>);

/** A value as the playground shows it: instances by what they stand for, the rest as JSON. */
const show = (value: unknown): string => {
  if (typeof value === "string") return value;
  if (yuga.isYuga(value)) return value.isValid() ? `yuga(${value.format()})` : "yuga(Invalid Date)";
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
