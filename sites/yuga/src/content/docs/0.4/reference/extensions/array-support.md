---
title: array-support
description: Arrays of date and time values as parsables, Day.js's arraySupport plugin.
slug: 0.4/reference/extensions/array-support
---

Imported from `yugajs/extension/array-support`. Replaces Day.js's `arraySupport` plugin.

```ts
import { arraySupport } from "yugajs/extension/array-support";

yuga.extend(arraySupport);

yuga([2024, 4, 15, 10, 20]); // 2024-05-15 10:20
yuga([2024, 4]); // 2024-05-01 00:00
yuga.utc([2024, 4, 15]).toISOString(); // "2024-05-15T00:00:00.000Z"
```

## Adds

An array parsable: `[year, month, date, hour, minute, second, millisecond]`, in the order of the `Date` constructor's arguments. The month counts from 0. Missing values are the start of the unit, and `[]` is now. The values are read in the instance's time zone.

Without the extension an array is invalid.

## Differences from Day.js

* Years 0 to 99 stay as written: `[50, 0, 1]` is the year 50. Day.js reads it as 1950.
* A single value, `[2024]`, is January 1st, the same as the string `"2024"`.
