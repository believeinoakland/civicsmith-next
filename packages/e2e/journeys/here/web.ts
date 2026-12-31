// The web as a copy finds it here: the made-up sites of the made-up town of Port Ellery, and nothing else. Every request
// that leaves a program is answered by this, and written down in the copy's `left.txt`, so what tried to leave is seen.
import { appendFileSync, existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { SITE } from "./papers.ts";
import type { Service } from "./serve.ts";

/** The file by which a walker turns the town's website over to its next version: any words in it do. */
export const TURNED = "website-turned";

export const webOf =
  (folder: string): Service =>
  (request) => {
    const url = new URL(request.url);
    appendFileSync(join(folder, "left.txt"), `${new Date().toISOString()} ${request.method} ${url.href}\n`);
    const isTurned = existsSync(join(folder, TURNED)) && readFileSync(join(folder, TURNED), "utf8") !== "";
    const page = SITE[`${url.host}${url.pathname}`];
    if (page === undefined || request.method !== "GET") return new Response("There is nothing here.", { status: 404 });
    const { type, first, then = first } = page;
    return new Response(isTurned ? then : first, { headers: { "content-type": type } });
  };
