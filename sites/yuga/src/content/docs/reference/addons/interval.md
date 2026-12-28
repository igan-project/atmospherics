---
title: interval
description: The time between two moments, with Luxon's Interval API and Intl ranges.
---

Imported from `yugajs/addons`. Adds a new kind of value: intervals. Inspired by [dayjs-plugin-time-interval](https://www.npmjs.com/package/dayjs-plugin-time-interval), with the API of Luxon's `Interval`. It installs the [`duration`](/reference/addons/duration/), [`diff`](/reference/addons/diff/), [`bounds`](/reference/addons/bounds/) and [`format`](/reference/addons/format/) addons too.

```ts
import { yuga as base } from "yugajs";
import { interval } from "yugajs/addons";

const yuga = base.with(interval);

const stay = yuga.interval("2024-05-15", "2024-05-17");

stay.length("day"); // 2
stay.contains("2024-05-16"); // true
stay.contains("2024-05-17"); // false, the end isn't in it
stay.formatRange(); // "May 15 – 17, 2024"
stay.locale("fr").formatRange(); // "15–17 mai 2024"
yuga.interval({ start: "2024-05-15", duration: { days: 2 } }).isSame(stay); // true
```

## Adds

### `yuga.interval()`

```ts nocheck
yuga.interval(start: Parsable, end: Parsable): Interval
yuga.interval(object: { start: Parsable; end: Parsable }): Interval
yuga.interval(object: { start: Parsable; duration: DurationInput }): Interval
yuga.interval(object: { duration: DurationInput; end: Parsable }): Interval
yuga.interval(iso: string): Interval
```

An interval, the time from a start up to an end. It contains its start but not its end, the same as Luxon's `Interval`. It's made from two parsables, an object with two of `start`, `end` and `duration`, or an ISO 8601 interval:

```ts
yuga.interval("2024-05-15T10:00Z/2024-05-15T12:00Z");
yuga.interval("2024-05-15T10:00Z/PT2H");
yuga.interval("PT2H/2024-05-15T12:00Z");
yuga.interval("2024-05-15T10:00Z/12:00"); // The end's missing parts are the start's.
```

With the [`iso`](/reference/addons/iso/) addon, an end can have an RFC 9557 annotation too: `"2024-05-15T10:00:00+09:00[Japan]/12:00"` is in `Japan`. A short end takes the start's offset, and a `/` inside an annotation doesn't split the interval.

A duration is anything [`yuga.duration`](/reference/addons/duration/#yugaduration) takes, and a number is exact milliseconds. It's added the same as `add` does: whole years, months, weeks and days on the wall clock, then the rest as time, so the interval ends where `start.add(duration)` does. Half a day is 12 hours, and a fraction of a month counts 30 days.

The interval is in the time zone and locale of its start, and the end is moved into them.

### `yuga.interval.merge()` and `yuga.interval.xor()`

```ts nocheck
yuga.interval.merge(intervals: Interval[]): Interval[]
yuga.interval.xor(intervals: Interval[]): Interval[]
```

`merge` sorts the intervals by start and joins the ones that overlap or abut. `xor` is the time covered by exactly one of them, merged. Both leave out invalid intervals. A part of `xor` has the time zone and locale of the interval it starts in.

### `yuga.isInterval()`

```ts nocheck
yuga.isInterval(value: unknown): value is Interval
```

Checks if a value is an interval.

## `Interval`

An interval never changes: its methods return a new one, and `start` and `end` are read-only.

### Ends and length

```ts nocheck
readonly start: Yuga
readonly end: Yuga
length(unit?: Unit, float?: boolean): number
duration(): Duration
count(unit?: Unit | "isoWeek"): number
isValid(): boolean
isEmpty(): boolean
```

- `length` is `end.diff(start, unit, float)`, and `duration()` the length as a duration of milliseconds, so it adds back exactly.
- `count` is the number of units the interval touches, milliseconds by default. January 31st up to February 1st is 1 month, since it ends before February.
- Hours are wall-clock hours, in zones with a change off the hour too (Chatham, Lord Howe): the second pass of a repeated hour counts again, as in New York.
- An interval is valid when both ends are and the start isn't after the end. An empty one, whose start and end are the same moment, is valid. `length` and `count` are `NaN` when it's invalid.

### Compare

```ts nocheck
contains(date: Parsable, unit?: Unit | "isoWeek"): boolean
isBefore(date: Parsable): boolean
isAfter(date: Parsable): boolean
overlaps(other: Interval, unit?: Unit | "isoWeek"): boolean
abuts(other: Interval): boolean
engulfs(other: Interval): boolean
isSame(other: Interval, unit?: Unit | "isoWeek"): boolean
```

- `isBefore` is true when the interval ends before or at the date, and `isAfter` when it starts after it.
- `overlaps` is false when either interval is empty (starts and ends at the same moment). Luxon's is true for an empty interval inside another.
- `abuts` is true when one ends where the other starts, and `engulfs` when the other is inside this one, ends included.
- With a unit, an interval covers the whole units it touches, in its time zone and locale: from the start of its start's unit up to the start of the unit after the last one it touches.

```ts
const night = yuga.interval("2024-05-15 23:00", "2024-05-16 01:00");

night.contains("2024-05-16 05:00"); // false
night.contains("2024-05-16 05:00", "day"); // true
night.count("day"); // 2
```

### Combine

```ts nocheck
intersection(other: Interval): Interval | null
union(other: Interval): Interval
difference(...others: Interval[]): Interval[]
```

`intersection` is the time in both, `null` when they don't overlap. `union` runs from the earliest start to the latest end, the time between them included. `difference` is the parts of this interval none of the others cover.

```ts
const morning = yuga.interval("2024-05-15 09:00", "2024-05-15 11:00");
const meeting = yuga.interval("2024-05-15 10:00", "2024-05-15 12:00");

morning.intersection(meeting); // 10:00 to 11:00
morning.union(meeting); // 09:00 to 12:00
morning.difference(meeting); // [09:00 to 10:00]
yuga.interval.xor([morning, meeting]); // [09:00 to 10:00, 11:00 to 12:00]
```

### Split

```ts nocheck
splitBy(value: number, unit?: Unit): Interval[]
splitBy(duration: DurationInput): Interval[]
splitAt(...dates: Parsable[]): Interval[]
divideEqually(parts: number): Interval[]
iterate(value: number, unit?: Unit): Generator<Yuga>
iterate(duration: DurationInput): Generator<Yuga>
```

- `splitBy` cuts the interval into pieces of an amount of a unit (milliseconds by default) or of a duration, the last one cut at the end. The nth piece starts at the start plus n times the amount, so months keep their end: January 31st, February 29th, March 31st.
- A step that lands on the previous one, on a day the time zone skips, is left out. An amount that doesn't move forward gives no pieces.
- `splitAt` cuts the interval at the dates inside it.
- `divideEqually` cuts it into equal parts, to the millisecond. It gives none when the interval is empty or invalid, or the count isn't finite. Every part is created at once.
- `iterate` is the moments from the start at each step, up to the end and without it. It's lazy, so a loop can stop anywhere in a long interval. An interval is iterable by day: `for (const day of stay)` is `stay.iterate(1, "day")`. An invalid, empty or reversed interval gives none.
- `splitBy`, `divideEqually` and iterating make nothing past 100,000 pieces or days.

```ts
yuga.interval("2024-01-31", "2024-05-01").splitBy(1, "month"); // Jan 31, Feb 29, Mar 31, Apr 30

for (const day of yuga.interval("2024-05-15", "2024-05-18").iterate(1, "day")) {
  day.format("D"); // "15", "16", "17"
}
```

Each step keeps the wall-clock time of the start. In a time zone, a start on a day without a midnight (6 September 2026 in Santiago) is at 01:00, so every later step is too. For days, take `startOf("day")` of each step:

```ts
import { yuga as base } from "yugajs";
import { format, interval } from "yugajs/addons";

const yuga = base.with(interval, format);
const zone = "America/Santiago";
const stay = yuga.interval(yuga.tz("2026-09-06", zone), yuga.tz("2026-09-09", zone));

const days = [...stay.iterate(1, "day")];
days.map((day) => day.format("D HH:mm")); // ["6 01:00", "7 01:00", "8 01:00"]
days.map((day) => day.startOf("day").format("D HH:mm")); // ["6 01:00", "7 00:00", "8 00:00"]
```

### Change

```ts nocheck
withStart(value: Parsable | ((start: Yuga) => Parsable)): Interval
withEnd(value: Parsable | ((end: Yuga) => Parsable)): Interval
tz(): string
tz(zone: string, keepLocalTime?: boolean): Interval
utc(keepLocalTime?: boolean): Interval
local(keepLocalTime?: boolean): Interval
locale(): string
locale(preset: string): Interval
```

`withStart` and `withEnd` take a new end, or a function of the current one. `tz`, `utc`, `local` and `locale` move both ends, the same as an instance's. Without an argument, `tz()` and `locale()` are the start's.

### Output

Text from `Intl` can have thin (U+2009) spaces around a range's dash, where an example here shows plain ones, so a copied string isn't always equal to it.


```ts nocheck
toISOString(): string
toJSON(): string | null
toString(): string
format(template?: string, separator?: string): string
formatRange(options?: Intl.DateTimeFormatOptions): string
```

```ts
const call = yuga.interval(yuga.utc("2024-05-15 10:00"), yuga.utc("2024-05-15 12:30"));

call.toISOString(); // "2024-05-15T10:00:00.000Z/2024-05-15T12:30:00.000Z"
call.format("HH:mm"); // "10:00 – 12:30"
call.formatRange({ timeStyle: "short" }); // "10:00 AM – 12:30 PM"
console.log(call); // Interval<2024-05-15T10:00:00.000+00:00/2024-05-15T12:30:00.000+00:00 UTC>
```

- `toISOString` is both ends' `toISOString()`, joined with a `/`. When an end is invalid it is `"Invalid Date"`, where `toJSON` is `null` and `toString` is `"Invalid Interval"`.
- `console.log` and `util.inspect` print an interval readably in Node.js, Deno and Bun, as both ends with their offsets and the time zone in `Interval<…>`, in development only: a production build (`process.env.NODE_ENV === "production"`) prints the raw object.
- `format` formats both ends and joins them with the separator, `" – "` by default.
- `formatRange` is the range in the interval's locale and time zone, with `Intl.DateTimeFormat#formatRange`, which writes the parts both ends share once. It's `{ dateStyle: "medium" }` by default, and options replace it. In English, `Intl` puts thin spaces around the dash. An invalid interval is `"Invalid Interval"`, and a locale `Intl` has no data for, such as a custom `"custom"` one, formats in English rather than the host's language.
- Engines don't all write a range the same. The language's [range pack](/guides/locales/#locale-packs), `yugajs/locale/range/<tag>`, makes `formatRange` write CLDR's text in every browser.

## Workers and storage

`structuredClone`, `postMessage` and IndexedDB can't copy an interval. They throw a `DataCloneError`, or give a plain object without its methods. Send `interval.toISOString()` and read it back with `yuga.interval(text)`. The text doesn't have the time zone's name. When it matters, send it too and apply it with `.tz(name)`:

```ts
const shift = yuga.interval("2024-05-15T01:00Z/PT2H").tz("Asia/Tokyo");
const message = { text: shift.toISOString(), zone: shift.tz() };

yuga.interval(message.text).tz(message.zone).isSame(shift); // true
```

## Recurrence rules

With the [`recurrence`](/reference/addons/recurrence/) addon installed too, in either order, a rule has `intervals()` for its occurrences in a range as intervals of the rule's `duration`, and `between()` and `intervals()` take an `Interval` as the range.

```ts
import { yuga as base } from "yugajs";
import { interval, recurrence } from "yugajs/addons";

const yuga = base.with(interval, recurrence);

const standup = yuga.recurrence({ frequency: "daily", duration: "PT30M" }, "2024-01-01 09:00");

standup.intervals("2024-01-01", "2024-01-04").map((i) => i.format("DD HH:mm")); // ["01 09:00 – 01 09:30", "02 09:00 – 02 09:30", "03 09:00 – 03 09:30"]
standup.intervals(yuga.interval("2024-01-02", "2024-01-03")).length; // 1
```

An all-day rule without a `duration` gives day-long intervals, in the rule's time zone, and one on a day whose midnight the time zone skips ends at the start of the next day. See [Duration](/reference/addons/recurrence/#duration).

## Differences from Luxon

- `splitAt` leaves out empty pieces. Luxon keeps them.
- `splitBy` and `iterate` leave out a step that lands on the previous one, where Luxon makes an empty piece. A step that doesn't move forward gives nothing, where Luxon loops forever on a negative one.
- `divideEqually` gives parts of whole milliseconds, at most one per millisecond.
- `merge` and `xor` leave out invalid intervals, and `merge` joins an empty interval into the one it's in, whatever their order.
- `intersection` of an invalid interval is `null`, and `union` is invalid. Luxon returns the interval itself.
- Shortened ISO ends (`2024-02-15/03-14`) are read as ISO 8601 has them, and so is the decimal comma of a duration (`PT0,5H`).

## Differences from dayjs-plugin-time-interval

- `{ duration, end }` subtracts the duration from the end.
- ISO intervals with a duration are read, and an empty interval is valid.
- It has Luxon's set operations, counting, splitting and ranges, which the plugin doesn't.
