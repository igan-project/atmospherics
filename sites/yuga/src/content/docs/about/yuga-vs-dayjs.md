---
title: yuga vs Day.js
description: yuga vs Day.js compared with real output. Day.js-compatible calls, with time zones that stay right across a daylight saving change, every locale built in, and Temporal underneath.
---

yuga is a modern date and time API on `Temporal` that starts from Day.js-compatible calls, so most code moves over by swapping the import. The difference is underneath. Day.js's `timezone` plugin keeps one UTC offset on each instance, so arithmetic that crosses a daylight saving change can land on the wrong instant. yuga is built on [`Temporal`](https://tc39.es/proposal-temporal/) and reads the zone's real offset at every step. It also has time zones and every `Intl` locale built in, where Day.js uses plugins and one file per locale. Day.js is smaller, and doesn't need `Temporal`.

## Where Day.js gets it wrong

Each result below was run with Day.js 1.11.23 and yuga 0.5.0, in `TZ=UTC` and `TZ=Asia/Tokyo`. The output was the same in both.

```ts nocheck
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc.js";
import timezone from "dayjs/plugin/timezone.js";
import { yuga } from "yugajs";

dayjs.extend(utc).extend(timezone); // yuga has time zones in core

const f = "YYYY-MM-DD HH:mm Z";

// Add a day across the New York spring-forward (2024-03-10)
dayjs.tz("2024-03-09 12:00", "America/New_York").add(1, "day").format(f); // "2024-03-10 12:00 -05:00" (that's 13:00 EDT)
yuga.tz("2024-03-09 12:00", "America/New_York").add(1, "day").format(f); // "2024-03-10 12:00 -04:00"

// Add an hour across it
dayjs.tz("2024-03-10 01:30", "America/New_York").add(1, "hour").format(f); // "2024-03-10 02:30 -05:00" (a time that doesn't exist)
yuga.tz("2024-03-10 01:30", "America/New_York").add(1, "hour").format(f); // "2024-03-10 03:30 -04:00"

// Convert a moment to a zone, then add a day
dayjs("2024-03-10T06:30:00Z").tz("America/New_York").add(1, "day").format(f); // "2024-03-11 01:30 -05:00"
yuga("2024-03-10T06:30:00Z").tz("America/New_York").add(1, "day").format(f); // "2024-03-11 01:30 -04:00"

// Start of a day whose midnight doesn't exist (Sao Paulo, 2018-11-04)
dayjs.tz("2018-11-04 12:00", "America/Sao_Paulo").startOf("day").format(f); // "2018-11-04 00:00 -03:00" (skipped by the clocks)
yuga.tz("2018-11-04 12:00", "America/Sao_Paulo").startOf("day").format(f); // "2018-11-04 01:00 -02:00"
```

## At a glance

|                  | yuga                                    | Day.js                                        |
| ---------------- | --------------------------------------- | --------------------------------------------- |
| API style        | Chained and immutable: `add(1, "month")` (Day.js-compatible) | Chained, `add(1, "month")`                    |
| Mutability       | Immutable                               | Immutable                                     |
| Time zones       | Built in                                | `utc` and `timezone` plugins, over `Intl`     |
| Locales          | Every `Intl` locale, no files to import | A file per locale (`dayjs/locale/fr`)         |
| Size (brotli)    | ~9 kB                                   | ~4 kB with `utc` and `timezone`, core ~3 kB   |
| Temporal-based   | Yes                                     | No                                            |

Past Day.js's core, yuga also has [recurrence rules](/reference/plugins/recurrence/) (RFC 5545, with `conflicts`), live clocks with `yuga.every`, and custom calendars such as fiscal and Jalali.

Sizes are for a typical import, a zoned `add` and `format`. The method is in the [Cost section of the README](https://github.com/igan-project/yuga#cost), and the live numbers are on [vitest.igan.dev/yuga](https://vitest.igan.dev/yuga/).

## The same task in both

These run on Day.js 1.11.23 and yuga 0.5.0 in `TZ=UTC`, and none of their output depends on the system's time zone.

### Format with a locale

```ts nocheck
import dayjs from "dayjs";
import "dayjs/locale/fr.js";
import utc from "dayjs/plugin/utc.js";
import timezone from "dayjs/plugin/timezone.js";
import { yuga } from "yugajs";

dayjs.extend(utc).extend(timezone);

dayjs.tz("2024-05-15 10:20", "Asia/Tokyo").locale("fr").format("dddd D MMMM, HH:mm"); // "mercredi 15 mai, 10:20"
yuga.tz("2024-05-15 10:20", "Asia/Tokyo").locale("fr").format("dddd D MMMM, HH:mm"); // "mercredi 15 mai, 10:20"
```

The call is the same. Day.js needs the `fr` locale file imported first, and yuga builds the locale out of `Intl` on first use. See [Locales](/guides/locales/).

### Diff

```ts nocheck
dayjs("2024-03-01").diff("2024-01-15", "month"); // 1
dayjs("2024-03-01").diff("2024-01-15", "month", true); // 1.5172413793103448

yuga("2024-03-01").diff("2024-01-15", "month"); // 1
yuga("2024-03-01").diff("2024-01-15", "month", true); // 1.5172413793103448
```

### Start of a unit

```ts nocheck
dayjs.tz("2024-05-15 10:20", "Asia/Tokyo").startOf("month").format(); // "2024-05-01T00:00:00+09:00"
yuga.tz("2024-05-15 10:20", "Asia/Tokyo").startOf("month").format(); // "2024-05-01T00:00:00+09:00"
```

### Parse

```ts nocheck
dayjs("2024-5-15").format("YYYY-MM-DD"); // "2024-05-15"
yuga("2024-5-15").format("YYYY-MM-DD"); // "2024-05-15"

dayjs("nope").isValid(); // false
yuga("nope").isValid(); // false
```

Both read loose strings, and neither throws on one it can't read. The rest of what parses the same, and the few cases that differ on purpose, are on the [Day.js parity](/about/dayjs-parity/) page.

## Moving from Day.js

yuga's core is Day.js-compatible, each method tested against Day.js. Past the rename, most call sites stay as they are. Your own Day.js plugins need porting, and a few edge cases behave differently on purpose. See [Migrate from Day.js](/start/from-dayjs/) and [Day.js parity](/about/dayjs-parity/).

## When to choose Day.js

- **Size matters most.** Day.js core is about 3 kB brotli, and about 4 kB with `utc` and `timezone`, against yuga's 9 kB.
- **You can't rely on `Temporal`.** Day.js needs no `Temporal`. yuga needs native `Temporal` (Node.js 26+, Chrome 144, Firefox 139, Safari 27.3) or a polyfill. See [Requirements](/start/install/#requirements).
- **You use Day.js plugins you don't want to port**, or code that reaches into Day.js's internals.
- **You never do arithmetic across a daylight saving change in a time zone**, so the bugs above can't reach you.

For speed, see [Performance and size](/about/performance/). To try yuga, see [Install](/start/install/).
