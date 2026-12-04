// @ts-check
/*
 * Names the API reference's pages by the path each is imported from: the package's main entry
 * (`dist/index.d.ts`) is `@igan/vitest-report`, at `/reference/`, and `dist/size.d.ts` is
 * `@igan/vitest-report/size`, at `/reference/size/`. Each page says that path first.
 */
import { Converter, Reflection, ReflectionKind } from "typedoc";
import { MarkdownPageEvent } from "typedoc-plugin-markdown";

const pkg = "@igan/vitest-report";

/** The import path of each module, by its name in the reference. */
const importPaths = new Map();

/** @param {import("typedoc").Application} app */
export function load(app) {
  app.converter.on(Converter.EVENT_RESOLVE_BEGIN, (context) => {
    for (const module of context.project.children ?? []) {
      const importPath = module.name === "index" ? pkg : `${pkg}/${module.name}`;

      if (module.name === "index") module.name = pkg;
      importPaths.set(module.name, importPath);
    }
  });

  // NOTE: After starlight-typedoc has added the frontmatter (a lower priority runs later).
  app.renderer.on(
    MarkdownPageEvent.END,
    (page) => {
      const { model } = page;
      const importPath =
        model instanceof Reflection && model.kindOf(ReflectionKind.Module) && importPaths.get(model.name);

      if (!page.contents || !importPath) return;

      const title = importPath === pkg ? pkg : importPath.slice(pkg.length + 1);

      page.contents = page.contents
        .replace(/^title: .*$/m, `title: "${title}"`)
        .replace(/^---\n[\s\S]*?\n---\n/, (frontmatter) => `${frontmatter}\nImported from \`${importPath}\`.\n`);
    },
    -100
  );
}
