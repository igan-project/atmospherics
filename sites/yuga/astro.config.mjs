import starlight from "@astrojs/starlight";
import { defineConfig } from "astro/config";
import { createStarlightTypeDocPlugin } from "starlight-typedoc";
import { readdirSync } from "node:fs";

const [typeDoc] = createStarlightTypeDocPlugin();
const dist = "node_modules/yugajs/dist";

// NOTE: The API reference's sidebar: core, then a group of extensions and one of plugins, by name (see
// `scripts/typedoc-import-names.mjs` for where their pages are).
const modules = (kind) =>
  readdirSync(`${dist}/${kind}`, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map(({ name }) => ({ label: name, link: `/reference/${kind}s/${name}/` }));
const reference = {
  label: "API reference",
  collapsed: true,
  items: [
    { label: "yugajs", link: "/reference/" },
    { label: "Extensions", collapsed: true, items: modules("extension") },
    { label: "Plugins", collapsed: true, items: modules("plugin") },
  ],
};

export default defineConfig({
  site: "https://yuga.igan.dev",
  // NOTE: The playground's worker is a module: it awaits the Temporal polyfill at its top.
  vite: { worker: { format: "es" } },
  integrations: [
    starlight({
      title: "yuga",
      description:
        "yuga is a date and time library on Temporal with the Day.js API, time zones and every Intl locale built in.",
      favicon: "/favicon.svg",
      // NOTE: Starlight adds the other Open Graph tags from each page's title and description.
      head: [
        { tag: "meta", attrs: { name: "theme-color", content: "#000000" } },
        { tag: "meta", attrs: { property: "og:image", content: "https://yuga.igan.dev/og.png" } },
        { tag: "meta", attrs: { name: "twitter:card", content: "summary_large_image" } },
      ],
      social: [{ icon: "github", label: "GitHub", href: "https://github.com/igan-project/yuga" }],
      editLink: { baseUrl: "https://github.com/igan-project/atmospherics/edit/main/sites/yuga/" },
      customCss: ["@igan/theme/theme.css", "@igan/theme/starlight.css", "./src/styles/yuga.css"],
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
          // NOTE: Colours, not igan's variables: expressive-code works out contrast from them. They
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
      plugins: [
        typeDoc({
          entryPoints: [`${dist}/index.d.ts`, `${dist}/extension/*/index.d.ts`, `${dist}/plugin/*/index.d.ts`],
          tsconfig: "./tsconfig.typedoc.json",
          output: "reference",
          typeDoc: {
            skipErrorChecking: true,
            entryFileName: "index.md",
            // NOTE: A module on one page: its functions, types and interfaces, not a page each.
            outputFileStrategy: "modules",
            // NOTE: Compact pages: tables for parameters and properties, signatures as code, and no
            // "Defined in" lines (they point into `dist`, not yuga's sources).
            disableSources: true,
            hideBreadcrumbs: true,
            hidePageHeader: true,
            useCodeBlocks: true,
            parametersFormat: "table",
            interfacePropertiesFormat: "table",
            classPropertiesFormat: "table",
            typeDeclarationFormat: "table",
            propertyMembersFormat: "table",
            enumMembersFormat: "table",
            indexFormat: "table",
            expandParameters: false,
            entryModule: "yugajs",
            plugin: ["./scripts/typedoc-import-names.mjs"],
          },
        }),
      ],
      sidebar: [
        { label: "Start", items: ["start/install", "start/first-steps", { label: "Playground", link: "/playground/" }] },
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
        reference,
      ],
    }),
  ],
});
