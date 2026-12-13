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

With yuga you choose the layout, and the names still come from `Intl`. See [Format](/guides/format/).

### Forgiving parsing

Temporal parses strict ISO 8601 and throws on anything else. yuga reads Day.js's loose strings too, and something it can't read gives an invalid instance, not an exception:

```ts
Temporal.PlainDate.from("2024-5-15"); // RangeError
yuga("2024-5-15").format("YYYY-MM-DD"); // "2024-05-15"

Temporal.PlainDate.from("nope"); // RangeError
yuga("nope").isValid(); // false
```

See [Parsing](/guides/parsing/).

### Start and end of a unit

Temporal's only one is `startOfDay()`. yuga has `startOf` and `endOf` for every unit, from the year down to the second:

```ts
yuga.tz("2024-05-15 10:20", "Asia/Tokyo").startOf("month").format();
// "2024-05-01T00:00:00+09:00"
```

### Differences as numbers

Temporal's `until` and `since` give a `Temporal.Duration`. yuga's `diff` gives a number in the unit you ask for, rounded down or exact:

```ts
Temporal.PlainDate.from("2024-01-15").until("2024-03-01", { largestUnit: "months" }).toString();
// "P1M15D"

yuga("2024-03-01").diff("2024-01-15", "month"); // 1
yuga("2024-03-01").diff("2024-01-15", "month", true); // 1.517…
```

### The Day.js API

Code written for Day.js or Moment.js moves over with an import change, along with its plugins, such as relative time and calendar. Rewriting it by hand for Temporal means changing every call site. See [Move from Day.js](/start/from-dayjs/) and [Day.js parity](/about/dayjs-parity/).

### Speed on the common paths

A `Temporal.ZonedDateTime` is slow to create. A yuga instance holds milliseconds, a time zone and a locale, and builds its `Temporal` value only when something needs one. See [Performance and size](/about/performance/).

## When to use Temporal by itself

- **New code with no Day.js or Moment.js in it**, where Temporal's API is all you need and you'd rather have no dependency.
- **Other calendars**, such as Hebrew, Islamic or Japanese. yuga uses the ISO calendar.
- **Dates and times that aren't instants.** `Temporal.PlainDate`, `PlainTime` and `PlainYearMonth` have no time zone. A yuga instance is always an instant in a time zone.
- **Durations to keep as values**, to add, compare or round, not only to print.

You don't have to choose one or the other. `yuga(zonedDateTime)` takes a Temporal value in, and `toTemporal()` gives one back. See [Working with Temporal](/guides/temporal/).
