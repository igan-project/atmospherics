---
title: custom-chronology
description: Your own calendars, a fiscal 4-4-5 calendar or a historical one, as chronologies Temporal and Intl don't know.
---

Imported from `yugajs/addons`. Adds methods to dates. It registers calendars that `Temporal` and `Intl` don't know (a fiscal 4-4-5 calendar, a historical one) as chronologies of the [`chronology`](/reference/addons/chronology/) addon, which `with` installs for you when it is missing (and leaves as it is when it is installed). A registered id then works as a built-in one. It also installs the [`diff`](/reference/addons/diff/) and [`format`](/reference/addons/format/) addons.

A calendar is a few functions. This fiscal calendar has years of 52 weeks from Monday 2024-01-01, and months of 4, 4 and 5 weeks:

```ts
import { yuga as base } from "yugajs";
import { bounds, conversions, customChronology, type CustomChronology } from "yugajs/addons";

declare module "yugajs" {
  namespace yuga {
    interface Chronologies {
      "fiscal-445": true;
    }
  }
}

const DAY = 864e5;
const lengths = [28, 28, 35]; // the days of months 1, 2, 3, 4, 5, 6…
const dayOf = ({ year, month, day }: { year: number; month: number; day: number }) =>
  Date.UTC(year, month - 1, day) / DAY;
const isoDate = (days: number) => {
  const date = new Date(days * DAY);

  return { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate() };
};
const yearStart = (year: number) => dayOf({ year: 2024, month: 1, day: 1 }) + 364 * (year - 2024);
const monthStart = (year: number, month: number) => {
  let start = yearStart(year + Math.floor((month - 1) / 12));

  for (let index = 0; index < (((month - 1) % 12) + 12) % 12; index++) {
    start += lengths[index % 3]!;
  }

  return start;
};

const fiscal: CustomChronology = {
  fieldsOf(iso) {
    const days = dayOf(iso);
    let year = iso.year + 1;

    while (yearStart(year) > days) year--;

    let month = 1;
    let start = yearStart(year);

    while (start + lengths[(month - 1) % 3]! <= days) {
      start += lengths[(month - 1) % 3]!;
      month++;
    }

    return { year, month, day: days - start + 1 };
  },
  isoOf: ({ year, month, day }) => isoDate(monthStart(year, month) + day - 1),
  addMonths({ year, month, day }, months) {
    const total = year * 12 + (month - 1) + months;
    const next = Math.floor(total / 12);
    const nextMonth = total - next * 12 + 1;

    return { year: next, month: nextMonth, day: Math.min(day, lengths[(nextMonth - 1) % 3]!) };
  },
  daysInMonth: (_year, month) => lengths[(month - 1) % 3]!,
  monthsInYear: () => 12,
  names: () => ({ months: Array.from({ length: 12 }, (_, index) => `P${index + 1}`) }),
};

const yuga = base.with(bounds, conversions, customChronology);

yuga.define({ calendars: { "fiscal-445": fiscal } });

const day = yuga("2024-08-12").chronology("fiscal-445");

day.year(); // 2024
day.month(); // 7, 0-based like core's: the 8th period
day.date(); // 15
day.format("D MMMM YYYY"); // "15 P8 2024"
day.daysInMonth(); // 28
day.startOf("month").toPlainDate()?.toString(); // "2024-07-29"
day.add(1, "month").toPlainDate()?.toString(); // "2024-09-09"
yuga("2024-02-01", { chronology: "fiscal-445" }).format("D MMMM YYYY"); // "4 P2 2024", read as a fiscal date
```

The calendar is simplified for the example: it has no 53rd week, so a real one needs a rule for the years that have it in `yearStart` and `lengths`.

## Adds

### `yuga.define({ calendars })`

```ts nocheck
yuga.define({ calendars: Record<string, CustomChronology> })
```

The calendars by id, lowercase, defined for every factory. A registered id replaces a built-in calendar of the same id (`"persian"`, `"coptic"`), except `"gregory"` and `"iso8601"`, which are refused. So is a calendar that lacks one of the functions `fieldsOf`, `isoOf`, `addMonths`, `daysInMonth` and `monthsInYear`: its id is unknown, as any unknown id of `chronology()`. A factory without this addon ignores `calendars`.

`chronology` is a dependency of this addon, so it is always there, with the config it already had.

### `CustomChronology`

```ts nocheck
interface CustomChronology {
  fieldsOf(iso: CustomChronologyDate): CustomChronologyFields;
  isoOf(date: CustomChronologyDate): CustomChronologyDate;
  addMonths(date: CustomChronologyDate, months: number): CustomChronologyDate;
  daysInMonth(year: number, month: number): number;
  monthsInYear(year: number): number;
  inLeapYear?(year: number): boolean;
  names?(locale: string): CustomChronologyNames;
}
```

A date is `{ year, month, day }` with the month and the day from 1. Every function is called with whole numbers only, and must not depend on the time zone or the time of day: dates are the calendar's days.

| Function | Returns |
| --- | --- |
| `fieldsOf(iso)` | The calendar's date of an ISO date (the proleptic Gregorian one), with optional `era`, `eraYear` and `monthCode`. |
| `isoOf(date)` | The ISO date of a date in the calendar. A month or a day past the end carries over to the next year or month, and one before the start to the previous: `set` and parsing with a `chronology` rely on it. |
| `addMonths(date, months)` | The date `months` months after another, or before it when negative. The day is kept when the new month has it and is the month's last day otherwise, the clamping of `add`. |
| `daysInMonth(year, month)` | The days in a month of a year. |
| `monthsInYear(year)` | The months in a year. |
| `inLeapYear(year)` | Whether a year is a leap year, for `isLeapYear()`. Without it the calendar has no leap years and `isLeapYear()` is `false`. |
| `names(locale)` | `{ months, monthsShort?, eras? }` in a locale's name (`"en"`), for the tokens `MMMM`, `MMM`, `N` and `NNNN`. A month is its number when there are none. |

`fieldsOf` can return `era` (a code, the key of `names().eras`), `eraYear` (the `yyyy` token) and `monthCode` (`"M01"`, the same in every year, for `monthCode()`). `add` of years keeps the month by its code, and a month the year lacks is its base month (`"M05L"` is `"M05"`). Without a code, it keeps the month's position.

### Where it works

A registered id is a chronology: `chronology(id)`, `yuga.chronology(id)` and the `chronology` option of a config read it, and `format`, `add`, `startOf`, `endOf`, `diff`, `set`, `daysInMonth()`, `monthCode()`, [`dayOfYear()`](/reference/addons/day-of-year/) and [`isLeapYear()`](/reference/addons/is-leap-year/) work in it. Month names aren't parsed in another calendar, use numbers.

To type the ids, add them to `yuga.Chronologies` by declaration merging, as the example does. Under the hood the chronology addon finds your calendars through two hooks of `yuga.$.calendar`: `known`, whether a calendar id is valid although `Intl` doesn't know it, and `names`, the name of an instance's month or era.

### Errors reach you

A calendar function that returns something that isn't a date (a month that isn't a whole number) makes the instance invalid (`"Invalid Date"`, `NaN` getters). A calendar function is your own code, so if it throws, the error reaches the caller of the method that used it, unchanged. A calendar id that isn't registered or known to `Intl` is an invalid instance (`"Invalid Date"`, `NaN` getters), and doesn't throw.
