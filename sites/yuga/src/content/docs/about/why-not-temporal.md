---
title: Why not just use Temporal?
description: What Temporal gives you on its own, what yuga adds on top of it, and when Temporal by itself is the better choice.
---

[`Temporal`](https://tc39.es/proposal-temporal/) fixes what was wrong with `Date`: values are immutable, time zones and calendars are built in, and arithmetic across a change of clocks is exact. yuga doesn't replace it. yuga is built on it, and adds the everyday API that Temporal leaves to libraries.

## What yuga adds

### Format strings

Temporal has no format tokens. It formats through `Intl`, with an options object and the locale's own layout:

```ts
const day = Temporal.ZonedDateTime.from("2024-05-15T10:20:00[Asia/Tokyo]");

day.toLocaleString("fr", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
// "mercredi 15 mai à 10:20"

yuga(day).locale("fr").format("dddd D MMMM, HH:mm");
// "mercredi 15 mai, 10:20"
```

With yuga you choose the layout, and the names still come from `Intl`. `format` is an addon. See [Format](/guides/format/).

### Forgiving parsing

Temporal parses strict ISO 8601 and throws on anything else. With the `lenientParse` addon, yuga reads Day.js's loose strings too. With or without it, something yuga can't read gives an invalid instance, not an exception:

```ts
import { yuga as base } from "yugajs";
import { format, lenientParse } from "yugajs/addons";

const loose = base.with(format, lenientParse);

Temporal.PlainDate.from("2024-5-15"); // RangeError
loose("2024-5-15").format("YYYY-MM-DD"); // "2024-05-15"

Temporal.PlainDate.from("nope"); // RangeError
loose("nope").isValid(); // false
```

See [Parsing](/guides/parsing/).

### Start and end of a unit

Temporal has `startOfDay()`, and `round()` down to the hour. yuga has `startOf` and `endOf` for every unit, from the year down to the second, in the `bounds` addon:

```ts
yuga.tz("2024-05-15 10:20", "Asia/Tokyo").startOf("month").format();
// "2024-05-01T00:00:00+09:00"
```

### Differences as numbers

Temporal's `until` and `since` give a `Temporal.Duration`. yuga's `diff` addon gives a number in the unit you ask for, rounded towards zero, or with the fraction if you pass `true`:

```ts
Temporal.PlainDate.from("2024-01-15").until("2024-03-01", { largestUnit: "months" }).toString();
// "P1M15D"

yuga("2024-03-01").diff("2024-01-15", "month"); // 1
yuga("2024-03-01").diff("2024-01-15", "month", true); // 1.517…
```

### Calendars

Temporal has the calendars, Hebrew, Islamic, Persian, Chinese, Japanese and the rest, but only as fields: a month number, a `monthCode`, `with({ day: 1 })`. The `chronology` addon gives an instance in any of them the same methods, so `format`, `startOf`, `add`, `diff` and parsing work in that calendar's years, months and days:

```ts
import { yuga as base } from "yugajs";
import { bounds, chronology, diff } from "yugajs/addons";

const yuga = base.with(bounds, chronology, diff);

const day = yuga.tz("2024-05-15 10:20", "Asia/Jerusalem").chronology("hebrew");

day.format("D MMMM YYYY"); // "7 Iyar 5784"
day.startOf("month").format("D MMMM YYYY, HH:mm"); // "1 Iyar 5784, 00:00"
day.endOf("year").format("D MMMM YYYY"); // "29 Elul 5784"
yuga("2024-05-15").locale("fa-IR-u-ca-persian").format("D MMMM YYYY"); // "26 اردیبهشت 1403"
```

Most calendars are computed by yuga itself instead of building a `Temporal` date for every call, which is faster. Where WebKit's `Temporal` disagrees with V8's and SpiderMonkey's (some Hebrew, Islamic and Persian years), yuga gives the same dates in every browser.

### Durations

Temporal's `Duration` holds parts, but with calendar units it can't do much without a date to measure against: it can't total them or add two together. yuga's durations work on their own, and come with the formatting and the differences around them:

```ts
import { yuga as base } from "yugajs";
import { duration, durationFormat, preciseDiff } from "yugajs/addons";

const yuga = base.with(duration, durationFormat, preciseDiff);

Temporal.Duration.from({ months: 1 }).total({ unit: "days" }); // RangeError
yuga.duration({ months: 1 }).asDays(); // 30.416…

Temporal.Duration.from({ hours: 1 }).add({ months: 1 }); // RangeError
yuga.duration({ hours: 1 }).add({ months: 1 }).toISOString(); // "P1MT1H"

yuga.duration(90, "minutes").locale("fr").humanize(true); // "dans 2 heures"
yuga.duration(3661, "seconds").format("h [hrs], m [min]"); // "1 hr, 1 min"
yuga.preciseDiff(yuga("2024-01-01"), yuga("2025-03-04")); // "1 year 2 months 3 days"
```

See the [`duration`](/reference/addons/duration/) addon.

### Moving from Day.js

Moving from Day.js or Moment.js takes some work, but far less than moving to Temporal. You swap the import and the `dayjs` calls, delete the locale imports, and install the addon that replaces each plugin. Your own Day.js plugins need porting, and a few edge cases behave differently on purpose. The methods, format tokens and units stay the same, so past the rename most call sites are left as they are. Moving to Temporal means rewriting every one of them. See [Migrate from Day.js](/start/from-dayjs/) and [Day.js parity](/about/dayjs-parity/).

### Speed on the common paths

A `Temporal.ZonedDateTime` is slow to create. A yuga instance holds milliseconds, a time zone and a locale, and builds its `Temporal` value only when something needs one. See [Performance and size](/about/performance/).

## When to use Temporal by itself

- **New code with no Day.js or Moment.js in it**, where Temporal's API is all you need and you'd rather have no dependency.
- **Dates and times that aren't instants.** `Temporal.PlainDate`, `PlainTime` and `PlainYearMonth` have no time zone. A yuga instance is always an instant in a time zone.

You don't have to choose one or the other. `yuga(zonedDateTime)` takes a Temporal value in, and `toTemporal()` gives one back. See [Working with Temporal](/guides/temporal/).
