// @ts-check
/*
 * Names the API reference's modules by the path they're imported from (`yugajs`,
 * `yugajs/extension/iso`) rather than by their file in `dist` (`index`, `extension/iso`).
 */
import { Converter } from "typedoc";

/** @param {import("typedoc").Application} app */
export function load(app) {
  app.converter.on(Converter.EVENT_RESOLVE_BEGIN, (context) => {
    for (const module of context.project.children ?? []) {
      module.name = module.name === "index" ? "yugajs" : `yugajs/${module.name}`;
    }
  });
}
