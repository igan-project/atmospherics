---
title: zone-names
description: The time zone's name in toString, toUTCString and offsetName.
---

Imported from `yugajs/addons`. Adds methods to dates. Day.js has `toUTCString` in core and `offsetName` in its `timezone` plugin. The addon also names the zone in `toString()`.

```ts
import { yuga as base } from "yugajs";
import { zoneNames } from "yugajs/addons";

const yuga = base.with(zoneNames);

const day = yuga.tz("2024-05-15 10:20", "America/New_York");

day.offsetName(); // "EDT"
day.offsetName("long"); // "Eastern Daylight Time"
day.toString(); // "Wed May 15 2024 10:20:00 GMT-0400 (Eastern Daylight Time)"
day.toUTCString(); // "Wed, 15 May 2024 14:20:00 GMT"
```

Core's `toString()` has the numeric offset where the name is: `"Wed May 15 2024 10:20:00 GMT-0400"`. It is the same in every engine, which the engine's own name is not.

## Adds

### `offsetName()`

```ts nocheck
offsetName(type?: "short" | "long"): string
```

The name of the instance's time zone at its moment, always in `en-US` like Day.js: `"EDT"` (`"short"`, the default) or `"Eastern Daylight Time"`. UTC instances are `"UTC"`. An invalid instance gives `"Invalid Date"`, where Day.js throws.

### `toString()`

```ts nocheck
toString(): string
```

The `Date` string in the instance's time zone, with the zone's name in parentheses. In the system's time zone it is `Date`'s own string. An invalid instance gives `"Invalid Date"`.

### `toUTCString()`

```ts nocheck
toUTCString(): string
```

The UTC string, `"Wed, 15 May 2024 10:00:00 GMT"`, or `"Invalid Date"`. Day.js's `toString()` is this.
