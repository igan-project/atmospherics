import sitemap from "@astrojs/sitemap";
import starlight from "@astrojs/starlight";
import { expressiveCode } from "@igan/theme/expressive-code.mjs";
import { fontLicences } from "@igan/theme/licences.mjs";
import { defineConfig } from "astro/config";

const site = "https://vitest.igan.dev";

// NOTE: The packages whose reports are published here, the same as the front page's list
// (src/pages/index.astro). Their latest reports are served by the Worker, not built, so the sitemap is
// told about them.
const reports = ["yuga", "vitest-report"];

// NOTE: The API reference's sidebar, as yuga.igan.dev's: the main entry, then the others by name. Its
// pages are written by hand (src/content/docs/reference/).
const reference = {
  label: "API reference",
  items: [
    { label: "@igan/vitest-report", link: "/reference/" },
    { label: "size", link: "/reference/size/" },
    { label: "profiler", link: "/reference/profiler/" },
  ],
};

export default defineConfig({
  site,
  // NOTE: A page starts loading when the pointer rests on its link or it's focused (and when it's touched
  // or pressed, see the theme's Prefetch.astro), and in browsers with speculation rules it's rendered
  // ahead too, so a click shows it at once.
  prefetch: { prefetchAll: true, defaultStrategy: "hover" },
  experimental: { clientPrerender: true },
  integrations: [
    fontLicences(),
    // NOTE: Starlight adds this integration itself unless one is already here: this one also lists the
    // reports.
    sitemap({
      customPages: reports.map((name) => `${site}/${name}/`),
      // The 404 of the docs, which the Worker answers with (src/pages/docs/404.astro).
      filter: (page) => page !== `${site}/docs/404/`,
    }),
    // NOTE: vitest-report's docs, at `/docs/…` (src/content/docs/docs/). The Worker serves every other
    // path as a package's reports (`/<package>/…`), but static files are served before it runs, so
    // `/docs/` and `/reference/` are never a package's. The front page and 404 page are the site's own (src/pages/).
    starlight({
      title: "vitest-report",
      description:
        "A Vitest reporter that turns tests, benchmarks, CPU profiles and bundle size into one static page.",
      favicon: "/favicon.svg",
      // NOTE: The Worker answers a missing page with the site's own 404.html, not Starlight's.
      disable404Route: true,
      head: [
        // NOTE: The icons, from brand/logos (public/ links them). Starlight writes the `favicon` link; these
        // put the PNG before the SVG, and give phones theirs.
        { tag: "link", attrs: { rel: "icon", href: "/favicon-48.png", sizes: "48x48", type: "image/png" } },
        { tag: "link", attrs: { rel: "icon", href: "/favicon.svg", sizes: "any", type: "image/svg+xml" } },
        { tag: "link", attrs: { rel: "apple-touch-icon", href: "/apple-touch-icon.png" } },
        { tag: "meta", attrs: { name: "theme-color", content: "#f7f6f3" } },
        { tag: "meta", attrs: { property: "og:image", content: "https://vitest.igan.dev/og.png" } },
        { tag: "meta", attrs: { property: "og:image:alt", content: "vitest-report: a caliper measuring the name" } },
        { tag: "meta", attrs: { name: "twitter:card", content: "summary_large_image" } },
      ],
      editLink: { baseUrl: "https://github.com/igan-project/atmospherics/edit/main/sites/vitest.igan.dev/" },
      customCss: ["@igan/theme/starlight.css", "@igan/theme/voices/green.css", "./src/docs.css"],
      // NOTE: The same overrides as yuga.igan.dev, and one of this site's: Footer.
      components: {
        ThemeProvider: "@igan/theme/components/starlight/ThemeProvider.astro",
        ThemeSelect: "@igan/theme/components/starlight/ThemeSelect.astro",
        PageTitle: "@igan/theme/components/starlight/PageTitle.astro",
        Footer: "./src/components/Footer.astro",
        SiteTitle: "@igan/theme/components/starlight/SiteTitle.astro",
        SocialIcons: "./src/components/SiteLinks.astro",
        Head: "./src/components/Head.astro",
      },
      expressiveCode,
      sidebar: [{ label: "Guides", items: ["docs", "docs/profiles", "docs/cli", "docs/ci"] }, reference],
    }),
  ],
});
