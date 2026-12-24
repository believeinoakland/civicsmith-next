// The search the hosting platform offers in the team's own account: what is sent, what its answers come to, and what a
// refusal tells.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { chooseSearch, searchSettings } from "../../contract.ts";
import { givenKey } from "./giving.ts";
import { ANA, FAY, fakeHosting, found, held, ITEM, json, MINUTE, PLANTED, value, wait, world } from "./support.ts";

const refused = (engine: string, code: string, askAgain: string | null = null, others: readonly string[] = []) => ({
  ok: false,
  code,
  engine,
  askAgain,
  others,
});
const NOT_READIED = () =>
  json(400, { success: false, errors: [{ code: 7003, message: "Please configure AI Gateway" }] });
const UNPAID = () => json(402, { success: false, errors: [{ code: "web_search_payment_required", message: "…" }] });

const NOT_ENABLED = () =>
  json(403, { errors: [{ code: 2042, message: "AI Gateway is not enabled for this account" }] });
const standingOf = async ({ ask }: ReturnType<typeof world>) => {
  const settings = await ask(ANA, searchSettings, {});
  assert.ok(typeof settings === "object");
  return settings.engines[0]?.standing;
};

export const Cases = casesObject({
  // canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
  "Exa is asked by name for the words alone, and its results come as it gave them": async (state) => {
    const { asked, hosting } = fakeHosting(
      found(ITEM, { url: "https://example.org/a" }, { title: "no address" }, { url: "javascript:alert(1)" }, null),
    );
    const { searched } = world(state, { hosting });
    assert.deepEqual(value(await searched(ANA)), {
      engine: "exa",
      results: [
        { address: ITEM.url, title: ITEM.title, says: ITEM.description },
        { address: "https://example.org/a", title: "", says: "" },
      ],
    });
    assert.deepEqual(asked, [{ gatewayId: "searches", query: PLANTED, provider: "exa", limit: 10 }]);
  },
  // canon:rf0e22 — The assistant may request a capture of a public address it found while working the question, or of one that differs from it only by a date or a short number
  "a result whose address is not public is left out": async (state) => {
    const addresses = [
      "http://localhost/x",
      "http://192.168.1.1/admin",
      "http://169.254.169.254/",
      "http://[::1]/",
      "https://intranet/",
      "https://user:pw@example.org/",
      "https://?q",
      "https://example.org/a b",
      "https://example.org/a#part",
    ];
    const { searched } = world(state, { hosting: fakeHosting(found(...addresses.map((url) => ({ url })))).hosting });
    assert.deepEqual(
      value(await searched(ANA)).results.map(({ address }) => address),
      ["https://example.org/a#part"],
    );
  },
  "of more results than were asked for the first ten are given": async (state) => {
    const items = Array.from({ length: 14 }, (_, at) => ({ url: `https://example.org/${at}` }));
    const { searched } = world(state, { hosting: fakeHosting(found(...items)).hosting });
    assert.deepEqual(
      value(await searched(ANA)).results.map(({ address }) => address),
      items.slice(0, 10).map(({ url }) => url),
    );
  },
  "a search that finds nothing is an answer": async (state) => {
    const { searched } = world(state, { hosting: fakeHosting(found()).hosting });
    assert.deepEqual(value(await searched(null)), { engine: "exa", results: [] });
  },
  // canon:x2ecqv — A member's own search, view or read is not an observation
  "nothing of a search is held here": async (state) => {
    const { searched, stored } = world(state, { hosting: fakeHosting(UNPAID, found(ITEM)).hosting });
    await searched(ANA);
    value(await searched(ANA));
    for (const kept of [PLANTED, ITEM.url, ITEM.title, ITEM.description]) assert.ok(!stored().includes(kept));
  },
  "the refusal an account's first request meets is asked once more": async (state) => {
    const { asked, hosting } = fakeHosting(NOT_READIED, found(ITEM));
    const { searched } = world(state, { hosting });
    assert.equal(value(await searched(ANA)).results.length, 1);
    assert.equal(asked.length, 2);
    assert.deepEqual(asked[0], asked[1]);
  },
  // canon:4bcd76 — The assistant, whichever provider runs it, meets a refusal by offering the next route, never by getting around it
  "a gateway that is refused twice is not set up, and is not asked a third time": async (state) => {
    const { asked, hosting } = fakeHosting(NOT_READIED);
    const { searched } = world(state, { hosting });
    assert.deepEqual(await searched(ANA), refused("exa", "engine_unready"));
    assert.equal(asked.length, 2);
  },
  // canon:4bcd76 — The assistant, whichever provider runs it, meets a refusal by offering the next route, never by getting around it
  "words the engine refuses are not sent again": async (state) => {
    const { asked, hosting } = fakeHosting(
      () => json(400, { errors: [{ code: 7003, message: "Model execution failed (User Input Error): not allowed" }] }),
      found(ITEM),
    );
    const { searched } = world(state, { hosting });
    assert.deepEqual(await searched(ANA), refused("exa", "search_refused"));
    assert.equal(asked.length, 1);
  },
  // canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
  "once it was told that no answer came, the words are not sent again": async (state) => {
    const late = held();
    const { asked, hosting } = fakeHosting(async () => {
      await late.until;
      return NOT_READIED();
    });
    const { searched } = world(state, { hosting, term: 5 });
    assert.deepEqual(await searched(ANA), refused("exa", "search_unreached"));
    late.letGo();
    await wait(20);
    assert.equal(asked.length, 1);
  },
  // canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
  "an engine that said it is not set up stands so, is offered to nobody, and is ready once it answers": async (
    state,
  ) => {
    const w = world(state, { hosting: fakeHosting(NOT_ENABLED, found(ITEM)).hosting });
    assert.deepEqual(await w.searched(ANA), refused("exa", "engine_unready"));
    assert.equal(await standingOf(w), "set_up_refused");
    await givenKey(w);
    assert.equal(typeof (await w.ask(ANA, chooseSearch, { engine: "brave" })), "object");
    w.keyholder.does.answer = () => json(500, {});
    assert.deepEqual(await w.searched(ANA), refused("brave", "search_unreached"));
    // It may have been mended without a word to us, so it can still be chosen.
    assert.equal(typeof (await w.ask(ANA, chooseSearch, { engine: "exa" })), "object");
    value(await w.searched(ANA));
    assert.equal(await standingOf(w), "ready");
  },
  // canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
  "a credit used up is told whichever status it is said with": async (state) => {
    const { hosting } = fakeHosting(() =>
      json(403, { errors: [{ code: 2049, message: "Insufficient balance; add money to your gateway or use BYOK" }] }),
    );
    const w = world(state, { hosting });
    assert.deepEqual(await w.searched(ANA), refused("exa", "search_no_credit"));
    assert.equal(await standingOf(w), "no_credit");
  },
  // canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
  "with no credit that is said, and it is asked again once credit was added": async (state) => {
    const { hosting } = fakeHosting(UNPAID, found(ITEM));
    const { searched, ask } = world(state, { hosting });
    const standing = async () => {
      const settings = await ask(ANA, searchSettings, {});
      assert.ok(typeof settings === "object");
      return settings.engines[0]?.standing;
    };
    assert.equal(await standing(), "ready");
    assert.deepEqual(await searched(ANA), refused("exa", "search_no_credit"));
    assert.equal(await standing(), "no_credit");
    value(await searched(ANA));
    assert.equal(await standing(), "ready");
  },
  "a limit on how often it is asked tells from when it may be, where that is said": async (state) => {
    const { hosting } = fakeHosting(
      () => json(429, {}, { "retry-after": "60" }),
      () => json(429, {}, { "retry-after": "Wed, 23 Dec 2026 18:02:00 GMT" }),
      () => json(429, {}),
      () => json(429, {}, { "retry-after": "Wed, 23 Dec 12026 18:02:00 GMT" }),
    );
    const { searched } = world(state, { hosting });
    assert.deepEqual(await searched(ANA), refused("exa", "search_refused", "2026-12-23T18:01:00.000Z"));
    assert.deepEqual(await searched(ANA), refused("exa", "search_refused", "2026-12-23T18:02:00.000Z"));
    assert.deepEqual(await searched(ANA), refused("exa", "search_refused"));
    // A moment that no instant can be written for says nothing.
    assert.deepEqual(await searched(ANA), refused("exa", "search_refused"));
  },
  "each other answer comes to its own code": async (state) => {
    const answers: readonly (readonly [string, () => Response | Promise<Response>])[] = [
      ["search_refused", () => json(400, { errors: [{ code: 7003, message: "a word it won't take" }] })],
      ["search_refused", () => json(451, {})],
      [
        "search_unreached",
        () => json(400, { errors: [{ code: 2005, message: "Failed to get response from provider" }] }),
      ],
      ["search_unreached", () => json(503, { errors: [{ code: 7005, message: "…" }] })],
      ["search_unreached", () => new Response("<html>", { status: 200 })],
      ["search_unreached", () => json(200, { items: "none" })],
      ["search_unreached", () => new Response(null, { status: 302 })],
      ["search_unreached", () => Promise.reject(new Error(`the way there broke on ${PLANTED}`))],
      ["engine_unready", NOT_ENABLED],
      ["engine_unready", () => json(403, { errors: [{ code: 2049, message: "Gateway authentication is required" }] })],
      [
        "engine_unready",
        () => json(400, { errors: [{ code: 2044, message: "Customer-provided provider credentials are required" }] }),
      ],
      ["engine_unready", () => json(404, {})],
    ];
    let at = 0;
    const { hosting } = fakeHosting(() => (answers[at] as (typeof answers)[number])[1]());
    const { searched } = world(state, { hosting });
    for (const [code] of answers) {
      assert.deepEqual(await searched(ANA), refused("exa", code), `answer ${at}`);
      at += 1;
    }
  },
  "an engine that never answers is waited for no longer than the term": async (state) => {
    const { hosting } = fakeHosting(() => new Promise<Response>(() => {}));
    const { searched } = world(state, { hosting, term: 5 });
    assert.deepEqual(await searched(ANA), refused("exa", "search_unreached"));
  },
  "a keyholder that never answers holds up neither the refusal of another engine nor the settings": async (state) => {
    const w = world(state, { hosting: fakeHosting(() => json(503, {}), NOT_READIED).hosting, term: 5 });
    await givenKey(w, FAY);
    w.keyholder.holds.version = held().until;
    const soon = <T>(work: Promise<T>) => Promise.race([work, wait(1000).then(() => "still waiting" as const)]);
    assert.deepEqual(await soon(w.searched(ANA)), refused("exa", "search_unreached", null, ["brave"]));
    assert.equal(typeof (await soon(w.ask(ANA, searchSettings, {}))), "object");
  },
  // canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
  "a copy with no search of its host's says that no engine is set up": async (state) => {
    const { searched, later } = world(state);
    later(MINUTE);
    assert.deepEqual(await searched(ANA), refused("exa", "engine_unready"));
  },
});
