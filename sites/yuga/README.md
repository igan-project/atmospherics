# yuga.igan.dev

The docs of [yugajs](https://github.com/igan-project/yuga), built with Astro and Starlight.

```sh
pnpm dev     # the site, without search
pnpm check   # type-checks the pages and their TypeScript examples
pnpm build   # the built site, in dist/
```

## Versions

One version per minor release (0.4, 0.5), not per patch.

- The latest release is at the site's root: `src/content/docs/`.
- An older minor is under its number (`/0.4/`): its pages in `src/content/docs/0.4/`, its sidebar in
  `src/content/versions/0.4.json`. They stay as they were at that release.
- `versions.json` lists them.

[starlight-versions](https://starlight-versions.vercel.app) makes the copies and keeps their sidebars and
search apart. Around it, this site has its own version picker and notice (they go to a page only when it
exists), canonical links to the latest page, and a sitemap and `llms*.txt` of the latest only.

### Cutting a version at release

On the branch with the new release's docs, when the release is out:

```sh
pnpm cut 0.5        # or `pnpm cut 0.5 <git ref>`
```

It copies the docs as they are at `origin/main` (still the old release) to the old minor's folder, pins that
release's yugajs as `yugajs-<minor>` so the old examples keep being checked against it, and makes 0.5 the
latest. Then:

- set the `yugajs` dependency to the new release;
- add pages that were renamed or merged to `moved` in `versions.json` (old id to new id), so the picker and
  the canonical links follow them;
- for a page that moved, add its old address to `renamed` or `moved` in `astro.config.mjs`: the build writes
  them to `dist/_redirects` (real 301s), with `/<old minor>` to its install page for each archived version;
- run `pnpm check && pnpm build`.

The copied install commands name the old minor (`yugajs@0.4`). Only pages, their sidebar and their images are copied. Components, the home page, the playground and the
changelog are not versioned: the home page and the playground run the latest yugajs, and the changelog
lists every release.
