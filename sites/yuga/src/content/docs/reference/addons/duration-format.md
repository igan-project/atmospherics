---
title: duration-format
description: Durations in words in any locale with Intl.DurationFormat, and moment-duration-format's templates.
---

Imported from `yugajs/addons`. Adds methods to durations. It installs the [`duration`](/reference/addons/duration/) and [`locales`](/reference/addons/locales/) addons too.

```ts
import { yuga as base } from "yugajs";
import { durationFormat } from "yugajs/addons";

const yuga = base.with(durationFormat);

const length = yuga.duration({ hours: 1, minutes: 30 });

length.toLocaleString(); // "1 hr, 30 min"
length.toLocaleString({ style: "long" }); // "1 hour, 30 minutes"
length.toLocaleString({ style: "digital" }); // "1:30:00"
length.locale("fr").toLocaleString({ style: "long" }); // "1 heure et 30 minutes"
length.format("h [hrs], m [min]"); // "1 hr, 30 mins"
```

Text from `Intl` can have no-break (U+00A0) and narrow no-break (U+202F) spaces, between a number and its unit, where an example here shows plain ones, so a copied string isn't always equal to it.

## Adds

### `toLocaleString()`

```ts nocheck
toLocaleString(options?: Intl.DurationFormatOptions): string
```

The whole duration in words, every part, in the duration's locale with `Intl.DurationFormat`. [`humanize`](/reference/addons/duration/#humanize) is one rounded unit instead: "2 hours".

The options are `Intl.DurationFormat`'s: `style` (`"short"` by default, `"long"`, `"narrow"` or `"digital"`), the style and display of each unit (`hours`, `hoursDisplay`…) and `fractionalDigits`. Options `Intl` rejects (`{ style: "bogus" }`) are the default ones. Nothing throws.

```ts
yuga.duration({ weeks: 2, days: 3 }).toLocaleString({ style: "long" }); // "2 weeks, 3 days"
yuga.duration({ days: 1.5 }).toLocaleString({ style: "long" }); // "1 day, 12 hours"
yuga.duration(-5400000).toLocaleString({ style: "long" }); // "-1 hour, 30 minutes"
yuga.duration(0).toLocaleString({ secondsDisplay: "always" }); // "0 sec"
```

- The parts are `toTemporal()`'s: a number's are balanced, an object's are as given, and its weeks stay weeks.
- Parts `Intl` can't take, a fraction of a day or longer or parts of different signs, are balanced from the milliseconds with the fixed lengths of `as`.
- A zero duration is `""` in every style but `"digital"`, the same as `Intl`.
- An invalid duration, or one too long for `Intl`, is the locale's `invalidDate`.
- A locale `Intl` has no data for, such as a custom one, is English.
- Safari and older engines word some units differently. The language's [duration pack](/guides/locales/#locale-packs), `yugajs/locale/duration/<tag>`, makes `toLocaleString` write CLDR's words.
- The microseconds and nanoseconds of a `Temporal.Duration` are kept as a fraction of its milliseconds: `{ microseconds: 1500 }` is "1 ms, 500 μs".
- A fraction of a millisecond is split into whole microseconds and nanoseconds: `yuga.duration(8572678.37).toLocaleString({ style: "long" })` ends in "678 milliseconds, 370 microseconds".

### `format()`

```ts nocheck
format(template?: string | DurationFormatSettings | (() => string), precision?: number | DurationFormatSettings, settings?: DurationFormatSettings): string
```

The duration with a template, the `format` of [moment-duration-format](https://github.com/jsmreese/moment-duration-format).

:::caution
Installing the plugin replaces the [`duration`](/reference/addons/duration/#output) addon's `format` for every duration. Day.js's tokens (`HH:mm:ss`) become moment-duration-format's, so the same template means something else: `format("HH:mm:ss")` of 30 seconds is `"30"`, not `"00:00:30"`.
:::

```ts
yuga.duration(3661, "seconds").format("h [hrs], m [min]"); // "1 hr, 1 min"
yuga.duration(123, "minutes").format("h [hrs]", 2); // "2.05 hrs"
yuga.duration(2, "hours").format("m"); // "120"
yuga.duration(90, "seconds").format("mm:ss"); // "01:30"
yuga.duration(2, "hours").locale("fr").format("h __"); // "2 heures"
yuga.duration(123, "minutes").format(); // "2:03:00"
yuga.duration(5_970_000).format("h:mm"); // "1:39"
yuga.duration(5_970_000).format("h:mm", { roundingMode: "halfExpand" }); // "1:40"
```

| Token | Output |
| --- | --- |
| `y` `M` `w` `d` `h` `m` `s` `S` | Years, months, weeks, days, hours, minutes, seconds and milliseconds. Repeated, the number is padded: `hh`. |
| `[text]` | Escaped text. |
| `*` | Before a token, trimming stops at it: `"h [hrs], *m [min]"`. |
| `__` and `_` | The unit's name in the duration's locale from `Intl.NumberFormat`, long and short: `"h __"` is `"2 hours"`, `"h _"` is `"2 hr"`. |

- Only the units in the template are shown. The rest is carried into them, and the last one is cut to `precision` decimals (0 by default), the same as `Intl.DurationFormat` and `Temporal`: 1 hour, 39 minutes and 30 seconds in `"h:mm"` is `"1:39"`. The `roundingMode` setting rounds it instead, and a rounding up carries into the larger units: 59.6 seconds in `"m:ss"` with `trim: false` is `"0:59"`, and `"1:00"` with `roundingMode: "halfExpand"`.
- Units that are zero are trimmed from the start: 50 minutes in `"h [hrs], m [min]"` is `"50 mins"`. A unit name written in the template agrees with its value, `"1 hr"` and `"2 hrs"`.
- Without a template it picks one by the size of the duration: `"2:03:00"`, `"3 months, 9 days"`.
- The template can be a function, called with the settings as `this`, where `this.duration` is the duration.
- Numbers are `Intl.NumberFormat`'s, grouped in the duration's locale: `"1,234,567"`. A locale `Intl` has no data for is English.

The settings, as the last argument or instead of the template:

| Setting | Description |
| --- | --- |
| `template` | The template, or a function that returns it. |
| `precision` | Decimal places of the last unit, an integer from 0 to 9, as `Intl.DurationFormat`'s `fractionalDigits`. Anything else (negative, over 9, a fraction, `NaN`) is `0`. A literal outside 0 to 9 is a type error, any `number` type-checks, and `yuga.DurationPrecision` is the 0 to 9 type. |
| `roundingMode` | How the last unit is rounded to `precision`, with `Temporal`'s values: `"trunc"` (the default, toward zero), `"floor"`, `"ceil"`, `"expand"`, `"halfTrunc"`, `"halfFloor"`, `"halfCeil"`, `"halfExpand"` (the nearest, ties away from zero) and `"halfEven"`. Anything else is the default. |
| `trim` | Which zero units to drop: `"large"` (the default), `"small"`, `"both"`, `"mid"`, `"final"`, `"all"`, several of them, or `false`. A single word is typed as `yuga.DurationTrim`, so a misspelling is a type error, while a combination (`"large mid"`, an array) and any `string` variable type-check. |
| `stopTrim` | The tokens trimming stops at, the same as a `*` before them. |
| `largest` | Only that many of the largest units: `{ largest: 2 }` of 1 day, 2 hours and 3 minutes is `"1 day, 2 hours"`. |
| `minValue` | A duration under it is `"< 1 min"`. |
| `maxValue` | A duration over it is `"> 2 hrs"`. |
| `useGrouping` | Thousands separators, `true` by default. |
| `usePlural` | A unit name in the template agrees with the value, `true` by default. |
| `useLeftUnits` | The text on the left of a token is its unit (`"[hours:] h"`). |
| `forceLength` | Pads the largest unit to the length of its token. |
| `userLocale` | The locale of the numbers and unit names, the duration's by default. |

#### Differences from moment-duration-format

- The last unit is cut by default and moment-duration-format rounds it: `roundingMode: "halfExpand"` is its rounding. Its `useSignificantDigits` and `trunc` settings aren't there (`roundingMode: "trunc"` is the default), and `precision` is 0 to 9.
- A year is 365 days and a month 365 / 12 days, the same as everywhere in `duration`. moment's are 365.2425 and 30.436875 days.
- `_` is `Intl`'s short name, `"hr"` rather than `"hrs"`.
- The settings of its own number formatter (`useToLocaleString`, `groupingSeparator`, `decimalSeparator`, `grouping`) aren't there, the locale's are used.
- An invalid duration is `"Invalid Duration"`, where moment-duration-format formats zero.
- Where moment-duration-format is wrong, yuga isn't: a padded number isn't grouped (`"0015"`, not `"0,015"`), the decimals are cut or rounded exactly (4.355 hours with 2 decimals is `"4.35"`), the last unit is cut and not rounded by default, `trim` looks at the printed value, milliseconds carry into seconds, a setting that is `undefined` isn't set, and every `__` and `_` of a text is a name.

### Requirements

`Intl.DurationFormat` is native in Node.js 23, Chrome 129, Safari 16.4 and Firefox 136, and later. Where it's missing, `toLocaleString` is `format()`, the largest units (`"1:30:00"`), and its options are ignored. Load [`@formatjs/intl-durationformat`](https://www.npmjs.com/package/@formatjs/intl-durationformat) for older runtimes, see [Requirements](/start/install/#requirements).
