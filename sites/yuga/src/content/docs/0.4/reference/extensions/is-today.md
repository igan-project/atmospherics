---
title: is-today
description: isToday, isTomorrow and isYesterday, Day.js's three plugins.
slug: 0.4/reference/extensions/is-today
---

Imported from `yugajs/extension/is-today`. Replaces Day.js's `isToday`, `isTomorrow` and `isYesterday` plugins.

```ts
import { isToday } from "yugajs/extension/is-today";

yuga.extend(isToday);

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
