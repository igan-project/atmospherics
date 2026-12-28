---
title: parse-format
description: Guess the format of a date string, Moment.js's moment-parseformat.
---

Imported from `yugajs/addons`. Adds a function to `yuga`. Replaces Moment.js's `moment-parseformat`.

```ts
import { yuga as base } from "yugajs";
import { customParseFormat, format, parseFormat } from "yugajs/addons";

const yuga = base.with(customParseFormat, format, parseFormat);

yuga.parseFormat("Thursday, February 6th, 2014 9:20pm"); // "dddd, MMMM Do, YYYY h:mma"
yuga.parseFormat("2014-09-04T01:20:28+02:00"); // "YYYY-MM-DDTHH:mm:ssZ"
yuga.parseFormat("31/12/2013"); // "DD/MM/YYYY"
yuga.parseFormat("hello"); // null
```

## Adds

### `yuga.parseFormat()`

```ts nocheck
yuga.parseFormat(text: string | number, options?: ParseFormatOptions): string | null
```

Guesses the format of a date string. The format is made of `format` tokens, which [`custom-parse-format`](/reference/addons/custom-parse-format/) reads, so `yuga(text, format).format(format)` gives `text` back. A string with `Z` or an offset can differ: it's a moment, which `format` writes in the instance's time zone, with that zone's offset.

For example:

```ts
const text = "Thursday, February 6th, 2014 9:20pm";
const template = yuga.parseFormat(text); // "dddd, MMMM Do, YYYY h:mma"

if (template) {
  yuga(text, template).format(template) === text; // true
  yuga(text, template).format("YYYY-MM-DD HH:mm"); // "2014-02-06 21:20"
}
```

How it reads the string:

- Month, weekday and meridiem names are read in the locale (`options.locale`, the factory's by default), and its ordinals too (`6th`).
- A name from another language isn't known: it becomes literal text, and the format reads the string as a different date, strict parsing included. Give the locale.
- Numbers are guessed from their size and place: `"2014-09-04"` is `YYYY-MM-DD` and `"31/12/2013"` is `DD/MM/YYYY`.
- Dates that could be either order (`"03/04/2024"`) follow `options.preferredOrder`, the locale's order by default.
- Other words are literals in brackets, and a `T` between a date and a time stays as it is.
- A number of 10 or 13 digits is `X` or `x`, which [`advanced-format`](/reference/addons/advanced-format/) writes and `format` doesn't.
- A fraction of 1 or 2 digits is `S` or `SS`. `custom-parse-format` reads them, but `format` only writes `SSS`, so those strings don't round-trip.
- Leftover numbers after a date are the hour, minutes and seconds in turn: `14h30` is `H[h]mm`. A number after an explicit time (`10:20 30`) is the next clock field not yet placed (`ss`), or stays text when the hour, minute and second are all placed.

```ts
yuga.parseFormat("Thursday at 9:20pm"); // "dddd [at] h:mma"
yuga.parseFormat("14h30"); // "H[h]mm"
yuga.parseFormat("10:20 30"); // "H:mm ss"
yuga.parseFormat("1715768400"); // "X"
yuga.parseFormat("1715768400000"); // "x"
yuga.parseFormat("2024-05-15 10:20:30.5"); // "YYYY-MM-DD HH:mm:ss.S"
yuga.parseFormat("2024-05-15 10:20:30.123"); // "YYYY-MM-DD HH:mm:ss.SSS"
yuga.parseFormat(20240515); // "YYYYMMDD"
```

`null` when nothing in the string is date-like, and for anything that isn't a string or a number. It doesn't throw on a string or a number.

```ts
yuga.parseFormat("hello"); // null
yuga.parseFormat(""); // null
```

### Options

```ts
yuga.parseFormat("03/04/2024", { preferredOrder: "DMY" }); // "DD/MM/YYYY"
yuga.parseFormat("03/04/2024", { preferredOrder: "MDY" }); // "MM/DD/YYYY"
yuga.parseFormat("03/04/2024", { locale: "en-GB" }); // "DD/MM/YYYY"
yuga.parseFormat("jeudi 6 février 2014", { locale: "fr" }); // "dddd D MMMM YYYY"
```

```ts
yuga.parseFormat("4 März 2026"); // "M [März] YYYY", which reads as 1 April 2026
yuga.parseFormat("4 März 2026", { locale: "de" }); // "D MMMM YYYY"
```

| Option | Type | Description |
| --- | --- | --- |
| `preferredOrder` | `"MDY" \| "DMY" \| "YMD"` | How to read ambiguous numeric dates: the order of the day, month and year. The locale's own order by default (`Intl.DateTimeFormat#formatToParts`). Any other value is ignored, as if there was none. |
| `locale` | `string \| Locale` | The locale of the month, weekday and meridiem names: a registered locale or any BCP 47 tag. The factory's locale by default. |

## Differences from `moment-parseformat`

- The format is made of `format`'s tokens, so it parses the text back with `custom-parse-format`.
- Ambiguous numeric dates follow the locale's order (or `preferredOrder`), `moment-parseformat` always reads the US order. `yuga.parseFormat("03/04/2024")` is `"MM/DD/YYYY"` in `en` and `"DD/MM/YYYY"` with `{ locale: "en-GB" }`.
- Month, weekday and meridiem names and ordinals are read in any locale, not only English.
