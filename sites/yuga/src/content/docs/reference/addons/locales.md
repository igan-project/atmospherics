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

const german = yuga.locale("de"); // a new factory
german("2024-05-15").format("dddd"); // "Mittwoch"
yuga.locale(); // "en"
```

Without it every instance is English (`en`, weeks start on Sunday), and there is no `yuga.locale`, `yuga.locales`, `yuga.en`, `yuga.Ls`, `instance.locale()` or `{ locale }` option. Delete Day.js's locale files: any BCP 47 tag is a locale built out of `Intl`, with no file to import. [Locale packs](/guides/locales/#locale-packs) are optional.

## Adds

### `locale()` on `yuga`

```ts nocheck
yuga.locale(): string
yuga.locale(tag: string): Factory
yuga.locale(pack: LocalePack): Factory
yuga.locale(tag: string, packs: Pack[]): Factory
```

With no argument it returns the factory's locale name. Otherwise it returns a new factory with that locale, synchronously, and leaves the one it was called on unchanged. A name is a registered locale (lowercased: `"en-GB"` is `"en-gb"`) or any BCP 47 tag, built from `Intl` the first time it is used. An unknown name keeps the locale.

`pack` is what `yugajs/locale/<tag>` exports (or that module, from `await import`), and `packs` are the ones of `yugajs/locale/<kind>/<tag>`. See [Locale packs](/guides/locales/#locale-packs).

At most 512 tags are built from `Intl`, so a tag from user input can't grow the registry without end: a new tag past that is unknown. Locales you define aren't limited.

### `yuga.define({ locales })`

Registers locales by name for every factory, and returns nothing. A full locale object adds one, a partial object is merged over the locale of that name. It's in core, and this addon reads its `locales` key, so call it on a factory that has `locales`: on one without it, `define` does nothing, and warns in development. See [Your own locale](/guides/locales/#your-own-locale).

### `yuga.locales`, `yuga.Ls` and `yuga.en`

Every registered locale by name (`Ls` is Day.js's name for it), read-only, and the built-in English locale.

### `locale()` on an instance

```ts nocheck
locale(): string
locale(tag: string): Yuga
```

Gets the instance's locale name, or returns a copy in another locale. The factory's locale doesn't change. The name is the language only: a tag that names a calendar (`"he-u-ca-hebrew"`) is the [chronology](/reference/addons/chronology/) with that extension, and the calendar is ignored without it.

### The `locale` option

`yuga(parsable, { locale: "fr" })` sets the instance's locale by name.

### `yuga.$.localeOf()`

The locale of an instance or of a config, `en` when unknown. Addons use it rather than looking locales up, see [Write an addon](/guides/write-an-addon/).

See [Locales](/guides/locales/).
