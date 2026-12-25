import type { APIRoute } from "astro";
import { yugaTop } from "../data/published";

/** The picture on the front page, a file of its own: 70 kB that the page doesn't have to carry. */
export const GET: APIRoute = async () =>
  new Response((await yugaTop()).svg, { headers: { "content-type": "image/svg+xml" } });
