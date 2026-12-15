---
title: observable
description: Time as observable sources, clocks that tick at wall-clock boundaries and recurrence rules that fire on each occurrence.
---

Imported from `yugajs/plugin/observable`. Day.js has no equivalent.

It makes time passing observable: sources that emit as time goes by. They work with `subscribe`, `for await`, promises, `AbortSignal`, libraries that accept observables such as RxJS, and the store contracts of React and Svelte.

```ts nocheck
import { observable } from "yugajs/plugin/observable";

yuga.plug(observable);

const stop = yuga.every("minute").subscribe((now) => render(now.format("HH:mm")));
```

Subscribing to a single instance's changes is the [`subscribable`](/reference/extensions/subscribable/) extension's job.

## Adds

### `yuga.every()`

```ts nocheck
yuga.every(
  unit: "second" | "minute" | "hour" | "day" | "week" | "month" | "year",
  options?: { zone?: string; immediate?: boolean; signal?: AbortSignal }
): Source<Yuga, Yuga>
```

A source that emits the current time at each wall-clock boundary of `unit`.

- **Aligned to the boundary:** the first emission is at the next boundary, not a unit after subscribing. `{ immediate: true }` also emits once right away.
- **Wall clock, not elapsed time:** boundaries are in `zone` (the local one by default), so `"day"` emits at local midnight, including on 23 and 25 hour days around daylight-saving changes.
- **No drift:** each timer is set for the next boundary from the current time. After a sleep, a busy thread or a clock change the next emission realigns, and missed boundaries aren't replayed.
- **Long delays:** timers are capped below `setTimeout`'s limit (about 24.8 days) and re-armed until the boundary arrives, so `"month"` and `"year"` work.
- **Locale and chronology:** emitted instances have the locale and chronology that were global when the source was made.

An unknown zone or unit makes a source that ends at once.

### `rule.observe()`

When the [`recurrence`](/reference/plugins/recurrence/) plugin is installed too, in either order, rules get `observe(options?: { signal?: AbortSignal })`: a source that emits each future occurrence when it arrives, like a cron.

```ts nocheck
const rule = yuga.recurrence({ freq: "weekly", byDay: ["MO"] }, yuga.tz("2024-01-01 09:00", "Europe/Paris"));

rule.observe().subscribe((occurrence) => sendReminder(occurrence));
```

One timer is set at a time, for the next occurrence. The source completes when the rule has no more occurrences (`count` or `until`): observers' `complete` is called, loops end and `once()` resolves to `null`. Its `current` is `null` until the first occurrence.

### Sources

A source holds no timer until something subscribes (a subscriber, a loop or a pending `once()`), and releases it when the last one leaves.

| Member | |
| --- | --- |
| `subscribe(fn \| observer)` | Calls back on each emission, returns a stop function. Bound, so it can be passed on. |
| `once()` | A promise for the next emission, `null` when the source ends. Never rejects. |
| `[Symbol.asyncIterator]()` | `for await`, latest value only. |
| `current` | The latest emission, the same instance until the next one. |

## Subscribe with a callback

`subscribe(fn)` calls `fn(now)` synchronously when the timer fires, in the order the subscribers subscribed. It returns a stop function; calling it again does nothing.

```ts nocheck
const stop = yuga.every("second").subscribe((now) => console.log(now.format("HH:mm:ss")));

stop();
```

A throwing subscriber doesn't stop the others or the source. The error is rethrown later with `queueMicrotask`, as `EventTarget` does.

## Subscribe with an observer object

`subscribe` also takes `{ next, complete }`. A clock never completes, a recurrence source calls `complete` when the rule has no more occurrences. Nothing ever calls `error`.

```ts nocheck
rule.observe().subscribe({
  next: (occurrence) => sendReminder(occurrence),
  complete: () => console.log("no more reminders"),
});
```

## RxJS

Sources implement `Symbol.observable`, so libraries that accept observables take them. Without a polyfill the method is under the string key `"@@observable"`, the same fallback RxJS uses, so `from()` works as is.

```ts nocheck
import { from, take } from "rxjs";

from(yuga.every("second"))
  .pipe(take(5))
  .subscribe((now) => render(now));
```

The key is read once, when the plugin loads: a polyfill such as `symbol-observable` has to load before yugajs and RxJS. The plugin never defines `Symbol.observable` itself.

## `for await`

```ts nocheck
for await (const now of yuga.every("second")) {
  console.log(now.format("HH:mm:ss"));

  if (done) break; // unsubscribes
}
```

Breaking out of the loop, or its `return()`, unsubscribes. Emissions that arrive while the loop body is busy aren't queued: the next iteration gets the latest time.

## `once()`

`once()` waits for one emission without subscribing and unsubscribing by hand. It's named like Node.js's `events.once`.

```ts nocheck
await yuga.every("day").once(); // resolves at the next local midnight

const occurrence = await rule.observe().once(); // null when the rule has no more occurrences
```

The promise holds the source's timer only while it's pending. It never rejects: it resolves to `null` when a recurrence source ends or its `signal` aborts.

## `AbortSignal`

Sources take a `signal` option, the way `fetch` and `addEventListener` do. Aborting it stops every subscriber (their `complete` is called), ends `for await` loops and resolves pending `once()` promises to `null`.

```ts nocheck
const controller = new AbortController();

yuga.every("minute", { signal: controller.signal }).subscribe(render);

for await (const now of yuga.every("second", { signal: controller.signal })) {
  console.log(now.format("ss"));
} // ends when aborted, no `break` needed

controller.abort();
```

An already aborted signal makes a source that never emits.

## `using`

The stop function is disposable (`Symbol.dispose`, when the runtime has it):

```ts nocheck
{
  using ticks = yuga.every("second").subscribe((now) => console.log(now.format("ss")));
} // stopped here
```

## React

`subscribe` is bound, and `current` is the same instance until the next emission, so a source is a store for `useSyncExternalStore` with no adapter:

```ts nocheck
const clock = yuga.every("minute");

function Clock() {
  const now = useSyncExternalStore(clock.subscribe, () => clock.current);

  return <time>{now.format("HH:mm")}</time>;
}
```

## Svelte

With `{ immediate: true }`, `subscribe` calls back right away, as Svelte's store contract asks:

```svelte
<script>
  const clock = yuga.every("second", { immediate: true });
</script>

{$clock.format("HH:mm:ss")}
```

Solid's `from(clock)` and Angular's `toSignal(from(clock))` (through RxJS) work through the same contract.

## `current`

Sources are the one stateful thing in yugajs: `current` changes as time passes. The instances they emit are ordinary instances and never change. `current` is the time the source was made until its first emission (`null` on a recurrence source until its first occurrence).

## Cost

A source holds no timer until subscribed. The plugin is about 1.2 kB of brotli, and recurrence's own size doesn't change.
