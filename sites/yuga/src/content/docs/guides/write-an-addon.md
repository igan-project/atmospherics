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

export const isLeapYear = defineAddon<undefined, "isLeapYear">((_, Class) => {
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

The [Types](#types) section below shows how TypeScript learns `isWeekend`.

Each factory runs the addon with its own config: `base.with(weekend)` and `base.with(weekend, { days: [5, 6] })` don't share state, so keep state inside the function, not at the top of your module.

## Types

A factory's type lists the addons it has, so your methods must be typed per factory, not on a global interface. Give `defineAddon` the addon's id as its second type argument, and register what it adds in `yuga.AddonKinds` under that id. An entry has one object for each kind of value it extends, and a factory merges the entries of its own ids only:

```ts
import { defineAddon, type yuga } from "yugajs";
import { yuga as base } from "yugajs";

declare module "yugajs" {
  export namespace yuga {
    export interface AddonKinds<Ids extends string> {
      weekend: {
        // Members of every date (`yuga()` and what its methods return).
        Yuga: { isWeekend(): boolean };
        // Members of the factory, `yuga` itself.
        Factory: { weekendDays(): number[] };
      };
      freeDay: {
        // Only when the factory has the `weekend` addon too.
        Yuga: "weekend" extends Ids ? { isFreeDay(): boolean } : {};
      };
    }
  }
}

const days = [0, 6];

export const weekend = defineAddon<undefined, "weekend">((_, Class, factory) => {
  Class.prototype.isWeekend = function (this: yuga.Yuga<"weekend">) {
    return days.includes(this.day());
  };
  factory.weekendDays = () => [...days];
});

export const freeDay = defineAddon<undefined, "freeDay">((_, Class) => {
  Object.assign(Class.prototype, {
    isFreeDay(this: yuga.Yuga<"weekend" | "freeDay">) {
      return this.isWeekend();
    },
  });
});

const plain = base.with(weekend);
const both = base.with(weekend, freeDay);

plain("2024-05-18").isWeekend(); // true
both("2024-05-18").isFreeDay(); // true
// @ts-expect-error -- `freeDay` is not installed in `plain`.
plain("2024-05-18").isFreeDay();
```

The kinds are `Yuga` (an instance), `Factory`, `Recurrence`, `Duration`, `Interval`, `Value` (what a rule reads its `duration` as), `Options` (the options of `yuga(parsable, options)`), `Locale` (fields of a locale object), `Utils` (members of `yuga.$`) and `Input` (a type `yuga()` accepts). A kind can name the factory's own types with the ids it is given: `yuga.Yuga<Ids>` is an instance of this factory, so a method that returns a date returns the right one through any chain.

A member that needs another addon is gated on its id, `"other" extends Ids ? { ... } : {}`, so it appears only when both are installed. The built-in `interval` does this for `intervals()` on a recurrence rule, and `observable` for `observe()`. If your addon depends on another, include its id in your ids (`defineAddon<undefined, "hours" | "duration">`, see [Dependencies](#dependencies)) and its members are typed in your function without a gate.

`defineAddon<Config, "id">` returns an `Addon<Config, "id">`, and `with` returns a `Factory` that has your id added to its ids. In an error, `Yuga<"weekend">` names what that factory has. Plain `yuga.Yuga` means core only, so write `yuga.Yuga<"weekend">` in a method that calls one of your own.

### Wrapping a method of core

To change a method of core, such as `add` or `format`, read the original with `yuga.$.previous(name)` instead of keeping `Class.prototype.name` in a variable. It returns a holder, `{ f }`, and you call `holder.f` when the method runs:

```ts
import { defineAddon, type yuga } from "yugajs";

export const loud = defineAddon<undefined>((_, Class, { $ }) => {
  const format = $.previous("format");

  Class.prototype.format = function (this: yuga.Yuga, template?: string) {
    return `${format.f.call(this, template)}!`;
  };
});
```

An [`augment`](/guides/augment/) of core's `format` replaces what `holder.f` holds, so your wrapper calls the new one, in factories made before it too. A copy of the method taken at install would keep calling the old one.

## Dependencies

The second argument of `defineAddon` lists the addons yours needs. `with` installs a dependency that isn't there yet before yours, with its default config, and never installs it again if it is. The built-in `durationFormat` needs `duration`:

```ts
import { defineAddon, type yuga } from "yugajs";
import { duration } from "yugajs/addons";

export const hours = defineAddon<undefined, "hours" | "duration">((_, __, { duration: create }) => {
  // `duration` is on the factory by now.
  console.log(create({ hours: 1 }).asMinutes()); // 60
}, [duration]);
```

Import another addon only to depend on it. What addons share lives in `yugajs/helpers`: `templateFor` (the template of a localized format token), `weekYear`, and the `Intl` helpers `intlNameOf`, `rtfOf`, `unitWords` and `relativeWords`.

## Rules of thumb

- **Install is per factory.** `with` makes a new class, and installs the parent's addons again followed by the new ones, so `install` runs once for each factory, in order. Don't keep state in a module variable that factories would share, and don't patch `yuga` or `Yuga` from `yugajs` itself (for a change to core use [`augment`](/guides/augment/)).
- **Instances of other factories reach you.** Use `item instanceof Class` to tell your own from another factory's, and `factory(item)` to bring one in.
- **Never throw.** If your install function throws, `with` leaves the addon out of the new factory, with a `console.warn` in development (`process.env.NODE_ENV` isn't `"production"`). Its dependencies stay installed.
