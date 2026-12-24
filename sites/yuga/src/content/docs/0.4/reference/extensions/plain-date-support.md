---
title: plain-date-support
description: Temporal.PlainDate and PlainDateTime as parsables.
slug: 0.4/reference/extensions/plain-date-support
---

Imported from `yugajs/extension/plain-date-support`. Day.js has no equivalent.

```ts
import { plainDateSupport } from "yugajs/extension/plain-date-support";

yuga.extend(plainDateSupport);

yuga(Temporal.PlainDate.from("2024-05-15")); // 2024-05-15 00:00
yuga.tz(Temporal.PlainDateTime.from("2024-05-15T10:20"), "Asia/Tokyo").toISOString(); // "2024-05-15T01:20:00.000Z"
```

## Adds

`Temporal.PlainDate` and `Temporal.PlainDateTime` parsables, in any calendar. They are wall-clock values, read in the instance's time zone. A plain date is at midnight.

Without the extension they are invalid. `Temporal.ZonedDateTime` and `Temporal.Instant` are read by core. See [Temporal](/0.4/guides/temporal/).
