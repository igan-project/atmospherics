---
title: min-max
description: The earliest, latest and middle of several instances, Day.js's minMax plugin.
---

Imported from `yugajs/addons`. Adds functions to `yuga`. Replaces Day.js's `minMax` plugin, and adds `median`.

```ts
import { yuga as base } from "yugajs";
import { minMax } from "yugajs/addons";

const yuga = base.with(minMax);

const dates = [yuga("2024-05-15"), yuga("2024-01-01"), yuga("2024-12-31")];

yuga.min(dates); // 2024-01-01
yuga.max(...dates); // 2024-12-31
yuga.median(dates); // 2024-05-15
yuga.max("2024-05-15", "2024-01-01"); // 2024-05-15
```

## Adds

### `yuga.min()`, `yuga.max()` and `yuga.median()`

```ts nocheck
yuga.min(...instances: Parsable[]): Yuga | null
yuga.min(instances: Parsable[]): Yuga | null
yuga.max(...instances: Parsable[]): Yuga | null
yuga.max(instances: Parsable[]): Yuga | null
yuga.median(...instances: Parsable[]): Yuga | null
yuga.median(instances: Parsable[]): Yuga | null
```

The earliest, the latest or the middle one by time, given as arguments or as an array. Each returns one of the instances passed in, not a copy: the first one on ties. With an even count `median` is the earlier of the two middle ones.

They return `null` with nothing passed, and an invalid instance when any input is invalid.

## Differences from Day.js

`min` and `max` take any parsable. Day.js's throw on anything but instances.
