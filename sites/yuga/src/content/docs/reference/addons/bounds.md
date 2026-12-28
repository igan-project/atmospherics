---
title: bounds
description: startOf, endOf and the comparisons by unit, from Day.js's core.
---

Imported from `yugajs/addons`. Adds methods to dates. Day.js has these in core, and `isSameOrBefore` and `isSameOrAfter` in plugins.

```ts
import { yuga as base } from "yugajs";
import { bounds } from "yugajs/addons";

const yuga = base.with(bounds);

const day = yuga.utc("2024-05-15 10:20");

day.startOf("month").toISOString(); // "2024-05-01T00:00:00.000Z"
day.endOf("day").toISOString(); // "2024-05-15T23:59:59.999Z"
day.isBefore("2024-06-01"); // true
day.isSame("2024-05-31", "month"); // true
```

Without it an instance can only be compared by `valueOf()`.

## Adds

### `startOf()` and `endOf()`

```ts nocheck
startOf(unit: Unit | "isoWeek"): Yuga
endOf(unit: Unit | "isoWeek"): Yuga
```

The start or end of a unit in the instance's time zone. The end is the start of the next unit minus 1 ms.

- `"week"` starts on the `weekStart` of the instance's locale (Sunday in `en`, Monday in `en-gb`). `"isoWeek"` always starts on Monday. For another first day, give the date [a week rule](/reference/addons/periods/#a-week-that-starts-on-wednesday), or [define the locale's `weekStart`](/guides/locales/#your-own-locale).
- Calendar units start at midnight on the wall clock. A midnight the time zone skips moves forward.
- `"hour"`, `"minute"` and `"second"` round the wall clock down and keep the instance's offset when it is valid: the repeated hour of a DST change starts at its own 01:00, the same as Moment.js.
- Milliseconds and no unit return the same moment. An unknown unit gives an invalid instance.

```ts
yuga.utc("2024-05-15 10:20").startOf("week").toISOString(); // "2024-05-12T00:00:00.000Z", Sunday
yuga.utc("2024-05-15 10:20").startOf("isoWeek").toISOString(); // "2024-05-13T00:00:00.000Z", Monday
```

### `isBefore()`, `isAfter()` and `isSame()`

```ts nocheck
isBefore(that: Parsable, unit?: Unit | "isoWeek"): boolean
isSameOrBefore(that: Parsable, unit?: Unit | "isoWeek"): boolean
isSame(that: Parsable, unit?: Unit | "isoWeek"): boolean
isSameOrAfter(that: Parsable, unit?: Unit | "isoWeek"): boolean
isAfter(that: Parsable, unit?: Unit | "isoWeek"): boolean
```

Compares the instance with a parsable. With a unit it compares by that unit, in the instance's time zone and locale: `isSame(x, "day")` is true when `x` is on the same day. An unknown unit makes every comparison `false`.

```ts
yuga("2024-05-13").isSame("2024-05-12", "week"); // true in en, the week starts on Sunday
yuga("2024-05-15").isSameOrAfter("2024-05-15", "day"); // true
```
