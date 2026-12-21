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

### `millisecond()`, `second()`, `minute()`, `hour()`, `day()`, `week()`, `date()`, `month()`, `quarter()` and `year()`

```ts nocheck
hour(value: number): Yuga
```

Each takes a value and returns a copy with the unit set. `week(value)` sets the ISO week of the year and keeps the day of the week. Values out of range carry over to the next unit, and setting a month clamps the day to the end of a shorter month. See [Get and set](/guides/get-and-set/).

### `set()`

```ts nocheck
set(unit: Unit, value: number): Yuga
```

The same as the unit's method: `set("hour", 9)` is `hour(9)`. An unknown unit, or a value that isn't a number, gives an invalid instance.

In the hour repeated when clocks go back, the instance keeps its offset when it is still valid for the new wall clock, the same as Temporal's `with`. Other wall clocks the zone repeats get the earlier offset, and a skipped one moves forward.
