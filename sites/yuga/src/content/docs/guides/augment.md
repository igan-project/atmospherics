---
title: Patch yuga with augment
description: Change core for every factory with augment, for a local fix before a patched release, and type what it adds.
---

`augment` is an escape hatch. It changes yuga for every factory, which is not what you want when you add a feature: for that, write an [addon](/guides/write-an-addon/) and install it with [`with`](/start/addons/). Use `augment` for a local fix while you wait for a patched release, or to reshape the library for the whole app.

`augment` is an addon too, and core has no `yuga.augment`. Install it first, before any factory is made from `yuga`. Apps that never install it pay nothing: core keeps no list of factories.

```ts
import { yuga as base } from "yugajs";
import { augment } from "yugajs/addons";

const yuga = base.with(augment);
```

Each function gets the class of core and the root factory, then the class and a copy of the factory of every factory made since `augment` was installed:

```ts
yuga.augment((Class) => {
  const { toISOString } = Class.prototype;

  Class.prototype.toISOString = function (keepOffset) {
    return toISOString.call(this, keepOffset).replace("Z", "+00:00");
  };
});

yuga("2024-05-15T10:00:00Z").toISOString(); // "2024-05-15T10:00:00.000+00:00"
```

- **It changes every method.** Core's methods, and the ones addons install (`format`, `add` of `duration`, `diff`…). A function gets the real class, so `new Class()`, `instanceof Class` and `extends Class` work.
- **A call goes through your wrapper once**, whatever addons wrapped the method before. A method you wrap is the outermost one the class has.
- **Factories made after `augment` was installed are reached**, and the ones made later too, once each. Install `augment` first (`with(augment)`, anywhere in the program), before you build the other factories. A factory made before it isn't tracked, and in development a warning says so: it gets the changes to core's methods through inheritance, and not the changes to the methods addons installed on it.
- **A method you add goes on core once**, so every factory has it. What you set on a factory's class for a name that class didn't have is dropped, since core has it.
- **`delete Class.prototype.format` removes an addon's method** from every factory that has it. A call then falls back to core's method of that name, or is a `TypeError` when core has none.
- **Members of the root factory reach all of them.** A factory made by `with` falls back to the root factory, so `root.patchedAnswer = ...` is there on `yuga.with(inputs)` as well. A member a factory has of its own wins.
- **Statics on a factory's class and what a function does after an `await` aren't applied** to the factories. Keep a function synchronous. A factory a function creates (`f.with(...)`) doesn't get that function.
- **Addons are not for `augment`.** Passing one is a type error and does nothing at run time. Install it with `with`.
- **Several functions** run in order: `yuga.augment(first, second, { warn: false })`.

## Wrapping what an addon wrapped

An addon that wraps a method reads the original through `yuga.$.previous(name)`, which gives a holder `{ f }` of the method the class had before the addon. `augment` fills the holders of core's methods before it changes them, so a patched `add` is what `shift`, `chronology` or `duration` call too. Your own addon does the same, see [Wrapping a method](/guides/write-an-addon/#wrapping-a-method-of-core).

## The warnings

In development (`process.env.NODE_ENV` isn't `"production"`) the first call logs one warning, that `augment` changes every factory. A call with `{ warn: false }` as the last argument doesn't log it:

```ts
yuga.augment(() => {}, { warn: false });
```

The first call also logs a second warning when factories made before `augment` was installed exist, since it doesn't reach them (it says how many). Install `augment` before you build other factories, and the warning never shows. `{ warn: false }` turns it off too.

In production there is no warning.

## It never throws

A function that throws, or returns a promise that rejects, is caught and reported with a `console.warn` in development. The functions after it still run, and so does your program.

## Typing what you add

Replacing a method of core needs no types. A new method does: declare it on `YugaMembers` for dates and `FactoryMembers` for factories, by merging into the `yugajs` module:

```ts
declare module "yugajs" {
  namespace yuga {
    interface YugaMembers<Ids extends string = never> {
      isPatchedWeekend(): boolean;
    }
    interface FactoryMembers<Ids extends string = never> {
      patchedAnswer(): number;
    }
  }
}

yuga.augment(
  (Class, root) => {
    Class.prototype.isPatchedWeekend = function () {
      return this.day() % 6 === 0;
    };
    root.patchedAnswer = () => 42;
  },
  { warn: false }
);

yuga("2024-05-18").isPatchedWeekend(); // true
yuga.patchedAnswer(); // 42
```

The declaration applies to every factory, whether or not `augment` reached it. That is the one place where a type isn't per factory, so keep it for a patch, and give an addon of your own its types in [`AddonKinds`](/guides/write-an-addon/#types).
