---
title: calendar
description: Calendar time such as "Tomorrow at 10:20 AM", Day.js's calendar plugin.
---

Imported from `yugajs/addons`. Adds methods to dates. Replaces Day.js's `calendar` addon. It installs the [`format`](/reference/addons/format/) addon too.

```ts
import { yuga as base } from "yugajs";
import { calendar } from "yugajs/addons";

const yuga = base.with(calendar);

yuga("2024-05-15T10:20").calendar("2024-05-14"); // "Tomorrow at 10:20 AM"
yuga("2024-05-13T09:00").calendar("2024-05-15"); // "Last Monday at 9:00 AM"
yuga("2024-06-15").calendar("2024-05-15"); // "06/15/2024"
yuga("2024-05-15T10:20").calendar("2024-05-15", { sameDay: "[Today], HH:mm" }); // "Today, 10:20"
```

## Adds

### `calendar()`

```ts nocheck
calendar(referenceTime?: Parsable, formats?: CalendarFormats): string
```

The instance in words relative to a reference time, now by default. The words depend on the day difference from the start of the reference's day, in the instance's time zone:

| Format | When |
| --- | --- |
| `sameDay` | The same day |
| `nextDay` | Tomorrow |
| `lastDay` | Yesterday |
| `nextWeek` | 2 to 6 days ahead |
| `lastWeek` | 2 to 6 days back |
| `sameElse` | Anything farther |

Each format is a template, or a function that gets now, has the instance as `this` and returns the text. Formats given here win over the locale's.

This is calendar time, not calendar systems: `chronology` puts an instance in another calendar with `chronology(id)` and reads it with `chronology()`, so the two addons can be installed together, in either order.

### Locales

- `en` has Day.js's English formats, also in another calendar (`en-u-ca-hebrew`).
- A locale with a `calendar` object uses it. A missing format is English's.
- Any other locale is built from `Intl`: "today", "tomorrow" and "yesterday", the weekday name for the days around, then the time (`LT`), and the date (`L`) for anything farther. It reads less naturally than Day.js's locale files: `Intl` has no "at" or "last".

```ts
yuga("2024-05-16T10:20").locale("fr").calendar("2024-05-15"); // "Demain 10:20"
```

A locale `Intl` has no data for, such as one you registered as `"custom"`, is English rather than the host's language.

`LT` and `L` are [`localized-format`](/reference/addons/localized-format/)'s templates, but it doesn't need to be installed. Without it, `format("LT")` is still the literal `"LT"`.
