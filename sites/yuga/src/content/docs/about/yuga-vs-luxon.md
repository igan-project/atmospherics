---
title: yuga vs Luxon
description: yuga vs Luxon compared with real output. Both are immutable and handle time zones across daylight saving changes. yuga is a modern API on Temporal with Day.js-compatible calls, and is about half the size of Luxon.
---

Luxon and yuga both get time zones right: add a day across a daylight saving change in either and you land on the same wall-clock time. They differ in the API. Luxon has its own, with objects (`plus({ days: 1 })`), its own format tokens (`yyyy-MM-dd`) and `Duration` results. yuga's chained API is Day.js-compatible (`add(1, "day")`, `YYYY-MM-DD`), so Day.js code carries over, and its [`interval`](/reference/plugins/interval/), [`duration`](/reference/plugins/duration/) and [`recurrence`](/reference/plugins/recurrence/) plugins add what Luxon users reach for. Luxon is built on `Date` and `Intl`. yuga is built on [`Temporal`](https://tc39.es/proposal-temporal/), so it needs a polyfill where `Temporal` isn't native yet.

## At a glance

|                  | yuga                                    | Luxon                                    |
| ---------------- | --------------------------------------- | ---------------------------------------- |
| API style        | Chained and immutable: `add(1, "month")` (Day.js-compatible) | Chained, objects: `plus({ months: 1 })`  |
| Mutability       | Immutable                               | Immutable                                |
| Time zones       | Built in                                | Built in, over `Intl`                    |
| Locales          | Every `Intl` locale                     | Every `Intl` locale                      |
| Size (brotli)    | ~9 kB                                   | ~20 kB (`DateTime`)                      |
| Temporal-based   | Yes                                     | No                                       |
| Recurrence rules | RFC 5545 rules (`RRULE`) with [`recurrence`](/reference/plugins/recurrence/), and `conflicts` to find clashing schedules | None built in                          |
| Live clocks      | `yuga.every("minute")` emits at each wall-clock boundary | None built in                            |
| Custom calendars | Fiscal and Jalali via the `custom-chronology` extension | `Intl` calendars                         |

Sizes are for a typical import, a zoned `add` and `format`, with the versions in yuga's `devDependencies`. The live numbers are on [vitest.igan.dev/yuga](https://vitest.igan.dev/yuga/).

## The same task in both

These run on Luxon 3.7.2 and yuga 0.5.0 in `TZ=UTC`. None of their output depends on the system's time zone, because each example names its zone.

### Add a day across a DST change

```ts nocheck
import { DateTime } from "luxon";
import { yuga } from "yugajs";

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

Luxon's `fromISO` reads ISO 8601 only, where yuga reads the loose strings Day.js does. Neither throws on a string it can't read: you get an invalid instance and check `isValid`. See [Parsing](/guides/parsing/).

### Format with a locale

```ts nocheck
DateTime.fromISO("2024-05-15T10:20", { zone: "Asia/Tokyo" }).setLocale("fr").toFormat("cccc d MMMM, HH:mm"); // "mercredi 15 mai, 10:20"
yuga.tz("2024-05-15 10:20", "Asia/Tokyo").locale("fr").format("dddd D MMMM, HH:mm"); // "mercredi 15 mai, 10:20"
```

Both take the names from `Intl`, with no locale files. The tokens differ: Luxon's `cccc d` is yuga's `dddd D`.

### Diff

```ts nocheck
DateTime.fromISO("2024-03-01").diff(DateTime.fromISO("2024-01-15"), "months").months; // 1.5172413793103448
DateTime.fromISO("2024-03-01").diff(DateTime.fromISO("2024-01-15"), ["months", "days"]).toObject(); // { months: 1, days: 15 }

yuga("2024-03-01").diff("2024-01-15", "month"); // 1
yuga("2024-03-01").diff("2024-01-15", "month", true); // 1.5172413793103448
```

Luxon's `diff` returns a `Duration`, and you read the unit from it. yuga's returns a number, rounded down unless you pass `true`. For months and days together, yuga has the [`preciseDiff`](/reference/extensions/precise-diff/) extension.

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
