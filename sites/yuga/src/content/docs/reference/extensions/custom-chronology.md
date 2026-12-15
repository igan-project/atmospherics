---
title: custom-chronology
description: Register calendars Temporal and Intl don't know, such as a fiscal 4-4-5 calendar, and use them like the built-in chronologies.
---

Imported from `yugajs/extension/custom-chronology`. Registers calendars that `Temporal` and `Intl` don't know: a fiscal 4-4-5 calendar, the Jalali calendar of `jalali-plugin-dayjs`, a historical or lunisolar one. A registered calendar works like a built-in one with [`chronology()`](/reference/extensions/chronology/). Install `chronology` first: without it, this extension does nothing and isn't installed, so extend it again once `chronology` is.

```ts nocheck
import { chronology } from "yugajs/extension/chronology";
import { customChronology } from "yugajs/extension/custom-chronology";

yuga.extend(chronology);
yuga.extend(customChronology, {
  calendars: { "fiscal-445": { fieldsOf, isoOf, addMonths, daysInMonth, monthsInYear, names } },
});

const day = yuga("2024-08-12").chronology("fiscal-445");

day.format("YYYY-MM-DD MMMM"); // "2024-08-15 Period 8"
day.add(1, "month").format("YYYY-MM-DD"); // "2024-09-15"
day.endOf("month").format("YYYY-MM-DD"); // "2024-08-28"
```

## Options

### `calendars`

```ts nocheck
calendars: Record<string, Calendar>;
```

The calendars by id. A calendar missing one of `fieldsOf`, `isoOf`, `addMonths`, `daysInMonth` and `monthsInYear` isn't registered: its id is unknown, and `chronology(id)` ignores it like any unknown id. A registered id replaces a built-in calendar with the same id (`persian`, `coptic`…), except `gregory` and `iso8601` in any casing: they are the ISO calendar the others are read from, so they are refused like any calendar that can't be registered.

## A calendar

Dates are plain objects with a `year`, a `month` from 1 and a `day` from 1. Every function gets whole numbers and doesn't depend on the time zone or the time of day: the time is the same in every calendar.

| Function | Returns |
| --- | --- |
| `fieldsOf(iso)` | The calendar's `{ year, month, day }` of an ISO date, with an optional `era` (a code, the key of `names().eras`), `eraYear` and `monthCode`. |
| `isoOf(date)` | The ISO `{ year, month, day }` of a date in the calendar. A month or a day past the end carries over (month 13 of a 12-month year is the next year's first), and one before the start carries back. `set` and parsing rely on it. |
| `addMonths(date, months)` | The date `months` months later (or earlier), its day clamped to the last day of the new month. |
| `daysInMonth(year, month)` | The days in a month. |
| `monthsInYear(year)` | The months in a year. |
| `inLeapYear(year)` | Optional, for `isLeapYear()`. Without it the calendar has no leap years and `isLeapYear()` is `false`: supply it for a calendar that has them. |
| `names(locale)` | Optional: `{ months, monthsShort?, eras? }`, the names for `MMMM`, `MMM`, `N` and `NNNN` in a locale (`"en"`). A month without a name is its number, an era without one is empty. |

```ts nocheck
const fiscal = {
  // 12 months of 4, 4 and 5 weeks (28, 28 and 35 days) from 2024-01-01, 52 weeks a year
  fieldsOf: ({ year, month, day }) => {/* the fiscal date of an ISO date */},
  isoOf: ({ year, month, day }) => {/* the ISO date, carrying months and days past the end */},
  addMonths: ({ year, month, day }, months) => {/* the date, the day clamped */},
  daysInMonth: (year, month) => [28, 28, 35][(month - 1) % 3],
  monthsInYear: () => 12,
  names: () => ({ months: Array.from({ length: 12 }, (_, at) => `Period ${at + 1}`) }),
};
```

## Types

A registered id joins `yuga.Chronology` the way any extension's calendar does, with declaration merging of `yuga.Chronologies`:

```ts
declare module "yugajs" {
  namespace yuga {
    interface Chronologies {
      "fiscal-445": true;
    }
  }
}
```

## What works

In a registered calendar `year()`, `month()`, `date()` and their setters, `daysInMonth()`, `monthCode()`, `add`, `subtract`, `startOf`, `endOf` by month, quarter (in a year whose months aren't a multiple of 3 the last quarter is partial and ends with the year) and year, `diff` in months and years (a year is the calendar's months, so a 10 or 13 month year counts as one), `format` (`MMMM`, `MMM`, `N`, `NNNN` and `yyyy` from the calendar's names, era and era year, a negative year with its sign first: `-0005`) and the parsing of numbers with [`custom-parse-format`](/reference/extensions/custom-parse-format/) (`yuga(text, { format, chronology })`) read the calendar. [`day-of-year`](/reference/extensions/day-of-year/) and [`is-leap-year`](/reference/extensions/is-leap-year/) do too. The time, the day of the week, the weeks and `toString()` stay ISO, as in every chronology. An [interval](/reference/plugins/interval/)'s `formatRange()` can't use `Intl` for a registered calendar (it doesn't know it): it writes both ends as `format("YYYY-MM-DD")` in the calendar's dates, whatever the options. Ids are case-insensitive: `chronology("FISCAL-445")` is `"fiscal-445"`, and an id that isn't a string is ignored.

## Never throws

- A calendar function that throws, or returns anything that isn't a date (a `NaN`, a month below 1), makes the instance invalid: `format` gives `"Invalid Date"`, getters give `NaN`, and nothing reaches the caller. A month code that isn't a string is none, and a year of more than 1000 months, or a span of years with one, is invalid (`NaN` for `diff`).
- A calendar missing a required function isn't registered. Neither are `gregory` and `iso8601`. Ids are read case-insensitively (`chronology("FISCAL-445")` finds `fiscal-445`).
- A calendar that throws in `names` gives the month's number and an empty era, never the names of another calendar.
- Month names of a registered calendar aren't parsed (a limit of `custom-parse-format` in every chronology): parse numbers.
