---
title: buddhist-era
description: Buddhist Era year tokens, Day.js's buddhistEra plugin.
---

Imported from `yugajs/addons`. Adds methods to dates. Replaces Day.js's `buddhistEra` plugin. It installs the [`format`](/reference/addons/format/) addon too.

```ts
import { yuga as base } from "yugajs";
import { buddhistEra } from "yugajs/addons";

const yuga = base.with(buddhistEra);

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
