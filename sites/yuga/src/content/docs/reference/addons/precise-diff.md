---
title: precise-diff
description: The difference between two instances in several units, Moment.js's moment-precise-range, and diff's exact option.
---

Imported from `yugajs/addons`. Adds methods to dates. Replaces Moment.js's `moment-precise-range-plugin`. It installs the [`duration`](/reference/addons/duration/) addon itself.

```ts
import { yuga as base } from "yugajs";
import { preciseDiff } from "yugajs/addons";

const yuga = base.with(preciseDiff);

const diff = yuga("2025-03-01").preciseDiff("2024-01-31");

diff.toISOString(); // "P1Y1M1D"
diff.years(); // 1
diff.months(); // 1
diff.days(); // 1
yuga.preciseDiff("2024-01-31", "2025-03-01"); // "1 year 1 month 1 day"
```

## Adds

### `preciseDiff()`

```ts nocheck
preciseDiff(other: Parsable, options?: PreciseDiffOptions): Duration
```

The difference from `other` as a duration of years, months, days and the time, which `diff` (one unit) and adding units up by hand (month ends, DST) get wrong. Temporal does the counting, so January 31 to March 1, 2025 is 1 month and 1 day.

It is signed like `diff`: positive when the instance is after `other`, negative when it is before.

```ts
yuga("2025-03-01").preciseDiff("2024-01-31").toISOString(); // "P1Y1M1D"
yuga("2024-01-31").preciseDiff("2025-03-01").toISOString(); // "-P1Y1M1D"
yuga("2024-01-01 10:00").preciseDiff("2025-03-04 12:30:15").toISOString(); // "-P1Y2M3DT2H30M15S"
```

Calendar units are measured on the wall clock in the instance's time zone (`other` is moved into it), from the earlier of the two. Time units are exact. A month end follows Temporal: January 31 plus 1 month is the last day of February, the same as `add`. The earlier instance plus the duration is the later, and `a.preciseDiff(b)` is `b.preciseDiff(a)` negated.

The duration is in the instance's locale, and `toLocaleString()` of the `duration-format` addon writes it.

#### Options

```ts
yuga("2025-03-04 12:30:15").preciseDiff("2024-01-01 10:00", { largest: "month" }).toISOString(); // "P14M3DT2H30M15S"
yuga("2025-03-04 12:30:15").preciseDiff("2024-01-01 10:00", { smallest: "day" }).toISOString(); // "P1Y2M3D"
yuga("2025-03-04 12:30:15")
  .preciseDiff("2024-01-01 10:00", { largest: "hour", smallest: "minute" })
  .toISOString(); // "PT10274H30M"
yuga("2024-01-01 10:00").preciseDiff("2024-01-01 12:30", { smallest: "hour" }).toISOString(); // "-PT2H"
yuga("2024-01-01 10:00").preciseDiff("2024-01-01 12:30", { smallest: "hour", roundingMode: "ceil" }).toISOString(); // "-PT2H"
yuga("2024-01-01 10:00").preciseDiff("2024-01-01 12:30", { smallest: "hour", roundingMode: "halfExpand" }).toISOString(); // "-PT3H"
```

| Option | Type | Description |
| --- | --- | --- |
| `largest` | `Unit` | The largest unit of the duration, `"year"` by default. Any spelling of a unit (`"M"`, `"months"`) but the quarter, which Temporal doesn't have. |
| `smallest` | `Unit` | The smallest unit, `"millisecond"` by default. The rest is rounded by `roundingMode`: `"day"` is for "1 year 2 months 3 days". |
| `roundingMode` | `string` | How the smallest unit is rounded, Temporal's rounding modes of the signed duration: `"ceil"`, `"floor"`, `"expand"`, `"trunc"` (the default, toward zero), `"halfCeil"`, `"halfFloor"`, `"halfExpand"`, `"halfTrunc"` and `"halfEven"`. `"ceil"` is toward the later of the two. |

`null` options are the defaults.

### `preciseDiff(other, true)`

```ts nocheck
preciseDiff(other: Parsable, object: true): PreciseDiffObject
```

moment-precise-range-plugin's object: the difference in years, months, days, hours, minutes and seconds (the rest is cut off), none of them negative, and whether the instance is after `other`.

```ts
yuga("2025-03-01").preciseDiff("2024-01-31", true);
// { years: 1, months: 1, days: 1, hours: 0, minutes: 0, seconds: 0, firstDateWasLater: true }

yuga("2024-01-31").preciseDiff("2025-03-01", true);
// { years: 1, months: 1, days: 1, hours: 0, minutes: 0, seconds: 0, firstDateWasLater: false }
```

The parts are measured from the earlier of the two, the same as the plugin, so they can differ from the duration's at a month end.

### `yuga.preciseDiff()`

```ts nocheck
yuga.preciseDiff(a: Parsable, b: Parsable): string
```

The difference between two parsables in words, the English strings of `moment.preciseDiff`: years down to seconds, the parts that are 0 left out, and `""` when they are all 0. The sign is dropped.

```ts
yuga.preciseDiff("2024-01-31", "2025-03-01"); // "1 year 1 month 1 day"
yuga.preciseDiff("2025-03-01", "2024-01-31"); // "1 year 1 month 1 day"
yuga.preciseDiff("2024-01-01", "2024-01-03"); // "2 days"
yuga.preciseDiff("2020-01-01 00:00:00", "2020-01-01 00:00:01"); // "1 second"
yuga.preciseDiff("2024-01-01", "2024-01-01"); // ""
```

For other locales, use `preciseDiff(...).toLocaleString()` of the `duration-format` addon.

### `diff()` with `exact`

```ts nocheck
diff(that?: Parsable, unit?: Unit, options?: boolean | DiffOptions): number
```

The addon adds the `exact` option to the [`diff`](/reference/addons/diff/) method it installs. Without this addon `exact` is ignored: `diff` gives the normal Day.js difference and doesn't throw. `yuga.DiffOptions.exact` is declared here.

| Option | Type | Description |
| --- | --- | --- |
| `exact` | `boolean` | Use Temporal's calendar arithmetic (`ZonedDateTime#until`, totaled in the unit) instead of Day.js's algorithm: January 31 to February 29 is exactly 1 month. `float` still keeps the fraction. |

```ts
yuga("2024-02-29").diff("2024-01-31", "month", { exact: true }); // 1
yuga("2024-02-29").diff("2024-01-31", "month", { float: true, exact: true });
```

## Invalid input

Input of the declared types doesn't throw. An invalid instance, an unknown unit (`"quarter"` is a type error), a smallest unit larger than the largest or an unknown rounding mode gives an invalid duration, which has `NaN` milliseconds and the ISO string `"P0D"`. Valid instances too, when Temporal can't count calendar units without leaving the range of dates (`largest: "hour"` or less always can). The object has `NaN` parts, and `yuga.preciseDiff` gives `""`.

```ts
yuga("x").preciseDiff("2024-01-01").asMilliseconds(); // NaN
yuga("2024-01-01").preciseDiff("2025-01-01", { largest: "day", smallest: "year" }).asMilliseconds(); // NaN
yuga("x").preciseDiff("2024-01-01", true).years; // NaN
yuga.preciseDiff("x", "2024-01-01"); // ""
```

## Differences from `moment-precise-range-plugin`

- `preciseDiff(other, true)` and `yuga.preciseDiff()` match the plugin in a zone without DST. Where the two dates have different offsets the plugin adds the difference and is an hour off, and yuga counts on the wall clock. The plugin also counts the days of the month before the later date where Temporal adds the months to the earlier date first. They differ in 58 of 300,000 random pairs, always when the earlier day of the month is past the end of a month in between.
- `preciseDiff(other, options?)` returns a signed duration with options for the largest and smallest unit and for rounding, which the plugin doesn't have.
- The words are English only, see `duration-format` for other locales.
