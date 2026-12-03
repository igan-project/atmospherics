# Hosting plan: everything on Cloudflare Workers

Every igan site moves to Cloudflare Workers, and nothing stays on GitHub Pages. The URLs stay the
same, including every report link already posted on a pull request.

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
| `vitest.igan.dev` | `igan-reports` | `sites/vitest.igan.dev`: its front page as static files (`sites/vitest.igan.dev/wrangler.jsonc`), and every report from an R2 bucket |

Every Worker is in this repository and deployed by Workers Builds (Cloudflare's Git integration), so
every Worker deploys the same way:

| Field | Value |
| --- | --- |
| Build command | `pnpm --filter <site> build` |
| Deploy command | `pnpm --filter <site> run deploy` (`wrangler deploy`) |
| Non-production branch deploy command | `pnpm --filter <site> run deploy:preview` (`wrangler versions upload`) |
| Root directory | The repository's root |

### Reports on R2

A Worker's static files are replaced as a whole set on each deploy, while the reports build up one
commit at a time from two other repositories. They go in an R2 bucket instead, `igan-reports`:

```text
commits/yuga/<sha>/…            one commit's reports
main/yuga/<sha>/…               main's latest reports, the latest one is never removed
main/yuga/latest                the sha main's latest reports are under
main/vitest-report/<sha>/…
main/vitest-report/latest
```

The `igan-reports` Worker (`sites/vitest.igan.dev`) maps the URLs onto the bucket:

- `/yuga/<sha>/…` → `commits/yuga/<sha>/…`
- `/yuga/<short sha>/` → a real redirect to the full sha. The Worker finds it by listing
  `commits/yuga/<short sha>`, so the redirect pages are gone.
- `/yuga/…` → `main/yuga/<latest>/…`, and the same for `/vitest-report/…`
- Anything else → its static files: the front page, which replaces `igan-project.github.io`'s. It's
  in igan's look, says what `@igan/vitest-report` is, and links every package's reports (one entry
  per package in `src/pages/index.astro`).

The Worker also runs a daily cron. It removes `commits/` folders whose `meta.json` date is older than
30 days, the same rule `deploy-reports.sh` has today, and every `main/<project>/<sha>/` except the
latest one.

CI uploads with `curl --aws-sigv4` against R2's S3 API. The deploy jobs keep installing no packages
and running no project code, which is why `deploy-reports` is a job of its own. Because a commit is
written under its own sha, publishing is no longer a push to a shared branch: the race, the
rebuild-on-top and the retry loop go away. Main writes its folder first and `latest` last, so a
reader never sees half a report.

The credentials are an R2 API token that can only read and write the `igan-reports` bucket. They go
in a CircleCI context, which replaces the write-access deploy keys, since those can write to the whole
repository. CircleCI doesn't pass contexts to forked pull requests, so `fork-reports.yaml`'s
maintainer approval still works the same.

## Steps

Each step leaves every URL working, and the last one removes GitHub Pages.

1. **Move `igan.dev`'s DNS to Cloudflare** (you, in Cloudflare and Namecheap). A Worker's custom
   domain needs its zone on Cloudflare; a CNAME at the registrar isn't enough. Add the `igan.dev`
   zone and check that the imported records include `vitest` → `igan-project.github.io`. Then switch
   the nameservers at Namecheap.
   - **Email:** Namecheap's email forwarding only works with Namecheap's DNS. Set up Cloudflare Email
     Routing for the same addresses before the switch, or mail to `@igan.dev` stops.
2. **Deploy `yuga-docs` and `igan-dev`** (you, in Cloudflare), once this pull request is merged.
   Create each Worker from `igan-project/atmospherics` with the fields above, then add the custom
   domains `yuga.igan.dev` and `igan.dev`. Nothing serves those two names today, so nothing breaks.
3. **Build `igan-reports`** (a pull request here):
   - `sites/vitest.igan.dev`: the Worker's routing and cron, and an R2 binding, next to the front page
     (already here).
   - The bucket and its token (you, in Cloudflare).
   - A one-off backfill script that copies the current `gh-pages` branches of yuga and vitest-report
     into the bucket, so the last 30 days of links keep working.
   - Deployed and checked on its `workers.dev` URL first.
4. **Publish to R2 from CI** (a pull request each in yuga and vitest-report):
   - `deploy-reports.sh` becomes an upload, and the `pages` job does the same.
   - The CircleCI context goes on those jobs, and the domain in their messages stays `vitest.igan.dev`.
   - Until step 5, the reports also still go to `gh-pages`, so the two never drift.
5. **Switch `vitest.igan.dev`** (you, in Cloudflare): delete the `vitest` CNAME and add
   `vitest.igan.dev` as the `igan-reports` Worker's custom domain.
6. **Remove GitHub Pages:**
   - Turn off Pages in yuga, vitest-report and igan-project.github.io.
   - Delete both `gh-pages` branches and archive `igan-project.github.io`.
   - Remove the deploy keys: from the repositories (Settings → Deploy keys) and from CircleCI (Project
     Settings → SSH Keys).
   - Drop the `gh-pages` publishing from step 4.

## Cost

Free at this size:

- Workers' free plan covers 100,000 requests a day, and requests for static files aren't counted.
- R2's free tier covers 10 GB stored and a million writes a month.
