import starlight from "@astrojs/starlight";
import { defineConfig } from "astro/config";
import { createStarlightTypeDocPlugin } from "starlight-typedoc";

const [typeDoc] = createStarlightTypeDocPlugin();

// NOTE: The API reference's sidebar, as yuga.igan.dev's: the main entry, then the others by name.
const reference = {
  label: "API reference",
  collapsed: true,
  items: [
    { label: "@igan/vitest-report", link: "/reference/" },
    { label: "size", link: "/reference/size/" },
    { label: "profiler", link: "/reference/profiler/" },
  ],
};
const dist = "node_modules/@igan/vitest-report/dist";

export default defineConfig({
  site: "https://vitest.igan.dev",
  integrations: [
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
        { tag: "meta", attrs: { name: "theme-color", content: "#000000" } },
        { tag: "meta", attrs: { property: "og:image", content: "https://vitest.igan.dev/og.png" } },
        { tag: "meta", attrs: { name: "twitter:card", content: "summary_large_image" } },
      ],
      editLink: { baseUrl: "https://github.com/igan-project/atmospherics/edit/main/sites/vitest.igan.dev/" },
      customCss: ["@igan/theme/theme.css", "@igan/theme/starlight.css"],
      // NOTE: The same overrides as yuga.igan.dev: the igan look is dark only.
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
      // NOTE: The API reference, from the published package's declarations, as yuga.igan.dev's is: a
      // page per entry point (`@igan/vitest-report`, `/size`, `/profiler`; `/schema` only re-exports the
      // main entry's data types).
      plugins: [
        typeDoc({
          entryPoints: [`${dist}/index.d.ts`, `${dist}/size.d.ts`, `${dist}/profiler.d.ts`],
          tsconfig: "./tsconfig.typedoc.json",
          output: "reference",
          typeDoc: {
            skipErrorChecking: true,
            entryFileName: "index.md",
            outputFileStrategy: "modules",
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
            entryModule: "@igan/vitest-report",
            plugin: ["./scripts/typedoc-import-names.mjs"],
          },
        }),
      ],
      sidebar: ["docs", "docs/profiles", "docs/cli", "docs/ci", reference],
    }),
  ],
});
