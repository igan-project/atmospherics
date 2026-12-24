# Hosting plan: everything on Cloudflare Workers

Every igan site moves to Cloudflare Workers, and nothing stays on GitHub Pages. The URLs stay the
same, including every report link from the last 30 days already posted on a pull request.

## Now

| URL | Served by | Published by |
| --- | --- | --- |
| `igan.dev` | Nothing: the registrar's parking address | — |
| `yuga.igan.dev` | Nothing yet | — |
| `vitest.igan.dev/` | GitHub Pages, `igan-project/igan-project.github.io` (`main`, CNAME `vitest.igan.dev`) | Hand-written `index.html` |
| `vitest.igan.dev/yuga/` | GitHub Pages, `igan-project/yuga` (`gh-pages`) | CircleCI `deploy-reports` (`.circleci/deploy-reports.sh`) pushes each commit's reports to `/<sha>/`, a redirect page at `/<short sha>/`, main's at the root, and removes reports older than 30 days |
| `vitest.igan.dev/vitest-report/` | GitHub Pages, `igan-project/vitest-report` (`gh-pages`) | CircleCI `pages` pushes main's report |

`igan.dev`'s DNS is at the registrar (Namecheap's BasicDNS). It holds the `vitest` CNAME and the
email forwarding: the MX records `eforward*.registrar-servers.com` and their SPF record.

## Target

| URL | Worker | What it serves |
| --- | --- | --- |
| `igan.dev` | `igan-dev` | `sites/igan.dev`, static files (`sites/igan.dev/wrangler.jsonc`) |
| `yuga.igan.dev` | `yuga-docs` | `sites/yuga`, static files (`sites/yuga/wrangler.jsonc`) |
| `pora.igan.dev` | `pora-docs` | `sites/pora`, static files (`sites/pora/wrangler.jsonc`) |
| `vitest.igan.dev` | `igan-reports` | `sites/vitest.igan.dev`: its front page as static files (`sites/vitest.igan.dev/wrangler.jsonc`), and every report from an R2 bucket |

Every Worker is in this repository and deployed by Workers Builds (Cloudflare's Git integration), so
every Worker deploys the same way:

| Field | Value |
| --- | --- |
| Build command | `pnpm --filter <site> build` |
| Deploy command | `pnpm --filter <site> run deploy` (`wrangler deploy`) |
| Preview command (non-production branches) | `cd sites/<site> && npx wrangler preview` |
| Root directory | The repository's root |

Every other branch's build is a [Worker Preview](https://developers.cloudflare.com/workers/previews/):
`wrangler preview` deploys it at a URL named after its branch, and Workers Builds comments its
URLs on the pull request. The Preview command calls `npx wrangler preview` itself: behind a `pnpm` script, the comment
had no URLs.
The custom domains are in each `wrangler.jsonc` (`routes`), with previews under them:

| Site | Preview of a branch |
| --- | --- |
| `yuga.igan.dev` | `<branch>.yuga.igan.dev` |
| `pora.igan.dev` | `<branch>.pora.igan.dev` |
| `vitest.igan.dev` | `<branch>.vitest.igan.dev` |
| `igan.dev` | `<branch>.preview.igan.dev` (a host of its own: a wildcard over `igan.dev` would sit beside `yuga.` and `vitest.`) |

Cloudflare makes each wildcard DNS record and certificate with the first preview. The previews are
on `<branch>-<name>.<subdomain>.workers.dev` as well. Each `wrangler.jsonc` has a `previews` block, which Worker Previews need even when empty:
a preview doesn't inherit production's bindings, so `igan-reports` names its R2 bucket there again.
In Cloudflare, each Worker needs **Settings → Build → Branch control → Enable Preview Builds**.

### Reports on R2

A Worker's static files are replaced as a whole set on each deploy, while the reports build up one
commit at a time from other repositories. They go in an R2 bucket instead, `igan-reports`:

```text
<package>/<sha>/…      one commit's reports (yuga/0ec29da…/index.html)
<package>/latest       the sha of main's latest reports
```

The `igan-reports` Worker (`sites/vitest.igan.dev/worker/index.ts`) maps the URLs onto the bucket:

- `/yuga/<sha>/…` → `yuga/<sha>/…`
- `/yuga/<short sha>/…` → a real redirect to the full sha. The Worker lists `yuga/<short sha>` to find
  it, so the redirect pages are gone.
- `/yuga/…` → `yuga/<latest>/…`, and the same for every other package.
- Anything with a static file → that file. That covers the front page, which replaces
  `igan-project.github.io`'s and links every package's reports (one entry per package in
  `src/pages/index.astro`), and vitest-report's docs at `/docs/` and its API reference at `/reference/` (Starlight).
  Static files are served before the Worker runs, so neither is ever read as a package.
- Anything else → the site's 404 page.

The Worker also runs a daily cron. It removes every commit whose `meta.json` date is older than 30
days, the same rule `deploy-reports.sh` had, but never a package's latest.

CI uploads with `scripts/upload-reports.sh`: `curl --aws-sigv4` against R2's S3 API, copied into each
package's `.circleci/`. The deploy jobs keep installing no packages and running no project code, which
is why `deploy-reports` is a job of its own. Because a commit is written under its own sha, publishing
is no longer a push to a shared branch: the race, the rebuild-on-top and the retry loop go away. Main
writes its files first and `latest` last, so a reader never sees half a report.

The credentials are an R2 API token that can only read and write the `igan-reports` bucket. They go
in a CircleCI context, `igan-reports`, which replaces the write-access deploy keys, since those can
write to the whole repository. CircleCI doesn't pass contexts to forked pull requests, so
`fork-reports.yaml`'s maintainer approval still works the same.

## Steps

`vitest.igan.dev` is down from step 1 until step 4: its CNAME wasn't carried over to Cloudflare, and
it isn't put back.

1. **Move `igan.dev`'s DNS to Cloudflare.** Done. A Worker's custom domain needs its zone on
   Cloudflare.
   - **Email:** Namecheap's email forwarding only worked with Namecheap's DNS. Cloudflare Email
     Routing takes over the same addresses.
2. **Deploy `yuga-docs` and `igan-dev`** (in Cloudflare). Create each Worker from
   `igan-project/atmospherics` with the fields above, then add the custom domains `yuga.igan.dev` and
   `igan.dev`.
3. **R2** (in Cloudflare):
   - Turn R2 on and create the `igan-reports` bucket.
   - Create an R2 API token with Object Read & Write on that bucket only. Its S3 credentials (account
     ID, access key ID, secret) go into a CircleCI context named `igan-reports`, as `R2_ACCOUNT_ID`,
     `R2_ACCESS_KEY_ID` and `R2_SECRET_ACCESS_KEY`.
   - Run `sites/vitest.igan.dev/scripts/backfill-reports.sh` once with those three variables set. It
     copies the `gh-pages` branches of yuga and vitest-report into the bucket, so the last 30 days of
     links work again.
4. **Deploy `igan-reports`** with the same fields as the others and the custom domain
   `vitest.igan.dev`. Then merge the CI pull requests in yuga and vitest-report, so new commits
   upload to R2.
5. **Remove GitHub Pages:**
   - Turn off Pages in yuga, vitest-report and igan-project.github.io.
   - Delete both `gh-pages` branches and archive `igan-project.github.io`.
   - Remove the deploy keys: from the repositories (Settings → Deploy keys) and from CircleCI (Project
     Settings → SSH Keys).

## Cost

Free at this size:

- Workers' free plan covers 100,000 requests a day, and requests for static files aren't counted.
- R2's free tier covers 10 GB stored and a million writes a month.
