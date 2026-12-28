---
title: Time zones and UTC
description: Instances in any IANA time zone, in core, without Day.js's utc and timezone plugins.
---

Every instance is in a time zone: the system's by default, UTC, or any IANA time zone. In Day.js these are the `utc` and `timezone` plugins; in yuga they're part of core. The names of zones (`offsetName`, and the name in `toString`) come from the [`zone-names`](/reference/addons/zone-names/) addon, and the `utcOffset(offset)` setter from [`setters`](/reference/addons/setters/) (the getter is core).

```ts
import { yuga as base } from "yugajs";
import { format, setters, zoneNames } from "yugajs/addons";

const yuga = base.with(format, setters, zoneNames);
```

## In a time zone

```ts
yuga.tz("2024-05-15 10:20", "Asia/Tokyo"); // 10:20 in Tokyo.
yuga().tz("America/New_York"); // Now, in New York.
yuga().tz("America/New_York").hour(); // The hour in New York.
```

`yuga.tz(value, zone)` reads the value as the wall clock in that time zone. `instance.tz(zone)` is the same instant, seen in another time zone. Without an argument, `tz()` is the instance's time zone.

## UTC

```ts
yuga.utc("2024-05-15 10:20").format(); // "2024-05-15T10:20:00Z"
yuga().utc(); // Now, in UTC.
yuga.utc("2024-05-15T10:20:00Z").local(); // The same instant, in the system's time zone.
```

## Offsets

```ts
const paris = yuga.tz("2024-05-15 10:20", "Europe/Paris");

paris.utcOffset(); // 120, minutes ahead of UTC
paris.offsetName(); // "GMT+2", needs zoneNames
paris.utcOffset(-300); // The same instant at -05:00, needs `setters`
```

`yuga()` reads a string with an offset as that moment, in the system's time zone. The [`parse-zone`](/reference/addons/parse-zone/) addon keeps the offset written in it instead, Moment.js's `parseZone`.

## Changes of clocks

Units of a day or longer move the wall clock, so they keep the time of day across a change of clocks. Shorter units move the instant:

```ts
const night = yuga.tz("2024-03-31 01:30", "Europe/Paris"); // The night clocks go forward.

night.add(1, "hour").format(); // "2024-03-31T03:30:00+02:00"
night.add(1, "day").format(); // "2024-04-01T01:30:00+02:00"
```

The [`is-dst`](/reference/addons/is-dst/) addon checks if an instance is in daylight saving time, Moment.js's `isDST()`.

## Missing and repeated times

When clocks go forward an hour of the wall clock doesn't happen, and when they go back an hour happens twice. Parsing moves a missing time forward, and reads a repeated one as the first of the two, the same as Temporal's `compatible`:

```ts
import { yuga as base } from "yugajs";
import { format } from "yugajs/addons";

const yuga = base.with(format);
const zone = "Europe/Paris";

yuga.tz("2026-03-29 02:30", zone).format(); // "2026-03-29T03:30:00+02:00"
yuga.tz("2026-10-25 02:30", zone).format(); // "2026-10-25T02:30:00+02:00"
yuga.tz("2026-10-25 02:30", zone).add(1, "hour").format(); // "2026-10-25T02:30:00+01:00"
```

To detect them, compare the wall clock with the text. The same check rejects a date that doesn't exist, such as `2026-02-30`, so it's also [strict parsing](/guides/parsing/#strict-parsing) in a time zone:

```ts
import { yuga as base } from "yugajs";
import { format } from "yugajs/addons";

const yuga = base.with(format);

// `text` is "YYYY-MM-DD HH:mm".
function wallTime(text: string, zone: string): "once" | "twice" | "never" {
  const date = yuga.tz(text, zone);
  const wall = "YYYY-MM-DD HH:mm";
  if (date.format(wall) !== text) return "never";
  // Clocks go back by an hour, by half an hour on Lord Howe Island, by two hours in Antarctica/Troll.
  const again = [30, 60, 120].some((minutes) => date.add(minutes, "minute").format(wall) === text);
  return again ? "twice" : "once";
}

wallTime("2026-03-29 02:30", "Europe/Paris"); // "never"
wallTime("2026-10-25 02:30", "Europe/Paris"); // "twice"
wallTime("2026-05-15 10:00", "Europe/Paris"); // "once"
```

## JSON

`toJSON()` is the moment in UTC: the time zone isn't in it. Keep the zone's name next to it, and read both with `yuga.tz`:

```ts
import { yuga } from "yugajs";

const meeting = yuga.tz("2026-05-15 10:00", "Asia/Tokyo");
const json = JSON.stringify({ at: meeting, zone: meeting.tz() });
// '{"at":"2026-05-15T01:00:00.000Z","zone":"Asia/Tokyo"}'

const { at, zone } = JSON.parse(json);
yuga.tz(at, zone).hour(); // 10
```

## Before standard time

For a date before a zone adopted standard time, such as Dublin in 1900, the offset `format()` prints is rounded to 15 minutes, as in Day.js. So that text doesn't read back as exactly the same moment. `toISOString()` does.

## The default time zone

`yuga.tz.default(zone)` returns a new factory whose new instances are in `zone` when they don't name one. Factories are immutable, so export the one your app uses. `yuga.tz.guess()` is the system's time zone.

## The system time zone is read once

yuga reads the system's time zone the first time it needs it, and doesn't follow a later change of `process.env.TZ` (Day.js and Luxon do). Set `TZ` before the process starts, or use `tz(zone)` for a time zone that changes. After a change at runtime, results can mix the old and the new zone: `toString()` with `zoneNames`, and the `Date` fallback of `lenientParse` for a string that isn't ISO 8601, still read the live zone.

A system time zone `Temporal` doesn't know (a malformed `TZ`) or reads differently from `Date` (`EST5`, which `Temporal` reads as UTC) has its offsets read from `Date`, so fields, `startOf`, `endOf`, `diff` and `offsetName()` follow the offset `Date` has at the instant, with daylight saving time. `offsetName()` (from `zoneNames`) is then the name of the offset, `GMT-4`, since `Date` has no zone names. Where a result is built with `Temporal` (`preciseDiff`, and the recurrence, periods and interval addons), the offset of the instant is used as a fixed time zone, so it's right when both instants share an offset and can differ from a named zone across a change of clocks.

## Fast in every time zone

yuga reads UTC off `Date`, and caches the offsets of the system's time zone and of the others between their transitions, so it doesn't build an `Intl` formatter or a `Temporal` value on each call. See [Performance and size](/about/performance/).
