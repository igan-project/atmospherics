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

## A factory's locale

Factories are immutable, so nothing sets a locale globally. `yuga.locale(tag)` returns a new factory whose new instances are in that locale. It's synchronous. `yuga.locale()` returns the current tag, and `instance.locale(tag)` returns a copy in another locale.

```ts
const german = yuga.locale("de");

german("2024-05-15").format("dddd"); // "Mittwoch"
german.locale(); // "de"
yuga.locale(); // "en"
```

Export the factory your app uses, the same as one made by `with`. A factory made from it (`with`, `tz.default`, `chronology`) keeps its locale. An unknown locale returns a factory with the locale unchanged.

## Locale packs

Every language works without a pack: names and formats come from the engine's `Intl`. Engines don't always write the same text, mostly Safari and older ones. A language's pack writes CLDR's text for its names, formats, relative words, durations, date ranges and rule descriptions, so that browsers agree. A few date ranges still differ ([yuga#626](https://github.com/igan-project/yuga/issues/626)). Without a pack everything works too, with the engine's own text, except rule descriptions: `Intl` has no words for them, so a language other than English needs its [recurrence pack](/reference/addons/recurrence/#in-words).

For example, `format("LLLL")` of 15 May 2024 at 15:20 in Hindi, in Safari (WebKit 27):

| | Text |
| --- | --- |
| Without the pack | `बुधवार, 15 मई 2024, दोप॰ 3:20` |
| With `yugajs/locale/hi` | `बुधवार, 15 मई 2024 को 3:20 PM बजे` |

The app imports the packs it wants, one kind at a time, which is the smallest:

```ts
import { yuga as base } from "yugajs";
import { format } from "yugajs/addons";
import frRange from "yugajs/locale/range/fr"; // date ranges, the `interval` addon
import frRecurrence from "yugajs/locale/recurrence/fr"; // rule descriptions, `recurrence`

const yuga = base.with(format);

const french = yuga.locale("fr", [frRange, frRecurrence]);
```

A pack's address ends in the language's tag, such as `yugajs/locale/pt-BR` or `yugajs/locale/range/fr`; the tags are the files of the package's `dist/locale/` folder, and not every tag has every kind. There is no `en-US` pack. `en` is yuga's default English, with Day.js's formats (`L` is `03/01/2026`), and `en-US` is the engine's US English (`L` is `3/1/2026`, `LLL` has "at"): for that, use `yuga.locale("en-US")` with no pack.

### Several languages

A factory keeps the packs of earlier `locale` calls, so chain one call for each language. The last is the factory's language, and `date.locale(tag)` changes an existing date to any of them. A factory given a date keeps the date's language, so switch with `date.locale()`, not by passing the date to another factory:

```ts
import { yuga as base } from "yugajs";
import { localizedFormat } from "yugajs/addons";

const load = {
  de: () => import("yugajs/locale/de").then((module) => module.default),
  fr: () => import("yugajs/locale/fr").then((module) => module.default),
};
const yuga = base.with(localizedFormat);

// Load the languages this user needs.
const [dePack, frPack] = await Promise.all([load.de(), load.fr()]);
const german = yuga.locale(frPack).locale(dePack);

const date = german("2026-03-01");
date.format("LL"); // "1. März 2026"
date.locale("fr").format("LL"); // "1 mars 2026"
german.locale("fr")(date).locale(); // "de"
```

All the packs of a language add about 1.5 kB (brotli) to the bundle, from 0.2 kB to 2.8 kB for Arabic. One kind is less.

esbuild writes non-Latin text as escapes by default, which makes a pack bigger: set `charset: "utf8"`.

The kinds are `words` (names, formats and relative words), `duration`, `range` and `recurrence`. A language has a pack of a kind only where there is something to add, so neither French (`fr`) nor German (`de`) has a `words` pack. A pack for an addon the factory doesn't have is ignored.

`yugajs/locale/<tag>` holds every kind of a language:

```ts
import { yuga as base } from "yugajs";
import { format } from "yugajs/addons";
import fr from "yugajs/locale/fr";

const yuga = base.with(format);

yuga.locale(fr)("2024-05-15").format("dddd"); // "mercredi"
```

To load a language only when it's needed, import it at your app's own split point. The module works as it is:

```ts
const french = yuga.locale(await import("yugajs/locale/fr"));
```

A factory keeps the packs it was given, and instances use the packs of their factory. After `yuga.locale(fr)`, `.locale("en").locale("fr")` prints the French pack's text again.

In development, `instance.locale(tag)` warns once when the language has packs and the factory has none of them, and names the import:

```text
yugajs: this factory has no packs for "fr", its text is the engine's. Import the packs of yugajs/locale/fr and pass them to yuga.locale(pack).
```

A pack also serves the regions that write what it does: `pt-PT`'s names are `pt-AO`'s, and `en-001`'s are `en-AU`'s. Some regions have packs of their own (`de-AT`). Any other, such as `de-LI`, doesn't use the language's pack by itself: pass the pack with the tag.

```ts
import { yuga as base } from "yugajs";
import { format } from "yugajs/addons";
import deRange from "yugajs/locale/range/de";

const yuga = base.with(format);

const liechtenstein = yuga.locale("de-LI", [deRange]);
```

## Your own locale

`yuga.define({ locales })` is the one way to add a locale of your own. It registers it under a name for every factory, and returns nothing. With its own `weekStart` (0 is Sunday to 6) a locale doesn't need `getWeekInfo`. A `weekStart` out of 0 to 6, or a `yearStart` out of 1 to 7, is the default, Sunday and 1, and a literal out of range is a type error.

```ts
yuga.define({
  locales: {
    "en-work": {
      name: "en-work",
      months: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
      weekdays: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      weekStart: 1, // Monday.
      ordinal: (n) => `${n}.`,
    },
  },
});

yuga.locale("en-work")("2024-05-15").startOf("week").format("dddd Do"); // "Monday 13."
```

A partial object is merged over the locale of its name, the registered one or the one built from `Intl`:

```ts
yuga.define({ locales: { "en-gb": { weekStart: 0 } } });

yuga("2024-05-15").locale("en-gb").startOf("week").format("dddd"); // "Sunday"
```

Define your names before you first use the language with a pack: a factory that has read a name keeps what it read ([yuga#604](https://github.com/igan-project/yuga/issues/604)).

A partial object under a new name is merged over the locale `Intl` builds for it, and over English when `Intl` has no data for the name. `Intl` does read `en-work`, as English (`Work` is a script subtag). Its locale has `$months` and `$monthsShort`, the names for a date with a day before the month, so to change the months of such a date give those too:

```ts
import { yuga as base } from "yugajs";
import { format } from "yugajs/addons";

const yuga = base.with(format);
const monthsShort = ["Ja", "Fe", "Mr", "Ap", "My", "Jn", "Jl", "Au", "Se", "Oc", "No", "De"];

yuga.define({ locales: { "en-short": { monthsShort } } });
yuga("2026-03-04").locale("en-short").format("MMM"); // "Mr"
yuga("2026-03-04").locale("en-short").format("D MMM"); // "4 Mar"

yuga.define({ locales: { "en-tiny": { monthsShort, $monthsShort: monthsShort } } });
yuga("2026-03-04").locale("en-tiny").format("D MMM"); // "4 Mr"
```

### Ordinals (`Do`)

`Intl` has no ordinals and the packs don't add them: without a definition `Do` is `1st` in English and the plain number elsewhere. A locale you define by a tag adds them to that tag only: `fr` doesn't give them to `fr-CA`, define each tag you use:

```ts
import { yuga as base } from "yugajs";
import { advancedFormat, format } from "yugajs/addons";

const yuga = base.with(format, advancedFormat);

yuga.define({
  locales: {
    fr: { ordinal: (n) => (n === 1 ? "1er" : `${n}`) },
    de: { ordinal: (n) => `${n}.` },
  },
});

yuga("2026-03-01").locale("fr").format("Do MMMM"); // "1er mars"
yuga("2026-03-01").locale("de").format("Do MMMM"); // "1. März"
```

`date.locale()` takes a name only, not an object.

What an addon asks `Intl` for (localized templates, relative time, time ranges) is in the locale's name when `Intl` has data for it, and in English otherwise: a locale named `"custom"` gets English templates, not the host's language.

A language that writes a month differently inside a date, as Russian does (`15 мая` next to `май`), can give those names too: `$months` and `$monthsShort` are used when a template has a day before the month (`D MMMM`).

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

Past it, a new tag is unknown, the same as an invalid one: `yuga.locale(tag)` keeps the factory's locale, and `instance.locale(tag)` keeps the instance's. Locales you register yourself aren't counted or limited, and a locale already built always resolves.

In development builds, the first tag refused logs a `console.warn`, once per process. A development build is one where your bundler or runtime sets `process.env.NODE_ENV` to anything but `"production"`; a plain `<script>` without a bundler has no such variable and doesn't warn. The tag is shown lowercased, as yuga reads it:

```text
yugajs: 512 locales were already built out of Intl, so "xx-yy" is unknown and the locale stays as it was. Register the locales you need with yuga.define({ locales: { [name]: object } }).
```

Production bundles drop the warning, and it has no option to turn it off. To fix it, register the locales you need with `yuga.define` (see [Your own locale](#your-own-locale)), or validate the tags from users against a list you support before you pass them in.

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
