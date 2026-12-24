import sitemap from "@astrojs/sitemap";
import starlight from "@astrojs/starlight";
import { defineConfig } from "astro/config";
import starlightLlmsTxt from "starlight-llms-txt";
import starlightVersions from "starlight-versions";
import versions from "./versions.json" with { type: "json" };

// NOTE: The API reference is written by hand (src/content/docs/reference/): core, then the addons in
// two groups, each listed by file name. An addon that does both is in both (`locale-data`, `locales`,
// `observable`). `augment` has its guide, not a page here.
const methods = [
  "advanced-format",
  "bounds",
  "buddhist-era",
  "business-days",
  "calendar",
  "chronology",
  "conversions",
  "custom-chronology",
  "custom-parse-format",
  "day-of-year",
  "diff",
  "format",
  "get",
  "inputs",
  "is-between",
  "is-dst",
  "is-leap-year",
  "is-today",
  "iso",
  "lenient-parse",
  "locale-data",
  "locales",
  "localized-format",
  "observable",
  "pre-parse-post-format",
  "precise-diff",
  "relative-time",
  "rfc2822",
  "round",
  "setters",
  "to-array",
  "to-object",
  "weeks",
  "zone-names",
];
const values = [
  "duration",
  "duration-format",
  "interval",
  "locale-data",
  "locales",
  "min-max",
  "observable",
  "parse-format",
  "parse-zone",
  "periods",
  "recurrence",
  "recurrence-conflicts",
];
const addons = (names) => names.map((name) => `reference/addons/${name}`);

const reference = {
  label: "API reference",
  collapsed: true,
  items: [
    { label: "yugajs", link: "/reference/" },
    { label: "Methods on dates", collapsed: true, items: addons(methods) },
    { label: "Values and functions on yuga", collapsed: true, items: addons(values) },
  ],
};

// NOTE: The pages of 0.4.0's extensions and plugins are all addons now, in `reference/addons`. The four
// input pages are `inputs`, `subscribable` is part of `observable`, and `plural-get-set` is gone (its
// old page goes to the guide to getting and setting).
const merged = {
  "array-support": "inputs",
  "big-int-support": "inputs",
  "object-support": "inputs",
  "plain-date-support": "inputs",
  subscribable: "observable",
};
// NOTE: The addons new in 0.5.0 (the parts that moved out of core) have no old page to redirect.
const added = [
  "bounds",
  "diff",
  "format",
  "get",
  "lenient-parse",
  "locales",
  "rfc2822",
  "setters",
  "zone-names",
];
const old = {
  extensions: [
    ...methods.filter((name) => name !== "inputs" && name !== "observable" && !added.includes(name)),
    ...Object.keys(merged),
  ],
  plugins: values.filter((name) => !added.includes(name) && name !== "periods"),
};
const renamed = Object.fromEntries([
  ...Object.entries(old).flatMap(([group, names]) =>
    names.map((name) => [`/reference/${group}/${name}`, `/reference/addons/${merged[name] ?? name}/`])
  ),
  ["/reference/extensions/plural-get-set", "/guides/get-and-set/"],
  // NOTE: 0.4.0's `shift` plugin is the `periods` addon.
  ["/reference/plugins/shift", "/reference/addons/periods/"],
]);
// NOTE: Older minors' docs (see README.md). Until there is one, the plugin is left out: it needs a version.
const { archived, current } = versions;
const older = archived.map((slug) => ({ slug }));

export default defineConfig({
  site: "https://yuga.igan.dev",
  // NOTE: Pages that moved: the addons and the Day.js migration into Start, performance into About, and
  // the reference pages of the extensions and plugins (0.4.0) into `reference/addons`.
  redirects: {
    "/extensions": "/start/addons/",
    "/start/extensions": "/start/addons/",
    "/migrate/from-dayjs": "/start/from-dayjs/",
    "/performance": "/about/performance/",
    ...renamed,
  },
  // NOTE: A page starts loading when the pointer rests on its link or it's focused (and when it's touched
  // or pressed, see the theme's Prefetch.astro), so a click shows it at once. Docs pages aren't rendered
  // ahead: the router (the theme's ClientNav.astro) swaps their content and can't use a rendered page.
  prefetch: { prefetchAll: true, defaultStrategy: "hover" },
  // NOTE: The playground's worker is a module: it awaits the Temporal polyfill at its top.
  vite: { worker: { format: "es" } },
  integrations: [
    // NOTE: Starlight's own sitemap would list the older versions' pages too.
    sitemap({ filter: (page) => !archived.some((minor) => new URL(page).pathname.startsWith(`/${minor}/`)) }),
    starlight({
      title: "yuga",
      description:
        "yuga is a modern date and time API on Temporal, drawing on Day.js, Luxon, date-fns and rrule, with time zones and every Intl locale built in.",
      favicon: "/favicon.svg",
      // NOTE: Starlight adds the other Open Graph tags from each page's title and description.
      head: [
        { tag: "meta", attrs: { name: "theme-color", content: "#000000" } },
        { tag: "meta", attrs: { property: "og:image", content: "https://yuga.igan.dev/og.png" } },
        { tag: "meta", attrs: { name: "twitter:card", content: "summary_large_image" } },
        // NOTE: Cloudflare Web Analytics: page views without cookies. The token names the site, it isn't secret.
        {
          tag: "script",
          attrs: {
            type: "module",
            src: "https://static.cloudflareinsights.com/beacon.min.js",
            "data-cf-beacon": '{"token": "5cc24af006c94bd8b1e5c0c72e286113"}',
          },
        },
      ],
      // NOTE: llms.txt, llms-full.txt and llms-small.txt, so AI assistants can read the docs.
      routeMiddleware: "./src/version-head.ts",
      plugins: [
        ...(older.length
          ? [starlightVersions({ current: { label: current }, versions: older, exclude: ["404.md"] })]
          : []),
        starlightLlmsTxt({
          projectName: "yuga",
          description:
            "yuga is a modern date and time API on Temporal, drawing on Day.js, Luxon, date-fns and rrule, with time zones and every Intl locale built in.",
          // NOTE: The latest docs only (`llms-full.txt` reads it too, see `patches/`).
          exclude: archived.map((minor) => `${minor}/**`),
        }),
      ],
      social: [{ icon: "github", label: "GitHub", href: "https://github.com/igan-project/yuga" }],
      editLink: { baseUrl: "https://github.com/igan-project/atmospherics/edit/main/sites/yuga/" },
      customCss: ["@igan/theme/theme.css", "@igan/theme/starlight.css", "./src/styles/yuga.css"],
      // NOTE: The igan look is dark only, so the theme picker is gone (the version
      // picker takes its place) and the page is always dark.
      components: {
        ThemeProvider: "@igan/theme/components/starlight/ThemeProvider.astro",
        ThemeSelect: "./src/components/VersionSelect.astro",
        PageTitle: "./src/components/PageTitle.astro",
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
      sidebar: [
        {
          label: "Start",
          items: [
            "start/install",
            "start/first-steps",
            "start/addons",
            "start/from-dayjs",
            "start/upgrade",
            { label: "Playground", link: "/playground/" },
          ],
        },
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
            "guides/temporal",
            "guides/write-an-addon",
            "guides/augment",
            "guides/temporal-cheat-sheet",
          ],
        },
        reference,
        {
          label: "About",
          items: [
            "about/why-not-temporal",
            "about/performance",
            "about/dayjs-parity",
            "about/yuga-vs-dayjs",
            "about/yuga-vs-luxon",
            "about/yuga-vs-date-fns",
            // NOTE: Fetched from yuga's repository at build time (see `src/content.config.ts`).
            "about/changelog",
          ],
        },
      ],
    }),
  ],
});
