---
title: recurrence
description: Recurring dates from RFC 5545 rules, the RRULE of iCalendar.
---

Imported from `yugajs/plugin/recurrence`. Recurring dates from RFC 5545's `RRULE`, `RDATE` and `EXDATE`, the rules calendars share in iCalendar. Its occurrences are instances, tested against every example of the RFC and against [rrule-temporal](https://github.com/ggaabe/rrule-temporal) and [rrule.js](https://github.com/jkbrzt/rrule).

```ts
import { recurrence } from "yugajs/plugin/recurrence";

yuga.plug(recurrence);

const standup = yuga.recurrence(
  "DTSTART;TZID=Europe/Paris:20240101T090000\nRRULE:FREQ=WEEKLY;BYDAY=MO,WE"
);

standup.next("2024-01-02T00:00Z"); // Wednesday 2024-01-03 09:00 in Paris
standup.between("2024-01-01T00:00Z", "2024-01-15T00:00Z"); // Jan 1, 3, 8 and 10 at 09:00
standup.count(); // Infinity, it has no end

const payday = yuga.recurrence({ freq: "monthly", byDay: "-1FR", count: 3 }, "2024-01-01 09:00");

payday.all(); // Jan 26, Feb 23 and Mar 29 at 09:00, the last Fridays
payday.toString(); // "DTSTART:20240101T090000\nRRULE:FREQ=MONTHLY;COUNT=3;BYDAY=-1FR"
```

## Adds

### `yuga.recurrence()`

```ts nocheck
yuga.recurrence(text: string, start?: Parsable, strict?: boolean): Recurrence
yuga.recurrence(options: RecurrenceOptions, start?: Parsable, strict?: boolean): Recurrence
```

A rule from iCalendar text or from [options](#options). The text is `DTSTART`, `RRULE`, `RDATE` and `EXDATE` lines, folded or not, or a bare `RRULE` value: `"FREQ=WEEKLY;BYDAY=MO,WE"`. `start` takes the place of the text's `DTSTART` or of the `start` option.

- A time with a `TZID` is in that time zone, and one with a `Z` in UTC. A floating time, with neither, is in the default time zone, the same as a string without an offset.
- `DTSTART;VALUE=DATE` makes an [all-day rule](#time-zones).
- `X-` parts and lines are ignored. Anything else it can't read makes an [invalid rule](#invalid-rules).
- It reads leniently by default. [`strict`](#strict) makes text that deviates from RFC 5545 an invalid rule, as `yuga(text, format, strict)` does.

#### Strict

```ts nocheck
yuga.recurrence("DTSTART;TZID=Europe/Paris:20240101T090000\nRRULE:FREQ=DAILY;UNTIL=20240110", undefined, true).isValid(); // false
```

With `strict` set to `true` these are an invalid rule, where reading leniently accepts them:

- `UNTIL` that isn't in the form of `DTSTART`: a date with a date-time start, a date-time with a date start, not in UTC when the start is in UTC or has a `TZID`, in UTC when the start is floating.
- `BYWEEKNO` with a frequency other than `YEARLY`, `BYYEARDAY` with `DAILY`, `WEEKLY` or `MONTHLY`, `BYMONTHDAY` with `WEEKLY`, an nth weekday (`1MO`) with a frequency other than `MONTHLY` or `YEARLY`, and `BYSETPOS` with no other `BY` part. These apply to [options](#options) too.
- A rule part twice, an empty part, a `=` inside a part, a `+` in `BYMONTH`, `BYHOUR`, `BYMINUTE` or `BYSECOND`, whitespace in a line.
- No `DTSTART` (and no `start`), a second `DTSTART`, a `TZID` on a UTC time or on a date, a `VALUE` that isn't the form of its value (`VALUE=DATE` on a date-time, a date without `VALUE=DATE`), `X-YUGA-` lines twice, with whitespace, or `X-YUGA-TZID` on a rule that isn't all-day.
- A date that doesn't exist (`20240230`, hour 25), where reading leniently rolls it over. A leap second (60) is read as the next minute, the same as leniently.
- A `DURATION` that isn't RFC 5545's (`P1W2D`, `PT1H30S`), and an `X-YUGA-INCLUDE-START` that isn't `TRUE` or `FALSE`.

A strict rule stays strict: `with`, `tz` and `locale` check the options they make the same way, so `with({ byWeekNo: [1] })` on a strict weekly rule is an invalid rule.

Still read: lowercase names and values, `X-` parts and lines, folded lines, `LF` line breaks and a bare `RRULE` value with a `start`. A `start` argument is a date-time, so a date `UNTIL` with it is invalid.

### `yuga.isRecurrence()`

```ts nocheck
yuga.isRecurrence(value: unknown): value is Recurrence
```

Checks if a value is a recurrence rule.

### Options

The options of `yuga.recurrence(options)`, RFC 5545's parts in camel case. A list of numbers can be a single number.

| Option | Type | Description |
| --- | --- | --- |
| `freq` | `string` | How often the rule repeats: `"yearly"`, `"monthly"`, `"weekly"`, `"daily"`, `"hourly"`, `"minutely"` or `"secondly"`, in any case, or a unit (`"week"`, `"w"`). |
| `start` | `Parsable` | `DTSTART`, the first occurrence if it matches the rule. It sets the time zone and the locale of the occurrences, and the parts the rule leaves out, such as the time. Read to the second, now by default. |
| `interval` | `number` | Every how many periods: `2` with `"weekly"` is every other week. 1 by default. |
| `count` | `number` | How many occurrences the rule has. |
| `until` | `Parsable` | The last moment an occurrence can be at, included. A rule can't have both `count` and `until`. |
| `byMonth` | `number[]` | The months, 1 to 12. |
| `byWeekNo` | `number[]` | The weeks of the year, 1 to 53, and -1 is the last. Weeks start on `weekStart`, and the first one has at least 4 days of the year: ISO weeks with `"MO"`. |
| `byYearDay` | `number[]` | The days of the year, 1 to 366, and -1 is the last. |
| `byMonthDay` | `number[]` | The days of the month, 1 to 31, and -1 is the last. |
| `byDay` | `RecurrenceDay[]` | The days of the week: `"MO"`, or the nth one of the month or year, `"1MO"` for the first Monday and `"-1FR"` for the last Friday. Or `{ weekday, n }`, where `weekday` is `day()`'s, 0 for Sunday. |
| `byHour` | `number[]` | The hours, 0 to 23. |
| `byMinute` | `number[]` | The minutes, 0 to 59. |
| `bySecond` | `number[]` | The seconds, 0 to 59. |
| `bySetPos` | `number[]` | The occurrences to keep in each period once the other parts apply: 1 is the first, -1 the last. |
| `weekStart` | `RecurrenceWeekday` | The first day of the week, `"MO"` by default: RFC 5545's, not the locale's. |
| `dates` | `Parsable[]` | `RDATE`, dates added to the rule's. |
| `except` | `Parsable[]` | `EXDATE`, dates removed from the rule's, at the same moment. |
| `includeStart` | `boolean` | The start is an occurrence even when it doesn't match the rule, and counts toward `count`. |
| `allDay` | `boolean` | `VALUE=DATE`: every date is its start of day, and `toString` writes them without a time. |
| `maxIterations` | `number` | See [Limits](#limits). 10,000 by default. |
| `maxCandidates` | `number` | See [Limits](#limits). 1,000,000 by default. |
| `maxOccurrences` | `number` | See [Limits](#limits). 100,000 by default. |

RFC 5545 has no part for `includeStart` or the limits, so `toString` leaves them out.

A literal out of range is a type error: `byMonth` (1 to 12, `yuga.RecurrenceMonth`), `byHour` (0 to 23, `yuga.RecurrenceHour`), `byMinute` and `bySecond` (0 to 59, `yuga.RecurrenceSixty`), and the `weekday` of a `byDay` object (a `yuga.Weekday`, 0 to 6). Any `number` (a variable, a computed value) still type-checks, and a value out of range makes an [invalid rule](#invalid-rules) when it runs. `yuga.RecurrenceOptions` and `yuga.RecurrenceDay` take type parameters for these, `number` by default.

## `Recurrence`

A rule never changes. Its occurrences are instances in the time zone and locale of its start, in order and without duplicates.

### Queries

```ts nocheck
next(after?: Parsable, inclusive?: boolean): Yuga | null
previous(before?: Parsable, inclusive?: boolean): Yuga | null
between(from: Parsable, to: Parsable, inclusive?: boolean): Yuga[]
all(limit?: number): Yuga[]
occurrences(from?: Parsable): Generator<Yuga>
[Symbol.iterator](): Generator<Yuga>
includes(date: Parsable): boolean
count(): number
isValid(): boolean
```

- `next` is the first occurrence after a date and `previous` the last one before it, now by default, `null` when there's none. With `inclusive`, an occurrence at the date itself counts, and at either date for `between`.
- `all` is every occurrence, or the first `limit` ones. A rule without `count` or `until` has no end: `all()` is its first `maxOccurrences`.
- `occurrences` is the occurrences at or after a date, from the start by default, and iterating the rule (`for (const date of rule)`) is all of them. Both are lazy, so a loop can stop anywhere, even in a rule without an end.
- `includes` checks if a date is an occurrence, at the same moment.
- `count` is the number of occurrences, `maxOccurrences` at most, and `Infinity` for a rule without an end.
- An invalid date finds nothing: `next("not a date")` is `null`.

```ts
const workdays = yuga.recurrence(
  { freq: "daily", byDay: ["MO", "TU", "WE", "TH", "FR"] },
  "2024-01-01 09:00"
);

workdays.all(3); // Jan 1, 2 and 3 at 09:00
workdays.previous("2024-01-08"); // Friday Jan 5 at 09:00
workdays.includes("2024-01-06 09:00"); // false, a Saturday

for (const date of workdays.occurrences("2024-03-01")) {
  if (date.isAfter("2024-03-08")) break;
}
```

### Change

```ts nocheck
readonly options: RecurrenceRule
with(options: Partial<RecurrenceOptions>): Recurrence
tz(zone: string, keepLocalTime?: boolean): Recurrence
locale(): string
locale(preset: string | Locale): Recurrence
```

- `options` are the rule's options, normalized: lists sorted and without duplicates, `byDay` as RFC 5545's strings (`"-1FR"`), `null` where a part is unset, and every date an instance in the rule's time zone and locale. An invalid rule's are the options as given.
- `with` is a new rule with some options changed. `undefined` removes one.
- `tz` is the same rule in another time zone, at the same moments: a 09:00 rule in New York is a 15:00 rule in Paris. With `keepLocalTime` it keeps the wall clock, and an all-day rule always keeps its dates.
- `locale` gets the locale of the occurrences, or returns the rule with another one.

### Output

```ts nocheck
toString(): string
toJSON(): string | null
```

The iCalendar lines, which `yuga.recurrence` reads back. A time zone is a `TZID` and UTC a `Z`. The system's time zone has neither: its times are floating. `UNTIL` is in UTC for a rule in a time zone, as RFC 5545 asks. An invalid rule is `"Invalid Recurrence"`, and its `toJSON()` is `null`.

`console.log` and `util.inspect` print a rule readably in Node.js, Deno and Bun, as its `toString()` in `Recurrence<…>`:

```ts
const payday = yuga.recurrence({ freq: "monthly", byDay: "-1FR", count: 3 }, "2024-01-01 09:00");

console.log(payday);
// Recurrence<DTSTART:20240101T090000
// RRULE:FREQ=MONTHLY;COUNT=3;BYDAY=-1FR>
```

### In words

```ts nocheck
humanize(options?: { start?: boolean; zone?: boolean }): string
```

The rule in words, rrule-temporal's `toText`, in the rule's locale (`rule.locale("fr")`). Weekday and month names, ordinals, units (the words of the [relative time](/reference/extensions/relative-time/) units), times (`LT`) and dates (`LL`) come from the locale. An invalid rule is `"Invalid Recurrence"`.

```ts
const rule = yuga.recurrence(
  { freq: "weekly", interval: 2, byDay: ["MO", "WE"], count: 10 },
  yuga.tz("2025-01-06 09:30", "America/New_York")
);

rule.humanize(); // "every 2 weeks on Monday and Wednesday at 9:30 AM EST for 10 times"
rule.humanize({ start: true, zone: false });
// "every 2 weeks on Monday and Wednesday at 9:30 AM starting from January 6, 2025 for 10 times"
```

- `start` adds the date of the start (`false` by default).
- `zone` adds the time zone's abbreviation after the times (`true` by default).

The connecting words ("every", "on", "at", "until", "and"…) are English by default. A locale translates them in its `recurrence`, and each word it leaves out stays English. `every` can be a function of the interval and the unit (`"y"`, `"M"`, `"w"`, `"d"`, `"h"`, `"m"` or `"s"`) for languages where it agrees with the unit, and `startingFrom` has the date as `%s`. Add them to a locale built from `Intl` by passing a partial object to `yuga.locale`, which merges it over the locale of that name:

```ts nocheck
yuga.locale("fr", {
  recurrence: {
    every: (interval, unit) => (interval > 1 ? (unit === "w" ? "toutes les" : "tous les") : "chaque"),
    on: "le",
    and: "et",
    at: "à",
    until: "jusqu'au",
    for: "pendant",
    times: "fois",
    startingFrom: "à partir du %s",
  },
});
```

A word that isn't a string is English's, and a second `yuga.locale(name, { recurrence })` replaces the whole `recurrence` entry, not word by word. A floating rule (no time zone) shows no zone abbreviation, and a rule with more than 100 times (long `byHour`, `byMinute` and `bySecond` lists) cuts the list at 100.

Without it, a locale built from `Intl` reads its names, units, times and dates in its language and the connecting words in English: `"every 2 mois on 2 mardi in mars"`. yuga has no built-in translations of them.

## Time zones

Rules expand in wall-clock time, the same as rrule.js, so a weekly 09:00 rule stays at 09:00 across DST.

- Dates that don't exist are left out, and don't count toward `count`: the 31st of a shorter month, February 29th in other years.
- A time the time zone skips moves forward by the length of the gap, as RFC 5545 asks: a daily 02:30 rule is at 03:30 on the day of the spring forward, and at 02:30 on the others.
- A time the time zone repeats is the earlier one. Hourly and faster rules step in wall-clock time too, so at a fall back they skip the repeated hour.
- A start in a time the time zone skips moves forward, 02:30 to 03:30, and the whole series with it.
- A start at the later of a repeated time keeps its offset. `toString`'s `DTSTART;TZID=` has no offset, so read back it's the earlier one.
- `bySetPos` picks among the times that exist.
- An all-day rule's dates are their start of day, later where the time zone skips midnight. RFC 5545 has no `TZID` on a date, so `toString` writes the time zone of the days as an `X-YUGA-TZID:` line, and `yuga.recurrence` reads it back. The earlier `DTSTART;VALUE=DATE;TZID=` is still read, but not with `strict`; with both, the `TZID` wins, and `strict` rejects the rule. On a rule that isn't all-day the `X-YUGA-TZID` line is left out, as other `X-` lines are. A floating all-day rule is the standard `DTSTART;VALUE=DATE:`.

```ts
const fallBack = yuga.tz("2024-11-03 00:30", "America/New_York");
const springForward = yuga.tz("2024-03-10 02:30", "America/New_York");

// 00:30, 01:00, 01:30 EDT, then 02:00, 02:30, 03:00 EST
yuga.recurrence({ freq: "minutely", interval: 30, count: 6 }, fallBack).all();
yuga.recurrence({ freq: "daily", count: 2 }, springForward).all(); // 03:30 on March 10th and 11th
```

## Limits

A rule can have no end, or parts that never match, such as February 30th. Queries stop rather than hang or run out of memory, as if the rule had no more occurrences:

- `maxIterations`: a search stops after this many periods in a row without an occurrence, 10,000 by default. A rule whose next date is further away than that reads as finished, and its `next()` is `null`.
- `maxCandidates`: the same, for the days and times a search checks in a row, 1,000,000 by default.
- `maxOccurrences`: `all()` and `count()` stop at this many occurrences, 100,000 by default.

A rule no day matches, such as February 30th, is found when it's made, rather than by searching to these limits: its queries find nothing at once and its `count()` is 0, not `Infinity`. The same goes for a rule whose `until` ends it before any day matches.

The same query on the same rule always stops at the same place. Occurrences end in the year 9999, the last RFC 5545 writes, and a date outside the years 0000 to 9999 makes an invalid rule.

## Invalid rules

Text or options it can't read make an "Invalid Recurrence", the same as an invalid date. Nothing throws:

- `isValid()` is `false`, `toString()` is `"Invalid Recurrence"` and `toJSON()` is `null`.
- Queries find nothing: `next()` and `previous()` are `null`, `all()`, `between()` and iterating are empty, `includes()` is `false` and `count()` is 0.
- `with`, `tz` and `locale(preset)` return it, still invalid.

Unknown lines (`BEGIN:VEVENT`) and parts, values out of range (`BYHOUR=25`), both `COUNT` and `UNTIL`, a second `RRULE`, an nth weekday with `BYWEEKNO`, `VALUE=PERIOD` and RFC 7529's `RSCALE` and `SKIP` make an invalid rule.

```ts
const broken = yuga.recurrence("FREQ=SOMETIMES");

broken.isValid(); // false
broken.toString(); // "Invalid Recurrence"
broken.next(); // null
```

## Differences from rrule-temporal and rrule.js

- A floating time is in the default time zone. rrule-temporal reads it in UTC.
- Minutely and secondly rules step in wall-clock time, so they skip the repeated hour at a fall back. rrule-temporal steps them in exact time and has the repeated times twice.
- `byWeekNo` in a yearly rule is the days of the calendar year in those weeks, the same as rrule.js. A yearly rule with only `byWeekNo` is on the start's weekday, the same as rrule-temporal.
- Values out of range, unknown parts and both `COUNT` and `UNTIL` make an invalid rule. rrule-temporal drops them.
- A rule with only `RDATE` and no `RRULE` and more than one `RRULE` aren't supported.
- `humanize` is `toText`. It writes a time on the hour as `9:00 AM` (the locale's `LT`) where `toText` writes `9 AM`, "2nd to last Friday" where `toText` writes "last Friday" for any negative position, the positive positions before the negative ones, and `week starts on` for a week start other than Monday. It has no `RSCALE` and takes its words from the locale rather than its own table.
