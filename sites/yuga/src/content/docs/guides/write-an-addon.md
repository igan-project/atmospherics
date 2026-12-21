---
title: Write an addon
description: Add your own methods to dates or functions to yuga with defineAddon, and install them with with().
---

An addon is a function that changes one factory. Every built-in [addon](/start/addons/) is made the same way, so what they do you can do: add methods to dates, add functions to `yuga`, read a config, depend on another addon.

`defineAddon` is exported from `yugajs`. It returns the function you give it, and types its arguments:

```ts
import { defineAddon, type yuga } from "yugajs";

export const hello = defineAddon<undefined>((_config, _Class, _factory) => {
  // Runs once for each factory the addon is installed in.
});
```

- `config` is what the user passed to `with(addon, config)`, or `undefined`.
- `Class` is the class of this factory's instances. Methods you add to `Class.prototype` are on every date this factory makes.
- `factory` is the factory itself: the `yuga` the user calls. Properties you add to it are on `yuga`.

## A method on dates

The built-in `isLeapYear` addon is this, with a check for other calendars:

```ts
import { defineAddon, type yuga } from "yugajs";

export const isLeapYear = defineAddon<undefined>((_, Class) => {
  Class.prototype.isLeapYear = function (this: yuga.Yuga): boolean {
    const { y } = this;

    return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
  };
});
```

`this.y` is the year in the instance's time zone, and is `NaN` for an invalid instance, where `isLeapYear()` is `false`. An addon never throws: an invalid instance, an unknown unit or a bad config gives an invalid instance, `NaN`, `false`, `[]` or `null`.

## A function on `yuga`

The built-in `minMax` addon puts functions on the factory. It makes an instance with `factory(item)`, so an instance of another factory is copied into this one:

```ts
import { defineAddon, type yuga } from "yugajs";

export const earliest = defineAddon<undefined>((_, Class, factory) => {
  const earliestOf = (...items: yuga.Parsable[]) => {
    let result: yuga.Yuga | null = null;

    for (const item of items) {
      // An instance of another factory is made again in this one, so the result belongs to it.
      const day = item instanceof Class ? (item as yuga.Yuga) : factory(item);

      if (!day.isValid()) return day;
      if (!result || day.isBefore(result)) result = day;
    }

    return result;
  };

  Object.assign(factory, { earliest: earliestOf });
});
```

## A config

The second argument of `with` is the addon's config. Give `defineAddon` the type, and include `undefined` when the config is optional:

```ts
import { defineAddon, type yuga } from "yugajs";

interface WeekendConfig {
  days?: readonly number[];
}

export const weekend = defineAddon<WeekendConfig | undefined>((config, Class) => {
  const days = config?.days ?? [0, 6];

  Object.assign(Class.prototype, {
    isWeekend(this: yuga.Yuga) {
      return days.includes(this.day());
    },
  });
});
```

With the config type `undefined` the addon takes no config (`with(addon, config)` is a type error), with `Config | undefined` it is optional, and with `Config` it is required. Use it like any addon:

```ts nocheck
import { yuga as base } from "yugajs";
import { weekend } from "./weekend";

export const yuga = base.with(weekend, { days: [5, 6] });

yuga("2024-05-17").isWeekend(); // true, Friday
yuga("2024-05-18").isWeekend(); // true, Saturday
yuga("2024-05-19").isWeekend(); // false, Sunday
```

Each factory runs the addon with its own config: `base.with(weekend)` and `base.with(weekend, { days: [5, 6] })` don't share state, so keep state inside the function, not at the top of your module.

## Types

TypeScript knows a method once you declare it, the same way the built-in addons do, by merging into the `yuga.Yuga` interface in the file of the addon:

```ts nocheck
declare module "yugajs" {
  export namespace yuga {
    export interface Yuga {
      isWeekend(): boolean;
    }
  }
}
```

The declaration applies to every `yuga` in the program that imports the file, whether or not that factory has the addon installed.

## Dependencies

The second argument of `defineAddon` lists the addons yours needs. `with` installs a dependency that isn't there yet before yours, with its default config, and never installs it again if it is. The built-in `durationFormat` needs `duration`:

```ts
import { defineAddon, type yuga } from "yugajs";
import { duration } from "yugajs/addons";

export const hours = defineAddon<undefined>((_, __, { duration: create }) => {
  // `duration` is on the factory by now.
  console.log(create({ hours: 1 }).asMinutes()); // 60
}, [duration]);
```

Import another addon only to depend on it. What addons share lives in `yugajs/helpers`: `templateFor` (the template of a localized format token), `weekYear`, and the `Intl` helpers `intlNameOf`, `rtfOf`, `unitWords` and `relativeWords`.

## Rules of thumb

- **Install is per factory.** `with` makes a new class, and installs the parent's addons again followed by the new ones, so `install` runs once for each factory, in order. Don't keep state in a module variable that factories would share, and don't patch `yuga` or `Yuga` from `yugajs` itself.
- **Instances of other factories reach you.** Use `item instanceof Class` to tell your own from another factory's, and `factory(item)` to bring one in.
- **Never throw.** If your install function throws, `with` leaves the addon out of the new factory, with a `console.warn` in development (`process.env.NODE_ENV` isn't `"production"`). Its dependencies stay installed.
