/*
 * Cuts a docs version at a release: `pnpm cut <new minor> [git ref]`, e.g. `pnpm cut 0.5`.
 *
 * The docs of the latest release so far, as they are at `ref` (default `origin/main`), become
 * `src/content/docs/<old minor>/` and `src/content/versions/<old minor>.json` (the sidebar), their examples
 * keep being checked against that minor's yugajs, and `<new minor>` becomes the latest (see README.md).
 */
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const [next, ref = "origin/main"] = process.argv.slice(2);
const root = join(import.meta.dirname, "..");
const run = (command: string, args: string[], cwd = root) =>
  execFileSync(command, args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
const read = (file: string) => JSON.parse(readFileSync(file, "utf8"));
const write = (file: string, data: unknown) => writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`);

if (!/^\d+\.\d+$/.test(next ?? "")) throw new Error("Usage: pnpm cut <new minor, e.g. 0.5> [git ref]");

const here = read(join(root, "versions.json"));
const temporary = mkdtempSync(join(tmpdir(), "yuga-docs-"));

try {
  run("git", ["worktree", "add", "--detach", temporary, ref]);

  const site = join(temporary, "sites/yuga");
  const there = read(join(site, "versions.json"));
  const old: string = there.current;

  if (old === next) throw new Error(`${ref}'s latest docs are already ${next}.`);
  if (existsSync(join(root, "src/content/docs", old))) throw new Error(`src/content/docs/${old} exists already.`);

  const manifest = read(join(site, "package.json"));
  const spec: string = manifest.dependencies.yugajs;
  const yugajs = /^\d+\.\d+\.\d+$/.test(spec) ? spec : null;

  if (!yugajs?.startsWith(`${old}.`)) throw new Error(`${ref} builds with yugajs ${spec}, not a ${old} release.`);

  console.log(`Copying ${ref}'s docs as ${old}...`);
  run("pnpm", ["install", "--frozen-lockfile"], temporary);
  write(join(site, "versions.json"), { ...there, current: next, archived: [old, ...there.archived] });

  // NOTE: The plugin copies the docs as the build starts. The build itself may then fail, on the sidebar's
  // pages that aren't versioned, which are added to the copy's list below.
  try {
    run("pnpm", ["exec", "astro", "build"], site);
  } catch (error) {
    if (!existsSync(join(site, "src/content/versions", `${old}.json`))) throw error;
  }

  const sidebar = join(site, "src/content/versions", `${old}.json`);
  const config = read(sidebar);

  write(sidebar, { ...config, excluded: [...new Set([...config.excluded, ...there.unversioned])].sort() });
  cpSync(join(site, "src/content/docs", old), join(root, "src/content/docs", old), { recursive: true });
  cpSync(sidebar, join(root, "src/content/versions", `${old}.json`), { recursive: true });
  // NOTE: The copied install commands would install the latest release: they name the old minor.
  for (const file of readdirSync(join(root, "src/content/docs", old), { recursive: true, encoding: "utf8" })) {
    if (!/\.mdx?$/.test(file)) continue;

    const page = join(root, "src/content/docs", old, file);
    const install = /\b((?:pnpm|yarn|bun) add|npm (?:install|i)) yugajs(?![\w@/-])/g;

    writeFileSync(page, readFileSync(page, "utf8").replace(install, `$1 yugajs@${old}`));
  }

  write(join(root, "versions.json"), { ...here, current: next, archived: [old, ...there.archived] });
  run("pnpm", ["add", "--save-dev", "--save-exact", `yugajs-${old}@npm:yugajs@${yugajs}`]);
  console.log(`${old} is archived with yugajs ${yugajs}, and ${next} is the latest.`);
} finally {
  run("git", ["worktree", "remove", "--force", temporary]);
  rmSync(temporary, { recursive: true, force: true });
}
