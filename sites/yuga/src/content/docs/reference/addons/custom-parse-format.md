---
title: custom-parse-format
description: Parse strings in a format, Day.js's customParseFormat plugin.
---

Imported from `yugajs/addons`. Adds methods to dates. Replaces Day.js's `customParseFormat` plugin. It installs the [`format`](/reference/addons/format/) addon too.

```ts
import { yuga as base } from "yugajs";
import { customParseFormat } from "yugajs/addons";

const yuga = base.with(customParseFormat);

yuga("15/05/2024 10:20", "DD/MM/YYYY HH:mm"); // 2024-05-15 10:20
yuga("15 mai 2024", "D MMMM YYYY", "fr"); // 2024-05-15, in French
yuga("2024-05-15", ["DD/MM/YYYY", "YYYY-MM-DD"]); // The first format that parses
yuga("2024-02-30", "YYYY-MM-DD", true).isValid(); // false, strict
yuga.tz("15/05/2024 10:20", "DD/MM/YYYY HH:mm", "Asia/Tokyo").toISOString(); // "2024-05-15T01:20:00.000Z"
```

## Adds

### `yuga(string, format, locale?, strict?)`

```ts nocheck
yuga(parsable: Parsable, format: string | string[], locale?: string, strict?: boolean): Yuga
yuga(parsable: Parsable, format: string | string[], strict: boolean): Yuga
yuga.utc(parsable: Parsable, format: string | string[], locale?: string, strict?: boolean): Yuga
yuga.tz(parsable: Parsable, format: string, zone: string): Yuga
```

Reads a string in a format. With a list of formats, the first that parses wins. With a locale, month, weekday and meridiem names are read in it, case-insensitively, and the instance is in that locale.

Without the addon a string with a format is invalid.

### Tokens

`Y YYYY YY M MM MMM MMMM D DD Do d dd ddd dddd H HH h hh m mm s ss S SS SSS A a Q Z ZZ X x`. Text in brackets is literal. [`weeks`](/reference/addons/weeks/) adds `w` and `ww`, and [`localized-format`](/reference/addons/localized-format/) adds `L`, `LT` and the others, installed before or after.

- Missing fields default as in Day.js: the current year, the 1st of the month, midnight.
- A month or day of 0 (`2024-00-10`) is the first, as in Day.js. Strict parsing rejects it.
- A string that doesn't match is invalid, and so is an unknown month or weekday name. Text after the end of the format is ignored, the same as Day.js: `"2024-05-13 Monday morning"` in `"YYYY-MM-DD dddd"` is May 13th.
- `A` reads the uppercase meridiem the locale writes and `a` the lowercase one.
- A name (`dddd`, `ddd`, `dd`, `A`, `a`) is at most 5 words, and a word of a name (`MMMM` and `MMM` too) at most 64 characters. `Intl`'s longest names are 3 words and 24 characters; the limits keep a string that doesn't match from taking longer the longer it is.
- Strict parsing, `true` as the last argument, also makes a string that doesn't format back to itself invalid: overflowing values (`"2024-02-30"`) and weekdays that don't match the date.
- A weekday with no date doesn't move the date: it stays today, as in Day.js (Moment moves to that weekday of the current week), and strict parsing rejects a weekday that isn't that date's.

### `YY`

A two-digit year reads `"69"` as 1969 and `"68"` as 2068, the same as Day.js and Moment.js.
