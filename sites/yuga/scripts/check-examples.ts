/*
 * Type-checks the TypeScript examples in the docs against the installed yugajs, so a change to its
 * API fails the build instead of leaving the docs wrong.
 *
 * Every ```ts block becomes a module of its own. The imports of all blocks on a page are added to
 * each block of that page (and `yuga` from yugajs when no block imports it), so a page imports an
 * extension once, like an app does. A block marked ```ts nocheck is skipped (polyfill imports,
 * Day.js code).
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";

const root = join(import.meta.dirname, "..");
const docs = join(root, "src/content/docs");
const out = join(root, ".examples");

const pages = (directory: string): string[] =>
  readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);

    if (entry.isDirectory()) return entry.name === "reference" ? [] : pages(path);
    return /\.mdx?$/.test(entry.name) ? [path] : [];
  });

const imports = /^import .*;$/gm;

rmSync(out, { recursive: true, force: true });
mkdirSync(out);

let count = 0;

for (const page of pages(docs)) {
  const blocks = [...readFileSync(page, "utf8").matchAll(/^```ts( nocheck)?\n([\s\S]*?)^```$/gm)]
    .filter(([, nocheck]) => !nocheck)
    .map(([, , code]) => code!);
  const shared = new Set(blocks.flatMap((code) => code.match(imports) ?? []));

  if (![...shared].some((line) => /\byuga\b.*from "yugajs"/.test(line))) {
    shared.add('import { yuga } from "yugajs";');
  }

  const name = relative(docs, page).replace(/\W/g, "_");

  blocks.forEach((code, index) => {
    const body = code.replace(imports, "");

    writeFileSync(join(out, `${name}_${index}.ts`), `${[...shared].join("\n")}\n${body}\nexport {};\n`);
    count++;
  });
}

writeFileSync(
  join(out, "tsconfig.json"),
  JSON.stringify({
    compilerOptions: {
      target: "esnext",
      module: "nodenext",
      lib: ["esnext", "dom"],
      strict: true,
      noEmit: true,
      // NOTE: Examples show calls for their result, which is unused.
      noUnusedLocals: false,
      skipLibCheck: true,
    },
    include: ["*.ts"],
  })
);

try {
  execFileSync(join(root, "node_modules/.bin/tsc"), ["--project", join(out, "tsconfig.json")], {
    stdio: "inherit",
  });
  console.log(`${count} examples type-check against yugajs.`);
} catch {
  process.exitCode = 1;
}
