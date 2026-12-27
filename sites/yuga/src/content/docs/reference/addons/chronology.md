---
title: chronology
description: Instances in the Hebrew, Islamic, Persian, Chinese, Japanese and every other calendar Temporal has.
---

Imported from `yugajs/addons`. Adds methods to dates. Puts an instance in another calendar, its chronology, with every method of an instance in that calendar's years, months and days. The tokens of Persian and Islamic calendar plugins (`jYYYY`, `iYYYY`) are the plain `YYYY` here. It installs the [`locales`](/reference/addons/locales/) and [`format`](/reference/addons/format/) addons too.

With `temporal-polyfill`, calendars other than ISO and Gregorian need `import "temporal-polyfill/full/global"` in place of `temporal-polyfill/global`.

```ts
import { yuga as base } from "yugajs";
import { bounds, chronology, customParseFormat } from "yugajs/addons";

const yuga = base.with(bounds, chronology, customParseFormat);

const day = yuga.tz("2024-05-15 10:20", "Asia/Jerusalem").chronology("hebrew");

day.format("D MMMM YYYY"); // "7 Iyar 5784"
day.year(); // 5784
day.startOf("month").format("D MMMM YYYY, HH:mm"); // "1 Iyar 5784, 00:00"
day.add(1, "month").format("D MMMM YYYY"); // "7 Sivan 5784"
day.locale("he").format("D MMMM YYYY"); // "7 אייר 5784", still Hebrew
yuga("2024-05-15").locale("fa-u-ca-persian").format("D MMMM YYYY"); // "26 اردیبهشت 1403"
```

The calendars are `Temporal`'s (for your own, such as a fiscal 4-4-5 calendar, see [`custom-chronology`](/reference/addons/custom-chronology/)): Persian, Islamic (`islamic-umalqura`, `islamic-civil`, `islamic-tbla`), Hebrew, Chinese, Dangi, Japanese, Buddhist, ROC, Coptic, Ethiopic and Indian, with no tables of their own. Most are computed by yuga rather than with a `Temporal` date on every call, which is faster. Where WebKit's `Temporal` disagrees with V8's and SpiderMonkey's (some Hebrew, Islamic and Persian years), yuga gives their dates in every browser.

## Adds

### `chronology()`

```ts nocheck
chronology(): Chronology
chronology(id: Chronology): Yuga
```

Gets the instance's calendar, `"iso8601"` by default, or returns the same moment in another one. Ids are `Temporal`'s, and its aliases are read too (`"islamicc"` is `"islamic-civil"`). An unknown id is ignored: the copy keeps the instance's calendar.

The calendar is apart from the locale. `locale("he")` changes the language and keeps the calendar, and `locale()` is the language only (`"he"`, never `"he-u-ca-hebrew"`).

### `monthCode()`

```ts nocheck
monthCode(): string
```

The code of the month, the same in every year: `"M05L"` is a leap month. `month()` is the position in the year, 0-based like core's, so Adar I is month 5 and Iyar month 8 in a Hebrew leap year.

```ts
yuga("2024-03-01").chronology("hebrew").monthCode(); // "M05L"
yuga("2024-03-01").chronology("hebrew").format("MMMM"); // "Adar I"
```

### `yuga.chronology()`

```ts nocheck
yuga.chronology(): Chronology
yuga.chronology(id: Chronology): Factory
```

With no argument it returns the factory's calendar, ISO by default. With an id it returns a new factory whose new instances are in that calendar, and leaves this one as it is. `yuga.locale(tag)` keeps the calendar, unless the tag names one: then the factory has both.

```ts
const persian = yuga.chronology("persian");

persian("2024-05-15").year(); // 1403
yuga.chronology(); // "iso8601"
```

### The `chronology` option

```ts
yuga("1403/02/26", { format: "YYYY/MM/DD", chronology: "persian" }); // 2024-05-15, read as a Persian date
```

The calendar of a new instance. Without it an instance is in the calendar of its locale's tag, then of the instance it's created from, then the factory's.

### Locale tags

A locale tag that names a calendar sets the chronology, for an instance, a factory's locale and the option: `locale("he-u-ca-hebrew")` is the language `"he"` in the Hebrew calendar. Other keys stay in the locale: `"de-u-nu-arab-ca-hebrew"` is `"de-u-nu-arab"`. Without the addon the calendar of a tag is ignored.

### `Chronology`

`yuga.Chronology` is the type of an id, the keys of `yuga.Chronologies`: `Intl`'s calendars and their aliases. An addon that adds calendars adds their ids to it:

```ts
declare module "yugajs" {
  namespace yuga {
    interface Chronologies {
      "my-calendar": true;
    }
  }
}
```

## In another calendar

These are the calendar's: `year()`, `month()`, `date()`, `daysInMonth()` and their setters, `add`, `subtract`, `startOf`, `endOf`, `isSame` and `diff` by day, week, month, quarter and year (a year of 13 months has four quarters too: the 10th month and later are the fourth, which ends with the year), `format` and parsing with [`custom-parse-format`](/reference/addons/custom-parse-format/). `MMM` and `MMMM` are `Intl`'s names of the calendar's months in the instance's locale, `N` and `NNNN` the era and `yyyy` the year of the era. [`day-of-year`](/reference/addons/day-of-year/) and [`is-leap-year`](/reference/addons/is-leap-year/) give the calendar's day of the year and leap year, installed before or after.

The 13th month of the Coptic and Ethiopic years has its name too:

```ts
yuga("2023-09-07").chronology("coptic").format("MMMM"); // "Nasie"
```

These stay ISO: the time and the day of the week, the weeks (`week()`, `isoWeek()`, `weekYear()`, the `w` and `W` tokens, the [`weeks`](/reference/addons/weeks/) addon), `toPlainDate()` ([`conversions`](/reference/addons/conversions/)), `toTemporal()`, `toString()`, `format()` without a template, and the dates of the `recurrence` addon.

- A parsed `YY` is a year of the ISO century: `"03"` is the year 2003 of the calendar. Use `YYYY`.
- Month names of another calendar aren't parsed (`"26 اردیبهشت 1403"`): use numbers.
- `set("date", …)` in the earliest month of the range is valid wherever the result is within the range, in every calendar.
- `diff(…, "year")` is the calendar's months over 12, and `{ exact: true }` (of `preciseDiff`) counts ISO months.
- At the ends of the range of dates (±8.64e15 ms) `Temporal` has no date past them, so an `add` or `startOf` that would leave it is invalid, in every calendar. Where `Intl` can't write a Chinese date there (V8's, at the last one), `MMM` and `MMMM` are the month's number and `N` and `NNNN` are empty.
- Not `calendar()`: that is the [`calendar`](/reference/addons/calendar/) addon's "Tomorrow at 2:05 PM". Both can be installed.
