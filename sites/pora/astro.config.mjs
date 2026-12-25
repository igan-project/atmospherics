import starlight from "@astrojs/starlight";
import { expressiveCode } from "@igan/theme/expressive-code.mjs";
import { fontLicences } from "@igan/theme/licences.mjs";
import { defineConfig } from "astro/config";
import starlightLlmsTxt from "starlight-llms-txt";

export default defineConfig({
  site: "https://pora.igan.dev",
  // NOTE: A page starts loading when the pointer rests on its link or it's focused (and when it's touched
  // or pressed, see the theme's Prefetch.astro), so a click shows it at once. Docs pages aren't rendered
  // ahead: the router (the theme's ClientNav.astro) swaps their content and can't use a rendered page.
  prefetch: { prefetchAll: true, defaultStrategy: "hover" },
  integrations: [
    fontLicences(),
    starlight({
      title: "pora",
      description:
        "pora is a scheduling framework in the making, built on yuga: repeating events that stay correct when you edit them.",
      favicon: "/favicon.svg",
      // NOTE: Starlight adds the other Open Graph tags from each page's title and description.
      head: [
        // NOTE: The icons, from brand/logos (public/ links them). Starlight writes the `favicon` link; these
        // put the PNG before the SVG, and give phones theirs.
        { tag: "link", attrs: { rel: "icon", href: "/favicon-48.png", sizes: "48x48", type: "image/png" } },
        { tag: "link", attrs: { rel: "icon", href: "/favicon.svg", sizes: "any", type: "image/svg+xml" } },
        { tag: "link", attrs: { rel: "apple-touch-icon", href: "/apple-touch-icon.png" } },
        { tag: "meta", attrs: { name: "theme-color", content: "#f7f6f3" } },
        { tag: "meta", attrs: { name: "twitter:card", content: "summary_large_image" } },
        { tag: "meta", attrs: { property: "og:image", content: "https://pora.igan.dev/og.png" } },
        {
          tag: "meta",
          attrs: {
            property: "og:image:alt",
            content: "pora: repeating events that stay correct when you edit them, still being planned",
          },
        },
      ],
      // NOTE: llms.txt, llms-full.txt and llms-small.txt, so AI assistants can read the docs.
      plugins: [
        starlightLlmsTxt({
          projectName: "pora",
          description:
            "pora is a scheduling framework in the making, built on yuga: repeating events that stay correct when you edit them.",
        }),
      ],
      // NOTE: The 404 page is src/pages/404.astro.
      disable404Route: true,
      social: [{ icon: "github", label: "GitHub", href: "https://github.com/igan-project" }],
      editLink: { baseUrl: "https://github.com/igan-project/atmospherics/edit/main/sites/pora/" },
      customCss: ["@igan/theme/starlight.css", "@igan/theme/voices/blue.css", "./src/styles/glossary.css"],
      // NOTE: Light and dark, with the theme's switch in place of Starlight's picker.
      components: {
        ThemeProvider: "@igan/theme/components/starlight/ThemeProvider.astro",
        ThemeSelect: "@igan/theme/components/starlight/ThemeSelect.astro",
        PageTitle: "@igan/theme/components/starlight/PageTitle.astro",
        Footer: "@igan/theme/components/starlight/Footer.astro",
        SiteTitle: "@igan/theme/components/starlight/SiteTitle.astro",
        SocialIcons: "./src/components/SiteLinks.astro",
        Head: "./src/components/Head.astro",
      },
      expressiveCode,
      sidebar: [
        { label: "Read", items: ["glossary", "plan"] },
        { label: "Built on", items: [{ label: "yuga docs", link: "https://yuga.igan.dev/start/install/" }] },
      ],
    }),
  ],
});
