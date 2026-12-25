/*
 * An Astro integration: the fonts are under the SIL Open Font License, whose text ships with them.
 * Copies fonts/licences into the built site, at /licences/.
 */
import { cp } from "node:fs/promises";

export const fontLicences = () => ({
  name: "@igan/theme:font-licences",
  hooks: {
    "astro:build:done": ({ dir }) => cp(new URL("./fonts/licences/", import.meta.url), new URL("./licences/", dir), { recursive: true }),
  },
});
