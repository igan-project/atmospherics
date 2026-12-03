#!/usr/bin/env bash
# Once, when vitest.igan.dev moved off GitHub Pages: copies the reports on yuga's and vitest-report's
# `gh-pages` branches into the `igan-reports` bucket, so links from the last 30 days keep working.
# Needs the same R2 credentials as `upload-reports.sh`.
set -euo pipefail

here="$(cd "$(dirname "$0")" && pwd)"
work="$(mktemp -d)"
trap 'rm -rf "${work}"' EXIT

for name in yuga vitest-report; do
  git clone -q --depth 1 --branch gh-pages "https://github.com/igan-project/${name}.git" "${work}/${name}"
  rm -rf "${work}/${name}/.git"

  # NOTE: Each commit's folder, by its full sha (the short ones were redirect pages).
  for folder in "${work}/${name}"/*/; do
    sha="$(basename "${folder}")"
    [[ "${sha}" =~ ^[0-9a-f]{40}$ ]] && "${here}/upload-reports.sh" "${name}" "${sha}" "${folder%/}"
  done

  # NOTE: The root is main's latest, its `meta.json` says which commit; vitest-report only has that.
  latest="$(node -p "require('${work}/${name}/meta.json').sha")"
  mkdir "${work}/${name}-latest"
  find "${work}/${name}" -maxdepth 1 -type f ! -name .nojekyll ! -name CNAME -exec cp {} "${work}/${name}-latest/" \;
  "${here}/upload-reports.sh" "${name}" "${latest}" "${work}/${name}-latest" --latest
done
