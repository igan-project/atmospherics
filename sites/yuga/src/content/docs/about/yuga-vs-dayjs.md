---
title: yuga vs Day.js
description: yuga vs Day.js compared with real output. Calls Day.js users know, with time zones that stay right across a daylight saving change, every locale built in, and Temporal underneath.
---

yuga is a modern date and time API on `Temporal`, drawing on Day.js, Luxon and date-fns. Its calls are ones Day.js users know. The difference is underneath. Day.js's `timezone` plugin keeps one UTC offset on each instance, so arithmetic that crosses a daylight saving change can land on the wrong instant. yuga is built on [`Temporal`](https://tc39.es/proposal-temporal/) and reads the zone's real offset at every step. It also has time zones built in and reads every `Intl` locale, where Day.js uses plugins and one file per locale. Day.js is smaller, and doesn't need `Temporal`.

## Where Day.js gets it wrong

Each result below was run with Day.js 1.11.23 and yuga 0.5.1, in `TZ=UTC` and `TZ=Asia/Tokyo`. The output was the same in both.

```ts nocheck
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc.js";
import timezone from "dayjs/plugin/timezone.js";
import { yuga as base } from "yugajs";
import { bounds, format } from "yugajs/addons";

dayjs.extend(utc).extend(timezone); // yuga has time zones in core
const yuga = base.with(bounds, format);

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

|                  | yuga                                              | Day.js                                    |
| ---------------- | ------------------------------------------------- | ----------------------------------------- |
| API style        | Chained: `add(1, "month")`                        | Chained: `add(1, "month")`                |
| Mutability       | Immutable                                         | Immutable                                 |
| Features         | Addons, `yuga.with(...)`                          | Plugins, `dayjs.extend(...)`              |
| Time zones       | Built in                                          | `utc` and `timezone` plugins, over `Intl` |
| Locales          | Every `Intl` locale, optional packs               | A file per locale (`dayjs/locale/fr`)     |
| Size (brotli)    | 12.2 kB                                           | 4.6 kB with `utc` and `timezone`, core 3.1 kB |
| Temporal-based   | Yes                                               | No                                        |

yuga also has [recurrence rules](/reference/addons/recurrence/) (RFC 5545), [conflicts between them](/reference/addons/recurrence-conflicts/), live clocks with [`yuga.every`](/reference/addons/observable/), and [custom calendars](/reference/addons/custom-chronology/).

Sizes are in kB (1,000 bytes), measured on 2026-12-27. Each library does a zoned `add` and `format`, bundled from npm with esbuild 0.28.2 (minified, ESM, `NODE_ENV=production`) and compressed with brotli at quality 11. The versions are yugajs 0.5.1, Day.js 1.11.23, Luxon 3.7.2, date-fns 4.4.0 and `@date-fns/tz` 1.5.0. yuga's figure has the `format` addon and every `Intl` locale; the others are English only. No figure has a `Temporal` polyfill: where `Temporal` isn't native, `temporal-polyfill` adds about 18 kB to yuga. The live numbers for yuga are on [vitest.igan.dev/yuga](https://vitest.igan.dev/yuga/).

## The same task in both

These run on Day.js 1.11.23 and yuga 0.5.1 in `TZ=UTC`, and none of their output depends on the system's time zone.

### Format with a locale

```ts nocheck
import dayjs from "dayjs";
import "dayjs/locale/fr.js";
import utc from "dayjs/plugin/utc.js";
import timezone from "dayjs/plugin/timezone.js";
import { yuga as base } from "yugajs";
import { bounds, diff, format, lenientParse, locales } from "yugajs/addons";

dayjs.extend(utc).extend(timezone);
const yuga = base.with(bounds, diff, format, lenientParse, locales);

dayjs.tz("2024-05-15 10:20", "Asia/Tokyo").locale("fr").format("dddd D MMMM, HH:mm"); // "mercredi 15 mai, 10:20"
yuga.tz("2024-05-15 10:20", "Asia/Tokyo").locale("fr").format("dddd D MMMM, HH:mm"); // "mercredi 15 mai, 10:20"
```

The call is the same. Day.js needs the `fr` locale file imported first. yuga builds the locale out of `Intl` on first use, and a [locale pack](/guides/locales/#locale-packs) makes its text the same in every browser.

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

Both read loose strings (yuga with the `lenient-parse` addon), and neither throws on one it can't read. What parses the same, and the cases that differ on purpose, are on the [Day.js parity](/about/dayjs-parity/) page.

## Moving from Day.js

Many call sites stay as they are once the addons they use are installed. A codemod rewrites imports, plugins and locales. Your own Day.js plugins need porting, and some behavior differs on purpose. See [Migrate from Day.js](/start/from-dayjs/) and [Day.js parity](/about/dayjs-parity/).

## When to choose Day.js

- **Size matters most.** For a zoned `add` and `format`, Day.js is 4.6 kB with `utc` and `timezone`, against yuga's 12.2 kB.
- **You can't rely on `Temporal`.** Day.js needs no `Temporal`. yuga needs native `Temporal` (Node.js 26+, Chrome 144, Firefox 139, Safari 27.3) or a polyfill. See [Requirements](/start/install/#requirements).
- **You use Day.js plugins you don't want to port**, or code that reaches into Day.js's internals.
- **You never do arithmetic across a daylight saving change in a time zone**, so the bugs above can't reach you.

For Luxon, date-fns and `Temporal` beside these two, see [Day.js alternatives](/about/dayjs-alternatives/). For speed, see [Performance and size](/about/performance/). To try yuga, see [Install](/start/install/).
