---
title: is-leap-year
description: Check for a leap year, Day.js's isLeapYear plugin.
---

Imported from `yugajs/addons`. Adds methods to dates. Replaces Day.js's `isLeapYear` plugin.

```ts
import { yuga as base } from "yugajs";
import { isLeapYear } from "yugajs/addons";

const yuga = base.with(isLeapYear);

yuga("2024-01-01").isLeapYear(); // true
yuga("2100-01-01").isLeapYear(); // false
```

## Adds

### `isLeapYear()`

```ts nocheck
isLeapYear(): boolean
```

Checks if the instance's year, in its time zone, is a leap year. `false` when invalid.

In another calendar (`chronology`) it is that calendar's leap year (a Hebrew year with 13 months), whichever of the two addons is installed first.
