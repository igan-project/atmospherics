---
title: Locales
description: Every Intl locale, without locale files, and locales of your own.
---

Day.js ships a file for each locale. yuga builds a locale out of `Intl` the first time it's used, from any BCP 47 language tag, so there is nothing to import. Locales are the [`locales`](/reference/addons/locales/) addon, which `format` installs. Without it, every instance is English and there is no `yuga.locale`.

```ts
import { yuga as base } from "yugajs";
import { bounds, format, locales } from "yugajs/addons";

const yuga = base.with(locales, format, bounds);

yuga("2024-05-15").locale("fr").format("dddd D MMMM"); // "mercredi 15 mai"
yuga("2024-05-15").locale("ru").format("D MMMM"); // "15 мая", the form used in a date
yuga("2024-05-15").locale("he").format("dddd"); // "יום רביעי"
```

A locale gives:

- the month and weekday names, long, short and minimal;
- the meridiem (`AM` / `PM`);
- the first day of the week, from `Intl.Locale#getWeekInfo` (see [Requirements](/start/install/#requirements));
- the first week of the year.

## The global locale

`yuga.locale(name)` sets the locale of every new instance and returns its name. `instance.locale(name)` returns a copy in another locale.

With [factories made by `with`](/start/addons/#with), the global locale is each factory's own: a new factory starts with its parent's and then they are independent, so `child.locale("fr")` doesn't change the parent. The registered locales, including what `updateLocale` changes, are shared by every factory.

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

What an addon asks `Intl` for (localized templates, relative time, time ranges) is in the locale's name when `Intl` has data for it, and in English otherwise: a locale named `"custom"` gets English templates, not the host's language.

A language that writes a month differently inside a date, as Russian does (`15 мая` next to `май`), can give those names too: `$months` and `$monthsShort` are used when a template has a day before the month (`D MMMM`).

A partial object over a name changes only what it has. The locale of that name, registered or built from `Intl`, is the base, and its names stay as they were. Its `name` is ignored (the name is the key), only a plain object merges (a `Map`, a `Date` or a class instance registers nothing), and a non-configurable property copied from a frozen custom locale stays non-configurable. An object that throws registers nothing:

```ts nocheck
yuga.locale("fr", { weekStart: 0 });
yuga("2024-05-15").locale("fr").format("dddd"); // "mercredi"
```

## Localized formats

`L`, `LL`, `LT` and the other localized templates come with the `localized-format` addon, built from `Intl`:

```ts
import { yuga as base } from "yugajs";
import { localizedFormat } from "yugajs/addons";

const yuga = base.with(localizedFormat);

yuga("2024-05-15").locale("de").format("LL"); // "15. Mai 2024"
yuga("2024-05-15").locale("ja").format("LL"); // "2024年5月15日"
```

## The limit of 512

At most 512 locales are built out of `Intl` per page or process. A tag can come from user input, and every valid tag is a locale, so without a limit a stream of tags would use memory without end.

Past it, a new tag is unknown, the same as an invalid one: `yuga.locale(tag)` keeps the current global locale, and `instance.locale(tag)` keeps the instance's. Locales you register yourself aren't counted or limited, and a locale already built always resolves.

In development builds, the first tag refused logs a `console.warn`, once per process. A development build is one where your bundler or runtime sets `process.env.NODE_ENV` to anything but `"production"`; a plain `<script>` without a bundler has no such variable and doesn't warn. The tag is shown lowercased, as yuga reads it:

```text
yugajs: 512 locales were already built out of Intl, so "xx-yy" is unknown and the locale stays as it was. Register the locales you need with yuga.locale(name, object).
```

Production bundles drop the warning, and it has no option to turn it off. To fix it, register the locales you need with an object (see [Your own locale](#your-own-locale)), or validate the tags from users against a list you support before you pass them in.

## Calendars

A locale is a language, in the ISO calendar. The [`chronology`](/reference/addons/chronology/) addon puts an instance in another calendar, and a tag that names one (`"fa-u-ca-persian"`) sets it. Changing the locale keeps the calendar:

```ts
import { yuga as base } from "yugajs";
import { chronology } from "yugajs/addons";

const yuga = base.with(chronology);

const day = yuga("2024-05-15").locale("fa-u-ca-persian");

day.format("D MMMM YYYY"); // "26 اردیبهشت 1403"
day.locale(); // "fa"
day.chronology(); // "persian"
day.locale("en").format("D MMMM YYYY"); // "26 Ordibehesht 1403"
```

## Differences from Day.js's locale files

Names come from `Intl`, so in a few locales they differ from Day.js's hand-written files: a different abbreviation, or a capital letter. The [Day.js parity](/about/dayjs-parity/#intl-versus-dayjss-locale-files) document lists every one tested.
