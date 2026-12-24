---
title: round
description: Round, floor and ceil to a unit or an increment of one, from dayjs-plugin-round and moment-round.
---

Imported from `yugajs/addons`. Adds methods to dates. Replaces [dayjs-plugin-round](https://github.com/michaelhazan/dayjs-plugin-round), with the increments of Moment.js's `moment-round`. It installs the [`bounds`](/reference/addons/bounds/) and [`setters`](/reference/addons/setters/) addons too.

```ts
import { yuga as base } from "yugajs";
import { round } from "yugajs/addons";

const yuga = base.with(round);

const day = yuga("2024-05-15 10:07:30");

day.round("hour"); // 10:00
day.round(15, "minute"); // 10:15, halves round up
day.floor(15, "minute"); // 10:00
day.ceil("day"); // 2024-05-16 00:00
day.floor("month"); // 2024-05-01, startOf("month")
day.round(15, "minutes", "ceil"); // 10:15, moment-round's third argument
```

## Adds

### `round()`

```ts nocheck
round(unit: Unit | "isoWeek"): Yuga
round(increment: number, unit: Unit | "isoWeek", direction?: "round" | "ceil" | "floor"): Yuga
```

Rounds to the nearest unit, or to the nearest increment of a unit, in the instance's time zone. Halves round up. A `direction` of `"ceil"` or `"floor"` makes it `ceil` or `floor`.

### `floor()` and `ceil()`

```ts nocheck
floor(unit: Unit | "isoWeek"): Yuga
floor(increment: number, unit: Unit | "isoWeek"): Yuga
ceil(unit: Unit | "isoWeek"): Yuga
ceil(increment: number, unit: Unit | "isoWeek"): Yuga
```

Round down or up. `floor(unit)` is `startOf(unit)`. `ceil` is the first start of the unit at or after the instance, so an instance already at a start stays there: `ceil("day")` of midnight is that midnight, where `endOf("day")` is the last millisecond of the day.

### Units and increments

- Units shorter than a day round the wall clock, the same as Temporal's `ZonedDateTime#round`. The increment has to divide the next larger unit evenly: 15 minutes or 6 hours, not 7 minutes or 24 hours.
- Days, weeks, months, quarters and years round to the nearer of the start of the unit and the next one's, by elapsed time. A day is as long as it is, 23 or 25 hours when clocks change. Their increment is 1. `"week"` starts on the locale's first day and `"isoWeek"` on Monday, the same as `startOf`. `"date"` and `"day"` are the same unit.
- An increment the unit doesn't allow, an unknown unit or an unknown direction is an invalid instance. Input of the declared types doesn't throw.
- The instance keeps its time zone and locale, and an invalid instance stays invalid.

```ts
yuga.tz("2024-03-10 01:50", "America/New_York").round("hour"); // 03:00, the clocks skip 02:00
yuga("2024-05-15 10:07").ceil("isoWeek"); // Monday 2024-05-20 00:00
```

## Differences from dayjs-plugin-round

- `round`, `floor` and `ceil` also take an increment.
- `round("day")` rounds the day. The plugin only rounds `"date"`.
- `ceil("day")` and `ceil("week")` round up. The plugin returns the instance unchanged.
- `ceil("month")` and `ceil("year")` of the first at midnight stay there. The plugin moves to the next one.
- `round("month")` and `round("year")` round to the nearer start. The plugin moves to the last day of the previous month.
- `round("date")` on a day the clocks change measures elapsed time: 12:30 is the middle of a 23-hour day, and 11:30 of a 25-hour one. The plugin rounds at 12:00.

## Differences from moment-round

An increment that doesn't divide the next larger unit is an invalid instance, where Temporal throws a `RangeError`: moment-round's `floor(16, "hours")` is invalid here.
