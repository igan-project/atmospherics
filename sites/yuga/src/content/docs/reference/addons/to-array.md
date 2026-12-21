---
title: to-array
description: An instance as an array of its values, Day.js's toArray plugin.
---

Imported from `yugajs/addons`. Adds methods to dates. Replaces Day.js's `toArray` plugin.

```ts
import { yuga as base } from "yugajs";
import { toArray } from "yugajs/addons";

const yuga = base.with(toArray);

yuga("2024-05-15 10:20").toArray(); // [2024, 4, 15, 10, 20, 0, 0]
```

## Adds

### `toArray()`

```ts nocheck
toArray(): [year, month, date, hour, minute, second, millisecond]
```

The instance's values in its time zone. The month counts from 0. [`inputs`](/reference/addons/inputs/) reads the same array back.
