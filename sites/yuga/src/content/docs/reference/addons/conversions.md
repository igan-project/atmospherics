---
title: conversions
description: "unix(), toInstant() and toPlainDate(): an instance as Unix seconds, a Temporal.Instant and a Temporal.PlainDate."
---

Imported from `yugajs/addons`. Adds methods to dates. Day.js has `unix()` in core, and Temporal has the other two types. It has no dependencies.

```ts
import { yuga as base } from "yugajs";
import { conversions } from "yugajs/addons";

const yuga = base.with(conversions);

const day = yuga.tz("2024-05-15 10:20", "Asia/Tokyo");

day.unix(); // 1715736000
day.toInstant()?.toString(); // "2024-05-15T01:20:00Z"
day.toPlainDate()?.toString(); // "2024-05-15"
```

Without it a factory has none of these methods, in its types either. Use `valueOf()` for the epoch milliseconds (`Math.floor(day.valueOf() / 1000)` is `unix()`), and `toTemporal()` of core for the `Temporal.ZonedDateTime`: `toInstant()` is `toTemporal()?.toInstant()` and `toPlainDate()` is `toTemporal()?.toPlainDate()`. `yuga.unix(seconds)`, which creates an instance from seconds, is in core.

## Adds

### `unix()`

```ts nocheck
unix(): number
```

Seconds since the Unix epoch, floored. `NaN` when the instance is invalid.

### `toInstant()`

```ts nocheck
toInstant(): Temporal.Instant | null
```

The `Temporal.Instant` of the moment, `null` when invalid. On an instance narrowed by `isValid()` it is never `null`.

### `toPlainDate()`

```ts nocheck
toPlainDate(): Temporal.PlainDate | null
```

The `Temporal.PlainDate` of the date in the instance's time zone, `null` when invalid. It is the date of the real moment, also for an instance in another calendar ([`chronology`](/reference/addons/chronology/)) and one with other periods ([`periods`](/reference/addons/periods/)). See [Temporal](/guides/temporal/).
