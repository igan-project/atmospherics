---
title: pre-parse-post-format
description: A locale's preparse and postformat hooks, Day.js's preParsePostFormat plugin.
---

Imported from `yugajs/addons`. Adds methods to dates. Replaces Day.js's `preParsePostFormat` plugin. It installs the [`locales`](/reference/addons/locales/) addon too.

```ts
import { yuga as base } from "yugajs";
import { format, preParsePostFormat } from "yugajs/addons";

const yuga = base.with(format, preParsePostFormat);

const digits = "٠١٢٣٤٥٦٧٨٩";

yuga.define({
  locales: {
    "en-arab": {
      ...yuga.en,
      name: "en-arab",
      preparse: (input: string) => input.replace(/[٠-٩]/g, (digit) => String(digits.indexOf(digit))),
      postformat: (output: string) => output.replace(/\d/g, (digit) => digits[Number(digit)]!),
    },
  },
});

const arabic = yuga.locale("en-arab");

arabic("٢٠٢٤-٠٥-١٥").format("YYYY-MM-DD"); // "٢٠٢٤-٠٥-١٥"
```

## Adds

Two fields of a [locale object](/reference/#locale):

| Field | Type | Description |
| --- | --- | --- |
| `preparse` | `(input: string) => string` | Rewrites a string before it's parsed, with the factory's locale's, or the locale given to `yuga()`. |
| `postformat` | `(output: string) => string` | Rewrites what `format` returns, with the instance's locale's. |

`Intl` locales have no such hooks, since `Intl` writes native digits itself. Define a locale that has them, with `yuga.define`.

## Differences from Day.js

`fromNow` and `toNow`, from [`relative-time`](/reference/addons/relative-time/), don't go through `postformat`.
