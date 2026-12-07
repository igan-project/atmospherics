---
title: relative-time
description: fromNow, from, toNow and to, Day.js's relativeTime plugin.
---

Imported from `yugajs/extension/relative-time`. Replaces Day.js's `relativeTime` plugin.

```ts
import { relativeTime } from "yugajs/extension/relative-time";

yuga.extend(relativeTime);

yuga().subtract(3, "hours").fromNow(); // "3 hours ago"
yuga().add(1, "day").fromNow(); // "in a day"
yuga().subtract(3, "hours").fromNow(true); // "3 hours"
yuga("2024-01-01").from("2024-01-03"); // "2 days ago"
yuga("2024-01-01").to("2024-01-03"); // "in 2 days"
yuga().subtract(2, "hours").locale("fr").fromNow(); // "il y a 2 heures"
```

## Adds

### `fromNow()` and `from()`

```ts nocheck
fromNow(withoutSuffix?: boolean): string
from(date?: Parsable, withoutSuffix?: boolean): string
```

The time from now, or from a date, to the instance in words. The past is "… ago" and the future "in …". `withoutSuffix` leaves them out: `"3 hours"`.

### `toNow()` and `to()`

```ts nocheck
toNow(withoutSuffix?: boolean): string
to(date?: Parsable, withoutSuffix?: boolean): string
```

The other way: the time from the instance to now, or to a date.

### Config

```ts
yuga.extend(relativeTime, { rounding: Math.floor });
```

| Option | Type | Description |
| --- | --- | --- |
| `thresholds` | `{ l: string; r?: number; d?: Unit }[]` | When each word is used. The first step that fits wins: `l` is the key of the words, `r` the largest rounded count it fits and `d` the unit it counts in. Day.js's by default: 44 seconds, 89 seconds, 44 minutes, 89 minutes, 21 hours, 35 hours, 25 days, 45 days, 10 months and 17 months. |
| `rounding` | `(value: number) => number` | Rounds the count, `Math.round` by default. |

### Locales

`en` has Day.js's English, "a few seconds ago". Other locales use `Intl.RelativeTimeFormat`, unless they have a `relativeTime` object, the shape of Day.js's:

```ts
yuga.locale("en-short", {
  ...yuga.en,
  name: "en-short",
  relativeTime: {
    future: "in %s",
    past: "%s ago",
    s: "now",
    m: "1m",
    mm: "%dm",
    h: "1h",
    hh: "%dh",
    d: "1d",
    dd: "%dd",
    M: "1mo",
    MM: "%dmo",
    y: "1y",
    yy: "%dy",
  },
});

yuga().subtract(3, "hours").fromNow(); // "3h ago"
yuga.locale("en");
```

`%d` is the count and `%s` the words. Any of them can be a function instead. Registering a locale with `yuga.locale` also makes it the global one, hence the last line.
