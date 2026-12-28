---
title: business-days
description: Working days and holidays, Moment.js's moment-business-days.
---

Imported from `yugajs/addons`. Adds methods to dates. Replaces Moment.js's `moment-business-days`, with the weekend of the locale instead of always Saturday and Sunday. It installs the [`bounds`](/reference/addons/bounds/) and [`locales`](/reference/addons/locales/) addons too.

```ts
import { yuga as base } from "yugajs";
import { businessDays, format } from "yugajs/addons";

const yuga = base.with(format, [businessDays, { holidays: ["2024-05-20"] }]);

yuga("2024-05-17").isBusinessDay(); // true
yuga("2024-05-18").isBusinessDay(); // false
yuga("2024-05-20").isHoliday(); // true
yuga("2024-05-17").businessAdd(1).format("YYYY-MM-DD"); // "2024-05-21", Monday is a holiday
yuga("2024-05-24").businessDiff("2024-05-15"); // 6
```

## Adds

### `isBusinessDay()` and `isHoliday()`

```ts nocheck
isBusinessDay(): boolean
isHoliday(): boolean
```

`isBusinessDay` checks that the instance's calendar day is a working day: its weekday is one of the working days and it isn't a holiday. `isHoliday` checks only the holidays, on a working weekday or not. Both are `false` when invalid.

### `businessAdd()` and `businessSubtract()`

```ts nocheck
businessAdd(n: number, unit?: Unit): Yuga
businessSubtract(n: number, unit?: Unit): Yuga
```

Moves by working days, keeping the wall clock. The result is the `n`th working day after (before, when negative) the instance's day, counted from a non-working day too: the first step goes to the next working day. `0` is the instance, any other count ends on a working day. Fractions are truncated.

```ts
yuga("2024-05-15").businessAdd(5).format("YYYY-MM-DD"); // "2024-05-23"
yuga("2024-05-21").businessSubtract(1).format("YYYY-MM-DD"); // "2024-05-17"
yuga("2024-05-18").businessAdd(0).format("YYYY-MM-DD"); // "2024-05-18"
yuga("2024-05-18").businessAdd(1).format("YYYY-MM-DD"); // "2024-05-21"
yuga("2024-05-15").businessAdd(2.7).format("YYYY-MM-DD"); // "2024-05-17"
```

Whole weeks are counted first, then the days left and the holidays, not a day at a time, so `businessAdd(250)` takes a few steps. Holidays given as a function are called for every working weekday in the range.

A unit other than `"day"` moves by that unit, counting only those that land on a working day:

```ts
yuga("2024-05-15").businessAdd(1, "week").format("YYYY-MM-DD"); // "2024-05-22"
```

Invalid stays invalid. Days are counted by weekday arithmetic, so a calendar day that a time zone skipped counts as a day. From a non-working day, a unit that keeps the weekday (`"week"`) never lands on a working day, and the result is invalid.

### `nextBusinessDay()` and `previousBusinessDay()`

```ts nocheck
nextBusinessDay(): Yuga
previousBusinessDay(): Yuga
```

`businessAdd(1)` and `businessAdd(-1)`.

```ts
yuga("2024-05-17").nextBusinessDay().format("YYYY-MM-DD"); // "2024-05-21"
yuga("2024-05-21").previousBusinessDay().format("YYYY-MM-DD"); // "2024-05-17"
```

### `businessDiff()`

```ts nocheck
businessDiff(that?: Parsable, float?: boolean): number
```

The working days between the instance and another one, not counting the end, signed like `diff` (positive when the instance is later). They are counted by calendar day in the instance's time zone, so Friday to Monday is 1 whatever the times of day. `NaN` when either is invalid.

```ts
yuga("2024-05-24").businessDiff("2024-05-15"); // 6
yuga("2024-05-15").businessDiff("2024-05-24"); // -6
```

With `float`, the times of day count, but only on a working day:

```ts
yuga("2024-05-27 06:00").businessDiff("2024-05-24 12:00", true); // 0.75
yuga("2024-05-24 12:00").businessDiff("2024-05-27 06:00", true); // -0.75
```

### `businessDaysIntoMonth()`

```ts nocheck
businessDaysIntoMonth(): number
```

The number of working days of the instance's month up to its day, itself included. A non-working day counts the days up to the one before. `NaN` when invalid.

```ts
yuga("2024-05-24").businessDaysIntoMonth(); // 17
yuga("2024-05-25").businessDaysIntoMonth(); // 17
```

### `monthBusinessDays()` and `monthBusinessWeeks()`

```ts nocheck
monthBusinessDays(): Yuga[]
monthBusinessWeeks(): Yuga[][]
```

The working days of the instance's month, each at the start of its day, and the same by the locale's weeks (its `weekStart`), the days of each week together. A week without working days isn't in it. Both are empty when invalid.

```ts
yuga("2024-05-15").monthBusinessDays().length; // 22
yuga("2024-05-15")
  .monthBusinessWeeks()
  .map((week) => week.map((day) => day.date()));
// [[1, 2, 3], [6, 7, 8, 9, 10], [13, 14, 15, 16, 17], [21, 22, 23, 24], [27, 28, 29, 30, 31]]
```

The example has 2024-05-20 as a holiday, so the week of the 20th starts on the 21st.

### Config

```ts
import { yuga as base } from "yugajs";
import { businessDays, format } from "yugajs/addons";

const yuga = base.with(format, [businessDays, { workingDays: [0, 1, 2, 3, 4], holidays: (day) => day.month() === 11 && day.date() === 25 }]);

yuga("2024-05-19").isBusinessDay(); // true, a Sunday
yuga("2024-12-25").isHoliday(); // true
yuga("2024-12-24").businessAdd(1).format("YYYY-MM-DD"); // "2024-12-26"
```

| Option | Type | Description |
| --- | --- | --- |
| `workingDays` | `number[]` (`yuga.Weekday[]` in `BusinessDaysConfig<yuga.Weekday>`) | The weekdays that are working days, 0 is Sunday. The locale's non-weekend days by default (`Intl.Locale#getWeekInfo()`): Monday to Friday in `en`, Sunday to Thursday in `he-IL`. A value that isn't a weekday (`-1`, `7`, `1.5`) is ignored. Without any working day nothing is a business day: `businessAdd` is invalid (but for 0) and the counts are 0. |
| `holidays` | `Parsable[]` or `(instance: Yuga) => boolean` | The days that are never working days, compared by calendar day in the time zone of the instance asked about. A list is read the same as `yuga(holiday)` and sorted once: a date (`"2024-12-25"`) is that calendar day, a `Date` or a number is its calendar day in the system's time zone. A function gets an instance at the wall clock of each day counted, for rules ("the fourth Thursday of November") or a library such as `date-holidays`. It is called for every day counted, so a span of more than 100,000 days (about 270 years) is `NaN`, an invalid instance for `businessAdd`. |

`BusinessDaysConfig<yuga.Weekday>` types `workingDays` as weekdays, a literal out of 0 to 6 is a type error there. `yuga.with([businessDays, config])` and a locale's `businessDays` aren't checked: `{ workingDays: [9] }` type-checks and the 9 is ignored when it runs.

### Locales

A locale's `businessDays` takes the same config and comes before the one given to `with`, like Moment.js's `updateLocale`. It is read on the first use of the locale and kept, so it isn't watched.

```ts
const israel = yuga.locale("he-IL");

israel("2024-05-17").isBusinessDay(); // false, a Friday
israel("2024-05-19").isBusinessDay(); // true, a Sunday
```

## Differences from `moment-business-days`

- `prevBusinessDay` is `previousBusinessDay`, the same as recurrence's `previous`. The Day.js codemod renames it.
- The weekend comes from the locale: `he-IL` and `ar-SA` have Friday and Saturday. Pass `workingDays` to choose.
- `businessAdd` truncates fractions, `moment-business-days` rounds them.
- `businessDiff` compares calendar days, `moment-business-days` compares the times of day too (Friday 12:00 to Monday 18:00 is 2 there, 1 here). Use `float` for the fraction.
- `monthBusinessWeeks` splits by the locale's week start, `moment-business-days` always splits at Friday and counts holidays as days.
- `holidays` can be a function, and a holiday is compared by calendar day in the instance's time zone.
