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

Install them once, at the entry of your app. An extension is imported from `yugajs/extension/<name>` and a plugin from `yugajs/plugin/<name>`; each name below links to its page in the API reference: how it's installed, an example, and everything it adds.

## Parsing

| Extension | Adds | Day.js |
| --- | --- | --- |
| [`custom-parse-format`](/reference/extensions/custom-parse-format/) | `yuga(value, format, locale?)` | `customParseFormat` |
| [`iso`](/reference/extensions/iso/) | RFC 9557, week and ordinal dates, more ISO 8601 forms | — |
| [`array-support`](/reference/extensions/array-support/) | `yuga([2024, 4, 15])` | `arraySupport` |
| [`object-support`](/reference/extensions/object-support/) | `yuga({ year: 2024, month: 4 })`, objects in `set` and `add` | `objectSupport` |
| [`big-int-support`](/reference/extensions/big-int-support/) | `yuga(1715768400000n)` | `bigIntSupport` |
| [`plain-date-support`](/reference/extensions/plain-date-support/) | `Temporal.PlainDate` and `PlainDateTime` | — |
| [`pre-parse-post-format`](/reference/extensions/pre-parse-post-format/) | A locale's `preparse` and `postformat` | `preParsePostFormat` |

## Formatting and display

| Extension | Adds | Day.js |
| --- | --- | --- |
| [`advanced-format`](/reference/extensions/advanced-format/) | `X`, `x`, `k`, `z`, `zzz`, `wo`, `gggg`, `GGGG` | `advancedFormat` |
| [`localized-format`](/reference/extensions/localized-format/) | `LT`, `LTS`, `L`, `LL`, `LLL`, `LLLL` and short forms | `localizedFormat` |
| [`relative-time`](/reference/extensions/relative-time/) | `fromNow`, `from`, `toNow`, `to` | `relativeTime` |
| [`calendar`](/reference/extensions/calendar/) | `calendar()`: "Tomorrow at 2:05 PM" | `calendar` |
| [`buddhist-era`](/reference/extensions/buddhist-era/) | The `BB` and `BBBB` tokens | `buddhistEra` |
| [`to-array`](/reference/extensions/to-array/) | `toArray()` | `toArray` |
| [`to-object`](/reference/extensions/to-object/) | `toObject()` | `toObject` |

## Units and queries

| Extension | Adds | Day.js |
| --- | --- | --- |
| [`weeks`](/reference/extensions/weeks/) | `weekday`, `isoWeek`, `isoWeekday`, `weekYear`, `isoWeeksInYear`, week tokens | `weekday`, `isoWeek`, `weekYear`, … |
| [`day-of-year`](/reference/extensions/day-of-year/) | `dayOfYear()` | `dayOfYear` |
| [`is-leap-year`](/reference/extensions/is-leap-year/) | `isLeapYear()` | `isLeapYear` |
| [`is-between`](/reference/extensions/is-between/) | `isBetween(a, b, unit?, inclusivity?)` | `isBetween` |
| [`is-today`](/reference/extensions/is-today/) | `isToday()`, `isTomorrow()`, `isYesterday()` | Three plugins |
| [`plural-get-set`](/reference/extensions/plural-get-set/) | `years()`, `months()`, `days()`, … | `pluralGetSet` |
| [`locale-data`](/reference/extensions/locale-data/) | `instance.localeData()` | `localeData` |

## Plugins

| Plugin | Adds | Day.js |
| --- | --- | --- |
| [`duration`](/reference/plugins/duration/) | `yuga.duration`, `yuga.isDuration`, durations in `add` | `duration` |
| [`min-max`](/reference/plugins/min-max/) | `yuga.min`, `yuga.max`, `yuga.median` | `minMax` |
| [`locale-data`](/reference/plugins/locale-data/) | `yuga.localeData`, `yuga.updateLocale` | `localeData`, `updateLocale` |

