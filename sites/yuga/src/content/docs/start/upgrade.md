---
title: Upgrade to 0.5.0
description: "Every breaking change from 0.4.0 to 0.5.0: imports and addons, factories, locales, strings, durations, recurrence rules and types."
---

In 0.5.0 core is only the engine: time zones and offsets, the fields, parsing ISO 8601 strings and numbers, units, `add` and `subtract`, the getters, `with`, `$`, `valueOf`, `toDate`, `toISOString`, `toJSON`, `toString`, `isValid`, `toTemporal`, the `utcOffset()` getter and `yuga.unix(seconds)`. Everything else Day.js's core has is an [addon](/start/addons/) you install with `yuga.with(...)`. Core is about 6 kB of brotli instead of about 9 kB.

The old behavior is removed with no aliases. Without an addon its members are missing from that factory's types, so TypeScript shows what to install, and at run time they are absent.

## What you see if something is missing

| You see | What to do |
| --- | --- |
| `yuga.extend is not a function`, `yuga.plug is not a function` | [`with`](#imports-and-addons) |
| `ERR_PACKAGE_PATH_NOT_EXPORTED` for `yugajs/extension/…` or `yugajs/plugin/…` | [`yugajs/addons`](#imports-and-addons) |
| `yuga.locale is not a function` | The [`locales`](/reference/addons/locales/) addon |
| `yuga.tz.setDefault is not a function` | [`yuga.tz.default`](#factories-are-immutable) |
| `yuga(...).format is not a function`, and the same for `diff`, `startOf`, `get`, `unix` and others | [Which addon each method needs](#which-addon-each-method-needs) |
| `Invalid Date` for a string that 0.4.0 read | [`lenientParse` or `rfc2822`](#strings) |
| No error, but `date.month(3)` returns the month | The [`setters`](#durations) addon |

## Imports and addons

Extensions and plugins are one kind of import, addons. The old paths are removed.

<div class="ba">

| 0.4.0 | 0.5.0 |
| --- | --- |
| `yugajs/extension/<name>`, `yugajs/plugin/<name>` | `yugajs/addons/<name>`, or named exports of `yugajs/addons` |
| `yuga.extend(isToday)`, `yuga.plug(minMax)`, which change `yuga` | `const yuga = base.with(isToday, minMax)`, a new factory |
| `yuga.extend(relativeTime, { rounding: Math.floor })` | `base.with([relativeTime, { rounding: Math.floor }])` |
| `arraySupport`, `bigIntSupport`, `objectSupport`, `plainDateSupport` | [`inputs`](/reference/addons/inputs/) |
| `pluralGetSet` (`minutes()`, `years(2020)`) | Removed: `minute()`, `year(2020)` |
| `localeDataExtension` | `localeData` |
| `shift` | [`periods`](/reference/addons/periods/), see [Periods](#periods) |
| `templateFor`, `intlNameOf`, `rtfOf`, `unitWords`, `relativeWords`, `weekYear` | Not public any more |
| `defineExtension`, `definePlugin` | `defineAddon((config, Class, factory) => {})`: a plugin's `Class` and `factory` swap places |

</div>

## Factories are immutable

Nothing changes a factory after it's made. A call that set something returns a new factory, so keep the result and export it.

<div class="ba">

| 0.4.0 | 0.5.0 |
| --- | --- |
| `yuga.locale("fr")` | `const french = yuga.locale("fr")` |
| `yuga.tz.setDefault("Asia/Tokyo")` | `const tokyo = yuga.tz.default("Asia/Tokyo")` |
| `yuga.chronology("persian")` | `const persian = yuga.chronology("persian")` |
| `yuga.locale(name, object)`, `yuga.locale(object)` | `yuga.define({ locales: { [name]: object } })`, then `yuga.locale(name)` |
| `date.locale(name, object)`, `date.locale(object)`, `{ locale: object }` | `yuga.define(...)`, then `date.locale(name)` or `{ locale: name }` |
| Writing to `yuga.locales` or `yuga.Ls` | They are read-only: `yuga.define` |

</div>

`yuga.define` is global, for every factory. Call it on a factory that has `locales` (your `yuga`, not core's `base`): on a factory without it, `define` does nothing, and warns in development.

In JavaScript without types these raise no error and change nothing:

- a locale object passed to `yuga.locale`, `date.locale` or the `locale` option, so the text keeps the old locale
- `yuga.locale("fr")` or `yuga.chronology("persian")` as a statement: keep the factory it returns

[Locale packs](/guides/locales/#locale-packs) are new and optional: `yuga.locale(fr)` gives a factory whose French text is the same in every browser.

## Recurrence rules

The RRULE properties are the same. `toString()` now also writes `includeStart`, and the time zone of an all-day rule, as `X-` properties (`X-YUGA-INCLUDE-START`, `X-YUGA-TZID`), which 0.4.0 doesn't read.

The names in code are written out, and an old name is an unknown option, ignored, except `freq`, without which the rule is invalid. An old weekday (`"MO"`, `"2MO"`, `{ weekday: 1, n: 2 }`) makes the rule invalid, so `all()` is empty, with no error.

<div class="ba">

| 0.4.0 | 0.5.0 |
| --- | --- |
| `freq` | `frequency` |
| `bySetPos`, `byWeekNo` | `byPosition`, `byWeekNumber` |
| `maxIterations`, `maxCandidates`, `maxOccurrences` | `maximumIterations`, `maximumCandidates`, `maximumOccurrences` |
| `except` | `exclude` |
| `"MO"` to `"SU"` in `byDay` and `weekStart` | `"monday"` to `"sunday"` |
| `"2MO"`, `"-1FR"`, `{ weekday: 1, n: 2 }` | `{ weekday: "monday", nth: 2 }`, `{ weekday: "friday", nth: -1 }` |
| `rule.includes(date)` | `rule.contains(date)`, and `contains(date, "day")` |
| `rule.occurrences(from)` | `rule.iterate(from)` |

</div>

```ts nocheck
// 0.4.0
yuga.recurrence({ freq: "monthly", byDay: "-1FR", except: ["2024-02-23 09:00"] }, "2024-01-01 09:00");

// 0.5.0
yuga.recurrence(
  { frequency: "monthly", byDay: { weekday: "friday", nth: -1 }, exclude: ["2024-02-23 09:00"] },
  "2024-01-01 09:00"
);
```

- A date without an offset is read in the rule's time zone, not the system's: in `dates`, `exclude` and `until`, and in `contains`, `next`, `previous`, `between`, `iterate` and `intervals`. For a 09:00 rule in Tokyo, on a computer in Paris, `includes("2024-01-03T09:00")` was `false` and `contains` is `true`. `next("2024-01-03T08:00")` was 4 January and is 3 January. A date with an offset, an instance, a `Date` and a number keep their moment.
- `next()` and `previous()` don't stop at `maximumOccurrences`, which caps `all()`, `between()` and `count()`.
- An all-day rule without a `duration` lasts one calendar day, in `contains` too. It was an instant at midnight.
- The default limits of a Gregorian rule are higher, see [Limits](/reference/addons/recurrence/#limits).

## Periods

The `shift` plugin is the `periods` addon. It moves no date, it sets where years, months, weeks and days start.

<div class="ba">

| 0.4.0 | 0.5.0 |
| --- | --- |
| `yuga.shifted(date, { year: "04-06" })` | `yuga.periods(date, { year: "04-06" })` |
| `instance.unshift()` | `instance.withoutPeriods()` |
| `yuga.Shifts` | `yuga.Periods` |

</div>

## Durations

<div class="ba">

| 0.4.0 | 0.5.0 |
| --- | --- |
| `yuga.duration("x")` or an unknown unit key is `P0D` | An invalid duration: `isValid()` is `false` |
| `toJSON()` of an invalid duration is `"P0D"` | `null`, and `toISOString()` is `"Invalid Duration"` |
| `duration` installs the setters | It doesn't, and neither do `durationFormat`, `interval` and `preciseDiff` |

</div>

Adding or subtracting an invalid duration gives an invalid date: `date.add(yuga.duration("x"))` returned the date unchanged in 0.4.0. `yuga.duration(2, "quarter")` is invalid too (it was `P0D`), and so is the `duration()` of an interval that ends before it starts.

To keep calling `date.set()`, `date.month(3)` or `date.utcOffset(60)`, add [`setters`](/reference/addons/setters/): `base.with(duration, setters)`. In JavaScript without types nothing fails without it: `date.month(3)` ignores the argument and returns the month.

## Other changes

- `prevBusinessDay()` is `previousBusinessDay()`.
- The types need TypeScript 6.0 or later. On 5.x, set `skipLibCheck` and import `temporal-polyfill/types/global`. Without that import there is no error, but only the Temporal types, and what includes them, such as the dates `yuga()` and `diff` accept, silently become `any`. On 6.0 or later, remove `import "temporal-polyfill/types/global"` (or `temporal-spec/global`), which now clashes with yuga's types, and keep the runtime `import "temporal-polyfill/global"`.
- The system time zone is read once, on first use. Changing `process.env.TZ` at run time isn't supported: set it before the process starts, or use `.tz(zone)`.
- `"islamic"` and `"islamic-rgsa"` are not chronology ids. No engine's `Temporal` reads them.

## Which addon each method needs

| Method | Addon | Without it |
| --- | --- | --- |
| `startOf`, `endOf`, `isBefore`, `isAfter`, `isSame`, `isSameOrBefore`, `isSameOrAfter` | [`bounds`](/reference/addons/bounds/) | The methods are absent. |
| `format` and its tokens, `yuga.$.format`, `yuga.$.formatToken` | [`format`](/reference/addons/format/), which installs `locales` | There is no `format`. |
| `yuga.locale`, `yuga.locales`, `yuga.en`, `yuga.Ls`, `instance.locale()`, the `locale` option | [`locales`](/reference/addons/locales/) | None of them exist. Every instance is English, and weeks start on Sunday. |
| `set`, and the setter form of the unit methods (`hour(5)`, `month(1)`) | [`setters`](/reference/addons/setters/) | `hour()` and the other unit methods only read. `inputs` installs `setters`. |
| `get` | [`get`](/reference/addons/get/) | There is no `get`: use `hour()` and the other getters. |
| `week()` and its setter, the `w` getter, `get("week")`, `set("week", n)` | [`weeks`](/reference/addons/weeks/), with the other week methods and the week-year | There is no week of the year: `date.w` is `undefined`, `get("week")` is `NaN` and `set("week", n)` is invalid. `startOf("isoWeek")` is `bounds`. |
| `utcOffset(offset, keepLocalTime?)`, the setter form | [`setters`](/reference/addons/setters/) | A call with an offset only reads it. `utcOffset()` without an argument stays in core. |
| `unix()`, `toInstant()`, `toPlainDate()` | [`conversions`](/reference/addons/conversions/) | The methods are absent. Use `valueOf()` and `toTemporal()`. `yuga.unix(seconds)` stays in core. |
| `toString` with the zone's name, `toUTCString`, `offsetName` | [`zone-names`](/reference/addons/zone-names/) | `toString()` has the numeric offset (`Mon Dec 21 2026 10:00:00 GMT+0200`), the same in every engine. `toUTCString` and `offsetName` are absent. |
| RFC 2822 strings (`Wed, 15 May 2024 10:20:30 +0200`) | [`rfc2822`](/reference/addons/rfc2822/) | They are invalid. |
| `2024/05/15`, `20240515`, `2024-5-5`, `May 15, 2024` and the other forms of `Date.parse` | [`lenientParse`](/reference/addons/lenient-parse/) | They are invalid. |
| `diff`, with `yuga.DiffOptions` | [`diff`](/reference/addons/diff/) | There is no `diff`. |
| `{ exact: true }` on `diff` | [`preciseDiff`](/reference/addons/precise-diff/), which installs `diff` | Ignored: `diff` gives the normal difference. |

`toDate`, `valueOf`, `toISOString`, `toJSON` and `toString` stay in core: `JSON.stringify(date)` is the ISO string, and `String(date)` is the numeric-offset form.

## Install what you use

A project that used all of it installs all of it, in one module:

```ts nocheck
// src/yuga.ts
import { yuga as base } from "yugajs";
import {
  bounds,
  conversions,
  diff,
  format,
  get,
  lenientParse,
  rfc2822,
  setters,
  weeks,
  zoneNames,
} from "yugajs/addons";

export const yuga = base.with(
  bounds,
  conversions,
  diff,
  format,
  get,
  lenientParse,
  rfc2822,
  setters,
  weeks,
  zoneNames
);
```

- Addons list the addons they use as dependencies, and `with` installs those first with their default config. `weeks` installs `format` and `setters`, `interval` installs `duration`, `diff`, `bounds` and `format`, and `recurrence` installs `zoneNames`, `bounds`, `format` and `setters`. Check the page of each addon you use.
- An addon of your own that calls `format` or `isBefore` lists the addon it needs, see [Write an addon](/guides/write-an-addon/#dependencies).
- `format` installs `locales`, so a locale switched by a tag needs nothing more.

The codemod writes this module for a Day.js project. A module it wrote earlier gets the addons it lacks, and a hand-written one is left alone, with a list of what to add, see [Migrate from Day.js](/start/from-dayjs/#a-module-that-already-exists). It is for Day.js code. In a 0.4.0 project, install the addons from the table, and let the type errors of your editor and `tsc` list what is left.

## Strings

Core never calls `Date.parse`. It reads ISO 8601 (`2024-05-15`, `2024-05-15 10:20`, `2024-05-15T10:20:30Z`, with an offset or an expanded year) and nothing else, the same in every engine. A string only `Date.parse` reads is an invalid instance:

```ts
import { yuga as base } from "yugajs";
import { lenientParse, rfc2822 } from "yugajs/addons";

const strict = base;
const yuga = base.with(lenientParse, rfc2822);

strict("2024/05/15").isValid(); // false
yuga("2024/05/15").isValid(); // true
yuga("Wed, 15 May 2024 10:20:30 +0200").isValid(); // true
```

[`lenientParse`](/reference/addons/lenient-parse/) reads Day.js's loose forms and the rest the way `Date` does. What `Date` reads differs between engines. [`rfc2822`](/reference/addons/rfc2822/) reads RFC 2822 strings the same everywhere. A [format](/reference/addons/custom-parse-format/) of your own is exact.

## Configs are tuples

An addon with a config goes in a tuple. A config outside one, `with(relativeTime, { rounding: Math.floor })`, is a type error and throws.

```ts
import { yuga as base } from "yugajs";
import { format, relativeTime } from "yugajs/addons";

// 0.4.0: yuga.extend(relativeTime, { rounding: Math.floor })
const yuga = base.with([relativeTime, { rounding: Math.floor }], format);
```

Several addons with configs go in one call. `yuga.ConfigArgs` is replaced by `yuga.WithEntry`.

## Types

- An instance, duration, interval or rule from a factory with fewer addons is no longer assignable to the type of one with more: `const a: yuga.Yuga<"format"> = yuga()` is a type error when `yuga` has no `format`. The other way is fine. A function that takes an interval of a bigger factory (`overlaps`) doesn't take one of a smaller factory in types, and does at run time.
- `yuga.Fields.Mutators` is removed.

## `yuga.$`

- `localeOf`, `format` and `formatToken` are set by the `locales` and `format` addons, so they are on the factories that have them. `intlName` and `lazy` are no longer public: they are internal to `locales`.
- `yuga.$` stays the holder of the hooks for addon authors, and it is not for app code.
- `yuga.$.previous(name)` is public, for addons that wrap a method, see [Write an addon](/guides/write-an-addon/#wrapping-a-method-of-core).
- `$` gains `rfc` and `localeName` (the hooks of `rfc2822` and `locales`, for addons) and `valueOfAdd`.

## Types of instances

- The short getters (`y`, `M`, `D`, `h`, `m`, `s`, `ms`, `d`, `q`, `w`) and the `$` fields (`$e`, `$z`, `$l`, `$k`, `$T`) are not on the type of an instance any more, so they are a type error. Use `year()`, `month()` and the other methods. At run time they are the same, except `w`, which needs [`weeks`](/reference/addons/weeks/). An addon that reads them adds `import type {} from "yugajs/declarations/internal"`, see [Write an addon](/guides/write-an-addon/#internals).

## `with`

- A factory is an entry: `a.with(b)`, and `a(b)`, give a factory with the addons of both, see [Combine factories](/start/addons/#combine-factories).
- Values of the declared types never throw. Values outside them (a number where a unit name is declared, a class instance where a plain object is declared) may throw. An error thrown by your own code (a revoked proxy, a getter or trap, a callback, an addon's install function) reaches you instead of becoming an invalid result.

## `util.inspect`

The readable `console.log` and `util.inspect` output of instances, durations, intervals and rules in Node.js is for development only. A production build (`process.env.NODE_ENV === "production"`) drops the hooks, so `console.log` shows the raw object.
