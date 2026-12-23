// The part of Turborepo's remote cache protocol (its `v8` endpoints) that keeping and finding passes needs, over one
// bucket. Turborepo sends only what passed, so every object is a pass.

import { type Refusal, refusalOf, type SigningKey } from "./access.ts";

/** Turborepo's hash of a task. */
export const HASH = /^[0-9a-f]{16}$/;
export const keyOf = (hash: string): string => `v1/${hash}`;
/** The most one artifact may hold; the largest package's compiled declarations are far below it. */
export const MOST_BYTES = 50_000_000;

export type Env = { readonly PASSES: Pick<R2Bucket, "get" | "head" | "put"> };
type Code = Refusal | "not_found" | "no_length" | "too_large" | "wrong_method";

const refuse = (status: number, code: Code): Response => Response.json({ code }, { status });

/** Answers one request. Every path, the unknown ones too, is refused before anything else to a caller who shows no
 *  token of this repository's `ci`. */
// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
export async function handle(
  request: Request,
  env: Env,
  now: number,
  keys: () => Promise<readonly SigningKey[]>,
): Promise<Response> {
  const refusal = await refusalOf(request.headers.get("authorization"), now, keys);
  if (refusal !== null) return refuse(refusal === "keys_unavailable" ? 503 : 401, refusal);

  const path = new URL(request.url).pathname;
  const hash = path.match(/^\/v8\/artifacts\/([^/]+)$/)?.[1];
  if (hash === "status" && request.method === "GET") return Response.json({ status: "enabled" });
  if (hash === undefined || !HASH.test(hash)) return refuse(404, "not_found");

  if (request.method === "GET") {
    const found = await env.PASSES.get(keyOf(hash));
    if (found === null) return refuse(404, "not_found");
    return new Response(found.body, { headers: { "content-length": String(found.size) } });
  }
  if (request.method === "HEAD") {
    const found = await env.PASSES.head(keyOf(hash));
    return new Response(null, { status: found === null ? 404 : 200 });
  }
  if (request.method === "PUT") {
    const length = Number(request.headers.get("content-length"));
    if (!(length > 0) || request.body === null) return refuse(411, "no_length");
    if (length > MOST_BYTES) return refuse(413, "too_large");
    // The first pass kept under a hash stands: a later one can only say the same, or be wrong.
    await env.PASSES.put(keyOf(hash), request.body, { onlyIf: new Headers({ "if-none-match": "*" }) });
    return Response.json({ urls: [] }, { status: 202 });
  }
  return refuse(405, "wrong_method");
}
