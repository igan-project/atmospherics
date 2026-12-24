import starlight from "@astrojs/starlight";
import { expressiveCode } from "@igan/theme/expressive-code.mjs";
import { fontLicences } from "@igan/theme/licences.mjs";
import { defineConfig } from "astro/config";
import starlightLlmsTxt from "starlight-llms-txt";

export default defineConfig({
  site: "https://hidori.igan.dev",
  // NOTE: A page starts loading when the pointer rests on its link or it's focused (and when it's touched
  // or pressed, see the theme's Prefetch.astro), so a click shows it at once. Docs pages aren't rendered
  // ahead: the router (the theme's ClientNav.astro) swaps their content and can't use a rendered page.
  prefetch: { prefetchAll: true, defaultStrategy: "hover" },
  integrations: [
    fontLicences(),
    starlight({
      title: "hidori",
      description:
        "hidori is a scheduling solver in the making: it assigns events to times, rooms and people, and explains what it couldn't place.",
      favicon: "/favicon.svg",
      // NOTE: Starlight adds the other Open Graph tags from each page's title and description.
      head: [
        { tag: "meta", attrs: { name: "theme-color", content: "#f7f6f3" } },
        { tag: "meta", attrs: { name: "twitter:card", content: "summary" } },
      ],
      // NOTE: llms.txt, llms-full.txt and llms-small.txt, so AI assistants can read the docs.
      plugins: [
        starlightLlmsTxt({
          projectName: "hidori",
          description:
            "hidori is a scheduling solver in the making: it assigns events to times, rooms and people, and explains what it couldn't place.",
        }),
      ],
      social: [{ icon: "github", label: "GitHub", href: "https://github.com/igan-project" }],
      editLink: { baseUrl: "https://github.com/igan-project/atmospherics/edit/main/sites/hidori/" },
      customCss: ["@igan/theme/starlight.css", "@igan/theme/voices/yellow.css"],
      // NOTE: Light and dark, with the theme's switch in place of Starlight's picker.
      components: {
        ThemeProvider: "@igan/theme/components/starlight/ThemeProvider.astro",
        ThemeSelect: "@igan/theme/components/starlight/ThemeSelect.astro",
        PageTitle: "@igan/theme/components/starlight/PageTitle.astro",
        SiteTitle: "@igan/theme/components/starlight/SiteTitle.astro",
        SocialIcons: "./src/components/SiteLinks.astro",
        Head: "./src/components/Head.astro",
      },
      expressiveCode,
      sidebar: ["glossary", "plan"],
    }),
  ],
});
