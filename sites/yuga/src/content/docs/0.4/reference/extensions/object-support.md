---
title: object-support
description: Objects of values by unit, for yuga(), set, add and subtract.
  Day.js's objectSupport plugin.
slug: 0.4/reference/extensions/object-support
---

Imported from `yugajs/extension/object-support`. Replaces Day.js's `objectSupport` plugin.

```ts
import { objectSupport } from "yugajs/extension/object-support";

yuga.extend(objectSupport);

yuga({ year: 2024, month: 4, date: 15, hour: 10 }); // 2024-05-15 10:00
yuga("2024-05-15").set({ hour: 9, minute: 30 }); // 2024-05-15 09:30
yuga("2024-05-15").subtract({ weeks: 1, days: 1 }); // 2024-05-07
```

## Adds

### An object parsable

`{ year: 2024, month: 4, date: 15, hour: 10 }`, read in the instance's time zone. The month counts from 0. Missing units are the start, except the ones above the largest unit given, which are now's: `{ hour: 10 }` is today at 10:00. `{}` is now.

### `set()`, `add()` and `subtract()` with an object

```ts nocheck
set(values: UnitValues): Yuga
add(values: UnitValues): Yuga
subtract(values: UnitValues): Yuga
```

Sets, adds or subtracts several units, in the order of the object's keys. The order matters at the end of a month:

```ts
yuga("2024-01-30").add({ months: 1, days: 1 }); // 2024-03-01
yuga("2024-01-30").add({ days: 1, months: 1 }); // 2024-02-29
```

## Differences from Day.js

* Inside a parsed object `day` is the day of the month, while `set({ day })` is the weekday. This is the same as Day.js.
* Years 0 to 99 stay as written. Day.js reads them as 19xx. `year: 0` is the current year in both.
