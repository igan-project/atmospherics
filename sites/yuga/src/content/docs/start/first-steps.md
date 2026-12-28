---
title: First steps
description: Create an instance, read it, change it and format it.
---

An instance is a moment in a time zone. It never changes: every method that changes something returns a new instance.

Core is only the engine, so install the [addons](/start/addons/) you use. This page uses four:

```ts
import { yuga as base } from "yugajs";
import { bounds, format, get, setters } from "yugajs/addons";

const yuga = base.with(bounds, format, get, setters);
```

`format` installs `locales`, so every instance also has a locale.

## Create

```ts
yuga(); // Now.
yuga("2024-05-15 10:20"); // 10:20 in the system's time zone.
yuga("2024-05-15T10:20:00Z"); // An instant.
yuga(new Date());
yuga(1715768400000); // Milliseconds since the epoch.
yuga.utc("2024-05-15 10:20"); // 10:20 in UTC.
yuga.tz("2024-05-15 10:20", "Asia/Tokyo"); // 10:20 in Tokyo.
```

Core reads ISO 8601 strings and nothing else. A string it can't read gives an invalid instance rather than throwing, and so does `"2024/05/15"` unless you install [`lenientParse`](/reference/addons/lenient-parse/):

```ts
yuga("not a date").isValid(); // false
yuga("not a date").format(); // "Invalid Date"
```

In a test, fix the current time with your test runner's fake timers, such as `vi.useFakeTimers()` and `vi.setSystemTime(…)` in Vitest: yuga reads the time from `Date`, not `Temporal.Now`.

In `node:test` it's `mock.timers`:

```ts nocheck
import { mock } from "node:test";
import { yuga } from "yugajs";

mock.timers.enable({ apis: ["Date"], now: Date.UTC(2026, 4, 15, 10) });
yuga().toISOString(); // "2026-05-15T10:00:00.000Z"
mock.timers.reset();
```

## Read

```ts
const day = yuga("2024-05-15 10:20");

day.year(); // 2024
day.month(); // 4, months count from 0 like Day.js
day.date(); // 15
day.day(); // 3, Wednesday
day.hour(); // 10
day.get("quarter"); // 2, `get` is an addon
```

## Change

```ts
const day = yuga("2024-01-31");

day.add(1, "month"); // 2024-02-29, the end of February
day.subtract(2, "weeks");
day.startOf("month"); // 2024-01-01 00:00, `bounds`
day.month(1); // February: 2024-02-29, `setters`
day.set("hour", 9); // `setters`
```

`add` and `subtract` are core. `startOf` is in `bounds` and the setters are in `setters`. `day` is still the 31st of January after all of these.

## Format

`format` is the `format` addon.

```ts
yuga("2024-05-15").format("dddd, MMMM Do YYYY"); // "Wednesday, May 15th 2024"
yuga("2024-05-15").locale("fr").format("dddd D MMMM"); // "mercredi 15 mai"
yuga.utc("2024-05-15 10:20").format(); // "2024-05-15T10:20:00Z"
```

## Next

- Coming from Day.js? [Migrate from Day.js](/start/from-dayjs/): the calls are the same, and the codemod writes the module that installs the addons.
- [Addons](/start/addons/) lists which addon adds what, and [the types](/start/addons/#types) of your dates for your own signatures.
- The [guides](/guides/parsing/) go through each area in detail.
