---
title: Working with Temporal
description: Pass Temporal values to yuga and get them back out.
---

yuga is built on `Temporal`. It takes Temporal values in and gives them back, so you can move between the two at any point.

## In

```ts
yuga(Temporal.Now.zonedDateTimeISO("Asia/Tokyo")); // Keeps its time zone.
yuga(Temporal.Instant.from("2024-05-15T10:20:00Z"));
```

`Temporal.PlainDate` and `Temporal.PlainDateTime` need the [`inputs`](/reference/addons/inputs/) addon, since they have no time zone of their own: they're read as a wall clock in the instance's time zone.

## Out

```ts
import { yuga as base } from "yugajs";
import { conversions } from "yugajs/addons";

const yuga = base.with(conversions);

const day = yuga.tz("2024-05-15 10:20", "Asia/Tokyo");

day.toTemporal(); // Temporal.ZonedDateTime
day.toInstant()?.toString(); // "2024-05-15T01:20:00Z"
day.toPlainDate()?.toString(); // "2024-05-15"
```

`toTemporal()` is core. `toInstant()` and `toPlainDate()` are the [`conversions`](/reference/addons/conversions/) addon. An invalid instance has no Temporal value, so these are `null` for it. `isValid()` narrows the instance, and then they aren't:

```ts
const day = yuga.tz("2024-05-15 10:20", "Asia/Tokyo");

if (day.isValid()) day.toTemporal().toPlainTime().toString(); // "10:20:00"
```

Use Temporal for what Day.js's API doesn't have, such as `PlainTime` or `PlainYearMonth`, and come back with `yuga(zonedDateTime)`. Other calendars have the whole API with the [`chronology`](/reference/addons/chronology/) addon; `toTemporal()` is in the ISO calendar.

## Why it stays fast

An instance holds milliseconds since the epoch, a time zone and a locale. Its `Temporal.ZonedDateTime` is only built the first time something needs it, so most code never builds one. See [Performance and size](/about/performance/).
