---
title: parse-zone
description: Keep the offset written in a string, Moment.js's parseZone.
---

Imported from `yugajs/addons`. Adds a function to `yuga`. Adds Moment.js's `moment.parseZone`, which Day.js doesn't have. It installs the [`locales`](/reference/addons/locales/) addon too.

```ts
import { yuga as base } from "yugajs";
import { format, parseZone, rfc2822 } from "yugajs/addons";

const yuga = base.with(format, parseZone, rfc2822);

yuga.parseZone("2024-01-01T10:00:00+05:00").format(); // "2024-01-01T10:00:00+05:00"
yuga.parseZone("2024-01-01T10:00:00+05:00").utcOffset(); // 300
yuga.parseZone("2024-01-01T10:00:00Z").isUTC(); // true
yuga.parseZone("2024-01-01T10:00").format(); // "2024-01-01T10:00:00Z"
yuga.parseZone("Mon, 01 Jan 2024 10:00:00 EST").format(); // "2024-01-01T10:00:00-05:00"
```

`yuga("2024-01-01T10:00:00+05:00")` is the same moment in the system's time zone.

## Adds

### `yuga.parseZone()`

```ts nocheck
yuga.parseZone(parsable?: Parsable, format?: string | string[], locale?: string | boolean, strict?: boolean): Yuga
```

Creates an instance at the offset written in a string, with the same arguments as `yuga.utc`. The instance is in a fixed offset time zone, `"+05:00"`, the same as `utcOffset(300)`. `Z`, `+00:00` and strings without an offset are in UTC, with the wall clock as written.

- A fixed offset has no DST: `add` keeps it.
- An RFC 2822 date, which core reads the same in every engine, keeps its zone's offset: `+0530`, the US names (`EST`, `EDT`, `CST`, `CDT`, `MST`, `MDT`, `PST`, `PDT`), and `UT`, `GMT`, `Z` and the military letters in UTC.
- A string only `Date` reads keeps its `GMT+0530` or `UTC+0530` offset, or a US zone name. Without one, its wall clock is read as written in UTC, whatever the system's time zone.
- Anything but a string has no offset to keep: it's the same as `yuga(parsable)`.
- An invalid string, an offset with seconds (`+05:30:15`) or an offset of a day or more gives an invalid instance. Input of the declared types doesn't throw.

### With other addons

```ts
import { yuga as base } from "yugajs";
import { customParseFormat, iso, parseZone } from "yugajs/addons";

const yuga = base.with(customParseFormat, iso, parseZone);

yuga.parseZone("2024-01-01 10:00 +0530", "YYYY-MM-DD HH:mm ZZ").utcOffset(); // 330
yuga.parseZone("2024-01-01T10:00+05").format(); // "2024-01-01T10:00:00+05:00"
yuga.parseZone("2024-03-10T10:00:00-04:00[America/New_York]").tz(); // "America/New_York"
```

- [`custom-parse-format`](/reference/addons/custom-parse-format/) reads the `Z` and `ZZ` tokens of a format.
- [`iso`](/reference/addons/iso/) adds hour-only offsets (`+05`), and RFC 9557 annotations: their named time zone is kept, so later changes follow its DST.

## Differences from Moment.js

- There's no `instance.parseZone()`: an instance doesn't keep the string it was read from.
- A wall clock without an offset is read as written, even in a time the system's time zone skips. Moment.js moves it forward.
- In strict parsing, an offset of `Z` or `-00:00` is invalid, since `format` writes UTC as `+00:00`.
- Offsets past -12:00 and +14:00 are valid. Moment.js makes them invalid.
- `utcOffset()` is rounded to 15 minutes, the same as Day.js.
