---
title: subscribable
description: Subscribe to an instance and hear about every new instance made from it.
---

Imported from `yugajs/extension/subscribable`. Day.js has no equivalent.

yuga instances are immutable, so a change is always a new instance. With this extension an instance works as a small observable source, for UI state and the like, without a wrapper.

```ts nocheck
import { subscribable } from "yugajs/extension/subscribable";

yuga.extend(subscribable);

const day = yuga();
const stop = day.subscribe((next, previous) => console.log(previous.format(), "→", next.format()));

day.add(1, "day"); // logs today → tomorrow
day.startOf("month"); // logs today → the 1st

stop();
day.add(1, "day"); // logs nothing
```

## Adds

### `subscribe(callback, options?)`

```ts nocheck
subscribe(
  callback: ((next: Yuga, previous: Yuga) => void) | { next?(next: Yuga): void },
  options?: { deep?: boolean }
): (() => void) & { [Symbol.dispose]?(): void }
```

Calls `callback` with `(next, previous)`, the new instance and the subscribed instance it came from, every time a method called on the instance returns a new instance: `add`, `subtract`, `set`, `startOf`, `endOf`, `tz`, `utc`, `locale` and the rest, including those of other extensions. Subscribers are called synchronously, in the order they subscribed, before the method returns.

Getters and formatting (`year()`, `format()`, `valueOf()`) make no new instance and don't notify. `clone()` does make one, so it notifies.

It returns a function that unsubscribes. Calling it again does nothing. Subscribers are held until they unsubscribe or the instance is garbage collected, like event listeners.

An instance nobody subscribed to pays nothing: the extension doesn't patch the prototype, it wraps the methods on the subscribed instance only.

#### Observer object

```ts nocheck
const stop = day.subscribe({ next: (next) => console.log(next.format()) });
```

Only `next` is ever called: an instance never fails and never completes, so its stream ends only when unsubscribed. An invalid date is a normal value and is passed to `next` like any other.

#### RxJS

Instances implement `Symbol.observable`, so libraries that accept observables work with them:

```ts nocheck
import { from } from "rxjs";

from(day).subscribe((next) => console.log(next.format()));
```

The extension doesn't need a polyfill. Without `Symbol.observable` it uses the string key `"@@observable"`, the same fallback as RxJS. A polyfill has to load before yuga, since the key is read once, when the extension loads. The extension never defines `Symbol.observable` itself.

#### `deep`

By default only the direct results notify, so in `day.add(1, "day").startOf("month")` the `startOf` call notifies nothing. With `{ deep: true }` every instance made from a result carries the subscription too:

```ts nocheck
day.subscribe((next, previous) => console.log(previous.format(), "→", next.format()), {
  deep: true,
});

day.add(1, "day").startOf("month"); // logs twice: today → tomorrow, tomorrow → the 1st
```

One stop function removes the subscription everywhere it was attached. Deep subscriptions cost memory on every derived instance, so they're opt-in.

#### `using`

The stop function is disposable when the runtime has `Symbol.dispose`, so a subscription can end with its block:

```ts nocheck
{
  using subscription = day.subscribe((next) => console.log(next.format()));

  day.add(1, "day"); // logs
} // unsubscribed here
```

Without `Symbol.dispose` the stop function works the same, and no polyfill is needed.

The types name `Symbol.dispose`, so TypeScript needs it in `lib`: `"esnext"`, `"esnext.disposable"` or `"es2025"` or later (TypeScript 5.2 or later). Without it, `skipLibCheck` hides the error.

#### Errors

If a subscriber throws, the method still returns its result and the other subscribers are still called. The error is rethrown later with `queueMicrotask`, as `EventTarget` does, so it still reaches the console and error trackers. No yuga method throws.
