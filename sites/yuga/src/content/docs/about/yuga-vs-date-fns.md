---
title: yuga vs date-fns
description: yuga vs date-fns compared with real output. date-fns is plain functions on Date and tree-shakes per function. yuga is one immutable instance with time zones built in, on Temporal.
---

date-fns and yuga take opposite shapes. date-fns is a set of functions on native `Date`: `addDays(date, 1)`, `format(date, "yyyy-MM-dd")`. You import the ones you call, and the bundler drops the rest. yuga is one immutable instance with a chained API, a modern one drawing on Day.js, Luxon and date-fns: `yuga(date).add(1, "day").format("YYYY-MM-DD")`. Features beyond its core are addons, installed with `yuga.with(...)`. A `Date` has no time zone but the system's, so date-fns needs the `@date-fns/tz` add-on to work in another one, and a locale file imported for each language. yuga has time zones built in and reads every `Intl` locale, on [`Temporal`](https://tc39.es/proposal-temporal/).

## At a glance

|                  | yuga                                              | date-fns                                  |
| ---------------- | ------------------------------------------------- | ----------------------------------------- |
| API style        | Chained: `add(1, "month")`                        | Functions on `Date`: `addMonths(date, 1)` |
| Mutability       | Immutable                                         | Functions return new `Date`s              |
| Time zones       | Built in                                          | Add-on `@date-fns/tz` (`TZDate`)          |
| Locales          | Every `Intl` locale, optional packs               | A file per locale (`date-fns/locale`)     |
| Size (brotli)    | 12.2 kB                                           | 5.1 kB, 6.6 kB with `@date-fns/tz`        |
| Temporal-based   | Yes                                               | No                                        |
| Recurrence rules | RFC 5545, with the [`recurrence`](/reference/addons/recurrence/) addon | Not built in         |
| Live clocks      | [`yuga.every`](/reference/addons/observable/)     | Not built in                              |
| Custom calendars | The [`custom-chronology`](/reference/addons/custom-chronology/) addon | Not built in         |

Sizes are in kB (1,000 bytes), measured on 2026-12-27. Each library does a zoned `add` and `format`, bundled from npm with esbuild 0.28.2 (minified, ESM, `NODE_ENV=production`) and compressed with brotli at quality 11. The versions are yugajs 0.5.1, Day.js 1.11.23, Luxon 3.7.2, date-fns 4.4.0 and `@date-fns/tz` 1.5.0. yuga's figure has the `format` addon and every `Intl` locale; the others are English only. No figure has a `Temporal` polyfill: where `Temporal` isn't native, `temporal-polyfill` adds about 18 kB to yuga. The live numbers for yuga are on [vitest.igan.dev/yuga](https://vitest.igan.dev/yuga/).

## The same task in both

These run on date-fns 4.4.0, `@date-fns/tz` 1.5.0 and yuga 0.5.1 in `TZ=UTC`. Where the result depends on the system's time zone, the example says so.

### Add a day across a DST change

```ts nocheck
import { addDays, format } from "date-fns";
import { TZDate } from "@date-fns/tz";
import { yuga as base } from "yugajs";
import { bounds, diff, format, lenientParse, locales } from "yugajs/addons";

const yuga = base.with(bounds, diff, format, lenientParse, locales);

// New York springs forward on 2024-03-10. The Date is 2024-03-09 12:00 there.
const date = new TZDate(2024, 2, 9, 12, 0, 0, "America/New_York"); // months count from 0

format(addDays(date, 1), "yyyy-MM-dd HH:mm xxx"); // "2024-03-10 12:00 -04:00"
yuga.tz("2024-03-09 12:00", "America/New_York").add(1, "day").format("YYYY-MM-DD HH:mm Z"); // "2024-03-10 12:00 -04:00"
```

With a `TZDate` date-fns gets it right. With a plain `Date` it works in the system's time zone, so the result depends on it:

```ts nocheck
format(addDays(new Date("2024-03-09T17:00:00Z"), 1), "yyyy-MM-dd HH:mm xxx");
// TZ=UTC:        "2024-03-10 17:00 +00:00"
// TZ=Asia/Tokyo: "2024-03-11 02:00 +09:00"
```

See [Time zones](/guides/time-zones/).

### Parse

```ts nocheck
import { isValid, parseISO } from "date-fns";

isValid(parseISO("2024-5-15")); // false
yuga("2024-5-15").format("YYYY-MM-DD"); // "2024-05-15"

format(parseISO("nope"), "yyyy-MM-dd"); // RangeError: Invalid time value
yuga("nope").format("YYYY-MM-DD"); // "Invalid Date"
```

`parseISO` reads ISO 8601 only, and date-fns's `format` throws on an invalid date. yuga's `lenient-parse` addon reads the loose strings Day.js does, and an invalid instance gives `"Invalid Date"` and `isValid() === false`. See [Parsing](/guides/parsing/).

### Format with a locale

```ts nocheck
import { fr } from "date-fns/locale";

format(new TZDate(2024, 4, 15, 10, 20, 0, "Asia/Tokyo"), "EEEE d MMMM, HH:mm", { locale: fr }); // "mercredi 15 mai, 10:20"
yuga.tz("2024-05-15 10:20", "Asia/Tokyo").locale("fr").format("dddd D MMMM, HH:mm"); // "mercredi 15 mai, 10:20"
```

date-fns tokens are Unicode's (`EEEE`, `yyyy`), and yuga's are Day.js's (`dddd`, `YYYY`). yuga takes the names from `Intl`, so `fr` needs no import. A [locale pack](/guides/locales/#locale-packs) makes its text the same in every browser.

### Diff

```ts nocheck
import { differenceInMonths } from "date-fns";

differenceInMonths(new Date("2024-03-01"), new Date("2024-01-15")); // 1
yuga("2024-03-01").diff("2024-01-15", "month"); // 1
yuga("2024-03-01").diff("2024-01-15", "month", true); // 1.5172413793103448
```

date-fns counts whole months. yuga can also give the exact fraction.

### Start of a unit

```ts nocheck
import { startOfMonth } from "date-fns";

format(startOfMonth(new TZDate(2024, 4, 15, 10, 20, 0, "Asia/Tokyo")), "yyyy-MM-dd'T'HH:mm:ssxxx"); // "2024-05-01T00:00:00+09:00"
yuga.tz("2024-05-15 10:20", "Asia/Tokyo").startOf("month").format(); // "2024-05-01T00:00:00+09:00"
```

## When to choose date-fns

- **You want the smallest bundle for a few operations.** Each function is its own import, so an app that calls `format` and `addDays` ships 5.1 kB brotli (6.6 kB with `@date-fns/tz`), against yuga's 12.2 kB. yuga is one core, with the API on the instance.
- **You don't want a `Temporal` polyfill.** date-fns runs on any runtime that has `Date`. yuga needs native `Temporal` (Node.js 26+, Chrome 144, Firefox 139, Safari 27.3) or `temporal-polyfill`. See [Requirements](/start/install/#requirements).
- **You prefer functions on plain `Date`s**, passed straight to and from other code, without wrapping them in an instance.
- **You work in the system's time zone only**, where plain `Date`s are enough.

If you're coming from Day.js or Moment.js, yuga is the smaller change: see [Migrate from Day.js](/start/from-dayjs/). To try it, see [Install](/start/install/). For speed, see [Performance and size](/about/performance/).
