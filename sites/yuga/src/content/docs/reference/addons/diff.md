---
title: diff
description: The difference between two instances in a unit, Day.js's diff, with Temporal's exact option.
---

Imported from `yugajs/addons`. Adds methods to dates. Day.js has it in core.

```ts
import { yuga as base } from "yugajs";
import { diff } from "yugajs/addons";

const yuga = base.with(diff);

yuga("2024-05-15").diff("2024-05-01"); // 1209600000, milliseconds
yuga("2024-05-15").diff("2024-05-01", "day"); // 14
yuga("2024-05-15").diff("2024-01-31", "month", true); // 3.48…
```

<!-- TODO(v0.5.0 follow-up): the `{ exact: true }` option moves into the `preciseDiff` addon. Move its row, its examples and the description of this page when it lands. -->

## Adds

### `diff()`

```ts nocheck
diff(that?: Parsable, unit?: Unit, options?: boolean | DiffOptions): number
```

The difference from a parsable (now by default) to the instance, in a unit (milliseconds by default), truncated toward zero. It is `NaN` when either is invalid or the unit is unknown. Day.js gives `0` for months and milliseconds there.

By default it matches Day.js: months, quarters and years use Moment.js's month difference, and days and weeks discount a change of the UTC offset. The parsable is compared in the instance's time zone.

#### Options

| Option | Type | Description |
| --- | --- | --- |
| `float` | `boolean` | Keep the fraction. `true` as the third argument is the same. |
| `exact` | `boolean` | Use Temporal's calendar arithmetic (`ZonedDateTime#until`, totaled in the unit) instead of Day.js's algorithm: January 31 to February 29 is exactly 1 month. |

```ts
yuga("2024-02-29").diff("2024-01-31", "month", { exact: true }); // 1
yuga("2024-02-29").diff("2024-01-31", "month", { float: true, exact: true });
```

Without the addon there is no `diff`. For a result in several units (1 year, 2 months, 3 days), see [`precise-diff`](/reference/addons/precise-diff/), which installs this addon.
