import { defineCollection } from "astro:content";
import type { Loader } from "astro/loaders";
import { docsLoader } from "@astrojs/starlight/loaders";
import { docsSchema } from "@astrojs/starlight/schema";
import { docsVersionsLoader } from "starlight-versions/loader";
import versions from "../versions.json";

const repository = "https://github.com/igan-project/yuga";
// NOTE: The library moved into `packages/yugajs`; the root path is tried after it so the build works
// on either side of that move.
const changelogs = [
  "https://raw.githubusercontent.com/igan-project/yuga/main/packages/yugajs/CHANGELOG.md",
  "https://raw.githubusercontent.com/igan-project/yuga/main/CHANGELOG.md",
];

/**
 * yuga's changelog as a docs page (`/about/changelog/`), fetched from GitHub on every build so it's
 * written once, by Changesets in yuga's repository. A build that can't fetch it fails rather than
 * publishing an empty page.
 *
 * NOTE: The changelog is shaped for GitHub: its `# yugajs` title goes (the page has its own), and the
 * commit each entry starts with (`- 635da83: …`) becomes a link to it.
 */
const changelogLoader = (): Loader => ({
  name: "yuga-changelog",
  load: async ({ store, parseData, renderMarkdown, generateDigest }) => {
    let response: Response | null = null;

    for (const changelog of changelogs) {
      response = await fetch(changelog);

      if (response.ok) break;
    }

    if (!response?.ok) throw new Error(`Fetching yuga's changelog failed: ${response?.status} ${changelogs.join(", ")}`);

    const body = (await response.text())
      .replace(/^# .*\n+/, "")
      .replace(/^- ([0-9a-f]{7,40}): /gm, (_, sha: string) => `- [\`${sha}\`](${repository}/commit/${sha}) `);
    const id = "about/changelog";
    const data = await parseData({
      id,
      data: {
        title: "Changelog",
        description: "Every yugajs release and what changed in it, from the changelog in yuga's repository.",
        // NOTE: Changesets writes the changelog, so the page has no edit link.
        editUrl: false,
      },
    });

    // NOTE: Starlight reads every page's path in the docs folder (its own virtual pages get one too,
    // see `StarlightPage`). The file doesn't exist; it only places the page.
    const filePath = `src/content/docs/${id}.md`;

    store.set({ id, data, body, filePath, digest: generateDigest(body), rendered: await renderMarkdown(body) });
  },
});

/** Starlight's docs, with the changelog added. */
const docsWithChangelog = (): Loader => {
  const docs = docsLoader();
  const extra = changelogLoader();

  return {
    name: "yuga-docs",
    load: async (context) => {
      await docs.load(context);
      await extra.load(context);
    },
  };
};

export const collections = {
  // NOTE: The older versions' sidebars (`content/versions/`), written by `scripts/cut-version.ts`.
  ...(versions.archived.length > 0 && { versions: defineCollection({ loader: docsVersionsLoader() }) }),
  docs: defineCollection({ loader: docsWithChangelog(), schema: docsSchema() }),
};
