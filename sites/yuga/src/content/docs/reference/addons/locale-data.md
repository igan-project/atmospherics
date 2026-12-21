---
title: locale-data
description: A locale's data, the global one and an instance's, and updateLocale. Day.js's localeData and updateLocale plugins.
---

Imported from `yugajs/addons`. Replaces Day.js's `localeData` and `updateLocale` plugins. It adds methods to dates (`instance.localeData()`) and to `yuga` (`yuga.localeData()`, `yuga.updateLocale()`). It installs the [`format`](/reference/addons/format/) addon too.

```ts
import { yuga as base } from "yugajs";
import { localeData } from "yugajs/addons";

const yuga = base.with(localeData);

yuga.months(); // ["January", "February", …]
yuga.localeData().firstDayOfWeek(); // 0, Sunday

yuga.locale("en-gb");
yuga.weekdays(true); // ["Monday", "Tuesday", …], from the locale's first day
yuga.locale("en");

yuga.updateLocale("en", { invalidDate: "—" });
yuga("not a date").format(); // "—"

const data = yuga("2024-05-15").locale("fr").localeData();

data.months(); // ["janvier", "février", "mars", …]
data.months(yuga("2024-05-15")); // "May"
data.firstDayOfWeek(); // 1, Monday
```

## Adds

### `yuga.localeData()`

```ts nocheck
yuga.localeData(): LocaleData
```

The global locale's data, the [`LocaleData`](#localedata) below. Its `months()` and the other names ignore an instance and return the whole list.

### Names

```ts nocheck
yuga.months(): string[]
yuga.monthsShort(): string[]
yuga.weekdays(localeOrder?: boolean): string[]
yuga.weekdaysShort(localeOrder?: boolean): string[]
yuga.weekdaysMin(localeOrder?: boolean): string[]
```

The global locale's month and weekday names. Weekdays start on Sunday, or on the locale's first day of the week with `localeOrder`.

### `yuga.updateLocale()`

```ts nocheck
yuga.updateLocale(name: string, partial: Partial<Locale>): Locale | null
```

Merges fields into a loaded locale, one already used or registered, or `en`, and returns it. Instances in that locale, new or existing, see the change, in every factory: registered locales are shared by all of them, while which locale is current (`yuga.locale()`) is each factory's own. Objects such as `formats` are merged, and any other field is replaced.

It does nothing and returns `null` for a locale that isn't loaded (Day.js returns `undefined`).

### `instance.localeData()`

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

`longDateFormat` gives [`localized-format`](/reference/addons/localized-format/)'s templates. Install that addon too to format with them.
