---
title: Extensions and plugins
description: What each yuga extension and plugin adds, and the Day.js plugin it stands in for.
---

Core is small on purpose. Everything else is one import each, so an app only ships what it uses.

- An **extension** adds to instances or to what `yuga()` reads. Install it with `yuga.extend`.
- A **plugin** adds to `yuga` itself. Install it with `yuga.plug`.

```ts
import { relativeTime } from "yugajs/extension/relative-time";
import { duration } from "yugajs/plugin/duration";

yuga.extend(relativeTime);
yuga.plug(duration);

yuga().subtract(3, "hours").fromNow(); // "3 hours ago"
```

Install them once, at the entry of your app.

## Parsing

| Import | Adds | Day.js |
| --- | --- | --- |
| `yugajs/extension/custom-parse-format` | `yuga(value, format, locale?)` | `customParseFormat` |
| `yugajs/extension/iso` | RFC 9557, week and ordinal dates, more ISO 8601 forms | — |
| `yugajs/extension/array-support` | `yuga([2024, 4, 15])` | `arraySupport` |
| `yugajs/extension/object-support` | `yuga({ year: 2024, month: 4 })`, objects in `set` and `add` | `objectSupport` |
| `yugajs/extension/big-int-support` | `yuga(1715768400000n)` | `bigIntSupport` |
| `yugajs/extension/plain-date-support` | `Temporal.PlainDate` and `PlainDateTime` | — |
| `yugajs/extension/pre-parse-post-format` | A locale's `preparse` and `postformat` | `preParsePostFormat` |

## Formatting and display

| Import | Adds | Day.js |
| --- | --- | --- |
| `yugajs/extension/advanced-format` | `X`, `x`, `k`, `z`, `zzz`, `wo`, `gggg`, `GGGG` | `advancedFormat` |
| `yugajs/extension/localized-format` | `LT`, `LTS`, `L`, `LL`, `LLL`, `LLLL` and short forms | `localizedFormat` |
| `yugajs/extension/relative-time` | `fromNow`, `from`, `toNow`, `to` | `relativeTime` |
| `yugajs/extension/calendar` | `calendar()`: "Tomorrow at 2:05 PM" | `calendar` |
| `yugajs/extension/buddhist-era` | The `BB` and `BBBB` tokens | `buddhistEra` |
| `yugajs/extension/to-array` | `toArray()` | `toArray` |
| `yugajs/extension/to-object` | `toObject()` | `toObject` |

## Units and queries

| Import | Adds | Day.js |
| --- | --- | --- |
| `yugajs/extension/weeks` | `weekday`, `isoWeek`, `isoWeekday`, `weekYear`, `isoWeeksInYear`, week tokens | `weekday`, `isoWeek`, `weekYear`, … |
| `yugajs/extension/day-of-year` | `dayOfYear()` | `dayOfYear` |
| `yugajs/extension/is-leap-year` | `isLeapYear()` | `isLeapYear` |
| `yugajs/extension/is-between` | `isBetween(a, b, unit?, inclusivity?)` | `isBetween` |
| `yugajs/extension/is-today` | `isToday()`, `isTomorrow()`, `isYesterday()` | Three plugins |
| `yugajs/extension/plural-get-set` | `years()`, `months()`, `days()`, … | `pluralGetSet` |
| `yugajs/extension/locale-data` | `instance.localeData()` | `localeData` |

## Plugins

| Import | Adds | Day.js |
| --- | --- | --- |
| `yugajs/plugin/duration` | `yuga.duration`, `yuga.isDuration`, durations in `add` | `duration` |
| `yugajs/plugin/min-max` | `yuga.min`, `yuga.max`, `yuga.median` | `minMax` |
| `yugajs/plugin/locale-data` | `yuga.localeData`, `yuga.updateLocale` | `localeData`, `updateLocale` |

Each one's exports are in the [API reference](/reference/readme/).
