---
title: locale-data
description: An instance's locale data, Day.js's localeData instance method.
slug: 0.4/reference/extensions/locale-data
---

Imported from `yugajs/extension/locale-data`. Replaces the instance method of Day.js's `localeData` plugin. For `yuga.localeData()` and `yuga.updateLocale()`, see the [`locale-data` plugin](/0.4/reference/plugins/locale-data/), which installs this extension too.

```ts
import { localeDataExtension } from "yugajs/extension/locale-data";

yuga.extend(localeDataExtension);

const data = yuga("2024-05-15").locale("fr").localeData();

data.months(); // ["janvier", "février", "mars", …]
data.months(yuga("2024-05-15")); // "May"
data.firstDayOfWeek(); // 1, Monday
```

## Adds

### `localeData()`

```ts nocheck
localeData(): LocaleData
```

The data of the instance's locale.

### `LocaleData`

| Method | Returns |
| --- | --- |
| `months()` | The month names, January first. With an instance, its month name. |
| `monthsShort()` | The short month names. With an instance, its short month name. |
| `weekdays()` | The weekday names, Sunday first. With an instance, its weekday name. |
| `weekdaysShort()` | The short weekday names. With an instance, its short weekday name. |
| `weekdaysMin()` | The minimal weekday names. With an instance, its minimal weekday name. |
| `firstDayOfWeek()` | The first day of the week, 0 is Sunday. |
| `longDateFormat(token)` | The template of `LT`, `LTS`, `L`, `LL`, `LLL`, `LLLL` or a short form, `undefined` for any other token. |
| `meridiem(hour, minute, isLowercase)` | The meridiem of an hour, `"AM"` or `"PM"` by default. |
| `ordinal(number)` | The ordinal of a number, `"1st"` in English. |

`longDateFormat` gives [`localized-format`](/0.4/reference/extensions/localized-format/)'s templates. Install that extension too to format with them.
