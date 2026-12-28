---
title: Temporal cheat sheet
description: Everyday date tasks in Temporal, Date and yuga, side by side.
---

How to do the everyday date tasks with `Date`, with native `Temporal` and with yuga. Every snippet was run, with `TZ=UTC` unless it says otherwise. Where `Temporal` has no direct way, the shortest correct code is shown. For what yuga adds and when to skip it, see [Why not just use Temporal?](/about/why-not-temporal/). To pass values between the two, see [Working with Temporal](/guides/temporal/).

```ts
import { yuga as base } from "yugajs";
import { bounds, customParseFormat, diff, format, lenientParse, localizedFormat } from "yugajs/addons";

const yuga = base.with(bounds, customParseFormat, diff, format, lenientParse, localizedFormat);
```

## Now in a time zone

`Date` has no time zone of its own: it is an instant, shown in the system's zone.

```ts
Temporal.Now.zonedDateTimeISO("Asia/Tokyo").toString();
// "2024-05-15T10:20:00.123+09:00[Asia/Tokyo]"

yuga().tz("Asia/Tokyo").format();
// "2024-05-15T10:20:00+09:00"
```

## Parse an ISO string

```ts
new Date("2024-05-15T10:20:00Z").toISOString(); // "2024-05-15T10:20:00.000Z"

Temporal.Instant.from("2024-05-15T10:20:00Z").toString(); // "2024-05-15T10:20:00Z"
Temporal.ZonedDateTime.from("2024-05-15T10:20:00+09:00[Asia/Tokyo]").toString();
// "2024-05-15T10:20:00+09:00[Asia/Tokyo]"

yuga("2024-05-15T10:20:00Z").toISOString(); // "2024-05-15T10:20:00.000Z"
yuga.tz("2024-05-15 10:20", "Asia/Tokyo").toISOString(); // "2024-05-15T01:20:00.000Z"
```

`Instant.from` needs an offset or `Z`. A string with a zone name in brackets needs `ZonedDateTime.from`.

## Parse a loose string

`Temporal` reads ISO 8601 only and throws on the rest. `Date` guesses, and the guess depends on the engine.

```ts
new Date("2024-5-15").toString(); // "Wed May 15 2024 00:00:00 GMT+0000 (Coordinated Universal Time)"
new Date("15/05/2024").getTime(); // NaN

Temporal.PlainDate.from("2024-5-15"); // RangeError
// Temporal has no format-pattern parsing: split the string and pass the fields.
const [day, month, year] = "15/05/2024".split("/").map(Number);
Temporal.PlainDate.from({ year, month, day }).toString(); // "2024-05-15"

yuga("2024-5-15").format("YYYY-MM-DD"); // "2024-05-15"
yuga("15/05/2024 10:20", "DD/MM/YYYY HH:mm").format("YYYY-MM-DD HH:mm"); // "2024-05-15 10:20"
```

The pattern form needs the `customParseFormat` addon, and a loose string such as `"2024-5-15"` needs `lenientParse`. See [Parsing](/guides/parsing/).

## Add a month

From January 31 there is no February 31. `Date` rolls over into March. `Temporal` and yuga stop at the end of the month.

```ts
const date = new Date(2024, 0, 31);
date.setMonth(date.getMonth() + 1);
date.toDateString(); // "Sat Mar 02 2024"

Temporal.PlainDate.from("2024-01-31").add({ months: 1 }).toString(); // "2024-02-29"

yuga("2024-01-31").add(1, "month").format("YYYY-MM-DD"); // "2024-02-29"
```

## Add a day across a DST change

On 10 March 2024 New York's clocks went forward at 2:00. A day is 23 hours long.

```ts
const start = Temporal.ZonedDateTime.from("2024-03-09T12:00:00[America/New_York]");

start.add({ days: 1 }).toString(); // "2024-03-10T12:00:00-04:00[America/New_York]"
start.add({ hours: 24 }).toString(); // "2024-03-10T13:00:00-04:00[America/New_York]"

const day = yuga.tz("2024-03-09 12:00", "America/New_York");

day.add(1, "day").format(); // "2024-03-10T12:00:00-04:00"
day.add(24, "hour").format(); // "2024-03-10T13:00:00-04:00"
```

`Date` does this right only in the system's zone, with `setDate`. Run with `TZ=America/New_York`, `setDate` and adding 24 hours differ the same way:

```ts
const date = new Date("2024-03-09T17:00:00Z");
date.setDate(date.getDate() + 1);
date.toISOString(); // "2024-03-10T16:00:00.000Z", still noon in New York
new Date(+new Date("2024-03-09T17:00:00Z") + 24 * 3600_000).toISOString(); // "2024-03-10T17:00:00.000Z", 1 pm
```

## Start of the week and the month

`Date` has neither. `Temporal` has `startOfDay()` and nothing for weeks or months, so you subtract days or set the day. `Temporal` has no week start: `dayOfWeek` runs from 1 (Monday) to 7, so subtracting `dayOfWeek - 1` days reaches Monday. yuga's week starts on Sunday unless the locale says otherwise.

```ts
const zoned = Temporal.ZonedDateTime.from("2024-05-15T10:20:00[Asia/Tokyo]");
const tokyo = yuga.tz("2024-05-15 10:20", "Asia/Tokyo");

zoned.subtract({ days: zoned.dayOfWeek - 1 }).startOfDay().toString();
// "2024-05-13T00:00:00+09:00[Asia/Tokyo]", Monday
zoned.with({ day: 1 }).startOfDay().toString(); // "2024-05-01T00:00:00+09:00[Asia/Tokyo]"

tokyo.startOf("week").format(); // "2024-05-12T00:00:00+09:00", Sunday
tokyo.startOf("month").format(); // "2024-05-01T00:00:00+09:00"
```

## Difference in days

```ts
Math.floor((+new Date("2024-03-01") - +new Date("2024-01-15")) / 86_400_000); // 46

Temporal.PlainDate.from("2024-01-15").until("2024-03-01", { largestUnit: "days" }).days; // 46

yuga("2024-03-01").diff("2024-01-15", "day"); // 46
```

`until` and `since` give a `Temporal.Duration`, not a number. The `Date` sum counts 24-hour days, so it is wrong across a DST change. See [Compare and diff](/guides/compare-and-diff/).

## Compare

```ts
new Date("2024-01-01") < new Date("2024-02-01"); // true

// Temporal values have no < : valueOf() throws. Use compare, which gives -1, 0 or 1.
Temporal.Instant.compare("2024-01-01T00:00:00Z", "2024-02-01T00:00:00Z"); // -1
Temporal.ZonedDateTime.compare(
  Temporal.ZonedDateTime.from("2024-01-01T00:00[UTC]"),
  Temporal.ZonedDateTime.from("2024-02-01T00:00[UTC]")
); // -1

yuga("2024-01-01").isBefore("2024-02-01"); // true
```

## Format with a pattern

`Date` and `Temporal` have no format tokens. Pad the fields yourself, or cut up the ISO string.

```ts
const zoned = Temporal.ZonedDateTime.from("2024-05-15T10:20:00[Asia/Tokyo]");
const tokyo = yuga.tz("2024-05-15 10:20", "Asia/Tokyo");

new Date("2024-05-15T10:20:00Z").toISOString().slice(0, 16).replace("T", " "); // "2024-05-15 10:20", UTC only

const pad = (value: number) => String(value).padStart(2, "0");

`${zoned.year}-${pad(zoned.month)}-${pad(zoned.day)} ${pad(zoned.hour)}:${pad(zoned.minute)}`;
// "2024-05-15 10:20"

tokyo.format("YYYY-MM-DD HH:mm"); // "2024-05-15 10:20"
```

See [Format](/guides/format/).

## Format with a locale

```ts
const zoned = Temporal.ZonedDateTime.from("2024-05-15T10:20:00[Asia/Tokyo]");
const tokyo = yuga.tz("2024-05-15 10:20", "Asia/Tokyo");

new Date("2024-05-15T01:20:00Z").toLocaleString("de", { dateStyle: "long", timeStyle: "short", timeZone: "Asia/Tokyo" });
// "15. Mai 2024 um 10:20"

zoned.toLocaleString("de", { dateStyle: "long", timeStyle: "short" }); // "15. Mai 2024 um 10:20"

tokyo.locale("de").format("LLL"); // "15. Mai 2024 um 10:20", needs `localized-format`
tokyo.locale("de").format("D. MMMM YYYY, HH:mm"); // "15. Mai 2024, 10:20"
```

See [Locales](/guides/locales/).

## Convert between time zones

`Date` has no zone to convert: you can only print it in another one.

```ts
const zoned = Temporal.ZonedDateTime.from("2024-05-15T10:20:00[Asia/Tokyo]");
const tokyo = yuga.tz("2024-05-15 10:20", "Asia/Tokyo");

new Date("2024-05-15T01:20:00Z").toLocaleString("en-GB", { timeZone: "America/New_York" });
// "14/05/2024, 21:20:00"

zoned.withTimeZone("America/New_York").toString(); // "2024-05-14T21:20:00-04:00[America/New_York]"

tokyo.tz("America/New_York").format(); // "2024-05-14T21:20:00-04:00"
```

See [Time zones](/guides/time-zones/).

## To and from epoch milliseconds

```ts
const zoned = Temporal.ZonedDateTime.from("2024-05-15T10:20:00[Asia/Tokyo]");
const tokyo = yuga.tz("2024-05-15 10:20", "Asia/Tokyo");

new Date(1715736000000).toISOString(); // "2024-05-15T01:20:00.000Z"
new Date("2024-05-15T01:20:00Z").getTime(); // 1715736000000

Temporal.Instant.fromEpochMilliseconds(1715736000000).toString(); // "2024-05-15T01:20:00Z"
zoned.epochMilliseconds; // 1715736000000

yuga(1715736000000).toISOString(); // "2024-05-15T01:20:00.000Z"
tokyo.valueOf(); // 1715736000000
```

## Check validity

`Date` gives an invalid date, `Temporal` throws, yuga gives an invalid instance. Core [rolls a field out of range over](/guides/parsing/#strict-parsing): parse with a format and `true` (the `custom-parse-format` addon), and `2024-02-30` is caught.

```ts
isNaN(new Date("nope").getTime()); // true

try {
  Temporal.PlainDate.from("nope");
} catch {
  // RangeError
}
// Temporal has no isValid(): catch the RangeError.

yuga("nope").isValid(); // false
yuga("2024-02-30", "YYYY-MM-DD", true).isValid(); // false, February has no 30th
```

Without the strict flag, yuga reads `2024-02-30` as 1 March, as `Date` does. `Temporal.PlainDate.from("2024-02-30")` throws.
