---
title: recurrence
description: Recurring dates from RFC 5545 rules, the RRULE of iCalendar.
---

Imported from `yugajs/addons`. Adds a new kind of value: recurrence rules. Recurring dates from RFC 5545's `RRULE`, `RDATE` and `EXDATE`, the rules calendars share in iCalendar. Its occurrences are instances, tested against every example of the RFC and against [rrule-temporal](https://github.com/ggaabe/rrule-temporal) and [rrule.js](https://github.com/jkbrzt/rrule). It installs the [`zone-names`](/reference/addons/zone-names/), [`bounds`](/reference/addons/bounds/), [`format`](/reference/addons/format/) and [`setters`](/reference/addons/setters/) addons too.

```ts
import { yuga as base } from "yugajs";
import { recurrence } from "yugajs/addons";

const yuga = base.with(recurrence);

const standup = yuga.recurrence(
  "DTSTART;TZID=Europe/Paris:20240101T090000\nRRULE:FREQ=WEEKLY;BYDAY=MO,WE"
);

standup.next("2024-01-02T00:00Z"); // Wednesday 2024-01-03 09:00 in Paris
standup.between("2024-01-01T00:00Z", "2024-01-15T00:00Z"); // Jan 1, 3, 8 and 10 at 09:00
standup.count(); // Infinity, it has no end

const payday = yuga.recurrence({ frequency: "monthly", byDay: { weekday: "friday", nth: -1 }, count: 3 }, "2024-01-01 09:00");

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

A strict rule stays strict: `with`, `tz` and `locale` check the options they make the same way, so `with({ byWeekNumber: [1] })` on a strict weekly rule is an invalid rule.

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
| `frequency` | `string` | How often the rule repeats: `"yearly"`, `"monthly"`, `"weekly"`, `"daily"`, `"hourly"`, `"minutely"` or `"secondly"`, in any case, or a unit (`"week"`, `"w"`). |
| `start` | `Parsable` | `DTSTART`, the first occurrence if it matches the rule. It sets the time zone and the locale of the occurrences, and the parts the rule leaves out, such as the time. Read to the second, now by default. |
| `interval` | `number` | Every how many periods: `2` with `"weekly"` is every other week. 1 by default. |
| `count` | `number` | How many occurrences the rule has. |
| `until` | `Parsable` | The last moment an occurrence can be at, included. A rule can't have both `count` and `until`. A string is read in the rule's time zone, see [Time zones](#time-zones). |
| `calendar` | `string` | `RSCALE`, the calendar of the `by` parts. See [Other calendars](#other-calendars). |
| `skip` | `string` | `SKIP`: `"omit"` (the default), `"backward"` or `"forward"`, for a date the `calendar` doesn't have. |
| `byMonth` | `number[]` | The months, 1 to 12. In another `calendar`, also 13 and leap months, see [Other calendars](#other-calendars). |
| `byWeekNumber` | `number[]` | The weeks of the year, 1 to 53, and -1 is the last. Weeks start on `weekStart`, and the first one has at least 4 days of the year: ISO weeks with `"monday"`. |
| `byYearDay` | `number[]` | The days of the year, 1 to 366, and -1 is the last. |
| `byMonthDay` | `number[]` | The days of the month, 1 to 31, and -1 is the last. |
| `byDay` | `RecurrenceDay[]` | The days of the week, written out in lowercase: `"monday"`, or the nth one of the month or year, `{ weekday: "monday", nth: 1 }` for the first Monday and `{ weekday: "friday", nth: -1 }` for the last Friday. |
| `byHour` | `number[]` | The hours, 0 to 23. |
| `byMinute` | `number[]` | The minutes, 0 to 59. |
| `bySecond` | `number[]` | The seconds, 0 to 59. |
| `byPosition` | `number[]` | The occurrences to keep in each period once the other parts apply: 1 is the first, -1 the last. |
| `weekStart` | `RecurrenceWeekday` | The first day of the week, `"monday"` by default: RFC 5545's, not the locale's. |
| `dates` | `Parsable[]` | `RDATE`, dates added to the rule's. A string is read in the rule's time zone. |
| `exclude` | `Parsable[]` | `EXDATE`, dates removed from the rule's, at the same moment. A string is read in the rule's time zone. |
| `includeStart` | `boolean` | The start is an occurrence even when it doesn't match the rule, and counts toward `count`. |
| `duration` | `number \| string \| Duration` | How long each occurrence lasts: milliseconds, an ISO 8601 string such as `"PT1H"`, or a [duration](/reference/addons/duration/). See [Duration](#duration). |
| `allDay` | `boolean` | `VALUE=DATE`: every date is its start of day, and `toString` writes them without a time. An occurrence lasts one calendar day unless `duration` is set (`contains`, and `intervals` with the interval addon). |
| `maximumIterations` | `number` | See [Limits](#limits). |
| `maximumCandidates` | `number` | See [Limits](#limits). |
| `maximumOccurrences` | `number` | See [Limits](#limits). 100,000 by default. |

RFC 5545 has no part for the limits, so `toString` leaves them out. `includeStart` is written as an experimental `X-YUGA-INCLUDE-START:TRUE` line, which other readers skip, and `yuga.recurrence(text)` reads back, so a rule's own text keeps its start as an occurrence.

A literal out of range is a type error: `byMonth` (1 to 12, `yuga.RecurrenceMonth`), `byHour` (0 to 23, `yuga.RecurrenceHour`), `byMinute` and `bySecond` (0 to 59, `yuga.RecurrenceSixty`), and the `weekday` of a `byDay` object (a `yuga.RecurrenceWeekday`). Any `number` (a variable, a computed value) still type-checks, and a value out of range makes an [invalid rule](#invalid-rules) when it runs. `yuga.RecurrenceOptions` and `yuga.RecurrenceDay` take type parameters for these, `number` by default.

## `Recurrence`

A rule never changes. Its occurrences are instances in the time zone and locale of its start, in order and without duplicates.

### Queries

```ts nocheck
next(after?: Parsable, inclusive?: boolean, options?: { decided?: boolean }): Yuga | null
previous(before?: Parsable, inclusive?: boolean, options?: { decided?: boolean }): Yuga | null
between(from: Parsable, to: Parsable, inclusive?: boolean, options?: { decided?: boolean }): Yuga[]
all(limit?: number): Yuga[]
iterate(from?: Parsable): Generator<Yuga>
[Symbol.iterator](): Generator<Yuga>
contains(date: Parsable, unit?: Unit | "isoWeek"): boolean
intervals(from: Parsable, to: Parsable, inclusive?: boolean): Interval[]
intervals(range: Interval, inclusive?: boolean): Interval[]
count(): number
isValid(): boolean
```

- `next` is the first occurrence after a date and `previous` the last one before it, now by default, `null` when there's none. With `inclusive`, an occurrence at the date itself counts, and at either date for `between`.
- With `{ decided: true }`, `next` and `previous` return `{ date, decided }` and `between` returns `{ dates, decided }`. `decided` is `false` when the search stopped at a [limit](#limits) rather than reaching an answer.
- `all` is every occurrence, or the first `limit` ones. A rule without `count` or `until` has no end: `all()` is its first `maximumOccurrences`.
- `iterate` is the occurrences at or after a date, from the start by default, and iterating the rule (`for (const date of rule)`) is all of them. Both are lazy, so a loop can stop anywhere, even in a rule without an end.
- `contains` checks if a date is an occurrence, at the same moment. With a unit it checks if an occurrence is in the same unit as the date, in the rule's time zone, as `interval.contains` does: `contains(date, "day")` is whether the rule occurs on that day. `"week"` starts on the locale's first day of the week. With a [`duration`](#duration) an occurrence is a window, `[start, start + duration)`: a date inside it counts, and with a unit so does any window that overlaps the unit, even one that started before it (a two-hour occurrence at 23:00 is on the next day too). A window that ends where the unit starts doesn't overlap it. An all-day occurrence without a `duration` lasts one calendar day (RFC 5545), so any moment of that day is in the rule. `contains` answers by the rule itself (`count`, `until`, `dates` and `exclude`): it isn't cut at `maximumOccurrences` the way `all()` is, a daily rule with `count: 150000` contains its 120,000th day.
- `intervals` is described in [Duration](#duration), and `conflicts` is added by [`recurrenceConflicts`](/reference/addons/recurrence-conflicts/). `between` also takes an [interval](/reference/addons/interval/) as the range, half-open like its `contains`.
- `count` is the number of occurrences, `maximumOccurrences` at most, and `Infinity` for a rule without an end.
- An invalid date finds nothing: `next("not a date")` is `null`.

```ts
const workdays = yuga.recurrence(
  { frequency: "daily", byDay: ["monday", "tuesday", "wednesday", "thursday", "friday"] },
  "2024-01-01 09:00"
);

workdays.all(3); // Jan 1, 2 and 3 at 09:00
workdays.previous("2024-01-08"); // Friday Jan 5 at 09:00
workdays.contains("2024-01-06 09:00"); // false, a Saturday
workdays.contains("2024-01-05 17:30", "day"); // true, Friday has an occurrence

for (const date of workdays.iterate("2024-03-01")) {
  if (date.isAfter("2024-03-08")) break;
}
```

### Duration

A rule with a `duration` has occurrences that last. Each is a window, `[start, start + duration)`, and `rule.duration()` is the duration (a [`Duration`](/reference/addons/duration/), `null` when unset or invalid), with the [`duration`](/reference/addons/duration/) addon. `rule.options.duration` is what the rule was given.

```ts
import { yuga as base } from "yugajs";
import { duration, recurrence } from "yugajs/addons";

const yuga = base.with(recurrence, duration);
const standup = yuga.recurrence(
  { frequency: "daily", byDay: ["monday", "tuesday", "wednesday", "thursday", "friday"], duration: "PT30M" },
  "2024-01-01 09:00"
);

standup.duration()?.toISOString(); // "PT30M"
standup.contains("2024-01-01 09:10"); // true, inside the 09:00 window
standup.contains("2024-01-01 09:40"); // false
standup.toString(); // "DTSTART:20240101T090000\nRRULE:FREQ=DAILY;BYDAY=MO,TU,WE,TH,FR\nDURATION:PT30M"
```

- `toString()` writes a `DURATION` line and `yuga.recurrence()` reads it back.
- Days and weeks are calendar days, as in RFC 5545: a day across a DST change lasts 23 or 25 hours. The rest is exact time. A duration of milliseconds or of hours is exact time.
- A duration RFC 5545 can't write makes an [invalid rule](#invalid-rules): a fraction of a second or of a day, years or months, parts of opposite signs, and a negative duration.
- An all-day rule without a `duration` lasts one calendar day, in the rule's time zone, so `rule.contains(date)` is true for any moment of its days. An explicit `duration` wins.
- An all-day rule ignores `byHour`, `byMinute` and `bySecond`, and is invalid with an `hourly`, `minutely` or `secondly` frequency (RFC 5545).

With the [`interval`](/reference/addons/interval/) addon installed too, in either order, `intervals(from, to)` is the occurrences in a range as intervals of the rule's duration, and an all-day rule's are whole days. `between` and `intervals` take an `Interval` as the range.

```ts
import { yuga as base } from "yugajs";
import { interval, recurrence } from "yugajs/addons";

const yuga = base.with(recurrence, interval);
const rule = yuga.recurrence({ frequency: "daily", duration: "PT2H" }, "2024-01-01 23:00");

rule.intervals("2024-01-02 00:30", "2024-01-02 01:00").map((i) => i.format("MM-DD HH:mm")); // ["01-01 23:00 – 01-02 01:00"]
rule.between("2024-01-02 00:30", "2024-01-02 01:00").length; // 0
```

- `intervals` takes the occurrences that overlap the range, so one that started before it counts, and one that only touches it doesn't (`inclusive` counts it). `between` takes the ones that start in it. It's `maximumOccurrences` at most, and none without a `duration` or for a range it can't read.

### Conflicts

Whether two rules share an instant is the [`recurrenceConflicts`](/reference/addons/recurrence-conflicts/) addon. Without it a rule has no `conflicts` method and `yuga.recurrence` has no `conflicts`, and everything else on rules, `contains` included, is exact the same.

### Change

```ts nocheck
readonly options: RecurrenceRule
with(options: Partial<RecurrenceOptions>): Recurrence
tz(zone: string, keepLocalTime?: boolean): Recurrence
locale(): string
locale(preset: string): Recurrence
```

- `options` are the rule's options, normalized: lists sorted and without duplicates, `byDay` as weekdays and `{ weekday, nth }` objects, `null` where a part is unset, and every date an instance in the rule's time zone and locale. An invalid rule's are the options as given.
- `with` is a new rule with some options changed. `undefined` removes one.
- `tz` is the same rule in another time zone, at the same moments: a 09:00 rule in New York is a 15:00 rule in Paris. With `keepLocalTime` it keeps the wall clock, and an all-day rule always keeps its dates.
- `locale` gets the locale of the occurrences, or returns the rule with another one.

#### One occurrence

To cancel one occurrence, add its date to `exclude`. To move it, add its new date to `dates` too. A date in `exclude` is removed even when `dates` has it.

```ts
import { yuga as base } from "yugajs";
import { format, recurrence } from "yugajs/addons";

const yuga = base.with(recurrence, format);

const weekly = yuga.recurrence({ frequency: "weekly", count: 3 }, "2026-03-02 09:00");

// Move 9 March to 10 March at 14:00.
const moved = weekly.with({
  exclude: [...weekly.options.exclude, "2026-03-09 09:00"],
  dates: [...weekly.options.dates, "2026-03-10 14:00"],
});

[...moved.all()].map((date) => date.format("D HH:mm")); // ["2 09:00", "10 14:00", "16 09:00"]
```

#### From a calendar event

A rule's text has the `DTSTART`, `RRULE`, `RDATE`, `EXDATE` and `DURATION` lines only: a whole `VEVENT` is invalid. Pick those lines. An event with `DTEND` has no `DURATION`: give its length, from `DTSTART` to `DTEND`, as `duration`:

```ts
import { yuga as base } from "yugajs";
import { duration, format, recurrence } from "yugajs/addons";

const yuga = base.with(recurrence, duration, format);

const event = [
  "BEGIN:VEVENT",
  "UID:1@example.com",
  "SUMMARY:Standup",
  "DTSTART;TZID=Europe/Paris:20260302T090000",
  "DTEND;TZID=Europe/Paris:20260302T091500",
  "RRULE:FREQ=WEEKLY;COUNT=3",
  "EXDATE;TZID=Europe/Paris:20260309T090000",
  "END:VEVENT",
].join("\r\n");

const lines = event.split("\r\n").filter((line) => /^(DTSTART|RRULE|RDATE|EXDATE|DURATION)[;:]/.test(line));
const standup = yuga.recurrence(lines.join("\n")).with({ duration: "PT15M" });

[...standup.all()].map((date) => date.format("D HH:mm")); // ["2 09:00", "16 09:00"]
```

A long line can be folded (the next one starts with a space): join folded lines before picking them.

### Output

```ts nocheck
toString(): string
toJSON(): string | null
```

The iCalendar lines, which `yuga.recurrence` reads back. A time zone is a `TZID` and UTC a `Z`. The system's time zone has neither: its times are floating. `UNTIL` is in UTC for a rule in a time zone, as RFC 5545 asks. An invalid rule is `"Invalid Recurrence"`, and its `toJSON()` is `null`.

`console.log` and `util.inspect` print a rule readably in Node.js, Deno and Bun, as its `toString()` in `Recurrence<…>`, in development only (a production build, `process.env.NODE_ENV === "production"`, prints the raw object):

```ts
const payday = yuga.recurrence({ frequency: "monthly", byDay: { weekday: "friday", nth: -1 }, count: 3 }, "2024-01-01 09:00");

console.log(payday);
// Recurrence<DTSTART:20240101T090000
// RRULE:FREQ=MONTHLY;COUNT=3;BYDAY=-1FR>
```

### In words

```ts nocheck
humanize(options?: yuga.RecurrenceHumanizeOptions): string
```

The rule in words, rrule-temporal's `toText`, in the rule's locale. An invalid rule is `"Invalid Recurrence"`.

```ts
const rule = yuga.recurrence(
  { frequency: "weekly", interval: 2, byDay: ["monday", "wednesday"], count: 10 },
  yuga.tz("2025-01-06 09:30", "America/New_York")
);

rule.humanize(); // "every 2 weeks on Monday and Wednesday at 9:30 AM EST for 10 times"
rule.humanize({ start: true, zone: false }); // "every 2 weeks on Monday and Wednesday at 9:30 AM starting from January 6, 2025 for 10 times"
```

- `start` adds the date of the start (`false` by default).
- `zone` adds the time zone's abbreviation after the times (`true` by default). A floating rule, with no time zone, has none.
- A rule in another calendar (`calendar`, RSCALE) is described in that calendar, `skip` included.
- A rule with more than 100 times a day cuts the list at 100.

For another language, import its recurrence [pack](/guides/locales/#locale-packs):

```ts
import { yuga as base } from "yugajs";
import { recurrence } from "yugajs/addons";
import fr from "yugajs/locale/recurrence/fr";

const yuga = base.with(recurrence);

const french = yuga.locale("fr", [fr]);
const rule = french.recurrence(
  { frequency: "weekly", interval: 2, byDay: ["monday", "wednesday"], count: 10 },
  french.tz("2025-01-06 09:30", "America/New_York")
);

rule.humanize(); // "toutes les 2 semaines le lundi et mercredi à 09:30 EST 10 fois"
```

Without a pack, a language other than English gets no English words. The names, numbers and times from `Intl` are put side by side: `"2 semaines · lundi et mercredi · 09:30 EST · 10×"`.

The phrases are a locale's `recurrence`, of the type `yuga.RecurrenceWords`. Each is a whole phrase with placeholders such as `{days}` or `{n}`, so a language orders its own words. Change the ones you want with [`yuga.define`](/guides/locales/#your-own-locale), the rest stay:

```ts
yuga.define({ locales: { en: { recurrence: { count: "{n} occurrences" } } } });

yuga.recurrence({ frequency: "daily", count: 3 }, "2025-01-06 09:30").humanize(); // "every day at 9:30 AM 3 occurrences"
```

## All-day dates in another time zone

An all-day occurrence is the start of its day in the rule's time zone, an instant. Converting it to another zone can change its date. To read the dates in another zone, move the rule first, an all-day rule keeps its dates:

```ts
const birthday = yuga.recurrence({ frequency: "yearly", allDay: true }, yuga.tz("2024-05-10", "Asia/Jerusalem"));
const occurrence = birthday.next("2025-01-01");

occurrence?.tz("America/New_York").date(); // 9
birthday.tz("America/New_York").next("2025-01-01")?.date(); // 10
```

For an occurrence you already have, keep its wall clock:

```ts
const birthday = yuga.recurrence({ frequency: "yearly", allDay: true }, yuga.tz("2024-05-10", "Asia/Jerusalem"));

birthday.next("2025-01-01")?.tz("America/New_York", true).date(); // 10
```

## Other calendars

`calendar` and `skip` are RFC 7529's `RSCALE` and `SKIP`, written `RSCALE=HEBREW;SKIP=FORWARD` in text. Install the [`chronology`](/reference/addons/chronology/) addon, which has the calendars (or [`custom-chronology`](/reference/addons/custom-chronology/) for your own). `byMonth`, `byMonthDay`, `byYearDay` and the nth weekday of `byDay` are then the calendar's. The start, `until` and the occurrences stay Gregorian instants.

```ts
import { yuga as base } from "yugajs";
import { chronology, recurrence } from "yugajs/addons";

const yuga = base.with(recurrence, chronology);

// The 1st of Tishrei, the Hebrew new year.
const newYear = yuga.recurrence({ frequency: "yearly", calendar: "hebrew", byMonth: 1, byMonthDay: 1 }, "2024-10-03 09:00");

newYear.all(2); // 2024-10-03 and 2025-09-23
```

- A leap month is `{ month: 5, leap: true }` in `byMonth` (`5L` in text). A plain `5` is the regular month only.
- `skip` says what happens to a date the calendar doesn't have, such as the 30th of a 29-day month: `"omit"` leaves it out, `"backward"` and `"forward"` move it to the previous or next valid date.
- A calendar the addon doesn't have is an invalid rule. Without `calendar`, `skip` is ignored.
- `byWeekNumber` works in the Gregorian calendar only, and `conflicts` lists the occurrences of a rule in another calendar rather than calculating them.

## Time zones

Rules expand in wall-clock time, the same as rrule.js, so a weekly 09:00 rule stays at 09:00 across DST.

- Dates that don't exist are left out, and don't count toward `count`: the 31st of a shorter month, February 29th in other years.
- A time the time zone skips moves forward by the length of the gap, as RFC 5545 asks: a daily 02:30 rule is at 03:30 on the day of the spring forward, and at 02:30 on the others.
- A time the time zone repeats is the earlier one. Hourly and faster rules step in wall-clock time too, so at a fall back they skip the repeated hour.
- A start in a time the time zone skips moves forward, 02:30 to 03:30, and the whole series with it.
- A start at the later of a repeated time keeps its offset. `toString`'s `DTSTART;TZID=` has no offset, so read back it's the earlier one.
- `byPosition` picks among the times that exist.
- A date without an offset is read in the rule's time zone, the start's, not in the system's: in `dates`, `exclude` and `until`, as RFC 5545 reads `RDATE`, `EXDATE` and `UNTIL`, and in `contains`, `next`, `previous`, `between`, `iterate` and `intervals`. An instance, `Date`, number or string with an offset keeps its moment.
- So for a 09:00 rule in Tokyo, on a computer in Paris, `contains("2024-01-03T09:00")` is `true`, and `next("2024-01-03T08:00")` is 09:00 on 3 January in Tokyo. In 0.4.0, which read the system's zone, `includes` was `false` and `next` was 4 January.
- An all-day rule's dates are their start of day, later where the time zone skips midnight, and an all-day occurrence ends at the start of the next day, whatever the clocks did. RFC 5545 has no `TZID` on a date, so `toString` writes the time zone of the days as an `X-YUGA-TZID:` line, and `yuga.recurrence` reads it back. The earlier `DTSTART;VALUE=DATE;TZID=` is still read, but not with `strict`; with both, the `TZID` wins, and `strict` rejects the rule. On a rule that isn't all-day the `X-YUGA-TZID` line is left out, as other `X-` lines are. A floating all-day rule is the standard `DTSTART;VALUE=DATE:`.

```ts
const fallBack = yuga.tz("2024-11-03 00:30", "America/New_York");
const springForward = yuga.tz("2024-03-10 02:30", "America/New_York");

// 00:30, 01:00, 01:30 EDT, then 02:00, 02:30, 03:00 EST
yuga.recurrence({ frequency: "minutely", interval: 30, count: 6 }, fallBack).all();
yuga.recurrence({ frequency: "daily", count: 2 }, springForward).all(); // 03:30 on March 10th and 11th
```

## Limits

A rule can have no end, or parts that never match, such as February 30th. Queries stop rather than hang or run out of memory, as if the rule had no more occurrences:

- `maximumIterations`: a search stops after this many periods in a row without an occurrence, 200,000 by default, and 10,000 in another calendar. A rule whose next date is further away than that reads as finished, and its `next()` is `null`.
- `maximumCandidates`: the same, for the days and times a search checks in a row, 2,000,000 by default, and 1,000,000 in another calendar.
- `maximumOccurrences`: `all()`, `between()` and `count()` stop at this many occurrences, 100,000 by default. `next()` and `previous()` don't stop at it.

`next`, `previous` and `between` tell a rule that ended from a search that stopped at a limit:

```ts
// February 29th, with a search that stops after one year without it.
const leapDay = yuga.recurrence({ frequency: "yearly", byMonth: 2, byMonthDay: 29, maximumIterations: 1 }, "2024-02-29 09:00");

leapDay.next("2024-03-01"); // null
leapDay.next("2024-03-01", false, { decided: true }); // { date: null, decided: false }
```

A rule no day matches, such as February 30th, is found when it's made, rather than by searching to these limits: its queries find nothing at once and its `count()` is 0, not `Infinity`. The same goes for a rule whose `until` ends it before any day matches.

The same query on the same rule always stops at the same place. Occurrences end in the year 9999, the last RFC 5545 writes, and a date outside the years 0000 to 9999 makes an invalid rule.

## Invalid rules

Text or options it can't read make an "Invalid Recurrence", the same as an invalid date. Input of the declared types doesn't throw:

- `isValid()` is `false`, `toString()` is `"Invalid Recurrence"` and `toJSON()` is `null`.
- Queries find nothing: `next()` and `previous()` are `null`, `all()`, `between()` and iterating are empty, `contains()` is `false` and `count()` is 0.
- `with`, `tz` and `locale(preset)` return it, still invalid.

Unknown lines (`BEGIN:VEVENT`) and parts, values out of range (`BYHOUR=25`), both `COUNT` and `UNTIL`, a second `RRULE`, an nth weekday with `BYWEEKNO`, `VALUE=PERIOD` and a calendar yuga doesn't have make an invalid rule.

```ts
const broken = yuga.recurrence("FREQ=SOMETIMES");

broken.isValid(); // false
broken.toString(); // "Invalid Recurrence"
broken.next(); // null
```

## Differences from rrule-temporal and rrule.js

- A floating time is in the default time zone. rrule-temporal reads it in UTC.
- Minutely and secondly rules step in wall-clock time, so they skip the repeated hour at a fall back. rrule-temporal steps them in exact time and has the repeated times twice.
- `byWeekNumber` in a yearly rule is the days of the calendar year in those weeks, the same as rrule.js. A yearly rule with only `byWeekNumber` is on the start's weekday, the same as rrule-temporal.
- Values out of range, unknown parts and both `COUNT` and `UNTIL` make an invalid rule. rrule-temporal drops them.
- A rule with only `RDATE` and no `RRULE` and more than one `RRULE` aren't supported.
- `humanize` is `toText`. It writes a time on the hour as `9:00 AM` (the locale's `LT`) where `toText` writes `9 AM`, "2nd to last Friday" where `toText` writes "last Friday" for any negative position, the positive positions before the negative ones, and `week starts on` for a week start other than Monday. It takes its words from the locale rather than its own table.
