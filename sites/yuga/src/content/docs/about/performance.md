---
title: Performance and size
description: How yuga keeps Temporal off its hot paths, and where to find the current numbers.
---

yuga is about 7 kB minified and brotlied, with time zones and every `Intl` locale included. Each extension adds only its own code.

The exact numbers change with every commit, so they aren't written here. The [reports page](https://vitest.igan.dev/yuga/) has, for the latest commit on `main`:

- every test, in Node.js and in Chromium, Firefox and WebKit;
- benchmarks of every function against Day.js, Moment.js, Luxon and date-fns;
- CPU profiles of the benchmarks;
- the size of core and of each extension, with a map of what's in the bundle.

Every commit, pull requests included, has its own report at `https://vitest.igan.dev/yuga/<commit>/` for 30 days.

## Why it's fast

`Temporal` is exact but slow to create, so yuga keeps it off the paths code runs most:

- An instance is milliseconds since the epoch, a time zone and a locale. Its `Temporal.ZonedDateTime` is built only when something needs it, such as `toTemporal()`.
- UTC is read off `Date`. The system's time zone is read once, and its offsets are cached like other time zones'.
- Other time zones use offsets cached between their transitions, so `tz()` doesn't build an `Intl` formatter on each call. A wall clock next to a change of clocks, such as `hour(2)` on the night clocks go forward, is resolved with the cached offsets on either side of it.
- Units (`year()`, `month()`…) are computed once, on the first read, and kept.
- Locales are built from `Intl` on first use, one list of names at a time.

## Why it's small

- One function per unit accessor, shared by every instance.
- Parsing formats, localized formats, relative time and the rest are extensions, so core doesn't carry them.
- No locale files: `Intl` already has them.
