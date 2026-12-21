---
title: is-dst
description: Check if an instance is in daylight saving time, Moment.js's isDST.
---

Imported from `yugajs/addons`. Adds methods to dates. Adds Moment.js's `isDST()`, which Day.js doesn't have.

```ts
import { yuga as base } from "yugajs";
import { isDST } from "yugajs/addons";

const yuga = base.with(isDST);

yuga.tz("2024-07-01 12:00", "America/New_York").isDST(); // true
yuga.tz("2024-01-01 12:00", "America/New_York").isDST(); // false
yuga.tz("2024-01-15 12:00", "Australia/Sydney").isDST(); // true, summer in the south
yuga.utc("2024-07-01").isDST(); // false
```

## Adds

### `isDST()`

```ts nocheck
isDST(): boolean
```

Checks if the instance is in daylight saving time in its time zone: its offset is ahead of the smaller of the zone's offsets in January and June of its year. UTC, fixed offsets such as `"+05:00"` and invalid instances never are.

Zones whose winter time is the "daylight" one in the tz database, such as `Europe/Dublin`, are in DST in summer, the same as Moment.js. A zone that moved its standard offset ahead during a year is in DST for the rest of that year.

The two offsets are computed once per time zone and year, so a later call is a lookup.

## Differences from Moment.js

- The offsets of January and June are taken on the 15th. Moment.js takes them on the instance's own day. In a year when a zone's offset changed in January or June, the answers can differ for many dates of that year: New York started DST on January 6th, 1974.
- Offsets are `utcOffset()`'s, rounded to 15 minutes. In the year a zone left its local mean time, the new offset can round to the old one, and isn't DST: `Africa/Nairobi` went from +02:27 to +02:30 in 1908, which Moment.js says is DST.
