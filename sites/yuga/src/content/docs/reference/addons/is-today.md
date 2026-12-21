---
title: is-today
description: isToday, isTomorrow and isYesterday, Day.js's three plugins.
---

Imported from `yugajs/addons`. Adds methods to dates. Replaces Day.js's `isToday`, `isTomorrow` and `isYesterday` plugins.

```ts
import { yuga as base } from "yugajs";
import { isToday } from "yugajs/addons";

const yuga = base.with(isToday);

yuga().isToday(); // true
yuga().add(1, "day").isTomorrow(); // true
yuga().subtract(1, "day").isYesterday(); // true
```

## Adds

### `isToday()`, `isTomorrow()` and `isYesterday()`

```ts nocheck
isToday(): boolean
isTomorrow(): boolean
isYesterday(): boolean
```

Checks if the instance is today, tomorrow or yesterday, in its own time zone: `isSame(now, "day")`. `false` when invalid.

## Differences from Day.js

Day.js compares with the system's time zone, yuga with the instance's.
