---
title: periods
description: Years, months, days and weeks that start somewhere other than the calendar's, for fiscal years, retail weeks and business days. Replaces Moment.js's moment-fquarter.
---

Imported from `yugajs/addons`. Adds a function to `yuga` that makes dates with other periods. Replaces Moment.js's `moment-fquarter`. It installs the [`diff`](/reference/addons/diff/), [`format`](/reference/addons/format/) and [`setters`](/reference/addons/setters/) addons too.

Fiscal and tax years, retail weeks, and business days that start at 06:00 all need the same thing: an instance whose periods start somewhere other than the calendar's. `yuga.periods()` creates one, and `year()`, `quarter()`, `startOf()`, `add()`, `diff()` and the rest read its periods. It moves no date: it sets where periods start.

Install [`weeks`](/reference/addons/weeks/) and [`chronology`](/reference/addons/chronology/) before `periods`. `periods` adds its own `w` and `ww` tokens and wraps `chronology(id)` and `locale()`, so installed after it, `weeks` would replace its week tokens and `chronology` would give such an instance another calendar instead of an invalid one.

```ts
import { yuga as base } from "yugajs";
import { bounds, weeks, chronology, periods } from "yugajs/addons";

const yuga = base.with(bounds, weeks, chronology, periods);

yuga.periods("2024-05-15", { year: "04-06" }).year(); // 2025
```

## Adds

### `yuga.periods()`

```ts nocheck
yuga.periods(input?: Parsable, periods?: Periods, options?: Options): Yuga
```

Creates an instance whose periods start where you say. `options` is the same as `yuga(input, options)`'s. Every period is optional, and an omitted one is the calendar's boundary.

| Key | Value | Meaning |
| --- | --- | --- |
| `year` | `"MM-DD"` | The first day of the year: `"04-06"` is the UK tax year, `"10-01"` the US federal fiscal year. |
| `month` | `yuga.DayOfMonth`, `1` to `31` | The day of the month a month starts on. |
| `day` | `"HH:mm"` or `"HH:mm:ss"` | The time of day a day starts at. |
| `week` | `yuga.Weekday`, `0` to `6` | The weekday a week starts on, `0` is Sunday. The locale's `weekStart` by default. |

A literal `month` out of 1 to 31 or `week` out of 0 to 6 is a type error, while any `number` still type-checks. An invalid period is an invalid instance when it runs, see [The rules](#the-rules).

Such an instance is a normal instance with the same API, so every method that takes a unit uses its periods, and it keeps them through `tz()`, `utc()` and `locale()`.

### `.withoutPeriods()`

```ts nocheck
instance.withoutPeriods(): Yuga
```

The same moment as an instance without periods, itself when it has none.

## The UK tax year

The year starts on April 6th, and is named by the calendar year it ends in.

```ts
const tax = yuga.periods("2024-05-15", { year: "04-06" }, { utc: true });

tax.year(); // 2025
tax.month(); // 1, the second month of the year (May 6th to June 5th)
tax.date(); // 10, counted from May 6th
tax.startOf("year").toISOString(); // "2024-04-06T00:00:00.000Z"
tax.endOf("year").toISOString(); // "2025-04-05T23:59:59.999Z"

yuga.periods("2024-04-05", { year: "04-06" }).year(); // 2024
yuga.periods("2024-04-06", { year: "04-06" }).year(); // 2025
```

## The US federal fiscal year

```ts
const fiscal = yuga.periods("2024-11-20", { year: "10-01" }, { utc: true });

fiscal.year(); // 2025
fiscal.quarter(); // 1
fiscal.startOf("quarter").toISOString(); // "2024-10-01T00:00:00.000Z"
fiscal.add(1, "year").withoutPeriods().format("YYYY-MM-DD"); // "2025-11-20"
fiscal.format("[FY]YYYY [Q]Q"); // "FY2025 Q1"
fiscal.format("MMMM"); // "November"
```

## A day that starts at 06:00

Times before 06:00 belong to the previous day.

```ts
const night = yuga.periods("2024-03-10T03:30:00", { day: "06:00" }, { utc: true });

night.date(); // 9
night.hour(); // 21, the hours since 06:00
night.startOf("day").toISOString(); // "2024-03-09T06:00:00.000Z"
night.format("YYYY-MM-DD HH:mm"); // "2024-03-09 21:30"
night.withoutPeriods().date(); // 10
```

A start that the time zone skips (a gap of a DST change) starts the day at the first moment after it.

## A week that starts on Wednesday

```ts
const retail = yuga.periods("2024-05-16", { week: 3 });

retail.startOf("week").withoutPeriods().format("YYYY-MM-DD dddd"); // "2024-05-15 Wednesday"
retail.week(); // 21
retail.isoWeek(); // 20
```

## The rules

- A year is named by the calendar year it ends in. The UK tax year that starts on 2024-04-06 is 2025, and `{ month: 11 }` alone makes January 20th 2024 part of the year 2025.
- An omitted `month` follows the `year` key's day, so a year is always whole months. `{ year: "04-06" }` has months from the 6th to the 5th. A month shorter than `month` starts on its last day, and `"02-29"` starts on February 28th in common years.
- `month()` is the position in the year (`0` for the first month), `date()` counts from the start of the month and `hour()` from the start of the day.
- `day()`, weekday names, `isoWeek()`, `isoWeekday()` and the `W` tokens follow the day. The `week` key only changes `startOf("week")`, `week()` and the `w` tokens.
- Names stay real: `MMMM` is the calendar month the month starts in.
- Input and output are the real instant. `format()` without a template, `toString()`, `toISOString()`, `valueOf()`, `toDate()` and the Temporal methods give the real moment, while a template shows the numbers of the periods. The input is the real moment too (`"2025-01-02"` is January 2nd), and the setters and `add` take the values of the periods.

```ts
const tax = yuga.periods("2024-05-15", { year: "04-06" }, { utc: true });

tax.format(); // "2024-05-15T00:00:00Z"
tax.format("YYYY-MM-DD"); // "2025-02-10"
tax.withoutPeriods().format("YYYY-MM-DD"); // "2024-05-15"
```

Input of the declared types doesn't throw. An unknown key (`{ quarter: 1 }`), an invalid period (`year: "02-30"`, `month: 0`, `day: "25:00"`, a `week` that isn't 0 to 6) and an input in a non-ISO calendar are an invalid instance.

```ts
yuga.periods("2024-01-20", { year: "02-30" }).isValid(); // false
```

## Migrating from moment-fquarter

Create the instance with the year period, then read its periods. The first month of the fiscal year becomes the `year` key: a year that starts in October is `{ year: "10-01" }`. With `fiscal = yuga.periods(date, { year: "10-01" })`:

| `moment-fquarter` | `periods` |
| --- | --- |
| `date.fquarter(10).quarter` | `fiscal.quarter()` |
| `date.fquarter(10).nextYear` | `fiscal.year()`, the calendar year it ends in |
| `date.fquarter(10).year` | `fiscal.startOf("year").withoutPeriods().year()`, the calendar year it starts in |
| `date.fquarter(10).start` and `.end` | `fiscal.startOf("quarter")` and `fiscal.endOf("quarter")`, `.withoutPeriods()` for plain instances |

```ts
const fiscal = yuga.periods("2024-11-20", { year: "10-01" });

fiscal.quarter(); // 1
fiscal.year(); // 2025
fiscal.startOf("year").withoutPeriods().year(); // 2024
```
