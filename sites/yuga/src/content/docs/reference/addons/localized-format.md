---
title: localized-format
description: The LT, L, LL and other localized format tokens, Day.js's localizedFormat plugin.
---

Imported from `yugajs/addons`. Adds methods to dates. Replaces Day.js's `localizedFormat` plugin. It installs the [`format`](/reference/addons/format/) addon too.

```ts
import { yuga as base } from "yugajs";
import { localizedFormat } from "yugajs/addons";

const yuga = base.with(localizedFormat);

const day = yuga("2024-05-15T10:20");

day.format("L"); // "05/15/2024"
day.format("LL"); // "May 15, 2024"
day.format("LLL"); // "May 15, 2024 10:20 AM"
day.format("LLLL"); // "Wednesday, May 15, 2024 10:20 AM"
day.locale("de").format("L LT"); // "15.05.2024 10:20"
```

## Adds

Format tokens whose template depends on the locale.

| Token | `en` |
| --- | --- |
| `LT` | `h:mm A`, "10:20 AM" |
| `LTS` | `h:mm:ss A`, "10:20:00 AM" |
| `L` | `MM/DD/YYYY`, "05/15/2024" |
| `LL` | `MMMM D, YYYY`, "May 15, 2024" |
| `LLL` | `MMMM D, YYYY h:mm A`, "May 15, 2024 10:20 AM" |
| `LLLL` | `dddd, MMMM D, YYYY h:mm A`, "Wednesday, May 15, 2024 10:20 AM" |

`l`, `ll`, `lll` and `llll` are the short forms: the long ones with short names and numbers without padding, "5/15/2024".

- `en` has Day.js's templates. Other locales' come from `Intl`'s `dateStyle` and `timeStyle`, with 4-digit years.
- A locale's own `formats` object wins over both.
- With [`custom-parse-format`](/reference/addons/custom-parse-format/), installed before or after, the tokens parse too: `yuga("05/15/2024", "L")`.
