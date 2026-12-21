---
title: Get and set
description: Read a unit of an instance and get a copy with a unit changed.
---

Each unit is a method of core that reads it. With the [`setters`](/reference/addons/setters/) addon it also takes a value and returns a copy with that unit set. `get` and `set` by name are the addons [`get`](/reference/addons/get/) and `setters`.

```ts
import { yuga as base } from "yugajs";
import { get, setters, weeks } from "yugajs/addons";

const yuga = base.with(get, setters, weeks);

const day = yuga("2024-05-15 10:20");

day.year(); // 2024
day.month(); // 4, months count from 0
day.date(); // 15, the day of the month
day.day(); // 3, the day of the week (0 is Sunday)
day.hour(); // 10
day.minute(); // 20
day.second(); // 0
day.millisecond(); // 0
day.quarter(); // 2
day.week(); // 20, the ISO week, needs `weeks`
```

`get` and `set` take the unit by name, in any of Day.js's spellings (`"month"`, `"months"`, `"M"`):

```ts
yuga("2024-05-15").get("quarter"); // 2
yuga("2024-05-15").set("month", 0); // 2024-01-15
```

## Setting overflows the way Day.js does

Setting a month keeps the day where it can and clamps it at the end of a shorter month:

```ts
yuga("2024-01-31").month(1).date(); // 29
```

Other units roll over into the next one, so `date(32)` in May is the 1st of June, and `hour(-1)` is 23:00 the day before.

Setting a unit is an operation on the wall clock in the instance's time zone. In the hour repeated when clocks go back, yuga keeps the offset the instance had when it's still valid, the same as Temporal's `with`.

## More units

- `daysInMonth()` is the number of days in the instance's month.
- The `weeks` addon adds the week of the year, `week()` (ISO) and its setter, the locale's week (`weekday`, `weekYear`) and the ISO week year. Core has no week of the year: without `weeks`, `get("week")` is `NaN`.
- `day-of-year` and `is-leap-year` add what their names say.
- Without `setters`, `hour()` and the other unit methods only read, and there is no `set`. `inputs` installs `setters` for the object form of `set`.
- There are no plural getters and setters (Day.js's `pluralGetSet` plugin is gone): use `minute()`, not `minutes()`.
