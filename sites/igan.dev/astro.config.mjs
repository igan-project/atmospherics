import { fontLicences } from "@igan/theme/licences.mjs";
import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://igan.dev",
  // NOTE: `sitemap-index.xml`, named in `public/robots.txt` and the page's head, as Starlight does on the
  // docs sites.
  integrations: [fontLicences(), sitemap()],
});
