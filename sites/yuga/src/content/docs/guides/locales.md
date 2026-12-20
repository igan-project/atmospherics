---
title: Locales
description: Every Intl locale, without locale files, and locales of your own.
---

Day.js ships a file for each locale. yuga builds a locale out of `Intl` the first time it's used, from any BCP 47 language tag, so there is nothing to import:

```ts
yuga("2024-05-15").locale("fr").format("dddd D MMMM"); // "mercredi 15 mai"
yuga("2024-05-15").locale("ru").format("D MMMM"); // "15 мая", the form used in a date
yuga("2024-05-15").locale("he").format("dddd"); // "יום רביעי"
```

A locale gives:

- the month and weekday names, long, short and minimal;
- the meridiem (`AM` / `PM`);
- the first day of the week, from `Intl.Locale#getWeekInfo` (see [Requirements](/start/install/#requirements));
- the first week of the year.

At most 512 locales are built out of `Intl`. A tag can come from user input, and every valid tag is a locale, so the list has a limit: a new tag past it is unknown, the same as an invalid one. Locales you register yourself aren't limited.

## The global locale

`yuga.locale(name)` sets the locale of every new instance and returns its name. `instance.locale(name)` returns a copy in another locale.

```ts
yuga.locale("de");
yuga("2024-05-15").format("dddd"); // "Mittwoch"
yuga.locale("en");
```

## Your own locale

Register a locale object under a name. With its own `weekStart` (0 is Sunday to 6) it doesn't need `getWeekInfo`. A `weekStart` out of 0 to 6, or a `yearStart` out of 1 to 7, is the default, Sunday and 1, and a literal out of range is a type error.

```ts
yuga.locale("en-work", {
  name: "en-work",
  months: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  weekdays: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
  weekStart: 1, // Monday.
  ordinal: (n) => `${n}.`,
});

yuga("2024-05-15").startOf("week").format("dddd Do"); // "Monday 13."
```

What an extension asks `Intl` for (localized templates, relative time, time ranges) is in the locale's name when `Intl` has data for it, and in English otherwise: a locale named `"custom"` gets English templates, not the host's language.

A language that writes a month differently inside a date, as Russian does (`15 мая` next to `май`), can give those names too: `$months` and `$monthsShort` are used when a template has a day before the month (`D MMMM`).

A partial object over a name changes only what it has. The locale of that name, registered or built from `Intl`, is the base, and its names stay as they were. Its `name` is ignored (the name is the key), only a plain object merges (a `Map`, a `Date` or a class instance registers nothing), and a non-configurable property copied from a frozen custom locale stays non-configurable. An object that throws registers nothing:

```ts nocheck
yuga.locale("fr", { weekStart: 0 });
yuga("2024-05-15").locale("fr").format("dddd"); // "mercredi"
```

## Localized formats

`L`, `LL`, `LT` and the other localized templates come with the `localized-format` extension, built from `Intl`:

```ts
import { localizedFormat } from "yugajs/extension/localized-format";

yuga.extend(localizedFormat);

yuga("2024-05-15").locale("de").format("LL"); // "15. Mai 2024"
yuga("2024-05-15").locale("ja").format("LL"); // "2024年5月15日"
```

## Calendars

A locale is a language, in the ISO calendar. The [`chronology`](/reference/extensions/chronology/) extension puts an instance in another calendar, and a tag that names one (`"fa-u-ca-persian"`) sets it. Changing the locale keeps the calendar:

```ts
import { chronology } from "yugajs/extension/chronology";

yuga.extend(chronology);

const day = yuga("2024-05-15").locale("fa-u-ca-persian");

day.format("D MMMM YYYY"); // "26 اردیبهشت 1403"
day.locale(); // "fa"
day.chronology(); // "persian"
day.locale("en").format("D MMMM YYYY"); // "26 Ordibehesht 1403"
```

## Differences from Day.js's locale files

Names come from `Intl`, so in a few locales they differ from Day.js's hand-written files: a different abbreviation, or a capital letter. The [Day.js parity](/about/dayjs-parity/#intl-versus-dayjss-locale-files) document lists every one tested.
