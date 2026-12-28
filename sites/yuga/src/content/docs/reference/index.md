---
title: yugajs
description: Everything core yuga exports, without an addon. The engine, and with() to install addons.
---

Imported from `yugajs`. Core is only the engine: time zones and offsets, the fields, parsing ISO 8601 strings and numbers, units, `add` and `subtract`, the getters, `with` and `$`, and `valueOf`, `toDate`, `toISOString`, `toJSON`, `toString`, `isValid` and `toTemporal`, with `yuga.unix(seconds)` and the `utcOffset()` getter. Each method below says which addon provides it when it isn't core.

```ts
import { yuga as base } from "yugajs";
import { bounds, format } from "yugajs/addons";

const yuga = base.with(bounds, format);

const day = yuga("2024-05-15T10:20:00Z").tz("Asia/Tokyo");

day.hour(); // 19, a getter of core
day.add(1, "month").format("dddd, MMMM D"); // "Saturday, June 15", `format` is an addon
day.isBefore("2024-06-01"); // true, `bounds` is an addon
```

Everything else is an [addon](/start/addons/): it adds to instances and to `yuga`, and is installed with [`yuga.with()`](#yugawith). Each addon's methods are on its own page. The parts of Day.js's core that are addons here are [`conversions`](/reference/addons/conversions/), [`bounds`](/reference/addons/bounds/), [`diff`](/reference/addons/diff/), [`format`](/reference/addons/format/), [`locales`](/reference/addons/locales/), [`setters`](/reference/addons/setters/), [`get`](/reference/addons/get/), [`zone-names`](/reference/addons/zone-names/), [`lenient-parse`](/reference/addons/lenient-parse/), [`rfc2822`](/reference/addons/rfc2822/) and [`augment`](/guides/augment/).

## Create

### `yuga()`

```ts nocheck
yuga(parsable?: Parsable): Yuga
yuga(parsable: Parsable, options: Options): Yuga
yuga(parsable: Parsable, format: string | string[], locale?: string, strict?: boolean): Yuga
yuga(parsable: Parsable, format: string | string[], strict: boolean): Yuga
yuga(factory: Factory<Ids2>): Factory<Ids | Ids2>
```

Creates an instance, now by default. Strings without a format are ISO 8601 (`2024-05-15`, `2024-05-15 10:20`, `2024-05-15T10:20:30Z`, with an offset or an expanded year), in the system's time zone unless they have an offset. Core never calls `Date.parse`: `"2024/05/15"` and `"May 15, 2024"` are invalid, and [`lenientParse`](/reference/addons/lenient-parse/) reads them. [`rfc2822`](/reference/addons/rfc2822/) reads RFC 2822 strings. A value of the declared types that yuga can't read gives an invalid instance instead of throwing.

```ts
yuga("2024-05-15 10:20");
yuga("2024-05-15 10:20", { utc: true });
yuga("not a date").isValid(); // false
```

A factory as the argument gives a factory, not an instance: `a(b)` is [`a.with(b)`](#yugawith). Any other function is parsed, and gives an invalid instance.

`dates.map(yuga)` works, and so do `.map(yuga.utc)` and `.map(yuga.unix)`: the index `map` passes isn't a format or a unit. A function with a real second argument needs a function of your own: `dates.map((date) => yuga.tz(date, zone))`.

The forms with a format need the [`custom-parse-format`](/reference/addons/custom-parse-format/) addon. Without it, a string with a format is invalid.

### `yuga.utc()`

```ts nocheck
yuga.utc(parsable?: Parsable, format?: string | string[], locale?: string | boolean, strict?: boolean): Yuga
```

Creates an instance in UTC. Day.js's `dayjs.utc`. An instance or a `Temporal.ZonedDateTime` in another zone is the same moment in UTC.

### `yuga.tz()`

```ts nocheck
yuga.tz(parsable: Parsable, zone?: string): Yuga
yuga.tz(parsable: Parsable, format: string, zone: string): Yuga
yuga.tz.guess(): string
yuga.tz.default(): string | null
yuga.tz.default(zone: string | null): Factory
```

Creates an instance in a time zone, Day.js's `dayjs.tz`. Wall-clock values, such as strings without an offset or plain Temporal values, are read in the zone. Moments, such as numbers, dates, instants or strings with an offset, keep their moment. An unknown zone gives an invalid instance.

`guess()` is the system's time zone. `default(zone)` returns a new factory whose new instances are in `zone` when they don't set one, and leaves this factory as it is. `default(null)` is the system's, an unknown zone returns the same factory, and `default()` returns the factory's zone or `null`.

```ts
yuga.tz("2024-05-15 10:20", "Asia/Tokyo").toISOString(); // "2024-05-15T01:20:00.000Z"

const tokyo = yuga.tz.default("Asia/Tokyo");
tokyo("2024-05-15").format("Z"); // "+09:00"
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
| `locale` | `string` | The instance's locale, by name. The factory's locale by default, or the parsed instance's. Needs [`locales`](/reference/addons/locales/). |
| `format` | `string \| string[]` | The format of a string, or a list where the first that parses wins. Needs `custom-parse-format`. |
| `strict` | `boolean` | With `format`, a string that doesn't format back to itself is invalid. Needs [`custom-parse-format`](/reference/addons/custom-parse-format/). |

<a id="yugalocale"></a>

<a id="yugalocales-yugals-and-yugaen"></a>

## Locales

Locales are the [`locales`](/reference/addons/locales/) addon (`format` installs it): `yuga.locale()`, `yuga.locales`, `yuga.Ls`, `yuga.en` and `instance.locale()`. Without it every instance is English, weeks start on Sunday, and none of these exist. See [Locales](/guides/locales/).

## `yuga.define()`

```ts nocheck
yuga.define(definitions: { locales?: Record<string, Locale | Partial<Locale>>; calendars?: Record<string, CustomChronology> }): null
```

Call it on a factory that has the addon which reads the key (`locales`, or `customChronology` for `calendars`): on a factory without it, `define` does nothing, and warns in development.

Registers global data, for every factory: the one way to add a [locale](/guides/locales/#your-own-locale) or a [calendar](/reference/addons/custom-chronology/) of your own. A key whose addon the factory lacks is ignored. Define names before you first use the language with a [locale pack](/guides/locales/#locale-packs) ([yuga#604](https://github.com/igan-project/yuga/issues/604)).

<a id="extensions-and-plugins"></a>

## Addons

<a id="yugaextend-and-yugaplug"></a>

### `yuga.with()`

```ts nocheck
yuga.with(...entries: (Addon<undefined, Added> | WithEntry<Config, Added> | Factory<Added>)[]): Factory<Ids | Added>
type WithEntry<Config, Added> = [addon: Addon<Config, Added>, config: Config]
```

Returns a new factory with the [addons](/start/addons/) installed, and leaves the one it was called on as it is. Calls chain: `yuga.with(a, b).with(c)`. Factories are immutable, so the call is cached: `base.with(a)` is the same factory every time. A tuple with a config, or a factory, makes a new one. The new factory has its own methods, hooks, settings and format tokens, each a copy of its parent's.

```ts
import { yuga as base } from "yugajs";
import { relativeTime, weeks } from "yugajs/addons";

const configured = base.with([relativeTime, { rounding: Math.floor }]).with(weeks);

configured("2024-05-15").isoWeek(); // 20, `weeks` is an addon
```

- An addon with a config is a tuple, `[addon, config]`. A bare addon has its default config. Tuples and bare addons mix in any number of entries, and the type of the result has every one of them exactly. The config is checked against the addon's own type, and an addon with no config can't be given one. A bare object in `with` (the old `with(addon, config)`) is a type error, and throws.
- An entry can be a factory too: `a.with(b)` installs the addons of `b` after those of `a`, each with the config it has in `b`, the same as `a.with(addonA).with(addonB)`. The type is `Factory<IdsA | IdsB>`. It mixes with addons and tuples, and `a.with(a)` is `a`. See [Combine factories](/start/addons/#combine-factories).
- An explicit config wins in any order, also over the default a dependency would install.
- An addon that is installed already with the same config object (`===`) returns the factory itself. A new object literal with the same contents makes a new factory, so define a configured factory once and import it. With a different config, or none (`f.with(a)` on a factory that has `a` with a config), the new factory has the new config and the parent keeps its own.
- The addons an addon depends on (`dependencies`) are installed first, with their default config. One that's installed already is never installed again, so its config stays.
- In types, an instance, duration, interval or rule from a factory with fewer addons isn't assignable to the type of one with more: `const a: yuga.Yuga<"format"> = yuga()` is a type error when `yuga` has no `format`. The other way is fine. A method that takes another interval, rule or duration (`overlaps`, `union`, `conflicts`, `add` and the like) takes one from any factory.
- Settings (the current locale, the default time zone) are copied from the parent when the new factory is made, then independent. Time zone data and the registered locales (`yuga.define`, `updateLocale`) are shared by every factory.
- An instance of any factory works in the others at run time (`isSame`, `diff`, `isYuga`), and a method returns an instance of the factory it was called on. `yuga(instance)` moves an instance into `yuga`.
- Something that isn't an addon or a factory throws a `TypeError`. An addon that throws when it installs is not swallowed: the error reaches the caller of `with`, and the factory `with` was called on is left as it was.


`extend` and `plug` are gone, with no aliases: `yuga.extend(a)` and `yuga.plug(b)` are `yuga.with(a, b)`, and it returns a new factory rather than changing `yuga`. See [Migrate from Day.js](/start/from-dayjs/) for the codemod.

### `yuga.$.previous()`

```ts nocheck
yuga.$.previous(name: string): { f: Function }
```

For addons that wrap a method. It gives a holder, `{ f }`, of the method this factory's class had before the addon: core's, or another addon's installed earlier. Call `f` with the instance as `this`. [`augment`](/guides/augment/) fills the holders of core's methods before it changes them, so a wrapper calls what was patched. See [Write an addon](/guides/write-an-addon/#wrapping-a-method-of-core).

### `yuga.augment()`

```ts nocheck
yuga.augment(fns: Record<string, (Class: YugaClass, factory: Factory) => void>, options?: { quiet?: boolean | string[] }): void
```

From the `augment` addon (`base.with(augment)`), absent from core. An escape hatch that changes every method, including those addons install, on every factory made after `augment` was installed and the ones made later, once each: each function gets the class and the factory. Each is under a key that names the patch, and a key is applied once. Install it before you build other factories. Passing an addon is a type error and does nothing. A function that throws is your own code: its error reaches the caller of `augment`, and the function isn't kept, so its key can be used again. In development each key logs one warning unless `quiet` silences it, and another says when factories made before `augment` was installed exist. See [Patch yuga with augment](/guides/augment/).

<a id="defineextension-and-defineplugin"></a>

### `defineAddon()`

```ts nocheck
import { defineAddon, type Addon } from "yugajs";

defineAddon<Config, Id extends string = never>(
  install: (config: Config, Class: YugaClass<Id>, factory: Factory<Id>) => void,
  dependencies?: readonly Addon<never, Id>[]
): Addon<Config, Id>
```

Makes an addon, for `with`. It returns the function you pass as it is (with `dependencies` on it), and the call types its arguments. An addon gets its config, the factory's instance class and the factory, and runs once for each factory it is installed in. The class has `prototype` and `create(epoch, zone, locale?, chronology?)`, which makes an instance without parsing. `Addon<undefined>` takes no config. `Id` is the addon's id (and those of the addons it needs), the key of its entry in `yuga.AddonKinds`, which types what it adds to each factory that has it. See [Write an addon](/guides/write-an-addon/).

### `yugajs/addons`

Every built-in addon is a named export of `yugajs/addons`, and of its own entry, `yugajs/addons/<name>`, for code that isn't bundled.

## Get and set

Without an argument a unit's method gets it. With the [`setters`](/reference/addons/setters/) addon, a value returns a new instance with the unit set, and values out of range carry over to the next unit, as in Day.js. Without it these methods only read.

| Method | Unit |
| --- | --- |
| `millisecond()` | 0 to 999 |
| `second()` | 0 to 59 |
| `minute()` | 0 to 59 |
| `hour()` | 0 to 23 |
| `date()` | The day of the month, 1 to 31 |
| `day()` | The day of the week, 0 (Sunday) to 6 |
| `week()` | The ISO week of the year, [`weeks`](/reference/addons/weeks/) |
| `month()` | 0 (January) to 11 |
| `quarter()` | 1 to 4 |
| `year()` | The year |

### `get()` and `set()`

```ts nocheck
get(unit: Unit): number
set(unit: Unit, value: number): Yuga
```

From the [`get`](/reference/addons/get/) and [`setters`](/reference/addons/setters/) addons. The same as the unit's method: `get("hour")` is `hour()`, and `set("hour", 9)` is `hour(9)`.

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
- An invalid instance returns itself.

```ts
yuga("2024-01-31").add(1, "month"); // 2024-02-29
```

### `clone()`

```ts nocheck
clone(): Yuga
```

A copy. Instances never change, so this is only for Day.js code.

<a id="startof-and-endof"></a>

<a id="isbefore-issame-isafter"></a>
<a id="diff"></a>

## Compare

`startOf`, `endOf`, `isBefore`, `isAfter`, `isSame`, `isSameOrBefore` and `isSameOrAfter` are the [`bounds`](/reference/addons/bounds/) addon, and `diff` is the [`diff`](/reference/addons/diff/) addon. Without them compare with `valueOf()`.

### `isValid()`

```ts nocheck
isValid(): this is Yuga.Valid
```

Whether the instance is a real moment. In TypeScript it narrows the instance to `yuga.Yuga.Valid`, whose `toTemporal()`, `toJSON()` and, with [`conversions`](/reference/addons/conversions/), `toInstant()` and `toPlainDate()` aren't `null`.

<a id="format-1"></a>

## Format

`format()` and its tokens are the [`format`](/reference/addons/format/) addon, and `locale()` of an instance is the [`locales`](/reference/addons/locales/) addon. Core has `toISOString()` and `toString()`. See [Format](/guides/format/).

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

Without an argument (core) it gets the offset from UTC in minutes. The setter form, from the [`setters`](/reference/addons/setters/) addon, returns the same moment at a fixed offset (without `setters` a call with an offset still reads it). A number of 16 or less is hours, and a string is `"-04:00"` or `"+0530"`.

<a id="isutc-and-offsetname"></a>

### `isUTC()`

```ts nocheck
isUTC(): boolean
```

Whether the instance is in UTC. The name of the time zone, `offsetName()`, is the [`zone-names`](/reference/addons/zone-names/) addon.

## Convert

| Method | Returns |
| --- | --- |
| `valueOf()` | Milliseconds since the epoch, `NaN` when invalid |
| `unix()` | Seconds since the epoch, floored. [`conversions`](/reference/addons/conversions/) |
| `toDate()` | A `Date` |
| `toTemporal()` | A `Temporal.ZonedDateTime` in the instance's time zone, `null` when invalid |
| `toInstant()` | A `Temporal.Instant`, `null` when invalid. [`conversions`](/reference/addons/conversions/) |
| `toPlainDate()` | A `Temporal.PlainDate` of the date in the instance's time zone, `null` when invalid. [`conversions`](/reference/addons/conversions/) |
| `toISOString(keepOffset?)` | `"2024-05-15T10:00:00.000Z"`, or at the instance's offset with `keepOffset`. `"Invalid Date"` when invalid |
| `toJSON()` | The ISO string, `null` when invalid |
| `toString()` | `Date`'s string in the instance's time zone with the numeric offset, `"Wed May 15 2024 06:00:00 GMT-0400"`, the same in every engine. `zone-names` adds the zone's name |

`valueOf()`, `toDate()`, `toTemporal()`, `toISOString()`, `toJSON()` and `toString()` are core. `unix()`, `toInstant()` and `toPlainDate()` are the [`conversions`](/reference/addons/conversions/) addon (`yuga.unix(seconds)` stays in core). `toUTCString()` (`"Wed, 15 May 2024 10:00:00 GMT"`, Day.js's `toString()`) is added by [`zone-names`](/reference/addons/zone-names/). Nothing here throws for an invalid instance.

`structuredClone`, `postMessage` and IndexedDB can't copy an instance, so send `toISOString()`, read it back with `yuga(text)`, and apply the time zone's name with `.tz(name)`.

In Node.js, `console.log` and `util.inspect` of an instance print it readably (`Yuga<2024-05-15T10:20:30.040-04:00 America/New_York>`) in development only. A production build (`process.env.NODE_ENV === "production"`) drops the hook, so `console.log` shows the raw object. The same goes for durations, intervals and recurrence rules. See [Temporal](/guides/temporal/).

## Types

All on the `yuga` namespace: `yuga.Parsable`, `yuga.Unit`…

### `Parsable`

What `yuga()` reads: `undefined` (now), a string, a number of milliseconds, a `Date`, an instance, a `Temporal.ZonedDateTime` or a `Temporal.Instant`. `null` is invalid. Addons add more: arrays, objects, BigInts and plain Temporal values.

### `Unit`

`millisecond`, `second`, `minute`, `hour`, `day`, `date`, `week`, `month`, `quarter` and `year`, in the singular, the plural or short (`ms`, `s`, `m`, `h`, `d`, `D`, `w`, `M`, `Q`, `y`). Units are case-insensitive except `D` and `M`. `week` is read and set by `get` and `set` only with [`weeks`](/reference/addons/weeks/): without it `get("week")` is `NaN` and `set("week", n)` is invalid. A missing unit is the method's default, and an unknown one makes the result invalid: an invalid instance, `NaN` or `false`.

<a id="locale-1"></a>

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

`yuga.define({ locales })` takes a `yuga.LocaleInput` or a partial one: a `Locale` whose literal `weekStart` out of 0 to 6, or `yearStart` out of 1 to 7, is a type error. A variable of type `number` still type-checks.

Addons read more fields: `formats` ([`localized-format`](/reference/addons/localized-format/)), `relativeTime` ([`relative-time`](/reference/addons/relative-time/)), `calendar` ([`calendar`](/reference/addons/calendar/)), `preparse` and `postformat` ([`pre-parse-post-format`](/reference/addons/pre-parse-post-format/)), and `businessDays` ([`business-days`](/reference/addons/business-days/)).
