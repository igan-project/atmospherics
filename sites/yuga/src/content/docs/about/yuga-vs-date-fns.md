---
title: yuga vs date-fns
description: yuga vs date-fns compared with real output. date-fns is plain functions on Date and tree-shakes per function. yuga is one immutable instance with time zones and locales built in, on Temporal.
---

date-fns and yuga take opposite shapes. date-fns is a set of functions on native `Date`: `addDays(date, 1)`, `format(date, "yyyy-MM-dd")`. You import the ones you call, and the bundler drops the rest. yuga is one immutable instance with a chained API that is Day.js-compatible: `yuga(date).add(1, "day").format("YYYY-MM-DD")`. A `Date` has no time zone but the system's, so date-fns needs the `@date-fns/tz` add-on to work in another one, and a locale file imported for each language. yuga has both built in, on [`Temporal`](https://tc39.es/proposal-temporal/).

## At a glance

|                  | yuga                                    | date-fns                                            |
| ---------------- | --------------------------------------- | --------------------------------------------------- |
| API style        | Chained and immutable: `add(1, "month")` (Day.js-compatible) | Functions on `Date`: `addMonths(date, 1)`           |
| Mutability       | Immutable                               | Immutable (functions return new `Date`s)            |
| Time zones       | Built in                                | Add-on `@date-fns/tz` (`TZDate`)                    |
| Locales          | Every `Intl` locale, no files to import | A file per locale (`date-fns/locale`)               |
| Size (brotli)    | ~9 kB                                   | ~5 kB (`format`, `addDays`), ~6 kB with `@date-fns/tz` |
| Temporal-based   | Yes                                     | No                                                  |
| Recurrence rules | RFC 5545 rules (`RRULE`) with [`recurrence`](/reference/plugins/recurrence/), and `conflicts` to find clashing schedules | Not built in (rrule is separate)                    |
| Live clocks      | `yuga.every("minute")` emits at each wall-clock boundary | Not built in                                        |
| Custom calendars | Fiscal and Jalali via the `custom-chronology` extension | Gregorian (`date-fns-jalali` is separate)           |

Sizes are for a typical import, a zoned `add` and `format`, with the versions in yuga's `devDependencies`. The live numbers are on [vitest.igan.dev/yuga](https://vitest.igan.dev/yuga/).

## The same task in both

These run on date-fns 4.4.0, `@date-fns/tz` 1.5.0 and yuga 0.5.0 in `TZ=UTC`. Where the result depends on the system's time zone, the example says so.

### Add a day across a DST change

```ts nocheck
import { addDays, format } from "date-fns";
import { TZDate } from "@date-fns/tz";
import { yuga } from "yugajs";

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

`parseISO` reads ISO 8601 only, and date-fns's `format` throws on an invalid date. yuga reads the loose strings Day.js does, and an invalid instance gives `"Invalid Date"` and `isValid() === false`. See [Parsing](/guides/parsing/).

### Format with a locale

```ts nocheck
import { fr } from "date-fns/locale";

format(new TZDate(2024, 4, 15, 10, 20, 0, "Asia/Tokyo"), "EEEE d MMMM, HH:mm", { locale: fr }); // "mercredi 15 mai, 10:20"
yuga.tz("2024-05-15 10:20", "Asia/Tokyo").locale("fr").format("dddd D MMMM, HH:mm"); // "mercredi 15 mai, 10:20"
```

date-fns tokens are Unicode's (`EEEE`, `yyyy`), and yuga's are Day.js's (`dddd`, `YYYY`). yuga takes the names from `Intl`, so `fr` needs no import. See [Locales](/guides/locales/).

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

- **You want the smallest bundle for a few operations.** Each function is its own import, so an app that calls `format` and `addDays` ships about 5 kB brotli (about 6 kB with `@date-fns/tz`), against yuga's 9 kB. yuga is one core, with the API on the instance.
- **You don't want a `Temporal` polyfill.** date-fns runs on any runtime that has `Date`. yuga needs native `Temporal` (Node.js 26+, Chrome 144, Firefox 139, Safari 27.3) or `temporal-polyfill`. See [Requirements](/start/install/#requirements).
- **You prefer functions on plain `Date`s**, passed straight to and from other code, without wrapping them in an instance.
- **You work in the system's time zone only**, where plain `Date`s are enough.

If you're coming from Day.js or Moment.js, yuga is the smaller change: see [Migrate from Day.js](/start/from-dayjs/). To try it, see [Install](/start/install/). For speed, see [Performance and size](/about/performance/).
