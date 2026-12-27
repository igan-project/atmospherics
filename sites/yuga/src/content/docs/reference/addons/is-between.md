---
title: is-between
description: Check if an instance is between two others, Day.js's isBetween plugin.
---

Imported from `yugajs/addons`. Adds methods to dates. Replaces Day.js's `isBetween` plugin. It installs the [`bounds`](/reference/addons/bounds/) addon too.

```ts
import { yuga as base } from "yugajs";
import { isBetween } from "yugajs/addons";

const yuga = base.with(isBetween);

yuga("2024-05-15").isBetween("2024-05-01", "2024-06-01"); // true
yuga("2024-05-01").isBetween("2024-05-01", "2024-06-01"); // false, exclusive
yuga("2024-05-01").isBetween("2024-05-01", "2024-06-01", "day", "[)"); // true
```

## Adds

### `isBetween()`

```ts nocheck
isBetween(a: Parsable, b: Parsable, unit?: Unit | "isoWeek", inclusivity?: "()" | "[]" | "[)" | "(]"): boolean
```

Checks if the instance is between two parsables, given in either order. It's exclusive by default, `"()"`. `[` includes the lower bound and `]` the upper one. With a unit it compares by that unit, as `isBefore` and `isAfter` do. It is `false` when the instance or a bound is invalid.
