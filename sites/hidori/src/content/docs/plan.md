---
title: Plan
description: What hidori will be, where it will run, the order it will be built in, and what it won't do.
# NOTE: The last page to read: the sidebar's links to other sites aren't a "next".
next: false
---

:::note
This is a plan, not documentation. The npm package is an empty placeholder, and any of this can change. The words are in the [glossary](/glossary/).
:::

## Why

Placing one event is easy. Placing fifty that share rooms and people is not: each choice limits the others. General solvers can do it, but you first have to turn your schedule into their variables and equations, and turn the answer back. hidori's job is to take a schedule as it is, and to explain the result.

## A solver, not a model that guesses

Rules have to hold every time, so hidori searches for a plan and checks it. Learning comes later and only ranks plans that are already valid, such as noticing that a team keeps moving meetings away from Monday mornings.

## How it fits together

1. **Your app, or [pora](https://pora.igan.dev),** works out the slots, with time zones, repeats and existing bookings.
2. **hidori** gets the slots as plain numbers, with the resources, rules and preferences, and returns a plan.
3. **Your app** shows it, and saves it if people agree.

hidori doesn't need pora, and pora doesn't need hidori.

## Where it runs

On servers: Node first, then Bun. The solver is Rust, installed from npm as a prebuilt native addon, with no separate service to run. A browser build isn't planned. An app can solve on its server and send the plan to the page.

## One solver, two packages

- **Solver:** a plain Rust library that knows nothing about Node.
- **Node package:** a thin binding over the solver, with the TypeScript API. Published first, as `hidori` on npm. Installing it doesn't need Rust.
- **Rust crate:** the same solver on crates.io, later, once its API has settled. If hidori ends up on top of an existing solver, there may be no crate.

## Order

1. **Test:** 50 events, 10 rooms and a few rules, solved by a small search of our own and by existing solvers, including OR-Tools CP-SAT and SolverForge. This compares quality, speed and how much code each one takes.
2. **Decide:** if an existing solver does the job, hidori becomes a scheduling API on top of it and not a new solver.
3. **Core:** assignments, rules, preferences and reasons.
4. **Node package:** the TypeScript API, with binaries for the common platforms. The first experimental release.
5. **Replanning:** pins, and as few moves as possible.
6. **pora connection:** slots from pora, and a plan saved through its previews.
7. **Learned preferences.**
8. **Rust crate**, if the solver is our own.

## Cases it has to get right

- A problem with no solution, with a reason that a person can act on.
- One impossible event among many: the rest still get a plan.
- Two rules that contradict each other.
- Someone falls ill on the day: only what has to move is moved.
- The same problem, seed and step limit give the same plan on every platform.
- A long solve doesn't block Node, and can be cancelled.

## What it won't be

- A general optimization library. Routes, packing and budgets have good solvers already.
- A calendar. It has no dates, time zones or repeats of its own.
- A decision maker. It proposes a plan, and your app decides what to do with it.
