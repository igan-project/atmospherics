---
title: pora
description: "A scheduling framework in the making, built on yuga: repeating events that stay correct when you edit them."
---

<!-- The front page is drawn by src/pages/index.astro. This is its text, for llms.txt: change both together. -->

pora is a scheduling framework built on [yuga](https://yuga.igan.dev): repeating events that stay correct when you edit them. It is still being planned. *Pora* means "it's time" in Polish, Ukrainian and Russian. For the code, it isn't.

**There is nothing to install yet.** See the [plan](/plan/) or read the [glossary](/glossary/).

## Move one Wednesday

A weekly event, eight times, with 20 January cancelled. Someone drags the 27th to Thursday. What did they mean?

- **Only this one.** Only the 27th moves, and becomes an exception. Later edits to the series leave it alone.
- **This and following.** The series ends before the 27th. A linked one takes the five that are left, on Thursdays. The 20th stays cancelled.
- **All of them.** All eight weeks move a day. The cancelled one moves too, and stays cancelled. Weeks already past would stay put, unless the app includes them.

## What it's for

- **Editing a series.** Move one occurrence, or change this one and all that follow, without losing history, cancelled dates or the count.
- **Conflicts.** Know before saving whether a repeating event ever overlaps another, across time zones and clock changes.
- **Any app.** An engine without a UI, a database or a server of its own, and unstyled, accessible calendar parts on top.

## The order it gets built in

If step 1 isn't clearly better than using yuga directly, pora stops there.

1. **Design.** The types, tried on a room booking, a weekly team event, a scheduled job and the main calendar screens.
2. **Records and edits.** Series, exceptions, splits, previews and reading a range.
3. **Conflicts.** yuga's for rules, and pora's own for capacity and for time that isn't a rule.
4. **Room booking demo.** And the first experimental release.
5. **Hosts.** Effects, hooks, and what to do about occurrences missed while a server was down.
6. **View and React parts.** An agenda, a month and the "this one, following or all" dialog, then a week with dragging.
7. **Later.** Database hosts, temporary holds, iCalendar import and export, other UI frameworks.

## What it won't be

- **A styled calendar.** The parts have no design of their own.
- **A general job queue.** A queue can run pora's hooks.
- **A place for your data.** The host saves it wherever you choose.
