---
title: Parsing
description: The strings, dates, numbers and Temporal values yuga reads, and formats of your own.
---

`yuga(value)` reads:

- nothing or `undefined`: now;
- a `Date`, a number of milliseconds since the epoch, or another instance;
- a `Temporal.ZonedDateTime` (keeping its time zone) or a `Temporal.Instant`;
- a string, as below.

`null` and strings it can't read give an invalid instance, never an error. Check with `isValid()`.

## Strings

Core reads ISO 8601 and nothing else, the same in every engine. It never calls `Date.parse`. A string with `Z` or an offset is an instant. Any other is the wall clock in the instance's time zone.

```ts
import { yuga as base } from "yugajs";
import { format } from "yugajs/addons";

const yuga = base.with(format);

yuga("2024-05-15"); // Midnight, in the system's time zone.
yuga("2024-05-15 10:20"); // 10:20, in the system's time zone. A space is as good as a `T`.
yuga("2024-05-15T10:20:30.123");
yuga("2024-05-15T10:20:00Z"); // An instant.
yuga("2024-05-15T10:20:00+02:00"); // An instant at +02:00.
yuga("+002024-05-15"); // An expanded year.
```

`yuga.utc(value)` and `yuga.tz(value, zone)` read the same strings as a wall clock in UTC or in that time zone:

```ts
yuga.utc("2024-05-15 10:20").format(); // "2024-05-15T10:20:00Z"
yuga.tz("2024-05-15 10:20", "Asia/Tokyo").format(); // "2024-05-15T10:20:00+09:00"
```

## Strings Date reads

Day.js falls back to `new Date(string)` for any string its own pattern doesn't read, and yuga's core doesn't. These are invalid in core:

```ts
yuga("2024/05/15").isValid(); // false
yuga("20240515").isValid(); // false
yuga("May 15, 2024").isValid(); // false
yuga("Wed, 15 May 2024 10:20:00 GMT").isValid(); // false
```

Two addons read them, and you install the one your data needs:

- [`lenientParse`](/reference/addons/lenient-parse/) reads Day.js's loose form (`2024/05/15`, `20240515`, `2024-5-5`) and every other string the way `Date` does (`May 15, 2024`). What `Date` reads differs between engines.
- [`rfc2822`](/reference/addons/rfc2822/) reads RFC 2822 strings (`Wed, 15 May 2024 10:20:00 GMT`) the same in every engine: English names whatever the locale, the `GMT`, `UT` and US time zone names (`EST`, `PDT`…), two-digit years, and an invalid weekday makes the string invalid. The text of `toUTCString()` is RFC 2822's, so reading it back needs `rfc2822` or `lenientParse`.

```ts
import { yuga as base } from "yugajs";
import { lenientParse, rfc2822 } from "yugajs/addons";

const lenient = base.with(lenientParse, rfc2822);

lenient("2024/05/15").isValid(); // true
lenient("Wed, 15 May 2024 10:20:00 GMT").toISOString(); // "2024-05-15T10:20:00.000Z"
```

When you control the format, a format of your own is the most exact way: it reads a string the same everywhere.

## Your own formats

With the `custom-parse-format` addon, a format as the second argument reads the string with the same tokens as [`format`](/guides/format/). A third argument is the locale for month and weekday names, or `true` for strict parsing.

```ts
import { yuga as base } from "yugajs";
import { customParseFormat } from "yugajs/addons";

const yuga = base.with(customParseFormat);

yuga("15/05/2024", "DD/MM/YYYY");
yuga("15 mai 2024", "D MMMM YYYY", "fr");
yuga("2024-02-30", "YYYY-MM-DD", true).isValid(); // false, February has no 30th
```

The literal text of a format has to match the string. Day.js skips over separators that don't match; yuga gives an invalid instance. `custom-parse-format` installs `format`, whose tokens it reads.

## The rest of ISO 8601

The `iso` addon reads the ISO 8601 and RFC 9557 forms Temporal reads, which core leaves out:

```ts
import { yuga as base } from "yugajs";
import { iso } from "yugajs/addons";

const yuga = base.with(iso);

yuga("2024-05-15T10:20:30+02:00[Europe/Paris]").tz(); // "Europe/Paris"
yuga("2024-W20-3"); // Wednesday of week 20.
yuga("2024-136"); // The 136th day of 2024.
```

Without it, ordinal dates such as `2024-136` and the basic format (`20240515T102030`) are invalid in core. Postgres's `timestamptz` text with a whole-hour offset (`2024-01-05 10:00:00+00`) needs `yugajs/addons/iso` too.

## Other inputs

Arrays, objects, `bigint`s and `Temporal.PlainDate`s are read by the [`inputs`](/reference/addons/inputs/) addon, so apps only load them when they use them. See [Addons](/start/addons/).
