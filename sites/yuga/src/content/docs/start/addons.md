---
title: Addons
description: How addons install with with(), one configured module for your app, and what each addon adds.
---

Core is only the engine: time zones and offsets, the fields, ISO 8601 parsing, `add` and `subtract`, the getters, `with`, and `toDate`, `valueOf`, `toISOString`, `toJSON` and `toString`. Everything else is an **addon**: one named export of `yugajs/addons`, so an app only ships what it uses. `yuga.with(addon)` returns a new `yuga` that has it, and leaves the one it was called on as it is.

```ts
import { yuga as base } from "yugajs";
import { duration, relativeTime } from "yugajs/addons";

const yuga = base.with(relativeTime, duration);

yuga().subtract(3, "hours").fromNow(); // "3 hours ago"
yuga.duration({ hours: 1, minutes: 30 }).asMinutes(); // 90
```

`base` is left as it was:

```ts
"fromNow" in base(); // false, `base` has no relativeTime
"fromNow" in yuga(); // true
```

Coming from Day.js? [Migrate from Day.js](/start/from-dayjs/#plugins) maps each Day.js plugin to its addon, and a codemod does the move for you. Each addon below links to its page in the API reference: how it's installed, an example, and everything it adds.

## One module for the app

Make one configured `yuga` and import it everywhere. This replaces Day.js's `dayjs.extend(...)` at the entry of the app:

```ts nocheck
// src/yuga.ts
import { yuga as base } from "yugajs";
import { bounds, diff, durationFormat, format, inputs, relativeTime, setters } from "yugajs/addons";

export const yuga = base
  .with(bounds, diff, format, setters, inputs, durationFormat)
  .with([relativeTime, { rounding: Math.floor }]);
```

```ts nocheck
// anywhere else
import { yuga } from "./yuga";

yuga([2024, 4, 15]).fromNow();
```

A Day.js project takes the addons that cover Day.js's core API: `bounds`, `conversions`, `diff`, `format`, `get`, `lenientParse`, `rfc2822`, `setters` and `zoneNames`. The [codemod](/start/from-dayjs/#the-codemod) writes this module for you.

A file that uses `yuga.recurrence()` imports the module that has it, so the addon is always in the bundle of the code that needs it, whichever file loads first. With Day.js a chunk could call a method another chunk had to install first.

## Types

A factory's type lists the addons it has. `yuga.with(...)` returns a `Factory` that knows them, and a member of an addon that isn't installed is a type error, caught before it is a runtime one:

```ts
import { yuga as base } from "yugajs";
import { isLeapYear } from "yugajs/addons";

const withLeap = base.with(isLeapYear);

withLeap("2024-05-15").isLeapYear(); // true
// @ts-expect-error -- `base` has no isLeapYear, `with` didn't install it.
base("2024-05-15").isLeapYear();
```

The error names what the factory has: for `base` it is `Property 'isLeapYear' does not exist on type 'Yuga<never>'`, and for `base.with(weeks, dayOfYear)` it is `... on type 'Yuga<"dayOfYear" | AddonIds<Id>>'`. Members one addon adds to another's values appear only when both are installed: `intervals()` and `observe()` on a recurrence rule need `interval` and `observable`, and a rule's `duration` is a `Duration` with `duration`.

In your own signatures, take the types from the module that exports your `yuga`:

```ts
import { yuga as base } from "yugajs";
import { interval } from "yugajs/addons";

export const yuga = base.with(interval);
export type Yuga = ReturnType<typeof yuga>;
export type Interval = ReturnType<typeof yuga.interval>;

export const days = (range: Interval): number => range.length("day");
export const tomorrow = (date: Yuga): Yuga => date.add(1, "day");
```

A function that takes a date of any factory, and gives back the same kind, makes the addons' ids its type parameter:

```ts
import { yuga } from "yugajs";
import { isLeapYear } from "yugajs/addons";

const nextDay = <Ids extends string>(date: yuga.Yuga<Ids>) => date.add(1, "day");

nextDay(yuga.with(isLeapYear)("2024-05-15")).isLeapYear(); // true, `isLeapYear` is still there
```

To name the addons yourself, write `yuga.Yuga<...>` or `yuga.Factory<...>` with their ids (`yuga.Yuga<"isLeapYear">`). The `Yuga` type that `yugajs` exports by itself is a core instance and takes no ids. To add types for an addon of your own, see [Write an addon](/guides/write-an-addon/#types).

### Functions that take any factory

A function that needs an addon names it, and takes every factory that has at least that one. When it returns the factory, make the whole factory the type parameter, so the caller keeps its other addons:

```ts
import { yuga as base } from "yugajs";
import { duration, relativeTime } from "yugajs/addons";

const hoursIn = (factory: base.Factory<"duration">, days: number) =>
  factory.duration({ days }).asHours();

const logged = <F extends base.Factory<"duration">>(factory: F): F => {
  console.log(factory.duration({ days: 1 }).asHours()); // 24
  return factory;
};

const app = base.with(relativeTime, duration);

hoursIn(app, 2); // 48
logged(app)().fromNow(); // "a few seconds ago", `fromNow` is still there
// @ts-expect-error -- `base` has no duration.
hoursIn(base, 2);
```

Don't make the ids the type parameter, as in `<Ids extends string>(factory: base.Factory<Ids | "duration">)`: TypeScript doesn't find `factory.duration` there.

## `with`

- **Several at once, or chained.** `base.with(a, b, c)` is the same as `base.with(a).with(b).with(c)`.
- **A config** goes in a tuple with its addon: `base.with([relativeTime, { rounding: Math.floor }], format)`. Tuples and bare addons mix in one call, with any number of entries, and the type of the result has every addon exactly. A bare addon has its default config. The config is checked against the addon's own type, and an addon with no config can't be given one. A bare object in `with` (the old `with(addon, config)`) is a type error and throws a `TypeError`.
- **An explicit config wins in any order.** A tuple's config is used wherever the tuple is in the call, before or after an addon that depends on it. A dependency never replaces it with the default.
- **The same addon again** returns the same factory when its config is the same object (`===`). A new object literal with the same contents makes a new factory, so define a configured factory once and import it. With a different config, the new factory has the new one and the factory you called `with` on keeps its own.
- **A factory is an entry too.** `a.with(b)` combines two factories, see [Combine factories](#combine-factories).
- **An addon that throws** when it installs is not swallowed. The error reaches the caller of `with`, and the factory it was called on is left as it was.
- **Dependencies are installed** for you, first, with their default config: `durationFormat` needs `duration`, `format` needs `locales`, and `weeks` needs `format` and `setters`. A dependency that's installed already is never installed again, so its config stays. `relativeTime` installs `diff`, `interval` installs `duration`, `diff`, `bounds` and `format`, and `recurrence` installs `zoneNames`, `bounds`, `format` and `setters`. Check the page of each addon you use: it names the addons it installs, and the ones they install come with them.
- **Settings are copied** from the factory you called `with` on when the new one is made (the current locale, the default time zone), then they are independent: `child.locale("fr")` doesn't change the parent's. Time zone data and registered locales are shared by every factory, so a locale you register or change with `updateLocale` is there in all of them.
- **Instances work across factories at run time.** `isSame`, `diff` and the other comparisons take an instance of any factory, `yuga.isYuga()` is true for an instance of any of them, and a method returns an instance of the factory it was called on. `yuga(instance)` moves an instance into another factory.
- **In types, a bigger factory doesn't take a smaller one's values.** An instance, duration, interval or rule from a factory with fewer addons is not assignable to the type of one with more: `const a: yuga.Yuga<"format"> = yuga()` is a type error when `yuga` has no `format`. The other way is fine. A method that takes another interval, rule or duration (`overlaps(other)`, `conflicts(other)`) is the exception: it takes one from any factory.

## Combine factories

Two factories built apart can be joined. `a.with(b)` gives a factory with the addons of `a`, then the addons of `b`, each with the config it has in its own factory. It is the same as `base.with(addonA).with(addonB)`, and neither `a` nor `b` changes:

```ts nocheck
import { yuga as base } from "yugajs";
import { isDST, isLeapYear, relativeTime } from "yugajs/addons";

const a = base.with(isLeapYear);
const b = base.with(isDST, [relativeTime, { rounding: Math.floor }]);

const both = a.with(b); // Factory with isLeapYear, isDST and relativeTime

both("2024-05-15").isLeapYear(); // true
both("2024-05-15").isDST(); // false
```

Calling a factory with a factory does the same: `a(b)` is `a.with(b)`. It gives a factory, not a date. Any other function, an addon included, is parsed as before and gives an invalid date.

- **The types follow.** `a.with(b)` and `a(b)` are `Factory<IdsA | IdsB>`.
- **The later one wins.** An addon both have with different configs gets `b`'s config. An addon `b` has only as a dependency, with no config of its own, keeps the config `a` has for it. If two addons replace the same method, the one from `b` is on top, so `a.with(b)` and `b.with(a)` differ only then.
- **It mixes with the other entries.** `a.with(b, [tz, { zone: "UTC" }], minMax)` is fine.
- **Nothing new returns `a` itself.** `a.with(a)` and `a.with(base)` are `a`.
- **A value of the declared types that can't be read** is skipped in `with` and is an invalid date in a factory call. A value outside the declared types (a revoked proxy, for example) may throw, and so may a getter or trap of your own that throws: the error reaches you.

## Subpath imports

`yugajs/addons` is the entry the docs use. Bundlers keep only the addons you use (an unused import adds nothing), but code that isn't bundled (Node.js, a test runner, a CDN, Vite's dev server) loads all of it, about 190 KB unminified. There each addon also has an entry of its own, `yugajs/addons/<name>`:

```ts nocheck
import { relativeTime } from "yugajs/addons/relative-time";
```

## Core's parts as addons

These are in Day.js's core. In yuga each is an addon, and each page says what happens without it.

| Addon | Adds |
| --- | --- |
| [`bounds`](/reference/addons/bounds/) | `startOf`, `endOf`, `isBefore`, `isAfter`, `isSame`, `isSameOrBefore`, `isSameOrAfter` |
| [`diff`](/reference/addons/diff/) | `diff` |
| [`format`](/reference/addons/format/) | `format` and its tokens. Installs `locales` |
| [`locales`](/reference/addons/locales/) | `yuga.locale`, `yuga.locales`, `instance.locale()`, and locales from any BCP 47 tag |
| [`setters`](/reference/addons/setters/) | `set`, the setter form of the unit methods (`hour(5)`) and of `utcOffset(offset, keepLocalTime?)` |
| [`conversions`](/reference/addons/conversions/) | `unix()`, `toInstant()`, `toPlainDate()` |
| [`get`](/reference/addons/get/) | `get(unit)` |
| [`zone-names`](/reference/addons/zone-names/) | The zone's name in `toString`, `toUTCString`, `offsetName` |
| [`lenient-parse`](/reference/addons/lenient-parse/) | `2024/05/15`, `May 15, 2024` and the other strings `Date` reads |
| [`rfc2822`](/reference/addons/rfc2822/) | RFC 2822 strings, the same in every engine |

## Parsing

| Addon | Adds |
| --- | --- |
| [`custom-parse-format`](/reference/addons/custom-parse-format/) | `yuga(value, format, locale?)` |
| [`iso`](/reference/addons/iso/) | RFC 9557, week and ordinal dates, more ISO 8601 forms |
| [`inputs`](/reference/addons/inputs/) | `yuga([2024, 4, 15])`, `yuga({ year: 2024 })`, BigInts, `Temporal.PlainDate`, objects in `set` and `add` |
| [`pre-parse-post-format`](/reference/addons/pre-parse-post-format/) | A locale's `preparse` and `postformat` |
| [`parse-format`](/reference/addons/parse-format/) | `yuga.parseFormat()` |
| [`parse-zone`](/reference/addons/parse-zone/) | `yuga.parseZone`, keeps the offset of a string |

## Formatting and display

| Addon | Adds |
| --- | --- |
| [`advanced-format`](/reference/addons/advanced-format/) | `X`, `x`, `k`, `z`, `zzz`, `wo`, `gggg`, `GGGG` |
| [`localized-format`](/reference/addons/localized-format/) | `LT`, `LTS`, `L`, `LL`, `LLL`, `LLLL` and short forms |
| [`relative-time`](/reference/addons/relative-time/) | `fromNow`, `from`, `toNow`, `to` |
| [`calendar`](/reference/addons/calendar/) | `calendar()`: "Tomorrow at 2:05 PM" |
| [`buddhist-era`](/reference/addons/buddhist-era/) | The `BB` and `BBBB` tokens |
| [`to-array`](/reference/addons/to-array/) | `toArray()` |
| [`to-object`](/reference/addons/to-object/) | `toObject()` |
| [`precise-diff`](/reference/addons/precise-diff/) | `preciseDiff()`: "1 year 2 months 3 days" |
| [`duration-format`](/reference/addons/duration-format/) | `duration.toLocaleString()` with `Intl.DurationFormat`, moment-duration-format's `format` |

## Units and queries

| Addon | Adds |
| --- | --- |
| [`weeks`](/reference/addons/weeks/) | `week()`, `weekday`, `isoWeek`, `isoWeekday`, `weekYear`, `isoWeeksInYear`, week tokens |
| [`day-of-year`](/reference/addons/day-of-year/) | `dayOfYear()` |
| [`is-leap-year`](/reference/addons/is-leap-year/) | `isLeapYear()` |
| [`business-days`](/reference/addons/business-days/) | `isBusinessDay()`, `businessAdd()`, `businessDiff()`, holidays |
| [`is-between`](/reference/addons/is-between/) | `isBetween(a, b, unit?, inclusivity?)` |
| [`is-today`](/reference/addons/is-today/) | `isToday()`, `isTomorrow()`, `isYesterday()` |
| [`is-dst`](/reference/addons/is-dst/) | `isDST()` |
| [`round`](/reference/addons/round/) | `round`, `floor`, `ceil` to a unit or an increment |
| [`min-max`](/reference/addons/min-max/) | `yuga.min`, `yuga.max`, `yuga.median` |
| [`periods`](/reference/addons/periods/) | `yuga.periods()`: fiscal years, retail weeks, days that start at another time |
| [`chronology`](/reference/addons/chronology/) | `chronology(id)`: the Hebrew, Islamic, Persian, Chinese and other calendars |
| [`custom-chronology`](/reference/addons/custom-chronology/) | Your own calendars: a fiscal 4-4-5 calendar, a historical one |
| [`locale-data`](/reference/addons/locale-data/) | `instance.localeData()`, `yuga.localeData`, `yuga.updateLocale` |

## New kinds of value

| Addon | Adds |
| --- | --- |
| [`duration`](/reference/addons/duration/) | `yuga.duration`, `yuga.isDuration`, durations in `add` |
| [`interval`](/reference/addons/interval/) | `yuga.interval`, the time between two moments |
| [`recurrence`](/reference/addons/recurrence/) | `yuga.recurrence`, RFC 5545 recurrence rules |
| [`recurrenceConflicts`](/reference/addons/recurrence-conflicts/) | `rule.conflicts`, `yuga.recurrence.conflicts`: whether recurrence rules share an instant |
| [`observable`](/reference/addons/observable/) | `yuga.every`, `rule.observe()`, `day.subscribe()`: time as a source to subscribe to |
