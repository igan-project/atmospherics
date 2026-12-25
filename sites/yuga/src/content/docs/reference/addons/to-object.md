---
title: to-object
description: An instance as an object of its values, Day.js's toObject plugin.
---

Imported from `yugajs/addons`. Adds methods to dates. Replaces Day.js's `toObject` plugin.

```ts
import { yuga as base } from "yugajs";
import { toObject } from "yugajs/addons";

const yuga = base.with(toObject);

yuga("2024-05-15 10:20").toObject();
// { years: 2024, months: 4, date: 15, hours: 10, minutes: 20, seconds: 0, milliseconds: 0 }
```

## Adds

### `toObject()`

```ts nocheck
toObject(): { years; months; date; hours; minutes; seconds; milliseconds }
```

The instance's values in its time zone, all numbers. The month counts from 0.
