---
title: Day.js alternatives
description: The main alternatives to Day.js in JavaScript (Temporal, Luxon, date-fns and yuga) with one task run in each, their sizes, and when to pick which, or stay with Day.js.
---

Day.js is small and its API is familiar, so the usual reason to look for an alternative is something it gets wrong or leaves out: time zones across a daylight saving change, a locale file per language, or a plugin that isn't there. These are the main alternatives, and what each is best at.

| If you want                                                  | Pick                          |
| ------------------------------------------------------------ | ----------------------------- |
| No dependency where it's native, and new code on a new API   | [`Temporal`](#temporal)       |
| Correct time zones without needing `Temporal`                | [Luxon](#luxon)               |
| Functions on plain `Date`s, shipping only the ones you import | [date-fns](#date-fns)        |
| Day.js's calls and tokens, on `Temporal`                     | [yuga](#yuga)                 |
| The smallest bundle, and no arithmetic across clock changes  | [Day.js](#when-to-stay-with-dayjs) |

yuga is our library. Each comparison linked below has a section on when the other one is the better choice.

## The same task in each

Noon in New York on 9 March 2024, plus one day. The clocks go forward that night, so the answer is noon at `-04:00`.

```ts nocheck
// Day.js, with its utc and timezone plugins
dayjs.tz("2024-03-09 12:00", "America/New_York")
  .add(1, "day")
  .format("YYYY-MM-DD HH:mm Z");
// "2024-03-10 12:00 -05:00" (an hour off)

// Temporal
Temporal.ZonedDateTime.from("2024-03-09T12:00[America/New_York]")
  .add({ days: 1 })
  .toString();
// "2024-03-10T12:00:00-04:00[America/New_York]"

// Luxon
DateTime.fromISO("2024-03-09T12:00", { zone: "America/New_York" })
  .plus({ days: 1 })
  .toFormat("yyyy-MM-dd HH:mm ZZ");
// "2024-03-10 12:00 -04:00"

// date-fns, with @date-fns/tz
format(addDays(new TZDate(2024, 2, 9, 12, 0, 0, "America/New_York"), 1), "yyyy-MM-dd HH:mm xxx");
// "2024-03-10 12:00 -04:00"

// yuga, with the format addon
yuga.tz("2024-03-09 12:00", "America/New_York")
  .add(1, "day")
  .format("YYYY-MM-DD HH:mm Z");
// "2024-03-10 12:00 -04:00"
```

Run with Day.js 1.11.23, Luxon 3.7.2, date-fns 4.4.0, `@date-fns/tz` 1.5.0 and yuga 0.5.1, in `TZ=UTC` and `TZ=Asia/Tokyo`. The output was the same in both.

## At a glance

|                  | Day.js                      | Temporal           | Luxon                | date-fns                 | yuga                    |
| ---------------- | --------------------------- | ------------------ | -------------------- | ------------------------ | ----------------------- |
| API style        | Chained                     | Chained, objects   | Chained, objects     | Functions on `Date`      | Chained                 |
| Time zones       | Plugins                     | Built in           | Built in             | Add-on `@date-fns/tz`    | Built in                |
| Format strings   | `YYYY-MM-DD`                | None, uses `Intl`  | `yyyy-MM-dd`         | `yyyy-MM-dd`             | `YYYY-MM-DD`            |
| Locales          | A file per locale           | Every `Intl` locale | Every `Intl` locale | A file per locale        | Every `Intl` locale     |
| Needs `Temporal` | No                          | Yes                | No                   | No                       | Yes                     |
| Size (brotli)    | 4.6 kB                      | None where native  | 19.7 kB              | 6.6 kB                   | 12.2 kB                 |

Sizes are for a zoned `add` and `format`, measured on 2026-12-27. [yuga vs Day.js](/about/yuga-vs-dayjs/#at-a-glance) says how. Where `Temporal` isn't native, `temporal-polyfill` adds about 18 kB.

## Temporal

`Temporal` is JavaScript's own replacement for `Date`: immutable, with time zones and calendars built in. Node.js 26, Chrome 144, Firefox 139 and Safari 27.3 have it, and anything older needs a polyfill. It has no format strings, and moving to it from Day.js means rewriting every call. See [Why not just use Temporal?](/about/why-not-temporal/)

## Luxon

Luxon handles time zones correctly and runs on any runtime with `Intl`. Its API is its own, so Day.js calls and format tokens have to be rewritten. At 19.7 kB it is larger than yuga where `Temporal` is native, and smaller than yuga with a polyfill. See [yuga vs Luxon](/about/yuga-vs-luxon/).

## date-fns

date-fns is a set of functions on native `Date`, and you ship only the ones you import. A plain `Date` works in the system's time zone, so other zones need `@date-fns/tz`. It is a different style from Day.js's chained calls. See [yuga vs date-fns](/about/yuga-vs-date-fns/).

## yuga

yuga (`yugajs` on npm) is a modern date and time API on `Temporal`, drawing on Day.js, Luxon and date-fns. Its calls and tokens are ones Day.js users know, so it is the smallest rewrite of the four, and a [codemod](/start/from-dayjs/) does the imports, plugins and locales. It is a newer library, needs `Temporal` or a polyfill, and is larger than Day.js and date-fns. Some behavior [differs on purpose](/about/dayjs-parity/). See [yuga vs Day.js](/about/yuga-vs-dayjs/).

## And Moment.js?

Day.js was made as a smaller Moment.js. Moment.js is in maintenance mode, and [its own docs](https://momentjs.com/docs/#/-project-status/) advise against it for new projects, so it isn't a step forward from Day.js.

## When to stay with Day.js

If you never do arithmetic in a time zone, size matters most, or you rely on plugins you don't want to port, Day.js is still a good choice.
