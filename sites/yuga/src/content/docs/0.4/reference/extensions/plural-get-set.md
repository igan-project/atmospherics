---
title: plural-get-set
description: Plural getters and setters such as years() and hours(), Day.js's
  pluralGetSet plugin.
slug: 0.4/reference/extensions/plural-get-set
---

Imported from `yugajs/extension/plural-get-set`. Replaces Day.js's `pluralGetSet` plugin.

```ts
import { pluralGetSet } from "yugajs/extension/plural-get-set";

yuga.extend(pluralGetSet);

yuga("2024-05-15 10:20").hours(); // 10
yuga("2024-05-15").years(2025); // 2025-05-15
```

## Adds

Aliases of core's getters and setters. Each gets without an argument and sets with one.

| Method | Alias of |
| --- | --- |
| `milliseconds()` | `millisecond()` |
| `seconds()` | `second()` |
| `minutes()` | `minute()` |
| `hours()` | `hour()` |
| `days()` | `day()`, the day of the week |
| `dates()` | `date()`, the day of the month |
| `weeks()` | `week()` |
| `isoWeeks()` | `isoWeek()` |
| `months()` | `month()` |
| `quarters()` | `quarter()` |
| `years()` | `year()` |
