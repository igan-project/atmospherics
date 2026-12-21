---
title: Patch yuga with augment
description: Change core for every factory with augment, for a local fix before a patched release, and type what it adds.
---

`yuga.augment(fn)` is an escape hatch. It changes yuga for every factory, which is not what you want when you add a feature: for that, write an [addon](/guides/write-an-addon/) and install it with [`with`](/start/addons/). Use `augment` for a local fix while you wait for a patched release, or to reshape the library for the whole app.

Each function gets core's class and the root factory:

```ts
import { yuga } from "yugajs";

yuga.augment((Class) => {
  const { toISOString } = Class.prototype;

  Class.prototype.toISOString = function (keepOffset) {
    return toISOString.call(this, keepOffset).replace("Z", "+00:00");
  };
});

yuga("2024-05-15T10:00:00Z").toISOString(); // "2024-05-15T10:00:00.000+00:00"
```

- **Every factory sees it**, the ones made before too, whichever factory you call `augment` on. A factory made by `with` has a class that extends core's, so a method you replace on core's class is the one every factory calls.
- **Methods addons wrap are reached.** An addon that wraps `add`, `format` or `diff` reads core's through `yuga.$.previous`, which `augment` refreshes, so a patched `add` is what `shift`, `chronology` or `duration` call too.
- **Members of the root factory reach all of them.** A factory made by `with` falls back to the root factory, so `root.patchedAnswer = ...` is there on `yuga.with(inputs)` as well. A member a factory has of its own wins.
- **Addons are not for `augment`.** Passing one is a type error and does nothing at run time. Install it with `with`.
- **Several functions** run in order: `yuga.augment(first, second, { warn: false })`.

## The warning

In development (`process.env.NODE_ENV` isn't `"production"`) the first call logs one warning, that `augment` changes every factory. A call with `{ warn: false }` as the last argument doesn't log it:

```ts
import { yuga } from "yugajs";

yuga.augment(() => {}, { warn: false });
```

In production there is no warning.

## It never throws

A function that throws, or returns a promise that rejects, is caught and reported with a `console.warn` in development. The functions after it still run, and so does your program.

## Typing what you add

Replacing a method of core needs no types. A new method does: declare it on `YugaMembers` for dates and `FactoryMembers` for factories, by merging into the `yugajs` module:

```ts
import { yuga } from "yugajs";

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

The declaration applies to every factory, whether or not it ran the `augment`. That is the one place where a type isn't per factory, so keep it for a patch, and give an addon of your own its types in [`AddonKinds`](/guides/write-an-addon/#types).
