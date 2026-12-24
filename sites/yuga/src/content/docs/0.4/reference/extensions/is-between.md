---
title: is-between
description: Check if an instance is between two others, Day.js's isBetween plugin.
slug: 0.4/reference/extensions/is-between
---

Imported from `yugajs/extension/is-between`. Replaces Day.js's `isBetween` plugin.

```ts
import { isBetween } from "yugajs/extension/is-between";

yuga.extend(isBetween);

yuga("2024-05-15").isBetween("2024-05-01", "2024-06-01"); // true
yuga("2024-05-01").isBetween("2024-05-01", "2024-06-01"); // false, exclusive
yuga("2024-05-01").isBetween("2024-05-01", "2024-06-01", "day", "[)"); // true
```

## Adds

### `isBetween()`

```ts nocheck
isBetween(a: Parsable, b: Parsable, unit?: Unit | "isoWeek", inclusivity?: "()" | "[]" | "[)" | "(]"): boolean
```

Checks if the instance is between two parsables, given in either order. It's exclusive by default, `"()"`. `[` includes the lower bound and `]` the upper one. With a unit it compares by that unit, as `isBefore` and `isAfter` do.
