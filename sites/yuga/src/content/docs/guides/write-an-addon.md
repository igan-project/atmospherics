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

- `config` is what the user passed in a tuple, `with([addon, config])`, or `undefined`.
- `Class` is the class of this factory's instances. Methods you add to `Class.prototype` are on every date this factory makes.
- `factory` is the factory itself: the `yuga` the user calls. Properties you add to it are on `yuga`.

## A method on dates

The built-in `isLeapYear` addon is this, with a check for other calendars:

```ts
import { defineAddon, type yuga } from "yugajs";
import type {} from "yugajs/declarations/internal";

export const isLeapYear = defineAddon<undefined, "isLeapYear">((_, Class) => {
  Class.prototype.isLeapYear = function (this: yuga.Yuga): boolean {
    const { y } = this;

    return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
  };
});
```

`this.y` is the year in the instance's time zone, and is `NaN` for an invalid instance, where `isLeapYear()` is `false`. The import at the top is explained in [Internals](#internals). An addon doesn't throw on input of the declared types: an invalid instance, an unknown unit the types allow or a bad config gives an invalid instance, `NaN`, `false`, `[]` or `null`. A value outside the declared types may throw.

## Internals

Instances don't show their internals in the types. The short getters (`y`, `M`, `D`, `h`, `m`, `s`, `ms`, `d`, `q` and `w`, fast reads of the fields) and the `$` fields (`$e`, `$z`, `$l`, `$k`, `$T`) are a type error on `yuga()`, and not in autocomplete, so an app sees only the public API (`year()`, `month()`...). They are there at run time.

An addon reads them for speed, so it opts in with a type-only import:

```ts nocheck
import type {} from "yugajs/declarations/internal";
```

It adds nothing to your bundle, and types the members on `yuga.Yuga` again. It is a global augmentation: the types of every file in the project see them once it is imported anywhere. If your published `.d.ts` mentions the members, import it there too, so the users of your addon get the types. An addon that only uses the public methods needs no import. `D` is the day of the month and `d` the weekday (0 is Sunday), `M` is 0-indexed, and all of them are `NaN` for an invalid instance.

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
      // Core compares by `valueOf()`. `isBefore` is the `bounds` addon: list it in the dependencies to use it.
      if (!result || day.valueOf() < result.valueOf()) result = day;
    }

    return result;
  };

  Object.assign(factory, { earliest: earliestOf });
});
```

## A config

The addon's config is the second item of its tuple in `with`. Give `defineAddon` the type, and include `undefined` when the config is optional:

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

With the config type `undefined` the addon takes no config (`with([addon, config])` is a type error), with `Config | undefined` it is optional, and with `Config` it is required. Use it like any addon:

```ts nocheck
import { yuga as base } from "yugajs";
import { weekend } from "./weekend";

export const yuga = base.with([weekend, { days: [5, 6] }]);

yuga("2024-05-17").isWeekend(); // true, Friday
yuga("2024-05-18").isWeekend(); // true, Saturday
yuga("2024-05-19").isWeekend(); // false, Sunday
```

The [Types](#types) section below shows how TypeScript learns `isWeekend`.

Each factory runs the addon with its own config: `base.with(weekend)` and `base.with([weekend, { days: [5, 6] }])` don't share state, so keep state inside the function, not at the top of your module.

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

`defineAddon<Config, "id">` returns an `Addon<Config, "id">`, and `with` returns a `Factory` that has your id added to its ids. A method that calls one of your own writes `yuga.Yuga<"weekend">`, not plain `yuga.Yuga`, which means core only (see [Types](/start/addons/#types)).

### Publishing with declarations

An import that only lists a dependency is left out of the `.d.ts`, so a project that uses your built addon doesn't get the dependency's types. When the dependency is an addon of your own, in another file or package, re-export its types:

```ts nocheck
// label.ts, which depends on fiscal.ts
export type * from "./fiscal.js";
```

### Wrapping a method of core

To change a method that exists, such as core's `add` or `toString`, read the original with `yuga.$.previous(name)` instead of keeping `Class.prototype.name` in a variable. It returns a holder, `{ f }`, of the method this factory's class had before your addon: core's, or another addon's installed before yours. Call `holder.f` with the instance as `this` when the method runs:

```ts
import { defineAddon, type yuga } from "yugajs";

// A `toString` that is the ISO string.
export const isoToString = defineAddon<undefined>((_, Class, { $ }) => {
  const toString = $.previous("toString");

  Class.prototype.toString = function (this: yuga.Yuga): string {
    return this.isValid() ? this.toISOString() : toString.f!.call(this);
  };
});
```

To wrap a method an addon adds (`format`, `diff`), list that addon in your dependencies, so it is installed first.

An [`augment`](/guides/augment/) of core's `toString` replaces what `holder.f` holds, so your wrapper calls the new one, in factories made before it too. A copy of the method taken at install would keep calling the old one.

## Dependencies

The second argument of `defineAddon` lists the addons yours needs. `with` installs a dependency that isn't there yet before yours, with its default config, and never installs it again if it is. The built-in `isBetween` needs `bounds`, since core has no `isBefore` or `startOf`:

```ts
import { defineAddon, type yuga } from "yugajs";
import { bounds } from "yugajs/addons";

export const sameWeek = defineAddon<undefined, "sameWeek" | "bounds">((_, Class) => {
  Object.assign(Class.prototype, {
    isSameWeek(this: yuga.Yuga<"sameWeek" | "bounds">, other: yuga.Parsable) {
      // `bounds` is installed by now.
      return this.isSame(other, "week");
    },
  });
}, [bounds]);
```

Core is only the engine, so an addon that uses a method of another addon (`format`, `bounds`, `diff`, `setters`, `locales`) lists it, and its ids include that addon's ids. Import another addon only to depend on it. The code addons share is internal.

## Rules of thumb

- **Install is per factory.** `with` makes a new class, and installs the parent's addons again followed by the new ones, so `install` runs once for each factory, in order. Don't keep state in a module variable that factories would share, and don't patch `yuga` or `Yuga` from `yugajs` itself (for a change to core use [`augment`](/guides/augment/)).
- **Instances of other factories reach you.** Use `item instanceof Class` to tell your own from another factory's, and `factory(item)` to bring one in. Type a method that takes another interval, rule or duration so it accepts one from any factory, as `overlaps` and `conflicts` do.
- **Factories combine.** `a.with(b)` runs your addon again, in the new factory, with the config it has in `b`, see [Combine factories](/start/addons/#combine-factories).
- **Don't throw from a method.** If your install function throws, the error reaches the caller of `with`, and the factory `with` was called on is left as it was, so an app finds out when it starts. Methods return an invalid instance, `NaN`, `false` or `null` for input of the declared types that they can't read. Don't check for values outside the declared types, they may throw. An error thrown by the caller's own code (a callback, a getter, a trap) isn't yours to catch: let it reach the caller.

