// An engine asked with the team's key: giving the key, which only the keyholder ever has; searching by it; what the
// service answers; and removing it.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  beginSearchKey,
  chooseSearch,
  finishSearchKey,
  removeSearchKey,
  searchSettings,
  setTeamSearch,
} from "../../contract.ts";
import { givenKey } from "./giving.ts";
import {
  ANA,
  FAY,
  fakeHosting,
  found,
  GIL,
  held,
  ITEM,
  json,
  LIMITS,
  MINUTE,
  PLANTED,
  value,
  world,
} from "./support.ts";

type World = ReturnType<typeof world>;
const braveOf = async ({ ask }: World) => {
  const settings = await ask(ANA, searchSettings, {});
  assert.ok(typeof settings === "object");
  return settings.engines.find(({ engine }) => engine === "brave")?.standing;
};
const error = (status: number, code: string, headers?: Record<string, string>) => () =>
  json(status, { type: "ErrorResponse", error: { id: "1", status, code, detail: "…" } }, headers);
/** A team that chose the engine asked by key, with a host's search beside it. */
async function byKey(state: DurableObjectState) {
  const w = world(state, { hosting: fakeHosting(found(ITEM)).hosting });
  const { connection } = await givenKey(w);
  assert.equal(typeof (await w.ask(FAY, setTeamSearch, { engine: "brave" })), "object");
  return { w, connection };
}

export const Cases = casesObject({
  // canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
  "Brave is asked through the keyholder, for the words alone, and its results come as it gave them": async (state) => {
    const { w, connection } = await byKey(state);
    assert.deepEqual(value(await w.searched(ANA)), {
      engine: "brave",
      results: [{ address: ITEM.url, title: ITEM.title, says: ITEM.description }],
    });
    const [asked, ...more] = w.keyholder.calls;
    assert.deepEqual(more, []);
    assert.deepEqual([asked?.connection, asked?.route], [connection, "web-search"]);
    assert.deepEqual(JSON.parse(asked?.body ?? ""), {
      q: PLANTED,
      count: 10,
      result_filter: ["web"],
      spellcheck: false,
      text_decorations: false,
    });
    assert.ok(!w.stored().includes(PLANTED));
  },
  "an answer with no page in it found nothing": async (state) => {
    const { w } = await byKey(state);
    w.keyholder.does.answer = () => json(200, { type: "search", query: { original: PLANTED } });
    assert.deepEqual(value(await w.searched(ANA)).results, []);
  },
  "a key is given by an administrator told the keyholder's limits, and serves once they finish": async (state) => {
    const w = world(state);
    assert.equal(await w.ask(ANA, beginSearchKey, { engine: "brave", limitsTold: LIMITS }), "not_an_administrator");
    assert.equal(await w.ask(FAY, beginSearchKey, { engine: "brave", limitsTold: [] }), "limits_not_told");
    assert.equal(await w.ask(FAY, beginSearchKey, { engine: "exa", limitsTold: LIMITS }), "engine_takes_no_key");
    assert.equal(await w.ask(FAY, beginSearchKey, { engine: "kagi", limitsTold: LIMITS }), "engine_unknown");
    const begun = await w.ask(FAY, beginSearchKey, { engine: "brave", limitsTold: LIMITS });
    assert.ok(typeof begun === "object");
    assert.equal(begun.lapses, "2026-12-23T18:15:00.000Z");
    assert.equal(await braveOf(w), "key_needed");
    assert.equal(await w.ask(ANA, chooseSearch, { engine: "brave" }), "engine_unready");
    const brought = w.keyholder.gave(begun.give.ticket);
    // Another who is led to finish it gives the team no key.
    assert.equal(await w.ask(ANA, finishSearchKey, brought), "not_an_administrator");
    assert.equal(await w.ask(GIL, finishSearchKey, brought), "key_not_given");
    assert.equal(await w.ask(FAY, finishSearchKey, { ...brought, receipt: "receipt-9" as never }), "key_not_given");
    assert.equal(await braveOf(w), "key_needed");
    assert.equal(typeof (await w.ask(FAY, finishSearchKey, brought)), "object");
    assert.equal(await braveOf(w), "ready");
  },
  "a key whose confirmation was lost on the way is finished by asking again": async (state) => {
    const w = world(state);
    const begun = await w.ask(FAY, beginSearchKey, { engine: "brave", limitsTold: LIMITS });
    assert.ok(typeof begun === "object");
    const brought = w.keyholder.gave(begun.give.ticket);
    w.keyholder.does.confirm = { ok: false, code: "keyholder-unreachable", status: null };
    assert.equal(await w.ask(FAY, finishSearchKey, brought), "keyholder_unreachable");
    w.keyholder.does.confirm = null;
    assert.equal(typeof (await w.ask(FAY, finishSearchKey, brought)), "object");
    assert.equal(await braveOf(w), "ready");
  },
  "a key held already serves until the new one is confirmed": async (state) => {
    const { w, connection } = await byKey(state);
    w.later(MINUTE);
    const begun = await w.ask(GIL, beginSearchKey, { engine: "brave", limitsTold: LIMITS });
    assert.ok(typeof begun === "object");
    assert.equal(begun.give.ticket, connection);
    value(await w.searched(ANA));
    // The first key was confirmed before this one was begun, so it is not taken for it.
    assert.equal(
      await w.ask(GIL, finishSearchKey, { connection: connection as never, receipt: "receipt-9" as never }),
      "key_not_given",
    );
  },
  "a refusal of the key replaced says nothing of the one put in use meanwhile": async (state) => {
    const { w } = await byKey(state);
    const begun = await w.ask(GIL, beginSearchKey, { engine: "brave", limitsTold: LIMITS });
    assert.ok(typeof begun === "object");
    const answer = held();
    w.keyholder.holds.call = answer.until;
    w.keyholder.does.answer = error(422, "SUBSCRIPTION_TOKEN_INVALID");
    const searching = w.searched(ANA);
    assert.equal(typeof (await w.ask(GIL, finishSearchKey, w.keyholder.gave(begun.give.ticket))), "object");
    answer.letGo();
    const outcome = await searching;
    assert.equal(outcome.ok ? "" : outcome.code, "engine_unready");
    assert.equal(await braveOf(w), "ready");
    // The same words of the new key are kept, though its giver finishes it again.
    await w.searched(ANA);
    assert.equal(await braveOf(w), "key_refused");
    const again = { connection: begun.give.ticket as never, receipt: "receipt-9" as never };
    assert.equal(typeof (await w.ask(GIL, finishSearchKey, again)), "object");
    assert.equal(await braveOf(w), "key_refused");
  },
  "a begin that the keyholder did not answer leaves another administrator's to be finished": async (state) => {
    const w = world(state);
    const begun = await w.ask(FAY, beginSearchKey, { engine: "brave", limitsTold: LIMITS });
    assert.ok(typeof begun === "object");
    const brought = w.keyholder.gave(begun.give.ticket);
    w.keyholder.does.begin = { ok: false, code: "keyholder-unreachable", status: null };
    assert.equal(await w.ask(GIL, beginSearchKey, { engine: "brave", limitsTold: LIMITS }), "keyholder_unreachable");
    assert.equal(typeof (await w.ask(FAY, finishSearchKey, brought)), "object");
    assert.equal(await braveOf(w), "ready");
  },
  "a key given while another is being removed stays, and one only begun is still to be finished": async (state) => {
    const { w } = await byKey(state);
    for (const isFinishedFirst of [true, false]) {
      const answer = held();
      w.keyholder.holds.disconnect = answer.until;
      const removing = w.ask(FAY, removeSearchKey, { engine: "brave" });
      const begun = await w.ask(GIL, beginSearchKey, { engine: "brave", limitsTold: LIMITS });
      assert.ok(typeof begun === "object");
      const finish = () => w.ask(GIL, finishSearchKey, w.keyholder.gave(begun.give.ticket));
      if (isFinishedFirst) assert.equal(typeof (await finish()), "object");
      answer.letGo();
      assert.equal(typeof (await removing), "object");
      assert.equal(await braveOf(w), isFinishedFirst ? "ready" : "key_needed");
      if (!isFinishedFirst) assert.equal(typeof (await finish()), "object");
      value(await w.searched(ANA));
    }
  },
  // canon:4bcd76 — The assistant, whichever provider runs it, meets a refusal by offering the next route, never by getting around it
  "what the service refuses is told by its own code, with the engines that could serve in its place": async (state) => {
    const { w } = await byKey(state);
    const limits = { "x-ratelimit-reset": "2, 1419704" };
    for (const [answer, code, askAgain] of [
      [error(429, "RATE_LIMITED", limits), "search_refused", "2026-12-23T18:00:02.000Z"],
      [error(429, "QUOTA_LIMITED", limits), "search_refused", "2027-01-09T04:21:44.000Z"],
      [error(429, "RATE_LIMITED"), "search_refused", null],
      [error(422, "VALIDATION"), "search_refused", null],
      [error(500, "INTERNAL"), "search_unreached", null],
      [() => json(200, { type: "something else" }), "search_unreached", null],
      [error(402, "CREDIT_EXHAUSTED"), "search_no_credit", null],
      [error(422, "SUBSCRIPTION_TOKEN_INVALID"), "engine_unready", null],
    ] as const) {
      w.keyholder.does.answer = answer;
      assert.deepEqual(await w.searched(ANA), { ok: false, code, engine: "brave", askAgain, others: ["exa"] });
    }
    assert.equal(w.keyholder.calls.length, 8);
  },
  "a key the service no longer honors is said to be refused until another is given": async (state) => {
    const { w } = await byKey(state);
    const { answer } = w.keyholder.does;
    w.keyholder.does.answer = error(422, "SUBSCRIPTION_TOKEN_INVALID");
    await w.searched(ANA);
    assert.equal(await braveOf(w), "key_refused");
    assert.equal(await w.ask(ANA, chooseSearch, { engine: "brave" }), "engine_unready");
    w.keyholder.does.answer = answer;
    w.later(MINUTE);
    await givenKey(w);
    assert.equal(await braveOf(w), "ready");
  },
  "a key refused by the status of the answer alone is refused": async (state) => {
    const { w } = await byKey(state);
    for (const status of [401, 403]) {
      w.keyholder.does.answer = error(status, "UNKNOWN");
      const outcome = await w.searched(ANA);
      assert.equal(outcome.ok ? "" : outcome.code, "engine_unready");
      assert.equal(await braveOf(w), "key_refused");
      await givenKey(w);
      assert.equal(await braveOf(w), "ready");
    }
  },
  "a keyholder that does not answer, or has not the key, is told apart": async (state) => {
    const { w } = await byKey(state);
    for (const [code, comes, standing] of [
      ["keyholder-unreachable", "search_unreached", "ready"],
      ["provider-unavailable", "search_unreached", "ready"],
      ["route-not-offered", "engine_unready", "set_up_refused"],
      ["token-unreadable", "engine_unready", "key_refused"],
    ] as const) {
      w.keyholder.does.call = { ok: false, code };
      const outcome = await w.searched(ANA);
      assert.equal(outcome.ok ? "" : outcome.code, comes);
      assert.equal(await braveOf(w), standing);
    }
  },
  // canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
  "a key removed leaves the choice standing, and the search says that its engine is not set up": async (state) => {
    const { w, connection } = await byKey(state);
    assert.equal(await w.ask(ANA, removeSearchKey, { engine: "brave" }), "not_an_administrator");
    assert.equal(await w.ask(FAY, removeSearchKey, { engine: "kagi" }), "engine_unknown");
    assert.equal(await w.ask(FAY, removeSearchKey, { engine: "exa" }), "engine_takes_no_key");
    w.keyholder.does.disconnect = { ok: false, code: "keyholder-unreachable", status: 500 };
    assert.equal(await w.ask(FAY, removeSearchKey, { engine: "brave" }), "keyholder_unreachable");
    value(await w.searched(ANA));
    w.keyholder.does.disconnect = null;
    const removed = await w.ask(FAY, removeSearchKey, { engine: "brave" });
    assert.ok(typeof removed === "object");
    assert.deepEqual([removed.withdrawn, removed.settings.team], ["not-offered", "brave"]);
    assert.equal(await braveOf(w), "key_needed");
    assert.ok(!w.stored().includes(connection));
    assert.deepEqual(await w.searched(ANA), {
      ok: false,
      code: "engine_unready",
      engine: "brave",
      askAgain: null,
      others: ["exa"],
    });
    const again = await w.ask(FAY, removeSearchKey, { engine: "brave" });
    assert.ok(typeof again === "object");
    assert.equal(again.withdrawn, "nothing-held");
  },
  "a copy whose keyholder is absent, or of a build that does not know the engine, cannot set it up": async (state) => {
    const w = world(state);
    w.keyholder.does.providers = ["north"];
    assert.equal(await braveOf(w), "not_set_up");
    w.keyholder.does.version = { ok: false, code: "keyholder-absent" };
    assert.equal(await braveOf(w), "not_set_up");
    // One that only does not answer now may know it.
    w.keyholder.does.version = { ok: false, code: "keyholder-unreachable", status: null };
    assert.equal(await braveOf(w), "key_needed");
    w.keyholder.does.begin = { ok: false, code: "provider-unknown" };
    assert.equal(await w.ask(FAY, beginSearchKey, { engine: "brave", limitsTold: LIMITS }), "engine_unready");
    w.keyholder.does.begin = { ok: false, code: "keyholder-unreachable", status: null };
    assert.equal(await w.ask(FAY, beginSearchKey, { engine: "brave", limitsTold: LIMITS }), "keyholder_unreachable");
  },
  "a copy with no keyholder can set up no engine that takes a key": async (state) => {
    const w = world(state, { withKeyholder: false });
    assert.equal(await braveOf(w), "not_set_up");
    assert.equal(await w.ask(FAY, beginSearchKey, { engine: "brave", limitsTold: LIMITS }), "engine_unready");
    assert.equal(await w.ask(FAY, removeSearchKey, { engine: "brave" }), "engine_unready");
    const brought = { connection: "c" as never, receipt: "r" as never };
    assert.equal(await w.ask(FAY, finishSearchKey, brought), "engine_unready");
  },
});
