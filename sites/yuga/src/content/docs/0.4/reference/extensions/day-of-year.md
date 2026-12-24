---
title: day-of-year
description: Get and set the day of the year, Day.js's dayOfYear plugin.
slug: 0.4/reference/extensions/day-of-year
---

Imported from `yugajs/extension/day-of-year`. Replaces Day.js's `dayOfYear` plugin.

```ts
import { dayOfYear } from "yugajs/extension/day-of-year";

yuga.extend(dayOfYear);

yuga("2024-05-15").dayOfYear(); // 136
yuga("2024-05-15").dayOfYear(1); // 2024-01-01
```

## Adds

### `dayOfYear()`

```ts nocheck
dayOfYear(): number
dayOfYear(value: number): Yuga
```

The day of the year in the instance's time zone, 1 to 366. With a value, it moves to that day of the year: `add(value - dayOfYear(), "day")`.

In another calendar (`chronology`) it is the day of that calendar's year, whichever of the two extensions is installed first.
