---
title: duration
description: Lengths of time, Day.js's duration plugin.
---

Imported from `yugajs/addons`. Adds a new kind of value: durations. Replaces Day.js's `duration` addon. It installs the [`locales`](/reference/addons/locales/) addon too. It doesn't install [`setters`](/reference/addons/setters/): to call `date.set()` or `date.month(3)`, install it, `base.with(duration, setters)`. Without it, in JavaScript without types, `date.month(3)` ignores the argument and returns the month.

```ts
import { yuga as base } from "yugajs";
import { duration } from "yugajs/addons";

const yuga = base.with(duration);

yuga.duration(90, "minutes").hours(); // 1
yuga.duration({ hours: 1, minutes: 30 }).asMinutes(); // 90
yuga.duration("P1DT2H").asHours(); // 26
yuga.duration(Temporal.Duration.from({ hours: 2 })).asMinutes(); // 120
yuga("2024-05-15").add(yuga.duration({ days: 1 })); // 2024-05-16
```

## Adds

### `yuga.duration()`

```ts nocheck
yuga.duration(value?: DurationInput, unit?: yuga.Unit): Duration
```

A duration of a number of a unit (milliseconds by default), an object of parts (`{ hours: 1, minutes: 30 }`, any spelling of a unit), an ISO 8601 string, a `Temporal.Duration` or another duration.

A number is balanced into parts: 90 minutes is 1 hour and 30 minutes. An object or a string keeps its parts as given: `yuga.duration({ minutes: 90 }).minutes()` is 90.

`yuga.duration()`, `as()`, `add()` and `subtract()` take every `yuga.Unit`: `"quarter"` is three months, `"date"` and `"D"` a day. A duration has no quarter part, so `get("quarter")` is `NaN`, and `DurationUnit`, the type of the unit `get()` takes, leaves quarters out. Day.js has neither quarters nor dates in a duration.

### `yuga.isDuration()`

```ts nocheck
yuga.isDuration(value: unknown): value is Duration
```

Checks if a value is a duration.

### `add()` and `subtract()` with a duration

```ts nocheck
add(duration: Duration): Yuga
subtract(duration: Duration): Yuga
```

Adds a duration to an instance: the years and months together, then the weeks and days, then the time. The end of a month is clamped once, after the years and months, the same as Temporal: February 29, 2020 plus 1 year and 1 month is March 29, 2021.

## `Duration`

A length of time. It never changes: `add` and `subtract` return a new one. A week is 7 days, a month 365 / 12 days and a year 365 days, as in Day.js.

### `isValid()`

```ts nocheck
isValid(): boolean
```

Input a duration can't read is an invalid duration, not a zero one: text that isn't ISO 8601, an object with a key that isn't a unit, a `NaN` or infinite number. An invalid duration has `NaN` parts and totals, `"Invalid Duration"` as its `toISOString()` and `format()`, `null` as its `toJSON()` and `toTemporal()`, and adding it to a date gives an invalid date.

```ts
yuga.duration("x").isValid(); // false
yuga.duration("x").toISOString(); // "Invalid Duration"
```

### Parts

```ts nocheck
get(unit: DurationUnit): number
years(): number  // and months(), weeks(), days(), hours(), minutes(), seconds(), milliseconds()
```

A part of the duration. A number's parts are balanced, an object's are as given. `weeks()` is the days divided by 7.

### Totals

```ts nocheck
as(unit: yuga.Unit): number
asHours(): number  // and asYears(), asMonths(), asWeeks(), asDays(), asMinutes(), asSeconds(), asMilliseconds()
valueOf(): number
```

The whole duration in a unit: `yuga.duration(90, "minutes").as("hours")` is 1.5. `valueOf()` is the milliseconds, so durations compare and subtract.

### `add()` and `subtract()`

```ts nocheck
add(value: DurationInput, unit?: yuga.Unit): Duration
subtract(value: DurationInput, unit?: yuga.Unit): Duration
```

A new duration with a value added or subtracted, balanced like a number.

### Output

```ts nocheck
format(template?: string): string
toISOString(): string
toJSON(): string | null
humanize(withSuffix?: boolean | HumanizeOptions): string
toTemporal(): Temporal.Duration | null
```

```ts
const length = yuga.duration({ hours: 1, minutes: 30 });

length.toISOString(); // "PT1H30M"
length.format("H:mm"); // "1:30"
length.toTemporal(); // Temporal.Duration PT1H30M
console.log(length); // Duration<PT1H30M>
```

- `format` takes the tokens `Y YY YYYY M MM D DD H HH m mm s ss SSS` and `[escaped text]`, `"YYYY-MM-DDTHH:mm:ss"` by default.
- `toISOString` turns weeks into days, and is `"P0D"` when empty.
- `structuredClone`, `postMessage` and IndexedDB give a plain object without the methods, so send `toISOString()` and read it back with `yuga.duration(text)`. Each part keeps its sign: `{ months: 1, days: -1 }` is `P1M-1D`.
- `console.log` and `util.inspect` print a duration readably in Node.js, Deno and Bun, as its `toISOString()` in `Duration<…>`, in development only: a production build (`process.env.NODE_ENV === "production"`) prints the raw object.
- `toTemporal` needs whole years, months, weeks and days, and parts of one sign. It returns `null` otherwise. A fraction of a millisecond is split into whole microseconds and nanoseconds: 8572678.37 ms is `PT2H22M52.67837S`, with 370 microseconds and no nanoseconds.

The [`duration-format`](/reference/addons/duration-format/) addon adds `toLocaleString()`, every part in words in the duration's locale: "1 hour, 30 minutes". It also replaces `format` with moment-duration-format's templates, whose tokens differ from these.

### `humanize()`

The duration in words, with the words and thresholds of the [`relative-time`](/reference/addons/relative-time/) addon, which has to be installed too:

```ts
import { yuga as base } from "yugajs";
import { duration, relativeTime } from "yugajs/addons";

const yuga = base.with(duration, relativeTime);

yuga.duration(2, "days").humanize(); // "2 days"
yuga.duration(2, "hours").humanize(true); // "in 2 hours"
yuga.duration(-2, "hours").humanize(true); // "2 hours ago"
```

Instead of the boolean, it takes an options object:

| Option | Type | Description |
| --- | --- | --- |
| `withSuffix` | `boolean` | Adds the "in" or "ago". |
| `numeric` | `"auto" \| "always" \| "never"` | Words or counts, see [Words or counts](/reference/addons/relative-time/#words-or-counts). The one `relative-time` was installed with by default. |
| `round` | `boolean` | `false` skips the thresholds and gives the largest whole unit. `true` by default. |

```ts
yuga.duration(1, "minute").humanize({ numeric: "always" }); // "1 minute"
yuga.duration(45, "minutes").humanize(); // "an hour"
yuga.duration(45, "minutes").humanize({ round: false }); // "45 minutes"
yuga.duration(45, "minutes").humanize({ round: false, withSuffix: true }); // "in 45 minutes"
```

With `round: false`, the duration is balanced first: `{ minutes: 90 }` is "an hour" and 2 weeks is "14 days". Under a second is "a few seconds" in `en`, and "0 seconds" in locales built from `Intl`.

A threshold's unit (`d`) can be spelled any way, `"days"`, `"d"` or `"w"`, as in `fromNow`.

### `locale()` and `clone()`

```ts nocheck
locale(): string
locale(preset: string): Duration
clone(): Duration
```

The duration's locale, the one `humanize` uses: the factory's locale when it was created.

## Differences from Day.js

- A duration can be made from another duration. Day.js gives `NaN`.
- Adding a duration to an instance adds its weeks. Day.js drops them.
- Adding years and months to the end of a month clamps once. Day.js clamps after the years and again after the months, so it can end a day earlier (March 28, 2021 for the example above).
- `format` writes `0` for a part the duration doesn't have. Day.js writes "undefined".
- `humanize` measures months and years with their fixed lengths. Day.js measures them from today.
