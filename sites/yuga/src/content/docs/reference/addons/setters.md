---
title: setters
description: set, and the setter form of the unit methods (hour(5)), from Day.js's core.
---

Imported from `yugajs/addons`. Adds methods to dates. Day.js has these in core. The [`inputs`](/reference/addons/inputs/) addon installs it, for the object form of `set`.

```ts
import { yuga as base } from "yugajs";
import { setters } from "yugajs/addons";

const yuga = base.with(setters);

yuga.utc("2024-05-15 10:20").hour(9).toISOString(); // "2024-05-15T09:20:00.000Z"
yuga.utc("2024-05-15 10:20").set("month", 0).toISOString(); // "2024-01-15T10:20:00.000Z"
yuga.utc("2024-01-31").month(1).toISOString(); // "2024-02-29T00:00:00.000Z"
```

Without it the unit methods only read: `hour()` takes no argument, and there is no `set`.

## Adds

### `millisecond()`, `second()`, `minute()`, `hour()`, `day()`, `date()`, `month()`, `quarter()` and `year()`

```ts nocheck
hour(value: number): Yuga
```

Each takes a value and returns a copy with the unit set. The week of the year's setter, `week(value)`, is in [`weeks`](/reference/addons/weeks/). Values out of range carry over to the next unit, and setting a month clamps the day to the end of a shorter month. See [Get and set](/guides/get-and-set/).

### `utcOffset()`

```ts nocheck
utcOffset(offset: number | string, keepLocalTime?: boolean): Yuga
```

The setter form of `utcOffset()`: the same moment in a fixed offset from UTC, which DST doesn't apply to. The offset is minutes (`-240`), hours when 16 or less in absolute value (`-4`), or a string (`"-04:00"`, `"+0530"`). `0` is `utc()`. With `keepLocalTime` the wall clock stays and the moment changes. An offset of a day or more, or `NaN`, is an invalid instance. The getter, `utcOffset()` without an argument, is in core, and without `setters` a call with an offset only reads it.

```ts
yuga("2024-05-15T10:00:00Z").utcOffset(-240).hour(); // 6
```

### `set()`

```ts nocheck
set(unit: Unit, value: number): Yuga
```

The same as the unit's method: `set("hour", 9)` is `hour(9)`. An unknown unit, or a value that isn't a number, gives an invalid instance.

In the hour repeated when clocks go back, the instance keeps its offset when it is still valid for the new wall clock, the same as Temporal's `with`. Other wall clocks the zone repeats get the earlier offset, and a skipped one moves forward.
