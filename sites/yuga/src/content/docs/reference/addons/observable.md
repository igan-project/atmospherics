---
title: observable
description: Time as a source you subscribe to, loop over or await, with yuga.every and rule.observe.
---

Imported from `yugajs/addons`. Adds a new kind of value (a source of time) and a method to dates, `subscribe()`. `yuga.every(unit)` is a source that emits the time at each wall-clock boundary, a new second, minute, hour, day, week, month or year, and with the [`recurrence`](/reference/addons/recurrence/) addon installed `rule.observe()` emits each future occurrence of a rule. It installs the [`bounds`](/reference/addons/bounds/) addon too.

```ts
import { yuga as base } from "yugajs";
import { format, observable } from "yugajs/addons";

const yuga = base.with(format, observable);

const clock = yuga.every("minute");

const stop = clock.subscribe((now) => {
  console.log(now.format("HH:mm")); // at the start of each minute
});

stop(); // unsubscribes, and the timer is cleared with the last subscriber
```

## Adds

### `yuga.every()`

```ts nocheck
yuga.every(unit: "second" | "minute" | "hour" | "day" | "week" | "month" | "year", options?: EveryOptions): Source<Yuga, Yuga>
```

A source of the instants a unit starts at, as instances.

- The first emission is at the next boundary, not a unit after subscribing.
- Boundaries are wall clock: `"day"` is local midnight, on 23 and 25 hour days too.
- No drift: each timer is set for the next boundary from the current time. After a sleep or a clock change the next emission realigns, and missed boundaries aren't replayed.
- A delay longer than `setTimeout` allows (a month, a year) is re-armed until the boundary.
- Any other unit, or an unknown `zone`, makes a source that ends at once. With an unknown `zone` its `current` is invalid.

The options:

| Option | Meaning |
| --- | --- |
| `zone` | The time zone of the boundaries and of the instances emitted (`"Asia/Jerusalem"`), the local one by default. |
| `immediate` | Emit once, with the time, as soon as something subscribes (the contract of Svelte's stores). `current` is that time too. |
| `signal` | An `AbortSignal`. Aborting it stops every subscriber, ends the loops and resolves the pending `once()` to `null`. One that is already aborted makes a source that never emits. |

The instances have the locale and chronology of the factory the source was made from.

### `rule.observe()`

```ts nocheck
rule.observe(options?: { signal?: AbortSignal }): Source<Yuga>
```

With the recurrence addon installed, in either order. It emits each future occurrence of the rule when it arrives, like a cron. One timer is set at a time, for the next occurrence after now, with the same long delay handling and realignment as `yuga.every`.

It completes when the rule has no more occurrences (`count`, `until`, or an invalid rule): subscribers' `complete` is called, loops end and `once()` resolves to `null`. Its `current` is `null` until the first occurrence.

```ts
import { yuga as base } from "yugajs";
import { observable, recurrence } from "yugajs/addons";

const yuga = base.with(observable, recurrence);

const payday = yuga.recurrence({ frequency: "monthly", byDay: { weekday: "friday", nth: -1 } }, "2024-01-01 09:00");

payday.observe().subscribe((date) => {
  console.log(date.format("YYYY-MM-DD HH:mm")); // on the last Friday of each month, at 09:00
});
```

## `Source`

A source holds no timer until something subscribes to it (a subscriber, a `for await` loop or a pending `once()`), and clears it when the last of them leaves.

### `subscribe()`

```ts nocheck
subscribe(subscriber: ((value: Yuga) => void) | Observer): (() => void) & { unsubscribe(): void }
```

Calls a function, or the `next` of an observer object, with each emission, synchronously when the timer fires and in the order the subscribers subscribed. The observer's `complete` is called once when the source ends, and at once on a source that already ended.

```ts
const controller = new AbortController();

yuga.every("second", { signal: controller.signal }).subscribe({
  next: (now) => console.log(now.format("HH:mm:ss")),
  complete: () => console.log("done"), // after controller.abort()
});
```

A subscriber that throws doesn't stop the others or the source: its error is reported with `reportError`, or `console.error`.

It returns a function that unsubscribes, and calling it again does nothing. The function has an `unsubscribe` property that is the same function. TypeScript refuses `using` on the function itself, since `Symbol.dispose` is optional. Where the runtime has `DisposableStack`, give the function to a stack. Elsewhere call it.

```ts nocheck
{
  using stack = new DisposableStack();
  stack.defer(yuga.every("hour").subscribe((now) => console.log(now.hour())));
} // unsubscribed here
```

`subscribe` is a bound function, so `clock.subscribe` can be passed on as is, to React's `useSyncExternalStore` or as a Svelte store.

### `for await`

```ts
for await (const now of yuga.every("second")) {
  console.log(now.second()); // the second of each emission
  break; // leaving the loop unsubscribes
}
```

The loop starts from the next emission. Emissions that arrive while the body is busy aren't queued: the next iteration gets the latest one. The loop ends when the source does.

### `once()`

```ts nocheck
once(): Promise<Yuga | null>
```

A promise for the next emission. It counts as a subscriber while it is pending, and never rejects: it resolves to `null` when the source ends.

```ts
const next = await yuga.every("second").once(); // the start of the next second
next?.millisecond(); // 0, give or take the timer's lateness
yuga.every("fortnight" as "week").once(); // a promise of null, the unit is unknown
```

### `current`

```ts nocheck
readonly current: Yuga | null
```

The latest emission, or what the source was made with before the first: the time it was made for a clock (`yuga.every` is never `null`), `null` for a rule. It is the same instance until the next emission, which is what `useSyncExternalStore` needs, and it is only read.

### RxJS and `Symbol.observable`

A source has the `"@@observable"` method that interop libraries look for, and the one under `Symbol.observable` when it exists as the source is made:

```ts nocheck
import { from } from "rxjs";

from(yuga.every("minute")).subscribe((now) => console.log(now.format("HH:mm")));
```

The source never errors, so an observer's `error` is never called.

## Subscribing to an instance

`day.subscribe(callback)` calls its subscribers with every new instance a method makes from `day` (`add`, `startOf`, `tz`, and the rest), for stores and RxJS. It was the `subscribable` addon before 0.5.0, now part of this addon. Instances nobody subscribed to pay nothing: the methods of the prototype aren't patched, subscribing wraps them on that instance only.

```ts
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

### `day.subscribe()`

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

It returns a function that unsubscribes, and calling it again does nothing. The function has an `unsubscribe` property that is the same function. TypeScript refuses `using` on the function itself, since `Symbol.dispose` is optional. Where the runtime has `DisposableStack`, give the function to a stack. Elsewhere call it:

```ts nocheck
{
  using stack = new DisposableStack();
  stack.defer(day.subscribe((next) => console.log(next.toString())));
} // unsubscribed here
```

Only calls made on the subscribed instance notify. The [`interval`](/reference/addons/interval/) addon reads its bounds without notifying, but an addon that calls these methods on an instance you passed it (the [`recurrence`](/reference/addons/recurrence/) addon, for one) may.

### An observer object and RxJS

`subscribe` also takes an object with a `next` method (only `next` is used), and the addon adds the `"@@observable"` method, and the `Symbol.observable` one where a polyfill defines it before the addon is installed. An instance is then an observable for RxJS:

```ts nocheck
import { from } from "rxjs";

from(day).subscribe((next) => console.log(next.format()));
```
