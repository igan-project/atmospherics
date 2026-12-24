// NOTE: The top bar's links, the same on the front page, the 404 page and every docs page.
const docs = { label: "Docs", href: "/docs/" };
const api = { label: "API", href: "/reference/" };
const reports = { label: "Reports", href: "/vitest-report/" };
const github = { label: "GitHub", href: "https://github.com/igan-project/vitest-report" };

// NOTE: What a narrow screen leaves out differs: the docs have their menu (a `wide` link leaves the
// header there), the other pages' bar has room for two links on a phone (Bar.astro's `wide` and `wider`) and
// no API link, which is in the docs.
export const docsLinks = [docs, api, { ...reports, wide: true }, github];
export const pageLinks = [
  { ...docs, wider: true },
  reports,
  { ...github, wide: true },
];
