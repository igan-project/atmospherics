---
title: hidori
description: "A scheduling solver in the making: it assigns events to times, rooms and people, and explains what it couldn't place."
---

<!-- NOTE: The text of the home page (src/pages/index.astro, which is what "/" serves), for llms.txt. Change both. -->

**Everything gets a place, or a reason.** Give it your events, rooms, people and rules. Get back a plan that keeps every rule. hidori is a scheduling solver, and it's still being planned.

*Hidori* (日取り) is Japanese for choosing the date of an event. This one also picks the room and the people.

**There is nothing to use yet.** The npm package is an empty placeholder. The words and the design come before the code: the [glossary](/glossary/) and the [plan](/plan/).

## What it's for

- **Assigning events.** Interviews, classes, shifts and appointments: who, where and when, all at once.
- **Rules that hold.** No double bookings, rooms that are big enough, people only when they're free. A plan never breaks a rule to look better.
- **Reasons.** When something doesn't fit, it says which rules were in the way.
- **Changing plans.** When someone is ill, it repairs the plan and moves as little as it can.

## The order it gets built in

It is planned in Rust, with a TypeScript API for Node and other server runtimes. It should work on its own, or with [pora](https://pora.igan.dev), which knows which times are free.

1. **Test:** 50 events, 10 rooms and a few rules, solved by a small search of our own and by existing solvers.
2. **Decide:** if an existing solver does the job, hidori becomes a scheduling API on top of it and not a new solver.
3. **Core:** assignments, rules, preferences and reasons.
4. **Node package:** the TypeScript API, with binaries for the common platforms. The first experimental release.
5. **Replanning:** pins, and as few moves as possible.
6. **pora connection:** slots from pora, and a plan saved through its previews.
7. **Learned preferences:** they rank plans that are already valid. They never bend a rule.
8. **Rust crate**, if the solver is our own.

## What it won't be

- A general optimization library. Routes, packing and budgets have good solvers already.
- A calendar. It has no dates, time zones or repeats of its own.
- A decision maker. It proposes a plan, and your app decides what to do with it.
