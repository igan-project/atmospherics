---
title: recurrenceConflicts
description: Whether recurrence rules share an instant, and the conflicts of a list of rules.
---

Imported from `yugajs/addons`. Adds `conflicts` to [recurrence](/reference/addons/recurrence/) rules: whether two rules share an instant, solved from the rules' parts without listing their occurrences. It installs the [`recurrence`](/reference/addons/recurrence/) addon too, so `yuga.with(recurrenceConflicts)` is enough, and `yuga.with(recurrence, recurrenceConflicts)` is the same.

Without it, rules have no `conflicts` method and `yuga.recurrence` has no static `conflicts`. Everything else on rules, `contains` included, works the same and gives exact answers.

```ts
import { yuga as base } from "yugajs";
import { recurrenceConflicts } from "yugajs/addons";

const yuga = base.with(recurrenceConflicts);
```

`rule.conflicts(other)` tells whether two rules share an instant. With a `duration` on the rules, it's whether their windows overlap, and a window that ends where the other starts doesn't.

```ts nocheck
conflicts(other: Recurrence): { conflict: boolean; decided: boolean; at: Yuga | null; method: "calculated" | "generated" }
```

```ts
const standup = yuga.recurrence({ frequency: "daily", duration: "PT30M" }, "2024-01-01 09:00");
const review = yuga.recurrence({ frequency: "weekly", byDay: "wednesday", duration: "PT1H" }, "2024-01-03 09:15");
const lunch = yuga.recurrence({ frequency: "daily" }, "2024-01-01 12:00");

standup.conflicts(review).conflict; // true
standup.conflicts(review).at?.format("YYYY-MM-DD HH:mm"); // "2024-01-03 09:15"
standup.conflicts(lunch); // { conflict: false, decided: true, at: null, method: "calculated" }

const pairs = yuga.recurrence.conflicts([standup, review, lunch]);

pairs.length; // 1, standup and review
pairs[0].a === standup; // true
```

- `at` is the first shared instant, or the start of the first overlap when the rules have a `duration`. It's `null` without a conflict.
- It works out the answer from the rules' parts, without listing their occurrences (`method: "calculated"`), so it's fast whatever the `count`, and `decided` is `true` even for rules without an end. This covers every frequency and `INTERVAL`, the `BY` parts (`BYSETPOS` too), `until`, any `count`, `includeStart`, all-day rules, `dates`, `exclude`, durations and time zones.
- A calculation that needs too much, such as a cycle of over 3,200 years without a conflict, gives up with `decided: false`, so a call can't hang. `conflict` is then `false`, but the rules may still conflict later.
- Pairs of finite rules of at most 32 occurrences together, rules in another calendar, and hourly or faster rules with `BYSETPOS` are listed instead (`method: "generated"`), up to the safety caps of [Limits](/reference/addons/recurrence/#limits). A calculation ignores `maximumOccurrences` and `maximumIterations`.
- An invalid rule (one with both `COUNT` and `UNTIL` is), or a value that isn't a rule, is `{ conflict: false, decided: false, at: null, method: "generated" }`.

`rule.conflicts(rules)` takes a list and returns an array of results in its order, `results[i]` being `rule.conflicts(rules[i])`.

`yuga.recurrence.conflicts(rules)` checks every pair of a list. It returns `{ a, b, conflict, decided, at, method }` for each pair that conflicts or isn't decided, in the order of the list, and leaves out the pairs decided not to conflict. It's faster than calling `conflicts` on each pair, and a list of over 100,000 rules gives no results.

