// NOTE: An older version's page names the latest page as its canonical, where there is one, so search
// engines list the latest.
import { defineRouteMiddleware } from "@astrojs/starlight/route-data";
import { counterpart, current, split } from "./versions";

export const onRequest = defineRouteMiddleware(async (context) => {
  const { id, head } = context.locals.starlightRoute;

  if (split(id).version === current) return;

  const latest = await counterpart(id, current);

  if (!latest) return;

  const href = new URL(latest, context.site).href;

  for (const { tag, attrs } of head) {
    if (tag === "link" && attrs?.rel === "canonical") attrs.href = href;
    if (tag === "meta" && attrs?.property === "og:url") attrs.content = href;
  }
});
