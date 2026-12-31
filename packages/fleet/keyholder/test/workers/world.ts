// A keyholder with stand-ins for what is outside it: the providers' sign-in services and AIs, the clock, and the main
// program's and the browser's sides. Its connection is kept in the case's own object. No secret here is a real one.

import assert from "node:assert/strict";
import {
  type ConnectionName,
  keyholder,
  type ProviderId,
  providers,
  type Receipt,
  type Registration,
  type Returned,
  type RouteName,
  type TestName,
  testCalls,
} from "../../contract.ts";
import { answerBrowser } from "../../src/browser.ts";
import { connectionOver } from "../../src/connection.ts";
import type { Deps } from "../../src/deps.ts";
import { placeOver } from "../../src/key-store.ts";
import { lastingKeyOver } from "../../src/lasting-key.ts";
import { answerMainProgram } from "../../src/main-program.ts";
import { answerProgram, keepingOver } from "../../src/program-door.ts";
import { programSignInOver } from "../../src/program-sign-in.ts";
import { type Bytes, base64url } from "../../src/seal.ts";
import { settingsOf } from "../../src/settings.ts";
import { testKeyOver } from "../../src/test-key.ts";
import { answerTester } from "../../src/tester.ts";

export const NAME = "connection-1" as ConnectionName;
export const TEST = "AITEST-1" as TestName;
/** The installation's account and gateway, and the store the gateway reads. */
export const STORE_AT = { account: "acc0", gateway: "team-gateway", store: "store0" } as const;
export const STORE_TOKEN = "the-stand-in-of-a-token";
/** Far ahead of the runtime's own clock, by which it would run an alarm set in the past at once. */
export const START = Date.parse("2046-01-01T12:00:00Z");
export const MINUTE = 60_000;
export const HOUR = 60 * MINUTE;
export const DAY = 24 * HOUR;
export const ADDRESS = "https://keyholder.example";
export const RETURN_TO = "https://team.example/ai/connected?from=keyholder";

const TOKEN_ENDPOINT = "https://auth.openai.com/api/accounts/oauth/token";
const REVOKE_ENDPOINT = "https://auth.openai.com/oauth/withdraw-stand-in";

/** One request as a provider saw it. */
export type Seen = { readonly url: string; readonly method: string; readonly headers: Headers; readonly body: string };

/** Something a case waits for, and what makes it happen. */
export function event() {
  let happen = () => {};
  const happened = new Promise<void>((resolve) => {
    happen = resolve;
  });
  return { happened, happen };
}

/** What the stand-in answers in place of its ordinary answer: `null` to go on as usual. */
export type Behaviour = (seen: Seen) => Response | Promise<Response | null> | null;

const json = (value: object, status = 200) => Response.json(value, { status });
const encoded = (value: object) => base64url(new TextEncoder().encode(JSON.stringify(value)));

const RSA = {
  name: "RSASSA-PKCS1-v1_5",
  hash: "SHA-256",
  modulusLength: 2048,
  publicExponent: new Uint8Array([1, 0, 1]),
} as const;
const EC = { name: "ECDSA", namedCurve: "P-256", hash: "SHA-256" } as const;
const newKeys = (kind: typeof RSA | typeof EC) =>
  crypto.subtle.generateKey(kind, true, ["sign", "verify"]) as Promise<CryptoKeyPair>;

/** Storage in memory, for a second object of a case: a case has one of the runtime's. */
export function inMemory(kept = new Map<string, unknown>()): DurableObjectStorage {
  const storage = {
    get: async (key: string) => kept.get(key),
    async put(key: string | object, value?: unknown) {
      for (const [k, v] of typeof key === "string" ? [[key, value] as const] : Object.entries(key)) kept.set(k, v);
    },
    delete: async (key: string) => kept.delete(key),
    deleteAll: async () => kept.clear(),
    setAlarm: async () => {},
    deleteAlarm: async () => {},
  };
  return storage as unknown as DurableObjectStorage;
}

/** What Cloudflare says to a key that may do everything, as far as a key is tried when it is given. */
async function toAnyKey({ url, method }: Request): Promise<Response> {
  if (method === "DELETE") return json({ success: false }, 404);
  const { pathname } = new URL(url);
  const gateway = { id: STORE_AT.gateway, secret_name_format: "id", store_id: STORE_AT.store };
  const result = pathname.endsWith("/verify")
    ? { id: "token-1", status: "active" }
    : pathname.endsWith(`/gateways/${STORE_AT.gateway}`)
      ? gateway
      : pathname.endsWith("/stores")
        ? [{ id: STORE_AT.store }]
        : [];
  return json({ success: true, result });
}

/** A world whose installation has `registrations`, over a case's object. `service` stands in for Cloudflare's own service
 *  wherever a case sets no other answer (`cloudflare.ts`). With `hasGateway` the installation has a gateway, and with
 *  `hasStore` the team has given its lasting key to it too, `STORE_TOKEN`. */
export async function worldOf(
  state: DurableObjectState,
  registrations: Readonly<Record<string, Registration>> = {},
  given: {
    readonly secrets?: Record<string, string>;
    readonly hasGateway?: boolean;
    readonly hasStore?: boolean;
    readonly service?: Behaviour;
  } = {},
) {
  let clock = START;
  let issued = 0;
  const seen: Seen[] = [];
  const behaviours: Behaviour[] = [];
  const work: Promise<unknown>[] = [];
  const tokens = new Set<string>();
  const keys = await newKeys(RSA);
  const curved = await newKeys(EC);
  const strangers = await newKeys(RSA);
  /** The waits the keyholder has set a limit to. */
  const waits: { readonly ms: number; readonly end: () => void }[] = [];
  /** What the ID token of the next sign-in says, over what it should; `forged` signs it with another's key. */
  const identity: { claims: Record<string, unknown>; forged: boolean; algorithm: string } = {
    claims: {},
    forged: false,
    algorithm: "RS256",
  };
  /** The nonce and the client the last page was opened with, as the provider would remember them. */
  let opened = { nonce: "", client: "" };

  const fresh = (kind: string) => {
    const token = `${kind}-${++issued}-${"abcabcabd".repeat(4)}`;
    tokens.add(token);
    return token;
  };

  async function idToken(client: string): Promise<string> {
    const claims = {
      iss: "https://auth.openai.com",
      aud: client,
      exp: clock / 1000 + 600,
      nonce: opened.nonce,
      sub: "account-1",
      ...identity.claims,
    };
    const es = identity.algorithm === "ES256";
    const signed = `${encoded({ alg: identity.algorithm, kid: es ? "k2" : "k1" })}.${encoded(claims)}`;
    const { privateKey } = identity.forged ? strangers : es ? curved : keys;
    const signature = await crypto.subtle.sign(es ? EC : RSA, privateKey, new TextEncoder().encode(signed));
    return `${signed}.${base64url(new Uint8Array(signature))}`;
  }

  async function ordinary({ url, body }: Seen): Promise<Response> {
    if (url === TOKEN_ENDPOINT) {
      const form = new URLSearchParams(body);
      const client = form.get("client_id") ?? opened.client;
      return json({
        access_token: fresh("access"),
        refresh_token: fresh("refresh"),
        token_type: "Bearer",
        expires_in: 3600,
        scope: "chatgpt.tokens.use.direct email offline_access openid profile resource.invoke",
        ...(form.get("grant_type") === "authorization_code" ? { id_token: await idToken(client) } : {}),
      });
    }
    if (url === "https://auth.openai.com/.well-known/jwks.json") {
      const jwk = async (pair: CryptoKeyPair, kid: string) => ({
        ...(await crypto.subtle.exportKey("jwk", pair.publicKey)),
        kid,
      });
      return json({ keys: [await jwk(keys, "k1"), await jwk(curved, "k2")] });
    }
    if (url === "https://auth.openai.com/.well-known/openid-configuration") {
      return json({ revocation_endpoint: REVOKE_ENDPOINT });
    }
    if (url === REVOKE_ENDPOINT || url === "https://huggingface.co/oauth/revoke") return new Response(null);
    if (url === "https://openrouter.ai/api/v1/auth/keys") return json({ key: fresh("key"), user_id: "u" });
    if (url === "https://huggingface.co/oauth/token") {
      return json({ access_token: fresh("access"), expires_in: 28_800, scope: "inference-api" });
    }
    return new Response("data: hello\n\n", { headers: { "content-type": "text/event-stream" } });
  }

  const fetch = async (request: Request): Promise<Response> => {
    // As the platform does: a redirect not to be followed comes back as it is.
    assert.equal(request.redirect, "manual");
    const { url, method, headers } = request;
    const each: Seen = { url, method, headers, body: await request.text() };
    seen.push(each);
    const ended = new Promise<never>((_, reject) => {
      request.signal.addEventListener("abort", () => reject(new Error("no longer waited for")));
    });
    const answered = async () => (await behaviours.shift()?.(each)) ?? (await given.service?.(each)) ?? null;
    return (await Promise.race([answered(), ended])) ?? ordinary(each);
  };
  let draws = 0;
  const random = (length: number): Bytes => {
    // Different at each draw and the same at each run.
    draws++;
    return Uint8Array.from({ length }, (_, at) => (draws * 37 + at * 11) % 256);
  };
  const installed = (sealingKey: string) =>
    settingsOf(
      {
        SEALING_KEY: sealingKey,
        ADDRESS,
        RETURN_TO,
        REGISTRATIONS: JSON.stringify(registrations),
        CLIENT_SECRETS: JSON.stringify(given.secrets ?? {}),
        ...(given.hasGateway || given.hasStore ? { KEY_STORE: JSON.stringify(STORE_AT) } : {}),
      },
      random,
    );

  /** What the object of the team's lasting key keeps. */
  const lastingKept = new Map<string, unknown>();

  /** The program over the case's object, as one run of it. A later run finds what an earlier one kept. */
  function run(sealingKey = "s".repeat(32)) {
    const settled = installed(sealingKey);
    assert.ok(settled.ok);
    const outside = {
      fetch,
      limit: (ms: number) => {
        const controller = new AbortController();
        waits.push({ ms, end: () => controller.abort() });
        return controller.signal;
      },
      now: () => clock,
    };
    const testKey = testKeyOver(state.storage, { sealer: settled.settings.sealer, now: () => clock });
    const kept = connectionOver(state.storage, {
      providers,
      settings: settled.settings,
      random,
      ...outside,
      later: (promise) => work.push(promise),
    });
    const programSignIn = programSignInOver(state.storage, { sealer: settled.settings.sealer, now: () => clock });
    const { keyStore: at, sealer } = settled.settings;
    const lastingOver = (reached: typeof outside) =>
      lastingKeyOver(inMemory(lastingKept), { at, sealer, random, ...reached });
    const lasting = lastingOver(outside);
    const places = new Map<string, ReturnType<typeof placeOver>>();
    const deps: Deps = {
      providers,
      installed: settled,
      build: "1.2.3",
      connection: (name) => {
        assert.equal(name, NAME);
        return kept;
      },
      testKey: (name) => {
        assert.equal(name, TEST);
        return testKey;
      },
      place: (name) => {
        const place = places.get(name) ?? placeOver({ ...outside, at, sealer, lastingKey: () => lasting });
        places.set(name, place);
        return place;
      },
      lastingKey: () => lasting,
      programSignIn: () => programSignIn,
      ...outside,
    };
    const main = keyholder({ fetch: (url, init) => answerMainProgram(deps, new Request(url, init)) });
    const tester = testCalls({ fetch: (request) => answerTester(deps, request) });
    const host = keepingOver(deps);
    /** What the container of a program is answered. */
    const out = (program: string, request: Request) => answerProgram(deps, program, request);
    return { deps, kept, testKey, main, tester, host, out, lastingOver };
  }
  const { deps, kept, testKey, main, tester, host, out, lastingOver } = run();
  if (given.hasStore) {
    const lasting = lastingOver({ fetch: toAnyKey, limit: () => new AbortController().signal, now: () => clock });
    const { ticket } = await lasting.begin();
    assert.deepEqual(await lasting.give(ticket, STORE_TOKEN), { ok: true });
  }

  /** Sends the browser to the keyholder, and returns what it then brings the main program. */
  async function browse(
    request: Request,
  ): Promise<Returned & { readonly refused?: string; readonly receipt?: Receipt }> {
    const response = await answerBrowser(deps, request);
    assert.equal(response.status, 303);
    assert.equal(response.headers.get("referrer-policy"), "no-referrer");
    const location = new URL(response.headers.get("location") ?? "");
    assert.equal(location.origin + location.pathname, "https://team.example/ai/connected");
    const { from, ...brought } = Object.fromEntries(location.searchParams);
    assert.equal(from, "keyholder");
    return brought as Returned;
  }

  const world = {
    main,
    tester,
    host,
    out,
    kept,
    testKey,
    deps,
    run,
    seen,
    tokens,
    identity,
    work,
    waits,
    lastingKept,
    browse,
    /** Makes the provider answer the next requests so, one each. */
    next: (...answers: Behaviour[]) => behaviours.push(...answers),
    pass: (ms: number) => {
      clock += ms;
    },
    now: () => clock,
    /** Requests to an address, in order. */
    to: (url: string) => seen.filter((each) => each.url === url),

    /** The tokens OpenAI was asked to withdraw. */
    withdrawn: () => world.to(REVOKE_ENDPOINT).map(({ body }) => new URLSearchParams(body).get("token")),

    /** What the provider's page would remember, as the person opens it. */
    open(page: string) {
      const query = new URL(page).searchParams;
      const client = query.get("client_id") ?? "";
      opened = { nonce: query.get("nonce") ?? "", client: client === "dynamic_agent_client" ? "issued-1" : client };
      return query;
    },
    /** The provider sends the browser back. */
    back: (provider: string, parameters: Record<string, string>) =>
      browse(new Request(`${ADDRESS}/return/${provider}?${new URLSearchParams(parameters)}`)),
    /** The person sends the form. */
    give: (form: { action: string; ticket: string; ticketField: string; givenField: string }, text: string) =>
      browse(
        new Request(form.action, {
          method: "POST",
          body: new URLSearchParams({ [form.ticketField]: form.ticket, [form.givenField]: text }),
        }),
      ),

    /** Begins a sign-in that the provider sends back, and opens its page. */
    async begin(provider: string) {
      const begun = await main.begin({ connection: NAME, provider: provider as ProviderId, way: "sign-in" });
      assert.ok(begun.ok && begun.way === "sign-in" && begun.ends === "returned", JSON.stringify(begun));
      return { page: begun.page, state: world.open(begun.page).get("state") ?? "" };
    },
    /** Signs in, whole. */
    async signIn(provider: string) {
      const { state } = await world.begin(provider);
      const { receipt } = await world.back(provider, { code: "code-1", state });
      return world.confirm(receipt);
    },
    async confirm(receipt: Receipt | undefined) {
      assert.ok(receipt);
      const confirmed = await main.confirm({ connection: NAME, receipt });
      assert.ok(confirmed.ok, JSON.stringify(confirmed));
      return confirmed.held;
    },
    /** Enters a token, whole. */
    async enter(token: string, provider = "huggingface") {
      const begun = await main.begin({ connection: NAME, provider: provider as ProviderId, way: "entered" });
      assert.ok(begun.ok && begun.way === "entered");
      return world.confirm((await world.give(begun.give, token)).receipt);
    },
    ask: (route = "responses", body: string | null = "{}", through = main) =>
      through.call({ connection: NAME, route: route as RouteName, body }),
    /** The token a call was made with, as the provider saw it, and what the provider answered. */
    async called(route?: string, body?: string | null) {
      const answer = await world.ask(route, body);
      assert.ok(answer.ok, JSON.stringify(answer));
      const text = await new Response(answer.body).text();
      return { answer, text, token: seen.at(-1)?.headers.get("authorization")?.replace("Bearer ", "") };
    },
    async code(route?: string, body?: string | null, through = main) {
      const answer = await world.ask(route, body, through);
      assert.ok(!answer.ok, "the call was answered");
      return answer.code;
    },
  };
  return world;
}

export const CLIENT = { "openai-chatgpt": { by: "client", client: "oaiapp_team" } } as const;
export const SELF = { "openai-chatgpt": { by: "self", name: "Civicsmith" } } as const;
export const HUGGING = { huggingface: { by: "client", client: "hf-app" } } as const;
export { REVOKE_ENDPOINT, TOKEN_ENDPOINT };
