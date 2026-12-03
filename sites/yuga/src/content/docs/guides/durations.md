---
title: Durations
description: Lengths of time with the duration plugin, Day.js's duration API.
---

The `duration` plugin adds `yuga.duration`, Day.js's `duration` plugin. Plugins add statics to `yuga`, so they install with `yuga.plug`:

```ts
import { duration } from "yugajs/plugin/duration";

yuga.plug(duration);

yuga.duration(90, "minutes").hours(); // 1
yuga.duration({ hours: 1, minutes: 30 }).asMinutes(); // 90
yuga.duration("P1DT2H").asHours(); // 26
yuga.duration(Temporal.Duration.from({ hours: 2 })).asMinutes(); // 120
```

A number is balanced into parts, so 90 minutes is 1 hour and 30 minutes. An object or an ISO 8601 string keeps its parts as given.

## Add to an instance

```ts
yuga("2024-05-15").add(yuga.duration({ days: 1 })); // 2024-05-16
```

## Output

```ts
const length = yuga.duration({ hours: 1, minutes: 30 });

length.toISOString(); // "PT1H30M"
length.format("H:mm"); // "1:30"
```

`humanize()` needs the `relative-time` extension too:

```ts
import { relativeTime } from "yugajs/extension/relative-time";

yuga.extend(relativeTime);

yuga.duration(2, "days").humanize(); // "2 days"
```
