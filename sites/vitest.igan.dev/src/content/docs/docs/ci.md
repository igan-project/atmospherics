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
