---
title: to-array
description: An instance as an array of its values, Day.js's toArray plugin.
slug: 0.4/reference/extensions/to-array
---

Imported from `yugajs/extension/to-array`. Replaces Day.js's `toArray` plugin.

```ts
import { toArray } from "yugajs/extension/to-array";

yuga.extend(toArray);

yuga("2024-05-15 10:20").toArray(); // [2024, 4, 15, 10, 20, 0, 0]
```

## Adds

### `toArray()`

```ts nocheck
toArray(): [year, month, date, hour, minute, second, millisecond]
```

The instance's values in its time zone. The month counts from 0. [`array-support`](/0.4/reference/extensions/array-support/) reads the same array back.
