---
title: lenient-parse
description: Read the loose strings Day.js and Date read, like 2024/05/15 and May 15, 2024.
---

Imported from `yugajs/addons`. Adds no methods: it changes what `yuga(string)` reads. Day.js reads these strings in core.

```ts
import { yuga as base } from "yugajs";
import { lenientParse } from "yugajs/addons";

const yuga = base.with(lenientParse);

yuga.utc("2024/05/15").toISOString(); // "2024-05-15T00:00:00.000Z"
yuga.utc("20240515").toISOString(); // "2024-05-15T00:00:00.000Z"
yuga.utc("2024-5-5").toISOString(); // "2024-05-05T00:00:00.000Z"
yuga("May 15, 2024").isValid(); // true, read by `Date` in the system's time zone
```

## What it reads

- **Day.js's loose form**: `YYYY-MM-DD HH:mm:ss.SSS` with optional separators (`2024/05/15`, `20240515`, `2024-5-5`), in the system's time zone like Day.js.
- **Every other string, as `Date` reads it**: `"May 15, 2024"`, `"2024/05/15 10:00 +01:00"`.

A fraction of a second is a fraction: `.5` is 500 ms, where Day.js reads 5 ms.

Core never calls `Date.parse`. Without the addon core reads ISO 8601 (`2024-05-15`, `2024-05-15T10:20:30Z`, with an offset or an expanded year) and nothing else, and a string it can't read is an invalid instance.

```ts
const strict = base;

strict("2024/05/15").isValid(); // false
strict("May 15, 2024").isValid(); // false
```

What `Date` reads differs between engines: `"202405"` is the year 202405 in V8. With this addon those strings differ between engines the same way. A [format](/reference/addons/custom-parse-format/) reads a string the same everywhere.

The addon reads RFC 2822 strings too, as `Date` does. The [`rfc2822`](/reference/addons/rfc2822/) addon reads them the same in every engine.
