---
title: Extensions and plugins
description: How extensions and plugins install, and what each one adds.
slug: 0.4/start/extensions
---

Core is small on purpose. Everything else is one import each, so an app only ships what it uses.

* An **extension** adds to instances or to what `yuga()` reads. Install it with `yuga.extend`.
* A **plugin** adds to `yuga` itself. Install it with `yuga.plug`.

```ts
import { relativeTime } from "yugajs/extension/relative-time";
import { duration } from "yugajs/plugin/duration";

yuga.extend(relativeTime);
yuga.plug(duration);

yuga().subtract(3, "hours").fromNow(); // "3 hours ago"
```

Install them once, at the entry of your app. Installing one again does nothing, and a config given the second time is ignored. An extension is imported from `yugajs/extension/<name>` and a plugin from `yugajs/plugin/<name>`; each name below links to its page in the API reference: how it's installed, an example, and everything it adds. Coming from Day.js? [Migrate from Day.js](/0.4/start/from-dayjs/#plugins) maps each Day.js plugin to its yuga one.

## Parsing

| Extension | Adds |
| --- | --- |
| [`custom-parse-format`](/0.4/reference/extensions/custom-parse-format/) | `yuga(value, format, locale?)` |
| [`iso`](/0.4/reference/extensions/iso/) | RFC 9557, week and ordinal dates, more ISO 8601 forms |
| [`array-support`](/0.4/reference/extensions/array-support/) | `yuga([2024, 4, 15])` |
| [`object-support`](/0.4/reference/extensions/object-support/) | `yuga({ year: 2024, month: 4 })`, objects in `set` and `add` |
| [`big-int-support`](/0.4/reference/extensions/big-int-support/) | `yuga(1715768400000n)` |
| [`plain-date-support`](/0.4/reference/extensions/plain-date-support/) | `Temporal.PlainDate` and `PlainDateTime` |
| [`pre-parse-post-format`](/0.4/reference/extensions/pre-parse-post-format/) | A locale's `preparse` and `postformat` |

## Formatting and display

| Extension | Adds |
| --- | --- |
| [`advanced-format`](/0.4/reference/extensions/advanced-format/) | `X`, `x`, `k`, `z`, `zzz`, `wo`, `gggg`, `GGGG` |
| [`localized-format`](/0.4/reference/extensions/localized-format/) | `LT`, `LTS`, `L`, `LL`, `LLL`, `LLLL` and short forms |
| [`relative-time`](/0.4/reference/extensions/relative-time/) | `fromNow`, `from`, `toNow`, `to` |
| [`calendar`](/0.4/reference/extensions/calendar/) | `calendar()`: "Tomorrow at 2:05 PM" |
| [`buddhist-era`](/0.4/reference/extensions/buddhist-era/) | The `BB` and `BBBB` tokens |
| [`to-array`](/0.4/reference/extensions/to-array/) | `toArray()` |
| [`to-object`](/0.4/reference/extensions/to-object/) | `toObject()` |
| [`precise-diff`](/0.4/reference/extensions/precise-diff/) | `preciseDiff()`: "1 year 2 months 3 days" |

## Units and queries

| Extension | Adds |
| --- | --- |
| [`weeks`](/0.4/reference/extensions/weeks/) | `weekday`, `isoWeek`, `isoWeekday`, `weekYear`, `isoWeeksInYear`, week tokens |
| [`day-of-year`](/0.4/reference/extensions/day-of-year/) | `dayOfYear()` |
| [`is-leap-year`](/0.4/reference/extensions/is-leap-year/) | `isLeapYear()` |
| [`business-days`](/0.4/reference/extensions/business-days/) | `isBusinessDay()`, `businessAdd()`, `businessDiff()`, holidays |
| [`is-between`](/0.4/reference/extensions/is-between/) | `isBetween(a, b, unit?, inclusivity?)` |
| [`is-today`](/0.4/reference/extensions/is-today/) | `isToday()`, `isTomorrow()`, `isYesterday()` |
| [`is-dst`](/0.4/reference/extensions/is-dst/) | `isDST()` |
| [`round`](/0.4/reference/extensions/round/) | `round`, `floor`, `ceil` to a unit or an increment |
| [`plural-get-set`](/0.4/reference/extensions/plural-get-set/) | `years()`, `months()`, `days()`, … |
| [`locale-data`](/0.4/reference/extensions/locale-data/) | `instance.localeData()` |
| [`chronology`](/0.4/reference/extensions/chronology/) | `chronology(id)`: the Hebrew, Islamic, Persian, Chinese and other calendars |

## Plugins

| Plugin | Adds |
| --- | --- |
| [`duration`](/0.4/reference/plugins/duration/) | `yuga.duration`, `yuga.isDuration`, durations in `add` |
| [`duration-format`](/0.4/reference/plugins/duration-format/) | `duration.toLocaleString()` with `Intl.DurationFormat`, moment-duration-format's `format` |
| [`min-max`](/0.4/reference/plugins/min-max/) | `yuga.min`, `yuga.max`, `yuga.median` |
| [`parse-format`](/0.4/reference/plugins/parse-format/) | `yuga.parseFormat()` |
| [`shift`](/0.4/reference/plugins/shift/) | `yuga.shifted()`: fiscal years, retail weeks, shifted days |
| [`locale-data`](/0.4/reference/plugins/locale-data/) | `yuga.localeData`, `yuga.updateLocale` |
| [`parse-zone`](/0.4/reference/plugins/parse-zone/) | `yuga.parseZone`, keeps the offset of a string |
| [`interval`](/0.4/reference/plugins/interval/) | `yuga.interval`, the time between two moments |
| [`recurrence`](/0.4/reference/plugins/recurrence/) | `yuga.recurrence`, RFC 5545 recurrence rules |
