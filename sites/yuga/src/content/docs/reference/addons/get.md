---
title: get
description: Read a unit by name, Day.js's get.
---

Imported from `yugajs/addons`. Adds methods to dates. Day.js has it in core.

```ts
import { yuga as base } from "yugajs";
import { get } from "yugajs/addons";

const yuga = base.with(get);

yuga("2024-05-15").get("quarter"); // 2
yuga("2024-05-15 10:20").get("hour"); // 10
```

## Adds

### `get()`

```ts nocheck
get(unit: Unit): number
get(): string
```

Reads a unit by its name, in any spelling of a unit (`"month"`, `"months"`, `"M"`). It is the same as the unit's method: `get("hour")` is `hour()`. An unknown unit is `NaN`. Without a unit it is `toString()`.

Without the addon, read a unit with its own method (`hour()`). To set a unit by name, see [`setters`](/reference/addons/setters/).
