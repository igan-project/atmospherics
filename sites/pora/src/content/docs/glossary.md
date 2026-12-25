---
title: Glossary
description: The words pora uses for schedules, series, exceptions, edits and conflicts, and what each one means.
---

Each word has one meaning in pora's code, docs and errors. Nothing here is released, so a word can still change. Most words that [yuga](https://yuga.igan.dev) also has mean the same here.

## What is scheduled

### Entry
One thing on a schedule: a single event or a whole series. It has an id, a timing, a duration, a time zone, the resources it uses, and data of your own that pora never reads.

### Timing
When an entry happens. A yuga recurrence rule and a single date are built in, and an app can add others, such as an imported calendar.

### Series
An entry that repeats.

<figure class="series">
<div role="img" aria-label="A weekly series on Wednesdays, 6 to 27 January. The 20th is cancelled, the 27th is moved to Thursday the 28th."><span>6</span><span>13</span><span class="cancelled">20</span><span class="moved">28</span></div>
<figcaption>One series, four occurrences. The 20th is cancelled, and the last is an exception, moved to the 28th.</figcaption>
</figure>

### Occurrence
One time that an entry happens. A weekly meeting is one entry with many occurrences. Its id is made from the entry and its **original** local time, so it stays the same when the occurrence is moved.

### All-day entry
An entry on dates, not at times, such as a birthday. It never shifts between time zones.

### Resource
What an entry uses and others may want too: a room, a person, a machine.

### Capacity
How many entries can use a resource at once. A meeting room has 1, a class might have 20.

## Editing a series

### Scope
Which occurrences an edit is for:

- **one**: only this occurrence
- **following**: this occurrence and every later one
- **all**: the whole series. Past occurrences are kept as they were, unless the app includes them.

### Shift
An edit by a distance ("a day later") instead of to a value ("on Wednesday"). Dragging a series is a shift.

### Split
What a "following" edit does: the series ends before the chosen occurrence, and a new linked one starts there. The count that is left and the cancelled dates carry over.

### Exception
An occurrence that differs from its series: its start, duration, resources or some of its data. An edit to the series doesn't touch its exceptions, and the user is shown each one that was skipped.

### Sync
Return an exception to its series. Offered when the edit covers everything that made it an exception: only its start had changed, and the edit changes the start.

### Project
Apply an edit to an exception and keep its other differences. Offered when more than the edited fields differ: a moved meeting takes the series' new title and stays where it was moved.

### Cancel
Take one occurrence off the schedule. The series remembers it, so later edits don't bring it back. An edit that moves the series moves the cancelled date with it.

### Restore
Undo a cancel, or return a moved occurrence to its original time.

### Remove
Delete a whole entry, with its history.

## Conflicts

### Conflict
Two entries that want the same resource at the same time, or more of them than its capacity. yuga's `conflicts()` answers part of this: whether the times of two rules ever meet. pora adds the resource and its capacity.

### Conflict policy
What happens on a conflict: reject the edit, allow it, or allow it up to the capacity.

### Decided
Whether an answer is final, as in yuga. Most rules are decided for good, endless ones too.

### Decided until
How far ahead an answer is final when it can't be for good, such as for an imported calendar.

### Busy time
When a resource is taken, without saying by what. Safe to show on a public booking page.

### Free time
When a resource is available: its opening hours without its busy time.

## How it works

### Engine
The core of pora. It decides what is on the schedule, what conflicts and what is due. It has no timers, storage or UI: the same records and the same time give the same answer.

### Record
An entry as it is saved, as plain data: the entry, its exceptions, its earliest and latest times, and its revision.

### Revision
A number that goes up on every save, so two people editing the same entry can't silently overwrite each other.

### Command
A request to change the schedule, such as add, change, move or cancel. It returns the changes to save or a refusal. It never throws.

### Refusal
Why a command wasn't accepted: a code and every conflict, as data, so an app can write the message in any language.

### Preview
What a command would change and what it would conflict with, without saving.

### Host
What runs the engine: it saves records, watches the clock and calls your hooks. A server, a scheduled job and a browser tab can each be one.

### Advance
Tell the engine what time it is. It answers with the effects that are due and when to ask again.

### Effect
Something due, such as a start or a reminder, as plain data for the host to act on. It is saved before it runs, so a crash doesn't lose it. It can run more than once.

### Hook
Your function that the host calls for an effect.

### View
The behavior of a calendar without its looks or a UI framework: the days shown, how overlapping events sit side by side, selection, keyboard movement and accessibility attributes.

### Parts
Unstyled, accessible components that connect the view to a UI framework. You bring the CSS.
