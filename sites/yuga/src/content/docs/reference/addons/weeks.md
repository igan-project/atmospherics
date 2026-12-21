---
title: weeks
description: Weekdays, ISO weeks and week years, from Day.js's weekday, isoWeek, weekYear and isoWeeksInYear plugins.
---

Imported from `yugajs/addons`. Adds methods to dates. Replaces Day.js's `weekday`, `isoWeek`, `weekYear`, `isoWeeksInYear` and `weekOfYear` plugins. It is where `week()` and its setter live: core has no week of the year. It installs the [`format`](/reference/addons/format/) and [`setters`](/reference/addons/setters/) addons too.

```ts
import { yuga as base } from "yugajs";
import { weeks } from "yugajs/addons";

const yuga = base.with(weeks);

const day = yuga("2024-12-30");

day.isoWeekday(); // 1, Monday
day.week(); // 1, the ISO week
day.isoWeek(); // 1
day.isoWeekYear(); // 2025, the year the week belongs to
yuga("2024-05-15").locale("en-gb").weekday(); // 2, the third day of a Monday week
yuga("2024-05-15").isoWeekday(7); // 2024-05-19, the Sunday of the week
```

## Adds

### `weekday()`

```ts nocheck
weekday(): number
weekday(value: number): Yuga
```

The day of the week by the locale's first day: 0 is Sunday in `en` and Monday in `en-gb`. The setter moves within the week, like `day(value)`.

### `week()`

```ts nocheck
week(): number
week(value: number): Yuga
```

The ISO week of the year (weeks start on Monday, the first week has January 4th). The setter moves to that week and keeps the day of the week. It isn't Day.js's `weekOfYear` `week()`, which is the locale's week: `format("w")` is the locale's week, while `week()` stays the ISO week like `format("W")`. Core doesn't have it: without `weeks`, `get("week")` is `NaN` and `set("week", n)` is invalid.

### `isoWeekday()`

```ts nocheck
isoWeekday(): number
isoWeekday(value: number): Yuga
```

The ISO day of the week, Monday is 1 and Sunday 7. The setter moves within the Monday to Sunday week.

### `isoWeek()`

```ts nocheck
isoWeek(): number
isoWeek(value: number): Yuga
```

The ISO week of the year, an alias of `week()` for Day.js code.

### `isoWeekYear()` and `weekYear()`

```ts nocheck
isoWeekYear(): number
weekYear(): number
```

The year the week belongs to: December 30th 2024 is in a week of 2025. `isoWeekYear` is by ISO weeks, `weekYear` by the locale's first day of the week and first week of the year.

### `isoWeeksInYear()`

```ts nocheck
isoWeeksInYear(): 52 | 53
```

The number of ISO weeks in the year.

### Tokens

`w` and `ww` format the locale's week, and also parse with [`custom-parse-format`](/reference/addons/custom-parse-format/). `W` and `WW` format the ISO week.

When a date is parsed with a week that doesn't contain it, the date is invalid, where the week used to win: `"2024-05-15 21"` in `"YYYY-MM-DD ww"` is invalid, while `"2024-05-15 20"` is May 15th. A month with a week and no day reads the first day of that week that is in the month, and is invalid when the week has no day of the month: `"2024-01 02"` in `"YYYY-MM ww"` is January 7th, and `"2024-01 20"` is invalid.
