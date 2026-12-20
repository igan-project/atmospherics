---
title: subscribable
description: Subscribe to the instances an instance makes, with add, startOf, tz and the rest, for stores and RxJS.
---

Imported from `yugajs/extension/subscribable`. `day.subscribe(callback)` calls its subscribers with every new instance a method makes from `day` (`add`, `startOf`, `tz`, and the rest). Instances nobody subscribed to pay nothing: the methods of the prototype aren't patched, subscribing wraps them on that instance only.

```ts
import { subscribable } from "yugajs/extension/subscribable";

yuga.extend(subscribable);

const day = yuga.tz("2024-05-15 10:00", "UTC");

const stop = day.subscribe((next, previous) => {
  console.log(previous.format("YYYY-MM-DD HH:mm"), "->", next.format("YYYY-MM-DD HH:mm"));
});

day.add(1, "day"); // logs "2024-05-15 10:00 -> 2024-05-16 10:00"
day.tz("Asia/Tokyo"); // logs "2024-05-15 10:00 -> 2024-05-15 19:00"
day.format(); // nothing, it makes no instance
stop();
day.add(1, "day"); // nothing
```

## Adds

### `subscribe()`

```ts nocheck
subscribe(
  callback: ((next: Yuga, previous: Yuga) => void) | { next?(next: Yuga): void },
  options?: { deep?: boolean },
): (() => void) & { unsubscribe(): void }
```

Every method called on the instance that returns a new instance (`add`, `subtract`, `set`, `startOf`, `endOf`, `tz`, `utc`, `locale`, and the rest) calls the subscribers, synchronously and in the order they subscribed, before it returns, with `(next, previous)`: the new instance and this one. Getters and formatting return no instance and notify nothing. `clone()` returns one, so it notifies.

By default only the direct results notify, and the new instance inherits nothing. With `{ deep: true }` every instance made from a result carries the subscription too:

```ts
const date = yuga.tz("2024-05-15", "UTC");

date.subscribe((next) => console.log(next.format("YYYY-MM-DD")), { deep: true });

date.add(1, "day").add(1, "day").startOf("month");
// logs "2024-05-16", "2024-05-17" and "2024-05-01"
```

Without `deep`, only the first of those three would log.

A subscriber that throws doesn't stop the method or the other subscribers: its error is reported with `reportError` (in a page) or `console.error`. An invalid date is passed like any other. A frozen or non-extensible instance can't be subscribed to, and the function returned does nothing.

It returns a function that unsubscribes, and calling it again does nothing. The function has an `unsubscribe` property that is the same function, and is disposable with `using` when the runtime has `Symbol.dispose`:

```ts nocheck
{
  using _ = day.subscribe((next) => console.log(next.toString()));
} // unsubscribed here
```

Only calls made on the subscribed instance notify. The [`interval`](/reference/plugins/interval/) plugin reads its bounds without notifying, but a plugin that calls these methods on an instance you passed it (the [`recurrence`](/reference/plugins/recurrence/) plugin, for one) may.

### An observer object

`subscribe` also takes an object with a `next` method (only `next` is used), and the extension adds the `"@@observable"` method, and the `Symbol.observable` one where a polyfill defines it before the extension is installed. An instance is then an observable for RxJS:

```ts nocheck
import { from } from "rxjs";

from(day).subscribe((next) => console.log(next.format()));
```
