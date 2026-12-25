/*
 * vitest.igan.dev's Worker. The front page and its files are static (`dist/`, served before this
 * runs); everything else is a package's reports, from the `igan-reports` R2 bucket:
 *
 *   <package>/<sha>/<file>   a commit's reports, uploaded by the package's CI
 *   <package>/latest         the sha of main's latest reports
 *
 * - `/<package>/<sha>/…` serves that commit's files.
 * - `/<package>/<short sha>/…` redirects to the full sha, the commit whose folder starts with it.
 * - `/<package>/…` serves main's latest.
 *
 * A daily cron removes the reports of commits older than 30 days, never main's latest.
 */

interface Env {
  REPORTS: R2Bucket;
  ASSETS: Fetcher;
}

/** How long a commit's reports are kept, by the date in their `meta.json`. */
const days = 30;

const full = /^[0-9a-f]{40}$/;
const short = /^[0-9a-f]{7}$/;

// NOTE: The types of the files a report has, for objects uploaded without one.
const types: Record<string, string> = {
  html: "text/html; charset=utf-8",
  js: "text/javascript; charset=utf-8",
  json: "application/json",
  css: "text/css; charset=utf-8",
  png: "image/png",
  svg: "image/svg+xml",
  woff2: "font/woff2",
  txt: "text/plain; charset=utf-8",
};

const latest = async (env: Env, name: string) => (await env.REPORTS.get(`${name}/latest`))?.text();

/** The host whose reports are indexed: a Worker Preview's or workers.dev's are the same reports. */
const production = "vitest.igan.dev";

/**
 * Serves a report's file. `noindex` keeps it out of search results: a commit's reports are copies of
 * main's latest, or of a commit that's gone in 30 days. Only `/<package>/` is listed (see the sitemap).
 * NOTE: `public/_headers` does the same for the static files on other hosts, but never reaches here.
 */
const serve = async (
  request: Request,
  env: Env,
  key: string,
  cache: string,
  noindex = false,
): Promise<Response> => {
  const object = await env.REPORTS.get(key, { onlyIf: request.headers });

  if (!object) return notFound(request, env);

  const headers = new Headers();

  object.writeHttpMetadata(headers);
  headers.set("etag", object.httpEtag);
  headers.set("cache-control", cache);
  if (noindex || new URL(request.url).hostname !== production) headers.set("x-robots-tag", "noindex");
  if (!headers.has("content-type")) {
    headers.set("content-type", types[key.split(".").at(-1)!] ?? "application/octet-stream");
  }

  // NOTE: Without a body, the `If-None-Match` or `If-Modified-Since` precondition matched.
  if (!("body" in object)) return new Response(null, { status: 304, headers });

  return new Response(request.method === "HEAD" ? null : object.body, { headers });
};

// NOTE: An unknown page of the docs is no missing report: it has the other sites' 404 (src/pages/docs/).
const notFound = async (request: Request, env: Env) => {
  const docs = new URL(request.url).pathname.startsWith("/docs/");
  const page = await env.ASSETS.fetch(new URL(docs ? "/docs/404/" : "/404.html", request.url));

  return new Response(page.ok ? page.body : "Not found", {
    status: 404,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
};

const handle = async (request: Request, env: Env): Promise<Response> => {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response("Method not allowed", { status: 405, headers: { allow: "GET, HEAD" } });
  }

  const url = new URL(request.url);
  const [name, ...rest] = url.pathname.slice(1).split("/");

  if (!name || !/^[a-z0-9-]+$/.test(name)) return notFound(request, env);

  // NOTE: `/yuga` is a folder, its relative links need the slash.
  if (rest.length === 0) return Response.redirect(new URL(`/${name}/`, url).href, 301);

  const [first = "", ...inside] = rest;

  if (short.test(first)) {
    const listed = await env.REPORTS.list({ prefix: `${name}/${first}`, delimiter: "/", limit: 2 });
    const [match, other] = listed.delimitedPrefixes;

    // NOTE: Two commits sharing the short sha is ambiguous, neither is guessed.
    if (!match || other) return notFound(request, env);

    return Response.redirect(new URL(`/${match}${inside.join("/")}${url.search}`, url).href, 302);
  }

  if (full.test(first)) {
    if (inside.length === 0) return Response.redirect(new URL(`/${name}/${first}/`, url).href, 301);

    // NOTE: A commit's reports don't change once it's published, apart from a rerun of its CI.
    return serve(request, env, `${name}/${first}/${inside.join("/") || "index.html"}`, "public, max-age=3600", true);
  }

  const sha = await latest(env, name);

  if (!sha) return notFound(request, env);

  return serve(request, env, `${name}/${sha}/${rest.join("/") || "index.html"}`, "public, max-age=60");
};

/** Removes every commit's reports older than `days`, except each package's latest. */
const prune = async (env: Env) => {
  const cutoff = Date.now() - days * 864e5;
  const names: string[] = [];

  for (let cursor: string | undefined, done = false; !done; ) {
    const listed = await env.REPORTS.list({ delimiter: "/", cursor });

    names.push(...listed.delimitedPrefixes.map((prefix) => prefix.slice(0, -1)));
    cursor = listed.truncated ? listed.cursor : undefined;
    done = !listed.truncated;
  }

  for (const name of names) {
    const keep = await latest(env, name);
    const commits: string[] = [];

    for (let cursor: string | undefined, done = false; !done; ) {
      const listed = await env.REPORTS.list({ prefix: `${name}/`, delimiter: "/", cursor });

      commits.push(...listed.delimitedPrefixes.map((prefix) => prefix.slice(name.length + 1, -1)));
      cursor = listed.truncated ? listed.cursor : undefined;
      done = !listed.truncated;
    }

    for (const sha of commits.filter((commit) => full.test(commit) && commit !== keep)) {
      // NOTE: Without a `meta.json` there's no date, so it's kept (the rule `deploy-reports.sh` had).
      const meta = await env.REPORTS.get(`${name}/${sha}/meta.json`);
      const date = meta && Date.parse(((await meta.json()) as { date?: string }).date ?? "");

      if (!date || date >= cutoff) continue;

      for (let cursor: string | undefined, done = false; !done; ) {
        const listed = await env.REPORTS.list({ prefix: `${name}/${sha}/`, cursor });

        await env.REPORTS.delete(listed.objects.map((object) => object.key));
        cursor = listed.truncated ? listed.cursor : undefined;
        done = !listed.truncated;
      }

      console.log(`Removed ${name}/${sha}/, from ${new Date(date).toISOString()}.`);
    }
  }
};

export default {
  fetch: handle,
  scheduled: async (_controller, env, context) => context.waitUntil(prune(env)),
} satisfies ExportedHandler<Env>;
