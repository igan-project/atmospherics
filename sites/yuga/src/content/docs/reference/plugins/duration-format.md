---
title: duration-format
description: Durations in words in any locale, with Intl.DurationFormat.
---

Imported from `yugajs/plugin/duration-format`. It installs the [`duration`](/reference/plugins/duration/) plugin too.

```ts
import { durationFormat } from "yugajs/plugin/duration-format";

yuga.plug(durationFormat);

const length = yuga.duration({ hours: 1, minutes: 30 });

length.toLocaleString(); // "1 hr, 30 min"
length.toLocaleString({ style: "long" }); // "1 hour, 30 minutes"
length.toLocaleString({ style: "digital" }); // "1:30:00"
length.locale("fr").toLocaleString({ style: "long" }); // "1 heure et 30 minutes"
```

## Adds

### `toLocaleString()`

```ts nocheck
toLocaleString(options?: Intl.DurationFormatOptions): string
```

The whole duration in words, every part, in the duration's locale with `Intl.DurationFormat`. [`humanize`](/reference/plugins/duration/#humanize) is one rounded unit instead: "2 hours".

The options are `Intl.DurationFormat`'s: `style` (`"short"` by default, `"long"`, `"narrow"` or `"digital"`), the style and display of each unit (`hours`, `hoursDisplay`…) and `fractionalDigits`. Invalid options throw, the same as `Intl`.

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
- The microseconds and nanoseconds of a `Temporal.Duration` are kept as a fraction of its milliseconds: `{ microseconds: 1500 }` is "1 ms, 500 μs".

### Requirements

`Intl.DurationFormat` is native in Node.js 23, Chrome 129, Safari 16.4 and Firefox 136, and later. Where it's missing, `toLocaleString` throws a `TypeError` that says so. Load [`@formatjs/intl-durationformat`](https://www.npmjs.com/package/@formatjs/intl-durationformat) for older runtimes, see [Requirements](/start/install/#requirements).
