// @ts-check
/*
 * Lays out the API reference: core (`dist/index.d.ts`) at `/reference/`, each extension at
 * `/reference/extensions/<name>/` and each plugin at `/reference/plugins/<name>/` (the sidebar groups
 * them, see `astro.config.mjs`). Each module's page is titled by its name (`iso`) and starts with the
 * path it's imported from (`yugajs/extension/iso`), which is what a reader needs to write.
 */
import { Converter, Reflection, ReflectionGroup, ReflectionKind } from "typedoc";
import { MarkdownPageEvent } from "typedoc-plugin-markdown";

/** The import path of each module, by its name in the reference. */
const importPaths = new Map();

/**
 * Moves the members of a module's namespaces (`yuga`, `yuga.Unit`…) onto the module, named as code
 * writes them (`yuga.Locale`), so a module is one page: typedoc gives a namespace a page of its own.
 *
 * @param {import("typedoc").ProjectReflection} project
 * @param {import("typedoc").DeclarationReflection} module
 * @param {import("typedoc").DeclarationReflection} parent
 * @param {string} prefix
 */
const flatten = (project, module, parent, prefix = "") => {
  for (const child of [...(parent.children ?? [])]) {
    if (!child.kindOf(ReflectionKind.Namespace)) continue;

    const name = `${prefix}${child.name}.`;

    flatten(project, module, child, name);

    for (const member of child.children ?? []) member.name = `${name}${member.name}`;

    // NOTE: typedoc's own move, which keeps its registry of each reflection's children right.
    project.mergeReflections(child, module);
    project.removeReflection(child);
  }
};

/**
 * Whether a reflection is yuga's internals: a `$` member (`$e`, `$z`, `yuga.$`…), or a type that
 * comes from `yugajs/declarations/*` (`yuga.Fields`, `yuga.Utils`…), which an app imports on its own
 * to see.
 *
 * @param {import("typedoc").ProjectReflection} project
 * @param {import("typedoc").Reflection} reflection
 */
const internal = (project, reflection) =>
  /(^|\.)\$/.test(reflection.name) ||
  (project.getSymbolIdFromReflection(reflection)?.fileName?.includes("/yugajs/dist/declarations/") ?? false);

/** @param {import("typedoc").Application} app */
export function load(app) {
  app.converter.on(Converter.EVENT_RESOLVE_BEGIN, (context) => {
    for (const module of context.project.children ?? []) {
      const [kind, name] = module.name.split("/");
      const importPath = module.name === "index" ? "yugajs" : `yugajs/${module.name}`;

      // NOTE: `extension/iso` → `extensions/iso`, the URL and the sidebar's group.
      module.name = name ? `${kind}s/${name}` : "yugajs";
      importPaths.set(module.name, importPath);
    }
  });

  // NOTE: Before typedoc groups each module's members, later in the same event.
  app.converter.on(
    Converter.EVENT_RESOLVE_BEGIN,
    (context) => {
      for (const module of context.project.children ?? []) flatten(context.project, module, module);
    },
    1000
  );

  // NOTE: After typedoc has grouped the members (at -100), internals move to a group of their own,
  // last on the page.
  app.converter.on(
    Converter.EVENT_RESOLVE_END,
    (context) => {
      const { project } = context;

      for (const reflection of Object.values(project.reflections)) {
        if (!reflection.isDeclaration() || !reflection.groups) continue;

        const moved = reflection.groups.flatMap((group) => {
          const children = group.children.filter((child) => internal(project, child));

          group.children = group.children.filter((child) => !children.includes(child));
          return children;
        });

        if (moved.length === 0) continue;

        const group = new ReflectionGroup("Internals", moved[0]);

        group.children = moved;
        reflection.groups = [...reflection.groups.filter(({ children }) => children.length > 0), group];
      }
    },
    -200
  );

  // NOTE: After starlight-typedoc has added the frontmatter (a lower priority runs later).
  app.renderer.on(
    MarkdownPageEvent.END,
    (page) => {
      const { model } = page;
      const importPath = model instanceof Reflection && model.kindOf(ReflectionKind.Module) && importPaths.get(model.name);

      if (!page.contents) return;

      // NOTE: yuga's comments mark asides with `NOTE:`, which in prose is noise.
      page.contents = page.contents.replaceAll("NOTE: ", "");

      if (!importPath) return;

      // NOTE: A page is titled by its module's name (`relative-time`), which fits a heading, and says
      // the path it's imported from first.
      const title = importPath.split("/").at(-1);

      page.contents = page.contents
        .replace(/^title: .*$/m, `title: "${title}"`)
        .replace(/^---\n[\s\S]*?\n---\n/, (frontmatter) => `${frontmatter}\nImported from \`${importPath}\`.\n`);
    },
    -100
  );
}
