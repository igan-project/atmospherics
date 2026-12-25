---
title: Plan
description: What pora will be, how it is layered, the order it will be built in, and what it won't do.
next: false
---

:::note
This is a plan, not documentation. Nothing here is released, and any of it can change. The words are in the [glossary](/glossary/).
:::

## Why

Repeating events are easy to create and hard to edit. When a series is split, its count can start again, cancelled dates can come back, and a clock change can move a meeting by an hour. pora's job is to get those right.

## Three layers

1. **Engine:** entries, series edits, conflicts and previews. It runs anywhere, servers included, and builds on [yuga](https://yuga.igan.dev) for dates, time zones and recurrence.
2. **View:** a calendar's behavior and accessibility, without a UI framework.
3. **Parts:** unstyled, accessible components. React first.

Each layer works without the ones after it. Package names aren't final.

## Order

1. **Design:** the types, tried on a room booking, a weekly team event, a scheduled job and the main calendar screens. If the result isn't clearly better than using yuga directly, pora stops here.
2. **Records and edits:** series, exceptions, splits, previews and reading a range.
3. **Conflicts:** yuga's `conflicts()` for rules, and pora's own checks for capacity and for time that isn't a rule.
4. **Room booking demo**, and the first experimental release.
5. **Hosts:** effects, hooks, and what to do about occurrences missed while a server was down.
6. **View and React parts:** an agenda, a month and the "this one, following or all" dialog, then a week with dragging. This may come before hosts.
7. **Later:** database hosts, temporary holds, iCalendar import and export, other UI frameworks.

## Cases it has to get right

- Splitting a series that has a count, cancelled dates and moved occurrences.
- "This and following" on the first occurrence, which is the whole series.
- An event in New York on a server in UTC.
- Hours that a clock change skips or repeats, and a country changing its rules.
- Two people booking the same slot.
- A crash between saving and running a hook.

## What it won't be

- A styled calendar. The parts have no design of their own.
- A general job queue. A queue can run pora's hooks.
- A place for your data. The host saves it wherever you choose.
