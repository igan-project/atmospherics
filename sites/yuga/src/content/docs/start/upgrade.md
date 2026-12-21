---
title: Upgrade to 0.5.0
description: From 0.4.0 to 0.5.0, where core is only the engine. Which addon each moved method needs, strings, configs and types.
---

In 0.5.0 core is only the engine: time zones and offsets, the fields, parsing ISO 8601 strings and numbers, units, `add` and `subtract`, the getters, `with`, `$`, `valueOf`, `toDate`, `toISOString`, `toJSON`, `toString`, `isValid`, `toTemporal`, the `utcOffset()` getter and `yuga.unix(seconds)`. Everything else Day.js's core has is an [addon](/start/addons/) you install with `yuga.with(...)`. Core is about 6 kB of brotli instead of about 9 kB.

The old behavior is removed with no aliases. Without an addon its members are missing from that factory's types, so TypeScript shows what to install, and at run time they are absent.

## Which addon each method needs

| In 0.4.0 core | Addon | Without it |
| --- | --- | --- |
| `startOf`, `endOf`, `isBefore`, `isAfter`, `isSame`, `isSameOrBefore`, `isSameOrAfter` | [`bounds`](/reference/addons/bounds/) | The methods are absent. |
| `format` and its tokens, `yuga.$.format`, `yuga.$.formatToken` | [`format`](/reference/addons/format/), which installs `locales` | There is no `format`. |
| `yuga.locale`, `yuga.locales`, `yuga.en`, `yuga.Ls`, `instance.locale()`, the `locale` option | [`locales`](/reference/addons/locales/) | None of them exist. Every instance is English, and weeks start on Sunday. |
| `set`, and the setter form of the unit methods (`hour(5)`, `month(1)`) | [`setters`](/reference/addons/setters/) | `hour()` and the other unit methods only read. `inputs` installs `setters`. |
| `get` | [`get`](/reference/addons/get/) | There is no `get`: use `hour()` and the other getters. |
| `week()` and its setter, `get("week")`, `set("week", n)` | [`weeks`](/reference/addons/weeks/), with the other week methods and the week-year | There is no week of the year: `get("week")` is `NaN` and `set("week", n)` is invalid. `startOf("isoWeek")` is `bounds`. |
| `utcOffset(offset, keepLocalTime?)`, the setter form | [`setters`](/reference/addons/setters/) | A call with an offset only reads it. `utcOffset()` without an argument stays in core. |
| `unix()`, `toInstant()`, `toPlainDate()` | [`conversions`](/reference/addons/conversions/) | The methods are absent. Use `valueOf()` and `toTemporal()`. `yuga.unix(seconds)` stays in core. |
| `toString` with the zone's name, `toUTCString`, `offsetName` | [`zone-names`](/reference/addons/zone-names/) | `toString()` has the numeric offset (`Mon Dec 21 2026 10:00:00 GMT+0200`), the same in every engine. `toUTCString` and `offsetName` are absent. |
| RFC 2822 strings (`Wed, 15 May 2024 10:20:30 +0200`) | [`rfc2822`](/reference/addons/rfc2822/) | They are invalid. |
| `2024/05/15`, `20240515`, `2024-5-5`, `May 15, 2024` and the other forms of `Date.parse` | [`lenientParse`](/reference/addons/lenient-parse/) | They are invalid. |
| `diff`, with `yuga.DiffOptions` | [`diff`](/reference/addons/diff/) | There is no `diff`. |
| `{ exact: true }` on `diff` | [`preciseDiff`](/reference/addons/precise-diff/), which installs `diff` | Ignored: `diff` gives the normal difference. |
| `rule.conflicts(other)`, `rule.conflicts(rules)`, `yuga.recurrence.conflicts(rules)` | [`recurrenceConflicts`](/reference/addons/recurrence-conflicts/), which installs `recurrence` | Rules have no `conflicts`. Everything else on rules, `contains` included, is the same and exact. |
| `yuga.augment` | [`augment`](/guides/augment/) | There is no `yuga.augment`. |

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
  zoneNames
);
```

- Addons list the addons they use as dependencies, and `with` installs those first with their default config. `weeks` installs `format` and `setters`, `interval` installs `duration`, `diff`, `bounds`, `format` and `setters`, and `recurrence` installs `zoneNames`, `bounds`, `format` and `setters`. Check the page of each addon you use.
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

An addon with a config goes in a tuple. The old `with(addon, config)` is removed: a bare object in `with` is a type error and is ignored at run time.

```ts
import { yuga as base } from "yugajs";
import { format, relativeTime } from "yugajs/addons";

// Before: base.with(relativeTime, { rounding: Math.floor })
const yuga = base.with([relativeTime, { rounding: Math.floor }], format);
```

Several addons with configs go in one call, and an explicit config wins in any order. `yuga.ConfigArgs` is replaced by `yuga.WithEntry`.

## Types

- An instance, duration, interval or rule from a factory with fewer addons is no longer assignable to the type of one with more: `const a: Yuga<"format"> = yuga()` is a type error when `yuga` has no `format`. The other way is fine. A function that takes a rule or an interval of a bigger factory (`conflicts`, `overlaps`) doesn't take one of a smaller factory in types, and does at run time.
- `yuga.Fields.Mutators` is removed. `yuga.Augmenter` and `yuga.AugmentOptions` belong to the `augment` addon.

## `yuga.$`

- `localeOf`, `format` and `formatToken` are set by the `locales` and `format` addons, so they are on the factories that have them. `intlName`, `lazy` and `resolveLocale` are no longer public: they are internal to `locales`. `intlNameOf` stays in `yugajs/helpers`.
- `yuga.$` stays the holder of the hooks for addon authors, and it is not for app code.
- `yuga.$.previous(name)` is public, for addons that wrap a method, see [Write an addon](/guides/write-an-addon/#wrapping-a-method-of-core).
- `$` gains `rfc` and `localeName` (the hooks of `rfc2822` and `locales`, for addons) and `valueOfAdd`.

## Types of instances

- The short getters (`y`, `M`, `D`, `h`, `m`, `s`, `ms`, `d`, `q`, `w`) and the `$` fields (`$e`, `$z`, `$l`, `$k`, `$T`) are not on the type of an instance any more, so they are a type error. Use `year()`, `month()` and the other methods. Runtime is the same. An addon that reads them adds `import type {} from "yugajs/declarations/internal"`, see [Write an addon](/guides/write-an-addon/#internals).

## `with`

- `with` takes any number of entries, with exact types. It was capped at 8 entries with a config.
- A factory is an entry: `a.with(b)`, and `a(b)`, give a factory with the addons of both, see [Combine factories](/start/addons/#combine-factories).
- A method that takes another interval, rule or duration (`overlaps`, `conflicts`) takes one from any factory in the types.
- Values of the declared types never throw. Values outside them (a number where a unit name is declared, a class instance where a plain object is declared) may throw. An error thrown by your own code (a revoked proxy, a getter or trap, a callback, an augmenter, an addon's install function) reaches you instead of becoming an invalid result. `updateLocale` with a required field set to `undefined` keeps that field, and `humanize` falls back to English one word at a time for a locale's empty or missing day and month names or empty `every`.
- An addon that throws when it installs is not swallowed any more: the error reaches the caller of `with`, and the factory it was called on is unchanged. Before, `with` left the addon out and warned in development.

## `util.inspect`

The readable `console.log` and `util.inspect` output of instances, durations, intervals and rules in Node.js is for development only. A production build (`process.env.NODE_ENV === "production"`) drops the hooks, so `console.log` shows the raw object.

## `augment`

`augment` is an addon now, and it changes every method, including those addons install, on every factory made after it was installed. Install it first, with `with(augment)`, before other factories are made: in development a warning says when some were made before it. An augmenter gets the real class. `{ warn: false }` turns off the first call's warning. See [Patch yuga with augment](/guides/augment/).
