import { fontLicences } from "@igan/theme/licences.mjs";
import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://igan.dev",
  // NOTE: The theme's 404 (NotFound.astro) imports Prefetch.astro, which needs `prefetch` on. As the docs sites have it.
  prefetch: { prefetchAll: true, defaultStrategy: "hover" },
  // NOTE: `sitemap-index.xml`, named in `public/robots.txt` and the page's head, as Starlight does on the
  // docs sites.
  integrations: [fontLicences(), sitemap()],
});
