---
title: Extensions and plugins
description: How extensions and plugins install, and what each one adds.
---

Core is small on purpose. Everything else is one import each, so an app only ships what it uses.

- An **extension** adds to instances or to what `yuga()` reads. Install it with `yuga.extend`.
- A **plugin** adds to `yuga` itself. Install it with `yuga.plug`.

```ts
import { relativeTime } from "yugajs/extension/relative-time";
import { duration } from "yugajs/plugin/duration";

yuga.extend(relativeTime).plug(duration);

yuga().subtract(3, "hours").fromNow(); // "3 hours ago"
```

`extend` and `plug` return `yuga`, so installs chain: `yuga.extend(relativeTime).plug(duration)`. Install them once, at the entry of your app. Installing one again does nothing, and a config given the second time is ignored. An extension is imported from `yugajs/extension/<name>` and a plugin from `yugajs/plugin/<name>`; each name below links to its page in the API reference: how it's installed, an example, and everything it adds. Coming from Day.js? [Migrate from Day.js](/start/from-dayjs/#plugins) maps each Day.js plugin to its yuga one.

## Parsing

| Extension | Adds |
| --- | --- |
| [`custom-parse-format`](/reference/extensions/custom-parse-format/) | `yuga(value, format, locale?)` |
| [`iso`](/reference/extensions/iso/) | RFC 9557, week and ordinal dates, more ISO 8601 forms |
| [`array-support`](/reference/extensions/array-support/) | `yuga([2024, 4, 15])` |
| [`object-support`](/reference/extensions/object-support/) | `yuga({ year: 2024, month: 4 })`, objects in `set` and `add` |
| [`big-int-support`](/reference/extensions/big-int-support/) | `yuga(1715768400000n)` |
| [`plain-date-support`](/reference/extensions/plain-date-support/) | `Temporal.PlainDate` and `PlainDateTime` |
| [`pre-parse-post-format`](/reference/extensions/pre-parse-post-format/) | A locale's `preparse` and `postformat` |

## Formatting and display

| Extension | Adds |
| --- | --- |
| [`advanced-format`](/reference/extensions/advanced-format/) | `X`, `x`, `k`, `z`, `zzz`, `wo`, `gggg`, `GGGG` |
| [`localized-format`](/reference/extensions/localized-format/) | `LT`, `LTS`, `L`, `LL`, `LLL`, `LLLL` and short forms |
| [`relative-time`](/reference/extensions/relative-time/) | `fromNow`, `from`, `toNow`, `to` |
| [`calendar`](/reference/extensions/calendar/) | `calendar()`: "Tomorrow at 2:05 PM" |
| [`buddhist-era`](/reference/extensions/buddhist-era/) | The `BB` and `BBBB` tokens |
| [`to-array`](/reference/extensions/to-array/) | `toArray()` |
| [`to-object`](/reference/extensions/to-object/) | `toObject()` |
| [`precise-diff`](/reference/extensions/precise-diff/) | `preciseDiff()`: "1 year 2 months 3 days" |

## Units and queries

| Extension | Adds |
| --- | --- |
| [`weeks`](/reference/extensions/weeks/) | `weekday`, `isoWeek`, `isoWeekday`, `weekYear`, `isoWeeksInYear`, week tokens |
| [`day-of-year`](/reference/extensions/day-of-year/) | `dayOfYear()` |
| [`is-leap-year`](/reference/extensions/is-leap-year/) | `isLeapYear()` |
| [`business-days`](/reference/extensions/business-days/) | `isBusinessDay()`, `businessAdd()`, `businessDiff()`, holidays |
| [`is-between`](/reference/extensions/is-between/) | `isBetween(a, b, unit?, inclusivity?)` |
| [`is-today`](/reference/extensions/is-today/) | `isToday()`, `isTomorrow()`, `isYesterday()` |
| [`is-dst`](/reference/extensions/is-dst/) | `isDST()` |
| [`round`](/reference/extensions/round/) | `round`, `floor`, `ceil` to a unit or an increment |
| [`plural-get-set`](/reference/extensions/plural-get-set/) | `years()`, `months()`, `days()`, … |
| [`locale-data`](/reference/extensions/locale-data/) | `instance.localeData()` |
| [`chronology`](/reference/extensions/chronology/) | `chronology(id)`: the Hebrew, Islamic, Persian, Chinese and other calendars |
| [`custom-chronology`](/reference/extensions/custom-chronology/) | Your own calendars: a fiscal 4-4-5 calendar, a historical one |
| [`subscribable`](/reference/extensions/subscribable/) | `subscribe()`: be called with every instance a method makes from an instance |

## Plugins

| Plugin | Adds |
| --- | --- |
| [`duration`](/reference/plugins/duration/) | `yuga.duration`, `yuga.isDuration`, durations in `add` |
| [`duration-format`](/reference/plugins/duration-format/) | `duration.toLocaleString()` with `Intl.DurationFormat`, moment-duration-format's `format` |
| [`min-max`](/reference/plugins/min-max/) | `yuga.min`, `yuga.max`, `yuga.median` |
| [`parse-format`](/reference/plugins/parse-format/) | `yuga.parseFormat()` |
| [`shift`](/reference/plugins/shift/) | `yuga.shifted()`: fiscal years, retail weeks, shifted days |
| [`locale-data`](/reference/plugins/locale-data/) | `yuga.localeData`, `yuga.updateLocale` |
| [`parse-zone`](/reference/plugins/parse-zone/) | `yuga.parseZone`, keeps the offset of a string |
| [`interval`](/reference/plugins/interval/) | `yuga.interval`, the time between two moments |
| [`recurrence`](/reference/plugins/recurrence/) | `yuga.recurrence`, RFC 5545 recurrence rules |
| [`observable`](/reference/plugins/observable/) | `yuga.every`, `rule.observe()`: time as a source to subscribe to |

