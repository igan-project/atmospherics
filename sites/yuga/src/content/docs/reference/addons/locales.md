---
title: locales
description: Locales built from any BCP 47 tag through Intl, the registry, and an instance's locale.
---

Imported from `yugajs/addons`. Adds methods to dates (`locale()`) and to `yuga` (`yuga.locale()`, `yuga.locales`). Day.js has these in core, with locale files. The [`format`](/reference/addons/format/) addon installs it.

```ts
import { yuga as base } from "yugajs";
import { format, locales } from "yugajs/addons";

const yuga = base.with(locales, format);

yuga("2024-05-15").locale("fr").format("dddd D MMMM"); // "mercredi 15 mai"
yuga.locale("de"); // "de", the global locale is German now
yuga("2024-05-15").format("dddd"); // "Mittwoch"
yuga.locale("en");
```

Without it every instance is English (`en`, weeks start on Sunday), and there is no `yuga.locale`, `yuga.locales`, `yuga.en`, `yuga.Ls`, `instance.locale()` or `{ locale }` option. Delete Day.js's locale files: any BCP 47 tag is a locale built out of `Intl`, with no file to import.

## Adds

### `locale()` on `yuga`

```ts nocheck
yuga.locale(): string
yuga.locale(preset: string | Locale, object?: Locale): string
yuga.locale(preset: string | Locale, object: Locale | undefined, isLocal: true): string | null
```

Gets or sets the global locale, the one new instances use, and returns its name. A name is a registered locale (lowercased: `"en-GB"` is `"en-gb"`) or any BCP 47 tag, built from `Intl` the first time it is used. A name with a full locale object (with `months`, `weekdays` and `ordinal`) registers it under that name, over `Intl`'s. A name with a partial object merges it over the locale of that name, registered or built from `Intl`, and registers the result (its `name` is ignored, the name is the key; only a plain object merges): `yuga.locale("fr", { weekStart: 1 })`. An unknown name keeps the current locale.

With `isLocal` set to `true` it resolves and registers a locale without making it global, and returns its name, or `null` when it is unknown.

At most 512 tags are built from `Intl`, so a tag from user input can't grow the registry without end: a new tag past that is unknown. Locales you register with an object aren't limited. A partial object is merged over the locale built for its name.

### `yuga.locales`, `yuga.Ls` and `yuga.en`

Every registered locale by name (`Ls` is Day.js's name for it), and the built-in English locale.

### `locale()` on an instance

```ts nocheck
locale(): string
locale(preset: string | Locale, object?: Locale): Yuga
```

Gets the instance's locale name, or returns a copy in another locale. The global locale doesn't change. The name is the language only: a tag that names a calendar (`"he-u-ca-hebrew"`) is the [chronology](/reference/addons/chronology/) with that extension, and the calendar is ignored without it.

### The `locale` option

`yuga(parsable, { locale: "fr" })` sets the instance's locale by name, or by an object to register.

### `yuga.$.localeOf()`

The locale of an instance or of a config, `en` when unknown. Addons use it rather than looking locales up, see [Write an addon](/guides/write-an-addon/).

See [Locales](/guides/locales/).
