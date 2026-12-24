---
title: locale-data
description: The global locale's data and updateLocale, Day.js's localeData and
  updateLocale plugins.
slug: 0.4/reference/plugins/locale-data
---

Imported from `yugajs/plugin/locale-data`. Replaces Day.js's `localeData` and `updateLocale` plugins. It installs the [`locale-data` extension](/0.4/reference/extensions/locale-data/) too, for `instance.localeData()`.

```ts
import { localeData } from "yugajs/plugin/locale-data";

yuga.plug(localeData);

yuga.months(); // ["January", "February", …]
yuga.localeData().firstDayOfWeek(); // 0, Sunday

yuga.locale("en-gb");
yuga.weekdays(true); // ["Monday", "Tuesday", …], from the locale's first day
yuga.locale("en");

yuga.updateLocale("en", { invalidDate: "—" });
yuga("not a date").format(); // "—"
```

## Adds

### `yuga.localeData()`

```ts nocheck
yuga.localeData(): LocaleData
```

The global locale's data, the [`LocaleData`](/0.4/reference/extensions/locale-data/#localedata) of the extension. Its `months()` and the other names ignore an instance and return the whole list.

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
yuga.updateLocale(name: string, partial: Partial<Locale>): Locale | undefined
```

Merges fields into a loaded locale, one already used or registered, or `en`, and returns it. Instances in that locale, new or existing, see the change. Objects such as `formats` are merged, and any other field is replaced.

It does nothing and returns `undefined` for a locale that isn't loaded, the same as Day.js.
