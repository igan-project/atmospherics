---
title: shift
description: Years, months, days and weeks that start somewhere other than the calendar's, for fiscal years, retail weeks and shifted business days. Replaces Moment.js's moment-fquarter.
---

Imported from `yugajs/plugin/shift`. Replaces Moment.js's `moment-fquarter`.

Fiscal and tax years, retail weeks, and business days that start at 06:00 all need the same thing: an instance whose periods start somewhere other than the calendar's. `yuga.shifted()` creates one, and `year()`, `quarter()`, `startOf()`, `add()`, `diff()` and the rest read the shifted periods.

Install [`weeks`](/reference/extensions/weeks/) and [`chronology`](/reference/extensions/chronology/) before `shift`. `shift` adds its own `w` and `ww` tokens and wraps `chronology(id)` and `locale()`, so installed after it, `weeks` would replace the shifted week tokens and `chronology` would give a shifted instance another calendar instead of an invalid one.

```ts nocheck
import { yuga } from "yugajs";
import { weeks } from "yugajs/extension/weeks";
import { chronology } from "yugajs/extension/chronology";
import { shift } from "yugajs/plugin/shift";

yuga.extend(weeks);
yuga.extend(chronology);
yuga.plug(shift);

yuga.shifted("2024-05-15", { year: "04-06" }).year(); // 2025
```

## Adds

### `yuga.shifted()`

```ts nocheck
yuga.shifted(input?: Parsable, shifts?: Shifts, options?: Options): Yuga
```

Creates an instance whose periods are shifted. `options` is the same as `yuga(input, options)`'s. Every shift is optional, and an omitted one is the calendar's boundary.

| Shift | Value | Meaning |
| --- | --- | --- |
| `year` | `"MM-DD"` | The first day of the year: `"04-06"` is the UK tax year, `"10-01"` the US federal fiscal year. |
| `month` | `yuga.DayOfMonth`, `1` to `31` | The day of the month a month starts on. |
| `day` | `"HH:mm"` or `"HH:mm:ss"` | The time of day a day starts at. |
| `week` | `yuga.Weekday`, `0` to `6` | The weekday a week starts on, `0` is Sunday. The locale's `weekStart` by default. |

A literal `month` out of 1 to 31 or `week` out of 0 to 6 is a type error, while any `number` still type-checks. An invalid shift is an invalid instance when it runs, see [The rules](#the-rules).

A shifted instance is a normal instance with the same API, so every method that takes a unit uses the shifted periods, and it keeps its shifts through `tz()`, `utc()` and `locale()`.

### `.unshift()`

```ts nocheck
instance.unshift(): Yuga
```

The same moment as an instance without shifts, itself when it has none.

## The UK tax year

The year starts on April 6th, and is named by the calendar year it ends in.

```ts nocheck
const tax = yuga.shifted("2024-05-15", { year: "04-06" }, { utc: true });

tax.year(); // 2025
tax.month(); // 1, the second month of the year (May 6th to June 5th)
tax.date(); // 10, counted from May 6th
tax.startOf("year").toISOString(); // "2024-04-06T00:00:00.000Z"
tax.endOf("year").toISOString(); // "2025-04-05T23:59:59.999Z"

yuga.shifted("2024-04-05", { year: "04-06" }).year(); // 2024
yuga.shifted("2024-04-06", { year: "04-06" }).year(); // 2025
```

## The US federal fiscal year

```ts nocheck
const fiscal = yuga.shifted("2024-11-20", { year: "10-01" }, { utc: true });

fiscal.year(); // 2025
fiscal.quarter(); // 1
fiscal.startOf("quarter").toISOString(); // "2024-10-01T00:00:00.000Z"
fiscal.add(1, "year").unshift().format("YYYY-MM-DD"); // "2025-11-20"
fiscal.format("[FY]YYYY [Q]Q"); // "FY2025 Q1"
fiscal.format("MMMM"); // "November"
```

## A day that starts at 06:00

Times before 06:00 belong to the previous day.

```ts nocheck
const shiftDay = yuga.shifted("2024-03-10T03:30:00", { day: "06:00" }, { utc: true });

shiftDay.date(); // 9
shiftDay.hour(); // 21, the hours since 06:00
shiftDay.startOf("day").toISOString(); // "2024-03-09T06:00:00.000Z"
shiftDay.format("YYYY-MM-DD HH:mm"); // "2024-03-09 21:30"
shiftDay.unshift().date(); // 10
```

A start that the time zone skips (a gap of a DST change) starts the day at the first moment after it.

## A week that starts on Wednesday

```ts nocheck
const retail = yuga.shifted("2024-05-16", { week: 3 });

retail.startOf("week").unshift().format("YYYY-MM-DD dddd"); // "2024-05-15 Wednesday"
retail.week(); // 21
retail.isoWeek(); // 20
```

## The rules

- A shifted year is named by the calendar year it ends in. The UK tax year that starts on 2024-04-06 is 2025, and `{ month: 11 }` alone makes January 20th 2024 part of the year 2025.
- An omitted `month` follows the `year` shift's day, so a year is always whole months. `{ year: "04-06" }` has months from the 6th to the 5th. A month shorter than `month` starts on its last day, and `"02-29"` starts on February 28th in common years.
- `month()` is the position in the shifted year (`0` for the first month), `date()` counts from the start of the shifted month and `hour()` from the start of the shifted day.
- `day()`, weekday names, `isoWeek()`, `isoWeekday()` and the `W` tokens follow the shifted day. The `week` shift only changes `startOf("week")`, `week()` and the `w` tokens.
- Names stay real: `MMMM` is the calendar month the shifted month starts in.
- Input and output are the real instant. `format()` without a template, `toString()`, `toISOString()`, `valueOf()`, `toDate()` and the Temporal methods give the real moment, while a template shows the shifted numbers. The input is the real moment too (`"2025-01-02"` is January 2nd), and the setters and `add` take shifted values.

```ts nocheck
const tax = yuga.shifted("2024-05-15", { year: "04-06" }, { utc: true });

tax.format(); // "2024-05-15T00:00:00Z"
tax.format("YYYY-MM-DD"); // "2025-02-10"
tax.unshift().format("YYYY-MM-DD"); // "2024-05-15"
```

Nothing throws. An unknown key (`{ quarter: 1 }`), an invalid shift (`year: "02-30"`, `month: 0`, `day: "25:00"`, a `week` that isn't 0 to 6, anything but an object) and an input in a non-ISO calendar are an invalid instance.

```ts nocheck
yuga.shifted("2024-01-20", { quarter: 1 }).isValid(); // false
yuga.shifted("2024-01-20", { year: "02-30" }).isValid(); // false
```

## Migrating from moment-fquarter

Create the instance with the year shift, then read its periods. The first month of the fiscal year becomes the `year` shift: a year that starts in October is `{ year: "10-01" }`. With `fiscal = yuga.shifted(date, { year: "10-01" })`:

| `moment-fquarter` | `shift` |
| --- | --- |
| `date.fquarter(10).quarter` | `fiscal.quarter()` |
| `date.fquarter(10).nextYear` | `fiscal.year()`, the calendar year it ends in |
| `date.fquarter(10).year` | `fiscal.startOf("year").unshift().year()`, the calendar year it starts in |
| `date.fquarter(10).start` and `.end` | `fiscal.startOf("quarter")` and `fiscal.endOf("quarter")`, `.unshift()` for plain instances |

```ts nocheck
const fiscal = yuga.shifted("2024-11-20", { year: "10-01" });

fiscal.quarter(); // 1
fiscal.year(); // 2025
fiscal.startOf("year").unshift().year(); // 2024
```
