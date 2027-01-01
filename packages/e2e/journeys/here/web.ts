// The web as a copy finds it here: the made-up sites of the made-up town of Port Ellery, and nothing else. Every request
// that leaves a program is answered by this, and written down in the copy's `left.txt`, so what tried to leave is seen.
import { appendFileSync, existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { SITE } from "./papers.ts";
import type { Service } from "./serve.ts";
import { OWN_AI, standIn } from "./stand-in.ts";

/** The file by which a walker turns pages of the town's website over to their next version: one address a line, without
 *  its `https://`. */
export const TURNED = "website-turned";

export const webOf =
  (folder: string): Service =>
  (request) => {
    const url = new URL(request.url);
    appendFileSync(join(folder, "left.txt"), `${new Date().toISOString()} ${request.method} ${url.href}\n`);
    const at = `${url.host}${url.pathname}`;
    if (at === OWN_AI && request.method === "POST") return standIn(folder)(request);
    const page = SITE[at];
    if (page === undefined || !["GET", "HEAD"].includes(request.method))
      return new Response("There is nothing here.", { status: 404 });
    const kept = join(folder, TURNED);
    const isTurned = existsSync(kept) && readFileSync(kept, "utf8").split(/\s+/).includes(at);
    const { type, first, then = first } = page;
    return new Response(request.method === "HEAD" ? null : isTurned ? then : first, {
      headers: { "content-type": type },
    });
  };
