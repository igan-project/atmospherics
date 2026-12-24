---
title: hidori
description: "A scheduling solver in the making: it assigns events to times, rooms and people, and explains what it couldn't place."
template: splash
hero:
  tagline: Give it your events, rooms, people and rules. Get back a plan that keeps every rule. A scheduling solver, still being planned.
  actions:
    - text: Read the glossary
      link: /glossary/
    - text: See the plan
      link: /plan/
      variant: minimal
---

*Hidori* (日取り) is Japanese for choosing the date of an event.

**There is nothing to use yet.** The npm package is an empty placeholder. These pages settle the words and the design before the code.

## What it's for

- **Assigning events.** Interviews, classes, shifts and appointments: who, where and when, all at once.
- **Rules that hold.** No double bookings, rooms that are big enough, people only when they're free. A plan never breaks a rule to look better.
- **Reasons.** When something doesn't fit, it says which rules were in the way.
- **Changing plans.** When someone is ill, it repairs the plan and moves as little as it can.

It will be written in Rust, with a TypeScript API for Node and other server runtimes. It is planned to work on its own, or with [pora](https://pora.igan.dev), which knows which times are free.
