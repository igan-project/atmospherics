---
title: iso
description: RFC 9557, week and ordinal dates, and more ISO 8601 forms.
---

Imported from `yugajs/addons`. Adds methods to dates. Day.js has no equivalent.

```ts
import { yuga as base } from "yugajs";
import { format, iso } from "yugajs/addons";

const yuga = base.with(format, iso);

const paris = yuga("2024-05-15T10:20:30+02:00[Europe/Paris]");

paris.tz(); // "Europe/Paris"
yuga("2024-W20-3").format("YYYY-MM-DD"); // "2024-05-15", a week date
yuga("2024-136").format("YYYY-MM-DD"); // "2024-05-15", an ordinal date
yuga("20240515T102030Z").toISOString(); // "2024-05-15T10:20:30.000Z"
```

## Adds

String parsables core doesn't read. Core reads the rest the same.

- **RFC 9557**, Temporal's `toString()`: `2024-05-15T10:20:30+02:00[Europe/Paris]` is the moment, in that time zone. An offset the zone doesn't have at that time is invalid, and so is a calendar other than ISO's. `yuga(instance.toTemporal().toString())` is the same instance.
- **The basic format**, `20240515T102030+0200`, offsets of hours only (`+02`) or with seconds (`+05:30:15`), and comma fractions (`10:20:30,5`).
- **Expanded years with an annotation**, `+010000-05-15T10:20:00+02:00[Europe/Paris]`, as Temporal writes the years outside 0000 to 9999.
- **Postgres's `timestamptz` text** with a whole-hour offset (`2024-01-05 10:00:00+00`).
- **Week dates**, `2024-W20-3`, and **ordinal dates**, `2024-136`, read in the instance's time zone like `2024-05-15`.
