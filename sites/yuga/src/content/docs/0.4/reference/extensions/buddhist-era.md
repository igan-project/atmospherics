---
title: buddhist-era
description: Buddhist Era year tokens, Day.js's buddhistEra plugin.
slug: 0.4/reference/extensions/buddhist-era
---

Imported from `yugajs/extension/buddhist-era`. Replaces Day.js's `buddhistEra` plugin.

```ts
import { buddhistEra } from "yugajs/extension/buddhist-era";

yuga.extend(buddhistEra);

yuga("2024-05-15").format("BBBB"); // "2567"
yuga("2024-05-15").format("BB"); // "67"
```

## Adds

Format tokens for the year of the Buddhist Era, the year plus 543.

| Token | Output |
| --- | --- |
| `BBBB` | The year, at least 4 digits |
| `BB` | The last 2 digits of the year |

Day.js rewrites the template before formatting. Here they are tokens, with the same output, and brackets still escape them.

The year is the ISO year plus 543 in any calendar: an instance in the Buddhist calendar of `chronology` (`chronology("buddhist")`) formats 2024 as `2567` too.
