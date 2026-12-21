---
title: yugajs
description: Everything core yuga exports, without an addon.
---

Imported from `yugajs`.

```ts
import { yuga } from "yugajs";

const day = yuga("2024-05-15T10:20:00Z").tz("Asia/Tokyo");

day.hour(); // 19
day.add(1, "month").format("dddd, MMMM D"); // "Saturday, June 15"
day.isBefore("2024-06-01"); // true
```

[Addons](/start/addons/) add to instances and to `yuga`, installed with [`yuga.with()`](#yugawith). Each one's methods are on its own page.

## Create

### `yuga()`

```ts nocheck
yuga(parsable?: Parsable): Yuga
yuga(parsable: Parsable, options: Options): Yuga
yuga(parsable: Parsable, format: string | string[], locale?: string | Locale, strict?: boolean): Yuga
yuga(parsable: Parsable, format: string | string[], strict: boolean): Yuga
```

Creates an instance, now by default. Strings without a format are ISO 8601, RFC 2822 (`"Wed, 15 May 2024 10:20:00 GMT"`), or Day.js's loose `YYYY-MM-DD HH:mm:ss.SSS`, in the system's time zone. A value yuga can't read gives an invalid instance instead of throwing.

```ts
yuga("2024-05-15 10:20");
yuga("2024-05-15 10:20", { utc: true });
yuga("2024-05-15", { locale: "fr" });
yuga("not a date").isValid(); // false
```

The forms with a format need the [`custom-parse-format`](/reference/addons/custom-parse-format/) addon. Without it, a string with a format is invalid.

### `yuga.utc()`

```ts nocheck
yuga.utc(parsable?: Parsable, format?: string | string[], locale?: string | Locale | boolean, strict?: boolean): Yuga
```

Creates an instance in UTC: `yuga(parsable, { utc: true })`. Day.js's `dayjs.utc`.

### `yuga.tz()`

```ts nocheck
yuga.tz(parsable: Parsable, zone?: string): Yuga
yuga.tz(parsable: Parsable, format: string, zone: string): Yuga
yuga.tz.guess(): string
yuga.tz.setDefault(zone?: string): void
```

Creates an instance in a time zone, Day.js's `dayjs.tz`. Wall-clock values, such as strings without an offset or plain Temporal values, are read in the zone. Moments, such as numbers, dates, instants or strings with an offset, keep their moment. An unknown zone gives an invalid instance, and `setDefault` ignores it.

`guess()` is the system's time zone. `setDefault(zone)` sets the time zone of new instances that don't set one, and `setDefault()` goes back to the system's.

```ts
yuga.tz("2024-05-15 10:20", "Asia/Tokyo").toISOString(); // "2024-05-15T01:20:00.000Z"
```

### `yuga.unix()`

```ts nocheck
yuga.unix(seconds: number | bigint): Yuga
```

Creates an instance from seconds since the Unix epoch.

### `yuga.isYuga()`

```ts nocheck
yuga.isYuga(value: unknown): value is Yuga
```

Checks if a value is a yuga instance.

### Options

The second argument of `yuga(parsable, options)`.

| Option | Type | Description |
| --- | --- | --- |
| `utc` | `boolean` | Use UTC instead of the system's time zone. A parsable with a time zone of its own (an instance, a `Temporal.ZonedDateTime`) keeps it. |
| `zone` | `string` | The time zone: an IANA name, or an offset such as `"+05:30"`. It wins over `utc` and the parsable's time zone. Wall-clock values are read in it. |
| `locale` | `string \| Locale` | The instance's locale, by name or as an object to register. The global locale by default, or the parsed instance's. |
| `format` | `string \| string[]` | The format of a string, or a list where the first that parses wins. Needs `custom-parse-format`. |
| `strict` | `boolean` | A string that doesn't format back to itself is invalid. |

## Locales

### `yuga.locale()`

```ts nocheck
yuga.locale(): string
yuga.locale(preset: string | Locale, object?: Locale): string
```

Gets or sets the global locale, the one new instances use, and returns its name. A name is any BCP 47 tag, built from `Intl` the first time it's used, or a registered locale. A name with an object registers the object under that name. An unknown name keeps the current locale. At most 512 tags are built from `Intl`, so a tag from user input can't grow the list without end: a new tag past that is unknown, and warns once in development. Locale objects you register aren't limited. See [Locales](/guides/locales/).

```ts
yuga.locale("de");
yuga("2024-05-15").format("dddd"); // "Mittwoch"
yuga.locale("en");
```

### `yuga.locales`, `yuga.Ls` and `yuga.en`

Every registered locale by name (`Ls` is Day.js's name for it), and the built-in English locale.

## Addons

### `yuga.with()`

```ts nocheck
yuga.with(addon: Addon<Config, Added>, config?: Config): Factory<Ids | Added>
yuga.with(...addons: Addon<undefined, Added>[]): Factory<Ids | Added>
```

Returns a new factory with the [addons](/start/addons/) installed, and leaves the one it was called on as it is. Calls chain: `yuga.with(a, b).with(c)`. The new factory has its own methods, hooks, settings and format tokens, each a copy of its parent's.

```ts
import { yuga as base } from "yugajs";
import { relativeTime, weeks } from "yugajs/addons";

const configured = base.with(relativeTime, { rounding: Math.floor }).with(weeks);

configured("2024-05-15").isoWeek(); // 20
```

- Given an addon and a config, `with` installs it with that config. Given several addons, each has its default config.
- An addon that is installed already with the same config object (`===`) returns the factory itself. A new object literal with the same contents makes a new factory, so define a configured factory once and import it. With a different config, or none (`f.with(a)` on a factory that has `a` with a config), the new factory has the new config and the parent keeps its own.
- The addons an addon depends on are installed first, with their default config. One that's installed already is never installed again, so its config stays.
- Settings (the current locale, the default time zone) are copied from the parent when the new factory is made, then independent. Time zone data and the registered locales (`yuga.locale(name, object)`, `updateLocale`) are shared by every factory.
- An instance of any factory works in the others (`isSame`, `diff`, `isYuga`), and a method returns an instance of the factory it was called on. `yuga(instance)` moves an instance into `yuga`.
- It never throws. Something that isn't an addon is skipped, and an addon that throws when it installs is left out, with a `console.warn` in development (`process.env.NODE_ENV` isn't `"production"`; bundlers replace that text, so it costs nothing in production).

`extend` and `plug` are gone, with no aliases: `yuga.extend(a)` and `yuga.plug(b)` are `yuga.with(a, b)`, and it returns a new factory rather than changing `yuga`. See [Migrate from Day.js](/start/from-dayjs/) for the codemod.

### `yuga.augment()`

```ts nocheck
yuga.augment(...fns: ((Class: YugaClass, factory: Factory) => void)[], options?: { warn?: boolean }): void
```

An escape hatch that changes yuga for every factory, the ones made before too: each function gets core's class and the root factory. Passing an addon is a type error and does nothing. A function that throws is reported with a `console.warn` in development, and the rest still run. The first call logs a warning in development unless `options.warn` is `false`. See [Patch yuga with augment](/guides/augment/).

### `defineAddon()`

```ts nocheck
import { defineAddon, type Addon } from "yugajs";

defineAddon<Config, Id extends string = never>(
  install: (config: Config, Class: YugaClass<Id>, factory: Factory<Id>) => void,
  dependencies?: readonly Addon<never, Id>[]
): Addon<Config, Id>
```

Makes an addon, for `with`. It returns the function you pass as it is (with `dependencies` on it), and the call types its arguments. An addon gets its config, the factory's instance class and the factory, and runs once for each factory it is installed in. The class has `prototype` and `create(epoch, zone, locale?, chronology?)`, which makes an instance without parsing. `Addon<undefined>` takes no config. `Id` is the addon's id (and those of the addons it needs), the key of its entry in `yuga.AddonKinds`, which types what it adds to each factory that has it. See [Write an addon](/guides/write-an-addon/).

### `yugajs/addons` and `yugajs/helpers`

Every built-in addon is a named export of `yugajs/addons`, and of its own entry, `yugajs/addons/<name>`, for code that isn't bundled. The helpers addons share (`templateFor`, `intlNameOf`, `rtfOf`, `unitWords`, `relativeWords`, `weekYear`) are public in `yugajs/helpers`, for addons of your own.

## Get and set

Without an argument a unit's method gets it. With one it returns a new instance with the unit set. Values out of range carry over to the next unit, as in Day.js.

| Method | Unit |
| --- | --- |
| `millisecond()` | 0 to 999 |
| `second()` | 0 to 59 |
| `minute()` | 0 to 59 |
| `hour()` | 0 to 23 |
| `date()` | The day of the month, 1 to 31 |
| `day()` | The day of the week, 0 (Sunday) to 6 |
| `week()` | The ISO week of the year |
| `month()` | 0 (January) to 11 |
| `quarter()` | 1 to 4 |
| `year()` | The year |

### `get()` and `set()`

```ts nocheck
get(unit: Unit): number
set(unit: Unit, value: number): Yuga
```

The same as the unit's method: `get("hour")` is `hour()`, and `set("hour", 9)` is `hour(9)`.

### `daysInMonth()`

```ts nocheck
daysInMonth(): number
```

The number of days in the instance's month.

## Manipulate

### `add()` and `subtract()`

```ts nocheck
add(value: number, unit?: Unit): Yuga
subtract(value: number, unit?: Unit): Yuga
```

Adds or subtracts an amount of a unit, milliseconds by default.

- Years, quarters and months move the wall clock and clamp to the end of the month.
- Weeks and days move the wall clock by whole days, keeping the time of day across DST.
- Hours, minutes, seconds and milliseconds are absolute time.
- An invalid instance returns itself, as `set` does.

```ts
yuga("2024-01-31").add(1, "month"); // 2024-02-29
```

### `startOf()` and `endOf()`

```ts nocheck
startOf(unit: Unit | "isoWeek"): Yuga
endOf(unit: Unit | "isoWeek"): Yuga
```

The start or end of a unit in the instance's time zone. `"week"` starts on the locale's first day of the week, `"isoWeek"` on Monday. The end is the start of the next unit minus 1 ms.

### `clone()`

```ts nocheck
clone(): Yuga
```

A copy. Instances never change, so this is only for Day.js code.

## Compare

### `isBefore()`, `isSame()`, `isAfter()`

```ts nocheck
isBefore(that: Parsable, unit?: Unit | "isoWeek"): boolean
isSameOrBefore(that: Parsable, unit?: Unit | "isoWeek"): boolean
isSame(that: Parsable, unit?: Unit | "isoWeek"): boolean
isSameOrAfter(that: Parsable, unit?: Unit | "isoWeek"): boolean
isAfter(that: Parsable, unit?: Unit | "isoWeek"): boolean
```

Compares with a parsable. With a unit, compares by that unit in the instance's time zone and locale: `isSame(x, "day")` is true when `x` is on the same day.

### `isValid()`

```ts nocheck
isValid(): this is Yuga.Valid
```

Whether the instance is a real moment. In TypeScript it narrows the instance to `yuga.Yuga.Valid`, whose `toTemporal()`, `toInstant()`, `toPlainDate()` and `toJSON()` aren't `null`.

### `diff()`

```ts nocheck
diff(that?: Parsable, unit?: Unit, options?: boolean | DiffOptions): number
```

The difference from a parsable (now by default) to the instance, in a unit (milliseconds by default), truncated toward zero. `NaN` when either is invalid. It matches Day.js: months, quarters and years use Moment.js's month difference.

| Option | Type | Description |
| --- | --- | --- |
| `float` | `boolean` | Keep the fraction. `true` as the third argument is the same. |
| `exact` | `boolean` | Use Temporal's calendar arithmetic: Jan 31 to Feb 29 is exactly 1 month. |

```ts
yuga("2024-05-15").diff("2024-01-31", "month", true); // 3.48…
```

## Format

### `format()`

```ts nocheck
format(template?: string): string
```

Formats with a template in the instance's locale. Text in brackets is kept as is. Without a template it's ISO 8601 with the offset. An invalid instance gives the locale's `invalidDate` (`"Invalid Date"`).

Tokens: `YY YYYY M MM MMM MMMM D DD Do d dd ddd dddd H HH h hh a A m mm s ss SSS Z ZZ Q`, `w ww` (the locale's week) and `W WW` (the ISO week). Addons add more. See [Format](/guides/format/).

```ts
yuga("2024-05-15").format("dddd, MMMM Do YYYY"); // "Wednesday, May 15th 2024"
```

### `locale()`

```ts nocheck
locale(): string
locale(preset: string | Locale, object?: Locale): Yuga
```

Gets the instance's locale name, or returns a copy in another locale. The global locale doesn't change. The name is the language only: a tag that names a calendar (`"he-u-ca-hebrew"`) sets the instance's [chronology](/reference/addons/chronology/) with that extension, and the calendar is ignored without it.

## Time zones

### `tz()`, `utc()` and `local()`

```ts nocheck
tz(): string
tz(zone: string, keepLocalTime?: boolean): Yuga
utc(keepLocalTime?: boolean): Yuga
local(keepLocalTime?: boolean): Yuga
```

`tz()` gets the instance's time zone. With a zone, an IANA name or an offset, it returns the same moment there; with `keepLocalTime` it keeps the wall clock instead. `utc()` is `tz("UTC")` and `local()` is the system's time zone. See [Time zones](/guides/time-zones/).

### `utcOffset()`

```ts nocheck
utcOffset(): number
utcOffset(offset: number | string, keepLocalTime?: boolean): Yuga
```

Gets the offset from UTC in minutes, or returns the same moment at a fixed offset. A number of 16 or less is hours, and a string is `"-04:00"` or `"+0530"`.

### `isUTC()` and `offsetName()`

```ts nocheck
isUTC(): boolean
offsetName(type?: "short" | "long"): string
```

Whether the instance is in UTC, and the name of its time zone at its moment in `en-US`: `"EDT"` or `"Eastern Daylight Time"`. `"Invalid Date"` when invalid.

## Convert

| Method | Returns |
| --- | --- |
| `valueOf()` | Milliseconds since the epoch, `NaN` when invalid |
| `unix()` | Seconds since the epoch, floored |
| `toDate()` | A `Date` |
| `toTemporal()` | A `Temporal.ZonedDateTime` in the instance's time zone, `null` when invalid |
| `toInstant()` | A `Temporal.Instant`, `null` when invalid |
| `toPlainDate()` | A `Temporal.PlainDate` of the date in the instance's time zone, `null` when invalid |
| `toISOString(keepOffset?)` | `"2024-05-15T10:00:00.000Z"`, or at the instance's offset with `keepOffset`. `"Invalid Date"` when invalid |
| `toJSON()` | The ISO string, `null` when invalid |
| `toString()` | `Date`'s string in the instance's time zone |
| `toUTCString()` | `"Wed, 15 May 2024 10:00:00 GMT"`, Day.js's `toString()` |

Nothing here throws for an invalid instance. See [Temporal](/guides/temporal/).

## Types

All on the `yuga` namespace: `yuga.Parsable`, `yuga.Unit`…

### `Parsable`

What `yuga()` reads: `undefined` (now), a string, a number of milliseconds, a `Date`, an instance, a `Temporal.ZonedDateTime` or a `Temporal.Instant`. `null` is invalid. Addons add more: arrays, objects, BigInts and plain Temporal values.

### `Unit`

`millisecond`, `second`, `minute`, `hour`, `day`, `date`, `week`, `month`, `quarter` and `year`, in the singular, the plural or short (`ms`, `s`, `m`, `h`, `d`, `D`, `w`, `M`, `Q`, `y`). Units are case-insensitive except `D` and `M`. A missing unit is the method's default, and an unknown one makes the result invalid: an invalid instance, `NaN` or `false`.

### `Locale`

A locale object, the shape of Day.js's.

| Field | Type | Description |
| --- | --- | --- |
| `name` | `string` | The lowercase name it's registered under. |
| `months` | `string[]` | Month names, January first. |
| `monthsShort` | `string[]` | Optional, the first 3 letters of `months` by default. |
| `$months` | `string[]` | Optional, the month names used in a date, after a day (`D MMMM`): Russian's `мая` next to `май`. `months` by default. |
| `$monthsShort` | `string[]` | Optional, the short month names used in a date. `monthsShort` by default. |
| `weekdays` | `string[]` | Weekday names, Sunday first. |
| `weekdaysShort` | `string[]` | Optional, the first 3 letters of `weekdays` by default. |
| `weekdaysMin` | `string[]` | Optional, the first 2 letters of `weekdays` by default. |
| `weekStart` | `number` | Optional, the first day of the week, 0 is Sunday (`yuga.Weekday`, 0 to 6). An integer out of that range, a fraction, a string or `NaN` is 0. |
| `yearStart` | `number` | Optional, the days of the new year its first week needs, 1 to 7, 1 by default. Anything else is 1. |
| `meridiem` | `(hour, minute, isLowercase) => string` | Optional, `"AM"` / `"PM"` by default. |
| `ordinal` | `(number, token?) => string \| number` | The ordinal of a number, `"1st"`. |
| `invalidDate` | `string` | Optional, `"Invalid Date"` by default. |

`yuga.locale(locale)` takes a `yuga.LocaleInput`: a `Locale` whose literal `weekStart` out of 0 to 6, or `yearStart` out of 1 to 7, is a type error. A variable of type `number` still type-checks.

Addons read more fields: `formats` ([`localized-format`](/reference/addons/localized-format/)), `relativeTime` ([`relative-time`](/reference/addons/relative-time/)), `calendar` ([`calendar`](/reference/addons/calendar/)), `preparse` and `postformat` ([`pre-parse-post-format`](/reference/addons/pre-parse-post-format/)), and `businessDays` ([`business-days`](/reference/addons/business-days/)).
