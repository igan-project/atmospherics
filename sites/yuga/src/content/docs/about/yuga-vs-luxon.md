---
title: yuga vs Luxon
description: yuga vs Luxon compared with real output. Both are immutable and handle time zones across daylight saving changes. yuga is a modern API on Temporal drawing on Day.js, Luxon and date-fns, and is about 60% of Luxon's size for a zoned add and format.
---

Luxon and yuga both get time zones right: add a day across a daylight saving change in either and you land on the same wall-clock time. They differ in the API. Luxon has its own, with objects (`plus({ days: 1 })`), its own format tokens (`yyyy-MM-dd`) and `Duration` results. yuga's calls and tokens are ones Day.js users know (`add(1, "day")`, `YYYY-MM-DD`), and its [`interval`](/reference/addons/interval/), [`duration`](/reference/addons/duration/) and [`recurrence`](/reference/addons/recurrence/) addons add intervals, durations and repeating events. Luxon is built on `Date` and `Intl`. yuga is built on [`Temporal`](https://tc39.es/proposal-temporal/), so it needs a polyfill where `Temporal` isn't native yet.

## At a glance

|                  | yuga                                              | Luxon                                    |
| ---------------- | ------------------------------------------------- | ---------------------------------------- |
| API style        | Chained: `add(1, "month")`                        | Chained, objects: `plus({ months: 1 })`  |
| Mutability       | Immutable                                         | Immutable                                |
| Time zones       | Built in                                          | Built in, over `Intl`                    |
| Locales          | Every `Intl` locale, optional packs               | Every `Intl` locale                      |
| Size (brotli)    | 12.2 kB                                           | 19.7 kB (`DateTime`)                     |
| Temporal-based   | Yes                                               | No                                       |
| Recurrence rules | RFC 5545, with the [`recurrence`](/reference/addons/recurrence/) addon | Not built in |
| Live clocks      | [`yuga.every`](/reference/addons/observable/)     | Not built in                             |
| Custom calendars | The [`custom-chronology`](/reference/addons/custom-chronology/) addon | Not built in. Output in `Intl`'s calendars |

Sizes are in kB (1,000 bytes), measured on 2026-12-27. Each library does a zoned `add` and `format`, bundled from npm with esbuild 0.28.2 (minified, ESM, `NODE_ENV=production`) and compressed with brotli at quality 11. The versions are yugajs 0.5.1, Day.js 1.11.23, Luxon 3.7.2, date-fns 4.4.0 and `@date-fns/tz` 1.5.0. yuga's figure has the `format` addon and every `Intl` locale; the others are English only. No figure has a `Temporal` polyfill: where `Temporal` isn't native, `temporal-polyfill` adds about 18 kB to yuga. The live numbers for yuga are on [vitest.igan.dev/yuga](https://vitest.igan.dev/yuga/).

## The same task in both

These run on Luxon 3.7.2 and yuga 0.5.1 in `TZ=UTC`. None of their output depends on the system's time zone, because each example names its zone.

### Add a day across a DST change

```ts nocheck
import { DateTime } from "luxon";
import { yuga as base } from "yugajs";
import { bounds, diff, format, lenientParse, locales } from "yugajs/addons";

const yuga = base.with(bounds, diff, format, lenientParse, locales);

// New York springs forward on 2024-03-10
DateTime.fromISO("2024-03-09T12:00", { zone: "America/New_York" }).plus({ days: 1 }).toFormat("yyyy-MM-dd HH:mm ZZ"); // "2024-03-10 12:00 -04:00"
yuga.tz("2024-03-09 12:00", "America/New_York").add(1, "day").format("YYYY-MM-DD HH:mm Z"); // "2024-03-10 12:00 -04:00"

// Hours are exact time, so 24 hours later is 13:00
DateTime.fromISO("2024-03-09T12:00", { zone: "America/New_York" }).plus({ hours: 24 }).toFormat("yyyy-MM-dd HH:mm ZZ"); // "2024-03-10 13:00 -04:00"
yuga.tz("2024-03-09 12:00", "America/New_York").add(24, "hour").format("YYYY-MM-DD HH:mm Z"); // "2024-03-10 13:00 -04:00"
```

Both treat a day as a calendar day and an hour as an hour. The same applies to an hour added at 01:30 on the day itself, which both move to `03:30 -04:00`. See [Time zones](/guides/time-zones/).

### Parse

```ts nocheck
DateTime.fromISO("2024-5-15").isValid; // false
yuga("2024-5-15").format("YYYY-MM-DD"); // "2024-05-15"

DateTime.fromISO("nope").toFormat("yyyy-MM-dd"); // "Invalid DateTime"
yuga("nope").format("YYYY-MM-DD"); // "Invalid Date"
```

Luxon's `fromISO` reads ISO 8601 only, where yuga's `lenient-parse` addon reads the loose strings Day.js does. Neither throws on a string it can't read: you get an invalid instance and check `isValid`. See [Parsing](/guides/parsing/).

### Format with a locale

```ts nocheck
DateTime.fromISO("2024-05-15T10:20", { zone: "Asia/Tokyo" }).setLocale("fr").toFormat("cccc d MMMM, HH:mm"); // "mercredi 15 mai, 10:20"
yuga.tz("2024-05-15 10:20", "Asia/Tokyo").locale("fr").format("dddd D MMMM, HH:mm"); // "mercredi 15 mai, 10:20"
```

Both take the names from `Intl`, with no locale files to import. A [locale pack](/guides/locales/#locale-packs) makes yuga's text the same in every browser. The tokens differ: Luxon's `cccc d` is yuga's `dddd D`.

### Diff

```ts nocheck
DateTime.fromISO("2024-03-01").diff(DateTime.fromISO("2024-01-15"), "months").months; // 1.5172413793103448
DateTime.fromISO("2024-03-01").diff(DateTime.fromISO("2024-01-15"), ["months", "days"]).toObject(); // { months: 1, days: 15 }

yuga("2024-03-01").diff("2024-01-15", "month"); // 1
yuga("2024-03-01").diff("2024-01-15", "month", true); // 1.5172413793103448
```

Luxon's `diff` returns a `Duration`, and you read the unit from it. yuga's returns a number, rounded towards zero unless you pass `true`. For months and days together, yuga has the [`precise-diff`](/reference/addons/precise-diff/) addon.

### Start of a unit

```ts nocheck
DateTime.fromISO("2024-05-15T10:20", { zone: "Asia/Tokyo" }).startOf("month").toISO(); // "2024-05-01T00:00:00.000+09:00"
yuga.tz("2024-05-15 10:20", "Asia/Tokyo").startOf("month").format(); // "2024-05-01T00:00:00+09:00"
```

## When to choose Luxon

- **You don't want a `Temporal` polyfill.** Luxon runs on any runtime with `Intl`. yuga needs native `Temporal` (Node.js 26+, Chrome 144, Firefox 139, Safari 27.3) or `temporal-polyfill`. See [Requirements](/start/install/#requirements).
- **You like its API.** Its objects, `Duration` and `Interval` classes and token set are a coherent design of their own, and your code may already use it.
- **You already have Luxon in the app.** Both libraries get time zones right, so there is no correctness gain in moving.

If you're coming from Day.js or Moment.js, yuga is the smaller change: see [Migrate from Day.js](/start/from-dayjs/). To try it, see [Install](/start/install/). For speed, see [Performance and size](/about/performance/).
