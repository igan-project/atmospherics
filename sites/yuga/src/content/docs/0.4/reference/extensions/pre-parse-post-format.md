---
title: pre-parse-post-format
description: A locale's preparse and postformat hooks, Day.js's preParsePostFormat plugin.
slug: 0.4/reference/extensions/pre-parse-post-format
---

Imported from `yugajs/extension/pre-parse-post-format`. Replaces Day.js's `preParsePostFormat` plugin.

```ts
import { preParsePostFormat } from "yugajs/extension/pre-parse-post-format";

yuga.extend(preParsePostFormat);

const digits = "٠١٢٣٤٥٦٧٨٩";

yuga.locale("en-arab", {
  ...yuga.en,
  name: "en-arab",
  preparse: (input) => input.replace(/[٠-٩]/g, (digit) => String(digits.indexOf(digit))),
  postformat: (output) => output.replace(/\d/g, (digit) => digits[Number(digit)]!),
});

yuga("٢٠٢٤-٠٥-١٥").format("YYYY-MM-DD"); // "٢٠٢٤-٠٥-١٥"
yuga.locale("en");
```

## Adds

Two fields of a [locale object](/0.4/reference/#locale):

| Field | Type | Description |
| --- | --- | --- |
| `preparse` | `(input: string) => string` | Rewrites a string before it's parsed, with the global locale's, or the locale given to `yuga()`. |
| `postformat` | `(output: string) => string` | Rewrites what `format` returns, with the instance's locale's. |

`Intl` locales have no such hooks, since `Intl` writes native digits itself. Register a locale object that has them.

## Differences from Day.js

`fromNow` and `toNow`, from [`relative-time`](/0.4/reference/extensions/relative-time/), don't go through `postformat`.
