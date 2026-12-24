---
title: big-int-support
description: BigInt milliseconds as parsables, Day.js's bigIntSupport plugin.
slug: 0.4/reference/extensions/big-int-support
---

Imported from `yugajs/extension/big-int-support`. Replaces Day.js's `bigIntSupport` plugin.

```ts
import { bigIntSupport } from "yugajs/extension/big-int-support";

yuga.extend(bigIntSupport);

yuga(1715767200000n).toISOString(); // "2024-05-15T10:00:00.000Z"
```

## Adds

A BigInt parsable: milliseconds since the epoch. A value out of range is invalid.

Without the extension a BigInt is invalid. `yuga.unix(1715767200n)`, in seconds, works without it.
