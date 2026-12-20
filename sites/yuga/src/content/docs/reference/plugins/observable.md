---
title: observable
description: Time as a source you subscribe to, loop over or await, with yuga.every and rule.observe.
---

Imported from `yugajs/plugin/observable`. `yuga.every(unit)` is a source that emits the time at each wall-clock boundary, a new second, minute, hour, day, week, month or year, and with the [`recurrence`](/reference/plugins/recurrence/) plugin installed `rule.observe()` emits each future occurrence of a rule.

```ts
import { observable } from "yugajs/plugin/observable";

yuga.plug(observable);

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
- Any other unit, or an unknown `zone`, makes a source that ends at once.

The options:

| Option | Meaning |
| --- | --- |
| `zone` | The time zone of the boundaries and of the instances emitted (`"Asia/Jerusalem"`), the local one by default. |
| `immediate` | Emit once, with the time, as soon as something subscribes (the contract of Svelte's stores). `current` is that time too. |
| `signal` | An `AbortSignal`. Aborting it stops every subscriber, ends the loops and resolves the pending `once()` to `null`. One that is already aborted makes a source that never emits. |

The instances have the locale and chronology the global ones were when the source was made.

### `rule.observe()`

```ts nocheck
rule.observe(options?: { signal?: AbortSignal }): Source<Yuga>
```

With the recurrence plugin installed, in either order. It emits each future occurrence of the rule when it arrives, like a cron. One timer is set at a time, for the next occurrence after now, with the same long delay handling and realignment as `yuga.every`.

It completes when the rule has no more occurrences (`count`, `until`, or an invalid rule): subscribers' `complete` is called, loops end and `once()` resolves to `null`. Its `current` is `null` until the first occurrence.

```ts
import { recurrence } from "yugajs/plugin/recurrence";

yuga.plug(recurrence);

const payday = yuga.recurrence({ freq: "monthly", byDay: "-1FR" }, "2024-01-01 09:00");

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

It returns a function that unsubscribes, and calling it again does nothing. The function has an `unsubscribe` property that is the same function, and is disposable with `using` when the runtime has `Symbol.dispose`.

```ts nocheck
{
  using _ = yuga.every("hour").subscribe((now) => console.log(now.hour()));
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
