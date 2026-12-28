---
title: Parsing
description: The strings, dates, numbers and Temporal values yuga reads, and formats of your own.
---

`yuga(value)` reads:

- nothing or `undefined`: now;
- a `Date`, a number of milliseconds since the epoch, or another instance;
- a `Temporal.ZonedDateTime` (keeping its time zone) or a `Temporal.Instant`;
- a string, as below.

`null` and strings it can't read give an invalid instance, never an error. Check with `isValid()`. A field out of range doesn't always make a string unreadable, see [strict parsing](#strict-parsing).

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

## Strict parsing

Core doesn't check that a date exists. In a string without `Z` or an offset, a field out of range rolls over into the next one. With `Z` or an offset, a month over 12, a day over 31, an hour over 24, a minute over 59 or a second over 60 is invalid, but a day such as 30 February still rolls over:

```ts
import { yuga as base } from "yugajs";
import { format } from "yugajs/addons";

const yuga = base.with(format);

yuga("2026-13-01").format("YYYY-MM-DD"); // "2027-01-01"
yuga("2026-02-30").format("YYYY-MM-DD"); // "2026-03-02"
yuga("2026-01-01T10:99").format("HH:mm"); // "11:39"
yuga.utc("2026-02-30T00:00Z").format("YYYY-MM-DD"); // "2026-03-02"
```

To reject them, parse with a format and `true`, the `custom-parse-format` addon:

```ts
import { yuga as base } from "yugajs";
import { customParseFormat } from "yugajs/addons";

const yuga = base.with(customParseFormat);

yuga("2026-02-30", "YYYY-MM-DD", true).isValid(); // false
yuga("2026-02-28", "YYYY-MM-DD", true).isValid(); // true
yuga("2026-2-28", "YYYY-MM-DD", true).isValid(); // false, `MM` is two digits
yuga("10:20 pm", "h:mm A", true).isValid(); // false, `A` is "PM"
```

Strict parsing needs the exact padding and case of the format. `yuga.tz(text, format, zone)` has no strict argument: compare the wall clock with the text, see [missing and repeated times](/guides/time-zones/#missing-and-repeated-times).

In a list of formats without `true`, the first format that reads the string wins, even when it leaves part of the string out:

```ts
import { yuga as base } from "yugajs";
import { customParseFormat, format } from "yugajs/addons";

const yuga = base.with(customParseFormat, format);
const formats = ["YYYY-MM-DD", "YYYY-MM-DD HH:mm"];

yuga("2026-05-15 10:20", formats).format("HH:mm"); // "00:00"
yuga("2026-05-15 10:20", formats, true).format("HH:mm"); // "10:20"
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
