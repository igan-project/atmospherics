---
title: relative-time
description: fromNow, from, toNow and to, Day.js's relativeTime plugin.
---

Imported from `yugajs/addons`. Adds methods to dates. Replaces Day.js's `relativeTime` plugin. It installs the [`diff`](/reference/addons/diff/) addon too.

```ts
import { yuga as base } from "yugajs";
import { locales, relativeTime } from "yugajs/addons";

const yuga = base.with(locales, relativeTime);

yuga().subtract(3, "hours").fromNow(); // "3 hours ago"
yuga().add(1, "day").fromNow(); // "in a day"
yuga().subtract(3, "hours").fromNow(true); // "3 hours"
yuga("2024-01-01").from("2024-01-03"); // "2 days ago"
yuga("2024-01-01").to("2024-01-03"); // "in 2 days"
yuga().subtract(2, "hours").locale("fr").fromNow(); // "il y a 2 heures"
yuga().subtract(1, "minute").fromNow({ numeric: "always" }); // "1 minute ago"
```

## Adds

### `fromNow()` and `from()`

```ts nocheck
fromNow(withoutSuffix?: boolean | RelativeTimeOptions): string
from(date?: Parsable, withoutSuffix?: boolean | RelativeTimeOptions): string
```

The time from now, or from a date, to the instance in words. The past is "… ago" and the future "in …". `withoutSuffix` leaves them out: `"3 hours"`.

Instead of the boolean, they take an options object:

| Option | Type | Description |
| --- | --- | --- |
| `withoutSuffix` | `boolean` | Leaves out the "ago" and "in". |
| `numeric` | `"auto" \| "always" \| "never"` | Words or counts, see [Words or counts](#words-or-counts). The one the addon was installed with by default. |

```ts
yuga().subtract(3, "hours").fromNow({ withoutSuffix: true, numeric: "never" }); // "hours"
```

### `toNow()` and `to()`

```ts nocheck
toNow(withoutSuffix?: boolean | RelativeTimeOptions): string
to(date?: Parsable, withoutSuffix?: boolean | RelativeTimeOptions): string
```

The other way: the time from the instance to now, or to a date. They take the same options.

### Config

```ts
import { yuga as base } from "yugajs";
import { relativeTime } from "yugajs/addons";

const yuga = base.with([relativeTime, { rounding: Math.floor }]);
```

| Option | Type | Description |
| --- | --- | --- |
| `thresholds` | `{ l: string; r?: number; d?: Unit }[]` | When each word is used. The first step that fits wins: `l` is the key of the words, `r` the largest rounded count it fits and `d` the unit it counts in. Day.js's by default: 44 seconds, 89 seconds, 44 minutes, 89 minutes, 21 hours, 35 hours, 25 days, 45 days, 10 months and 17 months. |
| `rounding` | `(value: number) => number` | Rounds the count, `Math.round` by default. |
| `numeric` | `"auto" \| "always" \| "never"` | Words or counts in every call, see [Words or counts](#words-or-counts). Each locale's own by default. |

### Words or counts

`numeric` picks whether the words show a count. The names are the same as `Intl.RelativeTimeFormat`'s, plus `"never"`:

| `numeric` | `en` | `fr` |
| --- | --- | --- |
| Not set | "a minute ago", "10 minutes ago" | "il y a 1 minute", "dans 1 jour" |
| `"auto"` | "a minute ago", "10 minutes ago" | "il y a 1 minute", "demain", "le mois dernier" |
| `"always"` | "1 minute ago", "in 1 day" | "il y a 1 minute", "dans 1 jour" |
| `"never"` | "a minute ago", "minutes ago", "in days" | Same as `"auto"` |

```ts
import { yuga as base } from "yugajs";
import { locales, relativeTime } from "yugajs/addons";

const yuga = base.with(locales, [relativeTime, { numeric: "always" }]);

yuga().subtract(1, "minute").fromNow(); // "1 minute ago"
yuga().subtract(1, "minute").fromNow({ numeric: "auto" }); // "a minute ago"
yuga().subtract(1, "day").locale("fr").fromNow({ numeric: "auto" }); // "hier"
```

- **Not set:** each locale keeps its own wording. `en` and locales with a `relativeTime` object use words for one unit, and other locales use counts from `Intl`.
- **`"auto"`:** words for one unit. `Intl` only has words for a day, a month, a year and "now", so other units stay counts ("il y a 1 minute"). Without the suffix, `Intl` locales always show a count.
- **`"always"`:** a count for every unit. A locale with its own `relativeTime` object uses its plural key with a count of 1 (`mm` for `m`, `ss` for `s`), or its singular key when it has no plural one.
- **`"never"`:** no counts. One unit is a word ("a minute ago"), and more is the unit alone ("minutes ago"). A locale's own strings drop their `%d`: `"%d mins"` becomes `"mins"`. `Intl` can't name a unit without its count, so locales built from `Intl` act as `"auto"`.

### Locales

`en` has Day.js's English, "a few seconds ago", also in another calendar (`en-u-ca-hebrew`). Other locales use `Intl.RelativeTimeFormat`, unless they have a `relativeTime` object. A locale you defined without one, under a name `Intl` has no data for (`"custom"`), gets `en`'s words rather than the host's language.

A `relativeTime` object has the shape of Day.js's:

```ts
yuga.define({
  locales: {
    "en-short": {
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
    },
  },
});

yuga().locale("en-short").subtract(3, "hours").fromNow(); // "3h ago"
```

`%d` is the count and `%s` the words. Any of them can be a function instead. A function of the words gets the count, `withoutSuffix`, the key (`"mm"`), whether it's the future, and the `numeric` asked for, so it can leave out the count for `"never"`.
