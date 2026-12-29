// NOTE: The sitemap's `lastmod`: when a page's file was last committed. Search engines stop trusting
// dates that are wrong, so a page whose date isn't known has none.
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const git = (...args: string[]) =>
  execFileSync("git", args, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], timeout: 60_000 }).trim();

let complete: boolean | null = null;

/** Whether git has the full history. A shallow clone (CI's) dates every file by its one commit, so the rest is fetched. */
const hasHistory = () => {
  try {
    if (git("rev-parse", "--is-shallow-repository") === "true") git("fetch", "--unshallow", "--filter=blob:none");

    return git("rev-parse", "--is-shallow-repository") === "false";
  } catch {
    return false;
  }
};

/** The ISO date of the last commit to the page at `url`, or null when there is none to give. */
export const lastModified = (url: string): string | null => {
  const path = new URL(url).pathname.replace(/^\/|\/$/g, "");
  const file = [
    ...(path ? ["md", "mdx"].flatMap((type) => [`src/content/docs/${path}.${type}`, `src/content/docs/${path}/index.${type}`]) : []),
    `src/pages/${path || "index"}.astro`,
  ].find((candidate) => existsSync(new URL(`../${candidate}`, import.meta.url)));

  if (!file || !(complete ??= hasHistory())) return null;

  return git("log", "-1", "--format=%cI", "--", file) || null;
};
