import starlight from "@astrojs/starlight";
import { defineConfig } from "astro/config";
import starlightLlmsTxt from "starlight-llms-txt";

export default defineConfig({
  site: "https://hidori.igan.dev",
  // NOTE: A page starts loading when the pointer rests on its link or it's focused (and when it's touched
  // or pressed, see the theme's Prefetch.astro), so a click shows it at once. Docs pages aren't rendered
  // ahead: the router (the theme's ClientNav.astro) swaps their content and can't use a rendered page.
  prefetch: { prefetchAll: true, defaultStrategy: "hover" },
  integrations: [
    starlight({
      title: "hidori",
      description:
        "hidori is a scheduling solver in the making: it assigns events to times, rooms and people, and explains what it couldn't place.",
      favicon: "/favicon.svg",
      // NOTE: Starlight adds the other Open Graph tags from each page's title and description.
      head: [
        { tag: "meta", attrs: { name: "theme-color", content: "#000000" } },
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
      customCss: ["@igan/theme/theme.css", "@igan/theme/starlight.css"],
      // NOTE: The igan look is dark only, so the theme picker is gone and the page is always dark.
      components: {
        ThemeProvider: "@igan/theme/components/starlight/ThemeProvider.astro",
        ThemeSelect: "@igan/theme/components/starlight/Empty.astro",
        SiteTitle: "@igan/theme/components/starlight/SiteTitle.astro",
        SocialIcons: "./src/components/SiteLinks.astro",
        Head: "./src/components/Head.astro",
      },
      expressiveCode: {
        themes: ["github-dark-default"],
        styleOverrides: {
          borderRadius: "0",
          borderColor: "transparent",
          codeFontFamily: "var(--igan-code)",
          uiFontFamily: "var(--igan-code)",
          // NOTE: Colors, not igan's variables: expressive-code works out contrast from them. They
          // are `--igan-gray-6` and `--igan-black`.
          codeBackground: "#0d0d0d",
          frames: {
            editorBackground: "#0d0d0d",
            terminalBackground: "#0d0d0d",
            editorTabBarBackground: "#000",
            terminalTitlebarBackground: "#000",
            editorActiveTabBackground: "#0d0d0d",
            editorActiveTabIndicatorTopColor: "var(--igan-magenta)",
            frameBoxShadowCssValue: "none",
          },
        },
      },
      sidebar: ["glossary", "plan"],
    }),
  ],
});
