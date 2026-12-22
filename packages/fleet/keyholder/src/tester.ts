// The keyholder's side of the AI tester's door: one test's call, with its key added, and what the tester says of the
// test. A call comes with the address it is for as its own, so that nothing of it need be written another way.

import type { Refused, TestCallCode, TestMalformed, Unanswered } from "../contract.ts";
import type { Deps } from "./deps.ts";
import { BODY_MAX_BYTES } from "./limits.ts";
import { ANSWERED_BY, ASKS, isTestName, KEYHOLDER, PROVIDER, TEST, type TesterAsks } from "./wire.ts";
import { withheld, withhold } from "./withhold.ts";

const answer = (value: object): Response =>
  Response.json(value, { headers: { [ANSWERED_BY]: KEYHOLDER, "cache-control": "no-store" } });
const refused = (code: TestCallCode | TestMalformed): Response =>
  answer({ ok: false, code } satisfies Refused<TestCallCode | TestMalformed>);

const asks = (value: string | null): value is TesterAsks => value === "call" || value === "goes-on" || value === "end";

/** What is not sent on: the door's own headers; any credential, since the only one is the key added here; and how the
 *  answer may be compressed, which the platform settles, so that what comes back can be read for the key. */
const KEPT_BACK = [TEST, ASKS, "authorization", "x-api-key", "accept-encoding"];

/** What the platform answers in the AI's place where its name leads nowhere, or to a private address. Where the name leads
 *  to an address of Cloudflare's own it answers 409, which an AI answers too, so that one is given on.
 *  https://developers.cloudflare.com/workers/runtime-apis/fetch/#outbound-fetch-ip-protections */
const UNREACHED = 530;

/** Answers one request of the tester's. */
// canon:6444ny — `fleet/ai-tester`: the locked container in which a team tests an AI that is not listed
export async function answerTester(deps: Deps, request: Request): Promise<Response> {
  const asked = request.headers.get(ASKS);
  if (!asks(asked))
    return answer({ ok: false, code: "request-unknown", field: null, build: deps.build } satisfies Unanswered);
  if (!deps.installed.ok) return answer(deps.installed);
  const test = request.headers.get(TEST);
  if (!isTestName(test)) return refused("test-malformed");
  const key = deps.testKey(test);
  if (asked === "goes-on") return answer(await key.goesOn());
  if (asked === "end") {
    await key.end();
    return answer({ ok: true });
  }

  // Before the key is lent, since the test may end for as long as the body takes to come.
  const body = await bodyOf(request);
  if (body === null) return refused("body-too-large");
  const lent = await key.lend(request.method, request.url);
  if (!lent.ok) return refused(lent.code);
  const secret = await deps.installed.settings.sealer.open(test, "test-key", lent.sealed);
  if (secret === null) {
    // The sealing key was changed, so it never opens again.
    await key.end();
    return refused("key-absent");
  }
  const headers = new Headers(request.headers);
  for (const name of KEPT_BACK) headers.delete(name);
  if (lent.credential === "bearer") headers.set("authorization", `Bearer ${secret}`);
  else headers.set("x-api-key", secret);
  let response: Response;
  try {
    const { url, method, signal } = request;
    response = await deps.fetch(new Request(url, { method, headers, body, redirect: "manual", signal }));
  } catch {
    return refused("provider-unavailable");
  }
  if (response.status === UNREACHED) {
    await response.body?.cancel();
    return refused("provider-unavailable");
  }
  return givenOn(response, secret);
}

/** Reads a request whole, so that it goes on with its length stated, as some servers need; `null` for one too long. */
async function bodyOf(request: Request): Promise<Uint8Array<ArrayBuffer> | null> {
  const parts: Uint8Array[] = [];
  let length = 0;
  for await (const part of (request.body ?? []) as AsyncIterable<Uint8Array>) {
    length += part.length;
    if (length > BODY_MAX_BYTES) return null;
    parts.push(part);
  }
  const whole = new Uint8Array(length);
  let at = 0;
  for (const part of parts) {
    whole.set(part, at);
    at += part.length;
  }
  return whole;
}

/** The AI's answer as it came, with the key kept out. */
// canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
function givenOn(response: Response, secret: string): Response {
  const headers = new Headers();
  for (const [name, value] of response.headers) headers.append(name, withheld(secret, value));
  // What is kept out changes the length.
  headers.delete("content-length");
  headers.set(ANSWERED_BY, PROVIDER);
  const { status } = response;
  const statusText = withheld(secret, response.statusText);
  return new Response(response.body?.pipeThrough(withhold(secret)) ?? null, { status, statusText, headers });
}
