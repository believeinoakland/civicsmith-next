import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import type { OwnAiName } from "../../contract.ts";
import { type Behaviour, MINUTE, STORE_AT, STORE_TOKEN, worldOf } from "./world.ts";

const NAME = `civicsmith-own-${"0a".repeat(16)}` as OwnAiName;
const OTHER = `civicsmith-own-${"0b".repeat(16)}` as OwnAiName;
const ADDRESS = "https://ai.example.org:8443/api/v1/chat/completions?team=1";
const HOST = "https://ai.example.org:8443";
const PROVIDERS = `https://api.cloudflare.com/client/v4/accounts/${STORE_AT.account}/ai-gateway/custom-providers`;

type Entry = {
  readonly id: string;
  readonly name: string;
  readonly slug: string;
  readonly base_url: string;
  readonly enable: boolean;
};

const failed = (status: number, code = 0): Response =>
  Response.json({ success: false, errors: [{ code, message: STORE_TOKEN }] }, { status });

/** The account's custom providers, as Cloudflare's pages have them: a slug stands once, a provider is off unless it is
 *  made on, and a search takes any part of an id, a name or a slug. */
function cloudflare(providers: Entry[] = []) {
  const said = (result: unknown) => Response.json({ success: true, result });
  const answer: Behaviour = ({ url, method, headers, body }) => {
    assert.equal(headers.get("authorization"), `Bearer ${STORE_TOKEN}`);
    const at = new URL(url);
    const base = `${at.origin}${at.pathname}`;
    if (method === "POST" && base === PROVIDERS) {
      const { name, slug, base_url, enable = false } = JSON.parse(body);
      if (providers.some((each) => each.slug === slug)) return failed(409, 1003);
      const made: Entry = { id: `id-${providers.length}`, name, slug, base_url, enable };
      providers.push(made);
      return said(made);
    }
    if (method === "GET" && base === PROVIDERS) {
      const search = at.searchParams.get("search") ?? "";
      const page = Number(at.searchParams.get("page")) - 1;
      const size = Number(at.searchParams.get("per_page"));
      const found = providers.filter(({ id, name, slug }) => [id, name, slug].some((text) => text.includes(search)));
      return said(found.slice(page * size, (page + 1) * size));
    }
    if (method === "DELETE") {
      const index = providers.findIndex(({ id }) => base === `${PROVIDERS}/${id}`);
      return index < 0 ? failed(404, 7002) : said(providers.splice(index, 1)[0]);
    }
    throw new Error(`Cloudflare is asked nothing by ${method} ${url}`);
  };
  return { answer, providers };
}

async function told(state: DurableObjectState, providers: Entry[] = []) {
  const world = await worldOf(state, {}, { hasStore: true });
  const service = cloudflare(providers);
  const answers = (count: number) => Array.from({ length: count }, () => service.answer);
  const tell = (name = NAME, address = ADDRESS) => world.main.tellGateway({ name, address });
  return { ...world, answers, answer: service.answer, providers, tell, forget: world.main.forgetAtGateway };
}

const refusal = (code: string) => ({ ok: false, code });
const entry = (id: string, slug: string, given: Partial<Entry> = {}): Entry => ({
  id,
  name: slug,
  slug,
  base_url: HOST,
  enable: true,
  ...given,
});

export const Cases = casesObject({
  // canon:x25wvn — When a team adds an AI that isn't listed and gives a key for it, Civicsmith itself tells the team's gateway of its address
  "the gateway is told of an AI's scheme and host alone, turned on, once however often it is asked": async (state) => {
    const { tell, next, answers, providers } = await told(state);
    next(...answers(4));
    const done = { ok: true, gateway: `custom-${NAME}` };
    assert.deepEqual(await tell(), done);
    assert.deepEqual(await tell(), done);
    // Another AI at the same host has a name of its own.
    assert.deepEqual(await tell(OTHER), { ok: true, gateway: `custom-${OTHER}` });
    assert.deepEqual(
      providers.map(({ slug, base_url, enable }) => [slug, base_url, enable]),
      [
        [NAME, HOST, true],
        [OTHER, HOST, true],
      ],
    );
  },

  // canon:x25wvn — When a team adds an AI that isn't listed and gives a key for it, Civicsmith itself tells the team's gateway of its address
  "what somebody changed at the gateway is told as that and left as it is": async (state) => {
    const { tell, next, answers, providers } = await told(state);
    for (const given of [{ base_url: "https://elsewhere.example" }, { base_url: `${HOST}/v2` }, { enable: false }]) {
      const changed = entry("id-1", NAME, given);
      providers.splice(0, 1, changed);
      next(...answers(2));
      assert.deepEqual(await tell(), refusal("gateway-changed"));
      assert.deepEqual(providers, [changed]);
    }
    providers.splice(0, 1, entry("id-1", NAME, { base_url: `${HOST}/` }));
    next(...answers(2));
    assert.ok((await tell()).ok);
  },

  // canon:x25wvn — When a team adds an AI that isn't listed and gives a key for it, Civicsmith itself tells the team's gateway of its address
  "what stands under the name is taken away and nothing else, and nothing there answers alike": async (state) => {
    const others = [
      entry("id-1", OTHER),
      entry("id-2", "civicsmith-opencode"),
      entry("id-3", `${NAME}-mine`),
      entry("id-4", "ours", { name: NAME }),
    ];
    const { forget, next, answers, answer, providers } = await told(state, [...others, entry("id-5", NAME)]);
    next(...answers(3));
    assert.deepEqual(await forget(NAME), { ok: true });
    assert.deepEqual(providers, others);
    assert.deepEqual(await forget(NAME), { ok: true });

    // Cloudflare says "not found" of what is gone meanwhile, and of what the credential has no access to.
    const mine = entry("id-5", NAME);
    providers.push(mine);
    const goes: Behaviour = (seen) => {
      providers.pop();
      return answer(seen);
    };
    next(answer, goes, answer);
    assert.deepEqual(await forget(NAME), { ok: true });
    providers.push(mine);
    next(answer, () => failed(404, 1004), answer);
    assert.deepEqual(await forget(NAME), refusal("gateway-not-granted"));
  },

  "a permission not granted, a refusal and a silence are told apart, and nothing Cloudflare said is given on": async (
    state,
  ) => {
    const { tell, forget, next, answer, providers } = await told(state);
    const failures: readonly [Behaviour, string][] = [
      [() => failed(403), "gateway-not-granted"],
      [() => failed(401), "gateway-refused"],
      [() => failed(400, 1002), "gateway-refused"],
      [() => failed(429), "gateway-unavailable"],
      [() => failed(500), "gateway-unavailable"],
      [() => new Response("no JSON"), "gateway-unavailable"],
      [() => Promise.reject(new Error(STORE_TOKEN)), "gateway-unavailable"],
    ];
    for (const [failure, code] of failures) {
      next(failure);
      assert.deepEqual(await tell(), refusal(code));
      next(failure);
      assert.deepEqual(await forget(NAME), refusal(code));
      providers.push(entry("id-1", NAME));
      next(answer, failure);
      assert.deepEqual(await tell(), refusal(code));
      next(answer, failure);
      assert.deepEqual(await forget(NAME), refusal(code));
      assert.equal(providers.length, 1);
      providers.pop();
    }
    // Taken by what the list doesn't show.
    next(() => failed(409, 1003), answer);
    assert.deepEqual(await tell(), refusal("gateway-unavailable"));
  },

  "an answer that never comes ends the asking well within five minutes, and what was made is found the next time":
    async (state) => {
      const { tell, next, answers, answer, providers, waits, seen } = await told(state);
      next(async (asked) => {
        await answer(asked);
        return new Promise(() => {});
      });
      const waited = tell();
      while (providers.length === 0) await new Promise((resolve) => setTimeout(resolve, 0));
      assert.ok((waits.at(-1)?.ms ?? Number.POSITIVE_INFINITY) < 5 * MINUTE);
      waits.at(-1)?.end();
      assert.deepEqual(await waited, refusal("gateway-unavailable"));
      assert.equal(seen.length, 1);
      next(...answers(2));
      assert.ok((await tell()).ok);
      assert.equal(providers.length, 1);
    },

  "only a drawn name and a public address are taken, and without the credential nothing is asked": async (state) => {
    const { tell, forget, seen } = await told(state);
    for (const name of ["", "civicsmith-opencode", "ours", `${NAME}0`, `${NAME}/..`, NAME.toUpperCase()]) {
      assert.deepEqual(await tell(name as OwnAiName), refusal("own-ai-name-malformed"));
      assert.deepEqual(await forget(name as OwnAiName), refusal("own-ai-name-malformed"));
    }
    for (const address of ["", "http://ai.example.org/v1", "https://10.0.0.1/v1", "https://ai.internal/v1"])
      assert.deepEqual(await tell(NAME, address), refusal("address-not-public"));
    assert.equal(seen.length, 0);
    const { main } = await worldOf(state);
    assert.deepEqual(await main.tellGateway({ name: NAME, address: ADDRESS }), refusal("store-not-installed"));
    assert.deepEqual(await main.forgetAtGateway(NAME), refusal("store-not-installed"));
  },
});
