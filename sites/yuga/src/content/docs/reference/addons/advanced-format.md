---
title: advanced-format
description: More format tokens, Day.js's advancedFormat plugin.
---

Imported from `yugajs/addons`. Adds methods to dates. Replaces Day.js's `advancedFormat` plugin. It installs the [`zone-names`](/reference/addons/zone-names/) and [`format`](/reference/addons/format/) addons too.

```ts
import { yuga as base } from "yugajs";
import { advancedFormat } from "yugajs/addons";

const yuga = base.with(advancedFormat);

const day = yuga.tz("2024-05-15 10:20:30", "America/New_York");

day.format("X"); // "1715782830"
day.format("z"); // "EDT"
day.format("zzz"); // "Eastern Daylight Time"
yuga("2024-12-30").format("wo gggg"); // "1st 2025"
```

## Adds

Format tokens. `Q` and `Do` are in [`format`](/reference/addons/format/) already, and `w`, `ww`, `W` and `WW` are in [`weeks`](/reference/addons/weeks/).

| Token | Output |
| --- | --- |
| `X` | Unix seconds |
| `x` | Unix milliseconds |
| `k` `kk` | The hour from 1 to 24 |
| `wo` | The locale's week, as an ordinal |
| `gggg` | The year of the locale's week |
| `GGGG` | The year of the ISO week |
| `z` | The short time zone name, in `en-US` |
| `zzz` | The long time zone name, in `en-US` |

`gggg` and `GGGG` are the years of weeks of ISO dates, the same as [`weeks`](/reference/addons/weeks/)' `weekYear()` and `isoWeekYear()`, also for an instance in another calendar (`chronology`).
