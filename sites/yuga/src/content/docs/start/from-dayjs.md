---
title: Migrate from Day.js
description: Run the codemod, make one configured module, map Day.js plugins to yuga's addons, and know the few intentional differences.
---

yuga is a modern API drawing on Day.js, Luxon and date-fns. It keeps the names, formats and units of Day.js's core and of the plugins most apps load. Core is only the engine, so Day.js's core API is a set of addons that you install once, in one module. For most code, migrating is swapping the import and calling `yuga` where the code called `dayjs`; the methods, formats and units are the same:

```ts nocheck del={1,4} ins={2,5}
import dayjs from "dayjs";
import { yuga } from "./yuga";

dayjs().add(1, "month").format("D MMMM YYYY");
yuga().add(1, "month").format("D MMMM YYYY");
```

`./yuga` is the one module that holds your setup, replacing the `dayjs.extend(...)` calls: see [One module](#one-module). Types are renamed the same way: an instance is a `Yuga`, where Day.js has `Dayjs`. Import it from your module (`import type { Yuga } from "./yuga"`): the `Yuga` type of `yugajs` is a core instance, without your addons' methods.

Every Day.js core API is implemented and tested against Day.js. Differences are only in edge cases where yuga follows Moment.js or Temporal instead of a Day.js quirk; they're listed [below](#intentional-differences).

## Before you start

- yuga needs `Temporal`. Check the [requirements](/start/install/#requirements) for the runtimes you support.
- yuga is ESM only.
- Locale files go away: delete the `dayjs/locale/*` imports, `yuga().locale("fr")` works without them once the `locales` addon is installed (`format` installs it).
- Strings that only `Date.parse` reads, such as `2024/05/15` and `May 15, 2024`, are invalid in core. Install `lenientParse` for them, see [the addons Day.js's core needs](#the-addons-dayjss-core-needs).

## The codemod

yuga's repository has a codemod that does the mechanical part: it rewrites the imports, the plugin setup and the types, and leaves a `// TODO(yuga): ...` comment where yuga behaves differently, for you to review. It is the `@yugajs/codemod` package:

```sh
npx @yugajs/codemod ../my-app/src --dry   # shows what would change, writes nothing
npx @yugajs/codemod ../my-app/src
```

1. Commit your project first: files are rewritten in place. `--dry` writes nothing and shows the changes.
2. Run it on the folders or files of your code (`.js .jsx .ts .tsx .mjs .cjs .mts .cts`, not `node_modules`). `--module <path>` (`-m`) chooses where the configured module is written. Without it, the module is `yuga.ts` next to the first `dayjs.extend` call (or `yuga.js` when that file is JavaScript).
3. Read the summary and the `TODO(yuga)` comments, and fix what they flag. The codemod flags what a static pattern can find: Day.js behavior that yuga changed (`dayjs.duration("-P1D")`, `weeks()`, `localeData().longDateFormat(...)`, `updateLocale(...)`), Day.js's internals (`.$d`, `.$L`, `.$utils`), `dayjs(10n)` (a BigInt needs the `inputs` addon), and `require("dayjs")` (yuga is ESM only).
4. Run your formatter (new import lines are in recast's style), then your type check and your tests.
5. Remove `dayjs` and add `yugajs` in your `package.json` yourself: the codemod doesn't touch it.

Running it again changes nothing: a comment is added once.

### The addons Day.js's core needs

Day.js has these in core. yuga has them as addons, and the codemod installs all of them for a Day.js project:

| Day.js core | yuga addon |
| --- | --- |
| `startOf`, `endOf`, `isBefore`, `isAfter`, `isSame` | [`bounds`](/reference/addons/bounds/) (with `isSameOrBefore`, `isSameOrAfter`) |
| `diff` | [`diff`](/reference/addons/diff/) |
| `format` | [`format`](/reference/addons/format/) (installs `locales`) |
| `locale`, `instance.locale()`, `yuga.locales` | [`locales`](/reference/addons/locales/) |
| `set`, `hour(5)`, `utcOffset(offset, keepLocalTime?)` | [`setters`](/reference/addons/setters/) (`utcOffset()` without an argument is core) |
| `unix()` | [`conversions`](/reference/addons/conversions/) (with `toInstant()` and `toPlainDate()`). `dayjs.unix(seconds)` is core |
| `get` | [`get`](/reference/addons/get/) |
| `toString` with the zone's name, `toUTCString`, `offsetName` | [`zone-names`](/reference/addons/zone-names/) |
| `2024/05/15`, `20240515`, `May 15, 2024` | [`lenient-parse`](/reference/addons/lenient-parse/) |
| RFC 2822 strings | [`rfc2822`](/reference/addons/rfc2822/) |

### One module

Day.js's `dayjs.extend(...)` changes one global `dayjs`. yuga has no global state, `base.with(addons)` makes a new `yuga`, so the codemod writes the setup as one configured module and every file imports it. For this Day.js code:

```ts nocheck
import dayjs from "dayjs";
import duration from "dayjs/plugin/duration";
import objectSupport from "dayjs/plugin/objectSupport";
import relativeTime from "dayjs/plugin/relativeTime";

dayjs.extend(duration);
dayjs.extend(objectSupport);
dayjs.extend(relativeTime);
```

it generates

```ts nocheck
// src/yuga.ts
import { yuga as base } from "yugajs";
import {
  bounds,
  conversions,
  diff,
  duration,
  format,
  get,
  inputs,
  lenientParse,
  relativeTime,
  rfc2822,
  setters,
  zoneNames,
} from "yugajs/addons";

export const yuga = base.with(
  diff,
  bounds,
  conversions,
  format,
  get,
  lenientParse,
  rfc2822,
  setters,
  zoneNames,
  duration,
  inputs,
  relativeTime
);
export type Yuga = ReturnType<typeof yuga>;
```

- Every project that uses Day.js gets the addons of Day.js's core first (`diff`, `bounds`, `conversions`, `format`, `get`, `lenientParse`, `rfc2822`, `setters`, `zoneNames`), even with no `extend`. `format` installs `locales`, so a locale switched by a tag needs nothing more.
- The `extend` calls of every file become the module after them, in order, with each addon once. Day.js's `arraySupport`, `bigIntSupport` and `objectSupport` plugins are one addon, `inputs`. The `extend` calls are removed.
- Every `dayjs` import and `require` in every file is rewritten to import `yuga` from the module, with the right relative path for each file. `Dayjs` becomes the module's `Yuga`, and the other types come from `yugajs`.
- An `extend` in a block (a condition, a function), after a braceless `if`, in a loop or a `case` becomes unconditional in the module, with a warning and a TODO where it was.
- A plugin with a config (`relativeTime` with options) gets its own `with`, as a tuple: `.with([relativeTime, { thresholds: [] }])`. If two files give the same plugin different configs, the first one wins as in Day.js, and the other is kept as a `// TODO(yuga):` in the module.
- A plugin that isn't an official one (your own, or from npm) can't be moved: the module has a TODO for it.
- The module is ESM, even in a CommonJS project, since yugajs is ESM only: a `require` file gets `require("./yuga.js")`, which needs Node.js 22.12 or later.

### A module that already exists

- With no Day.js use in the files, no module is written.
- A module the codemod wrote on an earlier run (it carries a header comment) gets the addons it lacks added to its `with(...)`, with their imports. Its line endings and byte order mark are kept, and a run that changes nothing leaves the file alone.
- A hand-written module is left untouched, and so is one the codemod can't edit safely: an addon's name already used for something else in the file, a spread or a computed entry in `with`, mixed line endings, or a file it can't parse. The converted files still import it, so the run prints which addons the code needs and the module lacks, with the `.with(...)` to add, and exits with status 1. Add them yourself and run your type check.

Without the codemod, do the same by hand: make the module with the addons your code uses, and import it where you imported `dayjs`. A call to a method whose addon isn't installed is a type error, so TypeScript shows what is missing. Export the instance's type from the module too, for your own signatures:

```ts nocheck
export type Yuga = ReturnType<typeof yuga>;
```

```ts nocheck
// src/yuga.ts
import { yuga as base } from "yugajs";
import { bounds, customParseFormat, format, minMax } from "yugajs/addons";

export const yuga = base.with(bounds, customParseFormat, format, minMax);
```

## Plugins

Several Day.js plugins are part of yuga's core or of the addons above. The others map to an [addon](/start/addons/) under the same name, imported from `yugajs/addons` and installed with `with`. The order they're installed in never changes a result.

| Day.js plugin | yuga |
| --- | --- |
| `utc`, `timezone` | Core: `yuga.utc`, `yuga.tz`, `instance.tz`. `zoneNames` for `offsetName` and the zone's name in `toString` |
| `isSameOrBefore`, `isSameOrAfter` | `bounds` |
| `quarterOfYear` | Core: `quarter()`, the `Q` token |
| `isoWeek` (the unit), `weekOfYear` (`week()`) | `week()` is `weeks`, `startOf("isoWeek")` is `bounds` |
| `customParseFormat` | `customParseFormat` |
| `advancedFormat` | `advancedFormat` (`Q`, `Do` are core) |
| `localizedFormat` | `localizedFormat` |
| `relativeTime` | `relativeTime` |
| `calendar` | `calendar` |
| `isBetween` | `isBetween` |
| `isToday`, `isTomorrow`, `isYesterday` | `isToday`, all three |
| `isLeapYear` | `isLeapYear` |
| `dayOfYear` | `dayOfYear` |
| `weekday`, `weekYear`, `isoWeek` (the rest), `isoWeeksInYear` | `weeks`, which also has the ISO `week()` |
| `arraySupport`, `bigIntSupport`, `objectSupport` | `inputs`, one addon for all three |
| `toArray`, `toObject` | `toArray`, `toObject` |
| `pluralGetSet` | Removed: use the singular methods, `minute()` for `minutes()` |
| `buddhistEra` | `buddhistEra` |
| `preParsePostFormat` | `preParsePostFormat` |
| `duration` | `duration` |
| `minMax` | `minMax` |
| `localeData`, `updateLocale` | `localeData` |
| `negativeYear` | Core |
| `badMutable`, `devHelper`, `isMoment` | None: the codemod leaves them with a `TODO(yuga)` |

```ts
import { yuga as base } from "yugajs";
import { customParseFormat, minMax } from "yugajs/addons";

const yuga = base.with(customParseFormat, minMax);

yuga("15/05/2024", "DD/MM/YYYY").format("YYYY-MM-DD"); // "2024-05-15"
yuga.min("2024-05-15", "2024-01-01")?.format("YYYY-MM-DD"); // "2024-01-01"
```

Some addons add to instances and some add to `yuga` itself, and all of them are installed the same way. Each import is the addon's name in camel case: Day.js's `customParseFormat` is `customParseFormat`.

Your own Day.js plugins won't run unchanged: they reach into Day.js's internals (`$d`, `$utils`), which yuga doesn't have. Port them to an addon with `defineAddon`, see [Write an addon](/guides/write-an-addon/): yuga's internals are on `yuga.$`, and porting a plugin usually means registering a format token or a parse handler there.

## Intentional differences

The ones you're most likely to meet:

- `toString()` is the local string in the instance's time zone. Day.js's is `toUTCString()`. Without `zoneNames` it has the numeric offset (`GMT+0200`) where the zone's name is.
- Years `0000`–`0099` stay as written. Day.js reads them as 1900–1999.
- The literal text of a parsing format has to match. Day.js skips separators that don't.
- Lowercase `q` in a format is a quarter. In Day.js core it's milliseconds.
- `diff` with an invalid instance is `NaN` in every unit. Day.js gives `0` for months, quarters and years.
- In the hour repeated when clocks go back, `startOf` and the setters keep the instance's offset, the same as Moment.js and Temporal.
- `yuga.tz.default(zone)` returns a new factory, whose time zone applies to every new instance, not just `yuga.tz`. The codemod writes it with a TODO to use the factory it returns.
- `yuga.locale("fr")` returns a new factory too, it sets nothing. A locale object is defined with `yuga.define({ locales })`, and `date.locale()` takes a name only. The codemod rewrites `dayjs.locale(name, object)` to `yuga.define`.
- The system's time zone is read once. A change of `process.env.TZ` at runtime isn't followed, where Day.js follows it.
- `isToday()` and its siblings compare with today in the instance's time zone, not the system's.
- Month and weekday names come from `Intl`, not Day.js's locale files.
- `Do` has English suffixes only: a language has no ordinals until you [define them](/guides/locales/#ordinals-do). Day.js writes `1er mars` in French and `1. März` in German from its locale files.
- `duration.format()` prints `0` for a missing part where Day.js prints "undefined".
- Input of the declared types doesn't throw. Where Day.js throws, as `toISOString()` of an invalid date or an unknown time zone does, yuga gives an invalid instance, `NaN`, `"Invalid Date"` or `null`.

The [Day.js parity](/about/dayjs-parity/) document has every API, its status and all 41 differences, each tested against Day.js.

## From Moment.js

Day.js's API is Moment.js's, so the same steps apply. Where Day.js and Moment.js disagree, yuga mostly sides with Moment.js: `toISOString(true)` keeps the offset, `utcOffset("+05")` is `+05:00`, and changes of clocks keep the offset Moment.js keeps.

Some Moment.js APIs and plugins that Day.js doesn't have are addons in yuga:

| Moment.js | yuga |
| --- | --- |
| `isDST()` | `isDST` |
| `moment.parseZone()` | `parseZone` |
| `moment-round`'s `round`, `floor`, `ceil` | `round` |
| `moment-duration-format`'s `duration.format()` | `durationFormat` |
