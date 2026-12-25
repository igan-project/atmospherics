---
title: Publish from CI
description: Publish the page from CI, for example to GitHub Pages.
---

Publish the report to GitHub Pages (set **Settings → Pages → Source** to **GitHub Actions**):

```yaml
# .github/workflows/report.yml
name: Report
on:
  push:
    branches: [main]
permissions:
  pages: write
  id-token: write
jobs:
  report:
    runs-on: ubuntu-latest
    environment: github-pages
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v4
        with:
          node-version-file: .nvmrc
          cache: pnpm
      - run: pnpm install
      # Optional: the bundle size, before the tests so the banner has it too
      - run: pnpm tsdown --sourcemap -d .size
      - run: pnpm vitest-report size .size/index.js
      - run: pnpm vitest run || true # publish failures too
      - run: pnpm vitest bench || true
      # Optional: flame graphs, with `benchmark.provider: benchmarkProfiler()` in the config
      - run: pnpm vitest bench || true
        env:
          VITEST_REPORT_PROFILE: 1
      - uses: actions/upload-pages-artifact@v3
        with:
          path: vitest-report
      - uses: actions/deploy-pages@v4
```

The commit and branch come from the CI's environment variables (GitHub Actions, CircleCI, GitLab and others), with `git` as the fallback.

Publish the whole folder. The page needs `report.js`, its data files and `assets/`, the fonts and pictures, beside `index.html`.

## Comment on a pull request

[`banner.svg`](/docs/#the-banner) is the report's top as a picture, and `summary` in `meta.json` says the same in words. Where each commit's report has an address of its own, a comment can show both, linked to the page:

```sh
url="https://reports.example.com/$GITHUB_SHA"
printf '[![%s](%s/banner.svg)](%s/)\n' "$(jq -r .summary vitest-report/meta.json)" "$url" "$url" > comment.md
gh pr comment "$PR_NUMBER" --body-file comment.md
```

Publish the report first, at an address anyone can read: GitHub loads the picture itself. GitHub Pages, as set up above, only has the latest report of `main`.
