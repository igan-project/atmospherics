---
title: Glossary
description: The words hidori uses for problems, rules, preferences, plans and solving, and what each one means.
---

Each word has one meaning in hidori's code, docs and errors. Nothing here is released, so a word can still change. Words that [pora](https://pora.igan.dev/glossary/) also has, such as resource, capacity and conflict, mean the same here.

## What goes in

### Problem
Everything hidori is given to solve: the events, slots, resources, rules and preferences.

### Event
One thing that needs a place in the plan: an interview, a lesson, a shift. A weekly class can be one event per week, or one event that uses the same slot every week.

### Slot
A span of time that an event may be put in. hidori sees a slot as a start and an end in plain numbers. Dates, time zones and repeats are worked out before, by yuga, pora or your own code.

### Resource
What an event uses and others may want too: a room, a person, a machine.

### Capacity
How many events can use a resource at once. A meeting room has 1.

### Need
What an event asks of its resources, such as one room for 20 and one interviewer who speaks French.

### Option
One way to place an event: a slot together with the resources for it.

### Pin
To fix an event where it is, so that solving can't move it.

## What makes a plan good

### Rule
Something that must hold, such as "Dana doesn't work on Fridays". A plan that breaks a rule is never returned.

### Preference
Something that is better if it holds, such as "mornings if possible". It has a weight, and may be given up for something that matters more.

### Weight
How much a preference matters next to the others.

### Score
How well a plan meets the preferences, as one number that can be broken down by preference. Rules aren't part of it.

### Conflict
Events that together want more of a resource than its capacity allows. Avoiding conflicts is a rule that is always on.

## What comes out

### Assignment
One event with the option chosen for it.

### Plan
The assignments for a whole problem, with the events that were left out.

### Unassigned
An event that has no place in the plan. It always comes with a reason.

### Reason
Why an event is unassigned or a problem can't be solved, in terms of your own rules: "the only room for 20 is taken at every time Dana is free".

### Proven
Whether hidori knows that no better plan exists. If it stopped at a limit first, the plan is the best one found, and it says so.

## Solving

### Solver
The part that searches for a plan. It is written in Rust and doesn't know about calendars.

### Limit
When to stop searching: after an amount of time or a number of steps.

### Seed
The number that the solver's random choices start from. The same problem, seed and step limit give the same plan. A time limit can't promise that, because a faster machine gets further.

### Replan
To solve again after something changed, starting from the current plan and moving as few events as possible.

### Learned preference
A preference worked out from plans that people accepted or changed, not written by hand. It can change the score, never a rule.
