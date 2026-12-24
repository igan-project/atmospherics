/*
 * The docs' versions, from `versions.json`: the latest release at the site's root, and older minors in
 * `content/docs/<minor>/` (see README.md). starlight-versions copies and lists them; this says which page
 * of one version is which page of another.
 */
import { getCollection } from "astro:content";
import versions from "../versions.json";

export const current: string = versions.current;
export const archived: string[] = versions.archived;
export const all = [current, ...archived];

const moved: Record<string, string> = versions.moved;
const start = "start/install";

/** The version a page belongs to, and its id without the version. */
export function split(id: string): { version: string; page: string } {
  const version = archived.find((minor) => id === minor || id.startsWith(`${minor}/`));

  return version ? { version, page: id.slice(version.length + 1) } : { version: current, page: id };
}

export const path = (id: string) => (id === "" || id === "index" ? "/" : `/${id}/`);

let ids: Set<string> | undefined;

/** The same page in the `target` version, or `null` when that version doesn't have it. */
export async function counterpart(id: string, target: string): Promise<string | null> {
  ids ??= new Set((await getCollection("docs")).map((entry) => entry.id));

  const { version, page } = split(id);
  const newer = all.indexOf(target) < all.indexOf(version);
  // NOTE: `moved` maps a page's old id to its new one. Going back, several old pages can lead to a new one.
  const names = newer
    ? [moved[page] ?? page, page]
    : [page, ...Object.keys(moved).filter((old) => moved[old] === page)];

  for (const name of names) {
    const candidate = target === current ? name : `${target}/${name}`;

    if (ids.has(candidate)) return path(candidate);
  }

  return null;
}

/** Where the version picker goes: the same page, or the version's start page. */
export async function sameOrStart(id: string, target: string): Promise<string> {
  return (await counterpart(id, target)) ?? path(target === current ? start : `${target}/${start}`);
}
