---
title: "@igan/vitest-report/size"
description: The bundle size analyzer behind vitest-report size, as functions.
---

Imported from `@igan/vitest-report/size`.

The analyzer behind [`vitest-report size`](/docs/cli/), for scripts that build `sizes.json` themselves:

```ts
import { writeFile } from "node:fs/promises";
import { analyzeFile } from "@igan/vitest-report/size";

const sizes = await analyzeFile("dist/index.js", { fold: ["tokens", "en"] });

sizes.total; // minified bytes
sizes.brotli; // bytes after brotli
await writeFile("vitest-report/sizes.json", JSON.stringify(sizes));
```

## analyzeFile

```ts
function analyzeFile(bundlePath: string, options?: SizeOptions & { map?: string }): Promise<SizesReport>;
```

Reads a bundle and its source map and analyzes them with [`analyzeBundle`](#analyzebundle). The map is found through the bundle's `sourceMappingURL` comment or at `<bundle>.map`, or given as `map`. It must include `sourcesContent`.

## analyzeBundle

```ts
function analyzeBundle(code: string, map: SourceMap, options?: SizeOptions & { bundle?: string }): SizesReport;
```

Attributes every byte of `code` to a source file and declaration. The bytes add up to the bundle's UTF-8 size exactly; bytes without a mapping go to `(bundler output)`. `bundle` is the file name written in the report.

```ts
import { readFileSync } from "node:fs";
import { analyzeBundle } from "@igan/vitest-report/size";

const code = readFileSync("dist/index.js", "utf8");
const map = JSON.parse(readFileSync("dist/index.js.map", "utf8"));

const [file, items] = analyzeBundle(code, map, { bundle: "index.js" }).files[0]!;

file; // the largest source file
items[0]; // its largest declaration, as [label, bytes]
```

The result is a [`SizesReport`](/reference/#sizesreport).

### SizeOptions

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `foldObjects` | `boolean` | `true` | Fold the data members of object literals (`const table = { a: 1, b: 2 }`) into the object's own item. Methods, arrow functions and class members keep their own items. |
| `fold` | `(string \| RegExp)[]` | `[]` | Declarations whose members fold into the declaration's own item, e.g. `["en"]` for a table built by assignment (`en.months = …`). A regular expression folds every label it matches into the label's first segment. |

### SourceMap

```ts
interface SourceMap {
  sources: (string | null)[];
  sourcesContent?: (string | null)[];
  sourceRoot?: string;
  mappings: string;
}
```

A version 3 source map: the fields the analyzer reads. Without `sourcesContent` the declarations can't be found.
