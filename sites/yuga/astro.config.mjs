import starlight from "@astrojs/starlight";
import { defineConfig } from "astro/config";
import { createStarlightTypeDocPlugin } from "starlight-typedoc";

const [typeDoc, typeDocSidebar] = createStarlightTypeDocPlugin();
const dist = "node_modules/yugajs/dist";

export default defineConfig({
  site: "https://yuga.igan.dev",
  integrations: [
    starlight({
      title: "yuga",
      description:
        "yuga is a date and time library on Temporal with the Day.js API, time zones and every Intl locale built in.",
      favicon: "/favicon.svg",
      social: [{ icon: "github", label: "GitHub", href: "https://github.com/igan-project/yuga" }],
      editLink: { baseUrl: "https://github.com/igan-project/atmospherics/edit/main/sites/yuga/" },
      customCss: ["@igan/theme/theme.css", "./src/styles/yuga.css"],
      // NOTE: The igan look is dark only, so the theme picker is gone and the page is always dark.
      components: {
        ThemeProvider: "./src/components/ThemeProvider.astro",
        ThemeSelect: "./src/components/Empty.astro",
        SiteTitle: "./src/components/SiteTitle.astro",
      },
      expressiveCode: {
        themes: ["github-dark-default"],
        styleOverrides: {
          borderRadius: "0",
          borderColor: "transparent",
          codeFontFamily: "var(--igan-code)",
          uiFontFamily: "var(--igan-code)",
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
      plugins: [
        typeDoc({
          entryPoints: [`${dist}/index.d.ts`, `${dist}/extension/*/index.d.ts`, `${dist}/plugin/*/index.d.ts`],
          tsconfig: "./tsconfig.typedoc.json",
          output: "reference",
          sidebar: { label: "API reference", collapsed: true },
          typeDoc: {
            skipErrorChecking: true,
            entryFileName: "index.md",
            entryModule: "yugajs",
            plugin: ["./scripts/typedoc-import-names.mjs"],
          },
        }),
      ],
      sidebar: [
        { label: "Start", items: ["start/install", "start/first-steps"] },
        {
          label: "Guides",
          items: [
            "guides/parsing",
            "guides/get-and-set",
            "guides/manipulate",
            "guides/compare-and-diff",
            "guides/format",
            "guides/locales",
            "guides/time-zones",
            "guides/durations",
            "guides/temporal",
          ],
        },
        "migrate/from-dayjs",
        "extensions",
        "performance",
        typeDocSidebar,
      ],
    }),
  ],
});
