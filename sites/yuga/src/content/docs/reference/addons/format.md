---
title: format
description: Turn an instance into text with Day.js's format tokens. It installs locales.
---

Imported from `yugajs/addons`. Adds methods to dates and a way to add tokens to `yuga.$`. Day.js has `format` in core. It installs the [`locales`](/reference/addons/locales/) addon itself, so a locale switched by a tag needs nothing more.

```ts
import { yuga as base } from "yugajs";
import { format } from "yugajs/addons";

const yuga = base.with(format);

yuga("2024-05-15").format("dddd, MMMM Do YYYY"); // "Wednesday, May 15th 2024"
yuga("2024-05-15").locale("fr").format("dddd D MMMM"); // "mercredi 15 mai"
yuga.utc("2024-05-15 10:20").format(); // "2024-05-15T10:20:00Z"
```

Without it there is no `format`. `toISOString()`, `toJSON()` and `toString()` are in core.

## Adds

### `format()`

```ts nocheck
format(template?: string): string
```

Formats with a template in the instance's locale. Text in brackets is kept as written: `format("[Today is] dddd")`. Without a template it is ISO 8601 with the offset (`"2024-05-15T06:00:00-04:00"`, and `"…Z"` in UTC). An invalid instance gives the locale's `invalidDate`, `"Invalid Date"` by default.

Tokens: `YY YYYY M MM MMM MMMM D DD Do d dd ddd dddd H HH h hh a A m mm s ss SSS Z ZZ Q`. Other addons add more:

- [`weeks`](/reference/addons/weeks/) adds `w ww` and `W WW`. Without it they are literal text.
- [`advanced-format`](/reference/addons/advanced-format/) adds `X x k kk wo gggg GGGG z zzz`.
- [`localized-format`](/reference/addons/localized-format/) adds `LT LTS L LL LLL LLLL` and their short forms.

A bracketed literal of more than 256 characters is not literal: its text is formatted as tokens, and the brackets stay in the output.

See [Format](/guides/format/) for every token.

### `yuga.$.format`

The default template, `"YYYY-MM-DDTHH:mm:ssZ"`, ISO 8601 with the instance's offset.

### `yuga.$.formatToken()`

```ts nocheck
yuga.$.formatToken(token: string, formatter: TokenFormatter, inDate?: boolean): TokenFormatter | null
```

Adds a format token, or replaces one. This is how addons add tokens, see [Write an addon](/guides/write-an-addon/). `format` calls `formatter` with the instance and its locale:

```ts nocheck
yuga.$.formatToken("k", ({ h }) => h || 24);
```

- A name is any text, matched as written. A longer token wins over a shorter one that shares its prefix.
- Text in brackets is matched before tokens: `[k]` stays the literal `k`.
- It returns the formatter it replaced, `null` for a new token, so a formatter can leave other instances to it.
- `inDate` sets the formatter of a month name in a template with a day before the month (`D MMMM`).
- The default templates don't read tokens, so replacing `YYYY` doesn't change `format()` without a template.
- An empty name, a name that isn't a string, or a formatter that isn't a function adds nothing.
