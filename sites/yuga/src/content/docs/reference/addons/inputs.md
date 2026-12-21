---
title: inputs
description: More kinds of input for yuga, arrays, BigInts, plain objects, Temporal.PlainDate and PlainDateTime. Day.js's arraySupport, bigIntSupport and objectSupport plugins in one addon.
---

Imported from `yugajs/addons`. Adds methods to dates. Replaces Day.js's `arraySupport`, `bigIntSupport` and `objectSupport` plugins, and adds `Temporal.PlainDate` and `Temporal.PlainDateTime`, which Day.js has no plugin for. It is one addon: it has no config, and there is no way to install only one of the four. It installs the [`setters`](/reference/addons/setters/) addon too.

```ts
import { yuga as base } from "yugajs";
import { inputs } from "yugajs/addons";

const yuga = base.with(inputs);

yuga([2024, 4, 15, 10, 20]); // 2024-05-15 10:20
yuga({ year: 2024, month: 4, date: 15, hour: 10 }); // 2024-05-15 10:00
yuga(1715767200000n).toISOString(); // "2024-05-15T10:00:00.000Z"
yuga(Temporal.PlainDate.from("2024-05-15")); // 2024-05-15 00:00
yuga("2024-05-15").add({ months: 1, days: 1 }); // 2024-06-16
```

Without the addon an object, a BigInt, a `Temporal.PlainDate` and a `Temporal.PlainDateTime` are invalid instances. An array isn't read as values either: it falls back to `Date`, which reads `[2024, 4, 15]` as the text "2024,4,15", a different date. `Temporal.ZonedDateTime` and `Temporal.Instant` are read by core, see [Temporal](/guides/temporal/).

## Adds

### An array

```ts
yuga([2024, 4, 15, 10, 20]); // 2024-05-15 10:20
yuga([2024, 4]); // 2024-05-01 00:00
yuga.utc([2024, 4, 15]).toISOString(); // "2024-05-15T00:00:00.000Z"
```

`[year, month, date, hour, minute, second, millisecond]`, in the order of the `Date` constructor's arguments. The month counts from 0. Missing values are the start of the unit, and `[]` is now. The values are read in the instance's time zone.

### A BigInt

```ts
yuga(1715767200000n).toISOString(); // "2024-05-15T10:00:00.000Z"
```

Milliseconds since the epoch. A value out of range is invalid. `yuga.unix(1715767200n)`, in seconds, works without the addon.

### An object

```ts
yuga({ year: 2024, month: 4, date: 15, hour: 10 }); // 2024-05-15 10:00
```

Values by unit, read in the instance's time zone. The month counts from 0. Missing units are the start, except the ones above the largest unit given, which are now's: `{ hour: 10 }` is today at 10:00. `{}` is now. Only plain objects are read: a `Date`, a `Temporal` value or an instance is not.

### `Temporal.PlainDate` and `Temporal.PlainDateTime`

```ts
yuga(Temporal.PlainDate.from("2024-05-15")); // 2024-05-15 00:00
yuga.tz(Temporal.PlainDateTime.from("2024-05-15T10:20"), "Asia/Tokyo").toISOString(); // "2024-05-15T01:20:00.000Z"
```

In any calendar. They are wall-clock values, read in the instance's time zone. A plain date is at midnight.

### `set()`, `add()` and `subtract()` with an object

```ts nocheck
set(values: UnitValues): Yuga
add(values: UnitValues): Yuga
subtract(values: UnitValues): Yuga
```

Sets, adds or subtracts several units, in the order of the object's keys. The order matters at the end of a month:

```ts
yuga("2024-01-30").add({ months: 1, days: 1 }); // 2024-03-01
yuga("2024-01-30").add({ days: 1, months: 1 }); // 2024-02-29
yuga("2024-05-15").set({ hour: 9, minute: 30 }); // 2024-05-15 09:30
yuga("2024-05-15").subtract({ weeks: 1, days: 1 }); // 2024-05-07
```

## Differences from Day.js

- Years 0 to 99 stay as written: `[50, 0, 1]` is the year 50, and `{ year: 50 }` too. Day.js reads them as 1950 and 19xx. `year: 0` is the current year in both.
- A single value, `[2024]`, is January 1st, the same as the string `"2024"`.
- Inside a parsed object `day` is the day of the month, while `set({ day })` is the weekday. This is the same as Day.js.
- One addon where Day.js has four plugins: [migrating](/start/from-dayjs/#plugins) installs `inputs` once for any of them.
