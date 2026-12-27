// Taking the list, with what it does to accounts, and the catalog as members read it.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type AiList,
  aiCatalog,
  aiResults,
  allowAis,
  doubtfulWords,
  keepFromAi,
  registerAccountsOnPlans,
  requireCheck,
  writeCheck,
} from "../../contract.ts";
import { result } from "./gate.ts";
import { adapter, each, FREE, from, KEYS, LARGE, listOf, PARTS, SMALL, withAi, withPlan } from "./lists.ts";
import { listKey } from "./signing.ts";
import { actor, at, DAY, refusedWith, type World, world } from "./support.ts";

type Given = Omit<AiList, "unread">;
const TEAM = { kind: "team" } as const;

const held = async (w: World) => (await w.look(w.fay, aiCatalog, { project: null })).list;
/** Publishes a list and has the consumer fetch it the next day. */
async function published(w: World, list: Given | string, key = w.key) {
  w.published.list = await key.sign(list);
  await w.later(DAY);
  await w.fire();
  return held(w);
}

export const Cases = casesObject({
  // canon:37103q — One small service on Civicsmith's own account publishes the signed list and receives sealed test results it cannot open
  "a list is taken only when a key given signed it, it reads, it is newer, and it names all the one held named": async (
    state,
  ) => {
    const w = await world(state);
    assert.deepEqual(await held(w), {
      number: 1,
      issued: "2026-12-20T12:00:00Z",
      fetched: null,
      old: false,
      newerUnread: false,
      unread: [],
    });
    const second = { ...listOf(), number: 2 };
    assert.equal((await published(w, second, await listKey()))?.number, 1);
    assert.equal((await published(w, "{"))?.number, 1);
    assert.equal((await published(w, { ...second, ais: second.ais.slice(1) }))?.number, 1);
    assert.equal((await published(w, { ...second, plans: [] }))?.number, 1);
    const taken = await published(w, second);
    assert.deepEqual([taken?.number, taken?.fetched], [2, at(w.now())]);
    assert.equal((await published(w, listOf()))?.number, 2);
    // Its text changed after it was signed.
    const signed = await w.key.sign({ ...listOf(), number: 9 });
    w.published.list = { ...signed, text: signed.text.replace('"number":9', '"number":8') };
    await w.later(DAY);
    await w.fire();
    assert.equal((await held(w))?.number, 2);
  },

  "a list held that this release cannot read is replaced only as any other is": async (state) => {
    const w = await world(state);
    const fifth = { ...listOf(), number: 5 };
    assert.equal((await published(w, fifth))?.number, 5);
    w.spoil("list");
    assert.equal(await published(w, { ...fifth, number: 4 }), null);
    assert.equal(await published(w, { ...fifth, number: 6, ais: fifth.ais.slice(1) }), null);
    assert.equal((await published(w, { ...fifth, number: 6 }))?.number, 6);
  },

  // canon:qwxs1r — The latest catalog is reachable at all times, whatever the software release schedule
  "a list naming what this release cannot read still names it, so its retirements arrive": async (state) => {
    const w = await world(state);
    const list = withAi(SMALL, {
      standing: { standing: "retired", from: from("2026-12-22T00:00:00Z"), because: "other" },
    });
    const unknown = {
      ...list,
      number: 2,
      plans: list.plans.map((one) => (one.plan === FREE ? { ...one, kind: "barter" } : one)),
    };
    const now = await published(w, unknown as unknown as Given);
    assert.deepEqual([now?.number, now?.unread.map((entry) => entry.id)], [2, [FREE]]);
    const { entries, plans, doubtful } = await w.look(w.fay, aiCatalog, { project: null });
    // canon:wrnn3d — A subscription connects through its provider's own program where there is one, and otherwise through the keyholder
    const words = plans.map(({ plan, signIn }) => ({ plan, words: doubtfulWords(signIn) }));
    assert.deepEqual(
      doubtful,
      words.filter((one) => one.words.length > 0),
      "each plan with its provider's doubtful words, and no other",
    );
    const small = entries.find((entry) => entry.ai.ai === SMALL);
    assert.deepEqual(small?.notOffered.ask, [{ why: "retired" }]);
  },

  // canon:k2bt7h — A copy that cannot fetch the list keeps the last one, and says after two weeks that it is old
  "a copy that cannot fetch keeps its list and says after two weeks that it is old, and that a newer one is out":
    async (state) => {
      const w = await world(state);
      await published(w, { ...listOf(), number: 2 });
      w.published.list = null;
      await w.later(13 * DAY);
      await w.fire();
      assert.equal((await held(w))?.old, false);
      await w.later(DAY);
      await w.fire();
      assert.deepEqual([(await held(w))?.old, (await held(w))?.number], [true, 2]);
      // Fetched again, the same list is not old.
      assert.equal((await published(w, { ...listOf(), number: 2 }))?.old, false);
      const newer = { ...listOf(), number: 3, format: "civicsmith-ai-list/2" } as unknown as Given;
      assert.deepEqual([(await published(w, newer))?.newerUnread, (await held(w))?.number], [true, 2]);
      assert.equal((await published(w, { ...listOf(), number: 4 }))?.newerUnread, false);
    },

  "a list the release ships that does not verify leaves no listed AI, and everything else works": async (state) => {
    const w = await world(state, { signedBy: await listKey() });
    assert.equal(await held(w), null);
    assert.deepEqual([w.held.now().plans, w.accounts.told], [[], []]);
    await w.done(w.fay, keepFromAi, { what: TEAM, on: true, reason: "Not yet" });
    assert.equal(w.kept()?.team, true);
    assert.equal((await published(w, listOf()))?.number, 1);
  },

  // canon:zt33tv — A model is offered for a piece of work only where it meets every privacy check in force there and passes Civicsmith's tests
  "the catalog says of every AI why it is not offered, and that a provider no longer serves it only where no plan does":
    async (state) => {
      const list = {
        ...withPlan(
          FREE,
          { standing: { standing: "lapsed", from: from("2026-12-01T00:00:00Z"), because: "answers_changed" } },
          withAi(SMALL, { adapter: adapter("north", 9) }),
        ),
        results: [
          {
            ai: null,
            name: "A model at home",
            ...{ adapter: "north", parts: each(PARTS, result("passes")) },
            jobs: [],
            tests: [{ by: null, nameUnchecked: true, day: from<never>("2026-12-01"), grade: "B" }],
          },
        ],
      };
      const w = await world(state, { list });
      const ann = await w.member("ann");
      const why = async (id: string) => {
        const { entries } = await w.look(ann, aiCatalog, { project: null });
        return entries.find((entry) => entry.ai.ai === id)?.notOffered.ask;
      };
      assert.deepEqual(await why(LARGE), []);
      assert.deepEqual(await why(SMALL), [{ why: "needs_newer_release" }]);
      assert.deepEqual(await why("south-one"), [{ why: "plan_ended" }]);
      await w.done(w.fay, allowAis, { for: TEAM, ais: [SMALL] });
      assert.deepEqual(await why(LARGE), [{ why: "not_allowed", by: "team" }]);
      await w.done(w.fay, allowAis, { for: TEAM, ais: null });
      assert.deepEqual(await w.look(ann, aiResults, {}), list.results);

      // One a provider serves no more on a plan is kept from that plan alone, until a newer list comes.
      const on = { plan: KEYS, way: "key" } as const;
      const offered = () => w.held.now().offered(LARGE, on, { part: "ask", project: null, member: actor("ann") });
      const report = (names: readonly string[]) =>
        w.joined((tx) => w.held.modelGone(tx, { ai: LARGE, plan: KEYS, names }));
      const [asked] = w.held.now().asked(on);
      assert.ok(asked !== undefined);
      // A late report on a model no more asked for says nothing of the one that is.
      report(["an older one"]);
      assert.deepEqual(offered(), []);
      report([asked.model]);
      assert.deepEqual(offered(), [{ why: "model_gone", plan: KEYS }]);
      assert.deepEqual(await why(LARGE), []);
      // A plan that a check keeps it from reaches it all the same.
      const { check } = await w.done(w.fay, writeCheck, { words: "We have asked them." });
      const need = (required: boolean) =>
        w.done(w.fay, requireCheck, { for: TEAM, check, required, acceptsExceptions: false });
      await need(true);
      assert.deepEqual(await why(LARGE), [{ why: "check_unanswered", check }]);
      await need(false);
      const project = await w.project(w.fay, "The Harbor");
      refusedWith(await w.act(ann, aiCatalog, { project }), "not_a_participant");
      await published(w, { ...list, number: 2 });
      assert.deepEqual(offered(), []);
    },

  "a list is taken with what it does to accounts or not at all, and none is taken before the accounts are registered":
    async (state) => {
      const alone = await world(state, { alone: true });
      assert.equal(await held(alone), null);
      const w = await world(state, { session: alone.fay });
      assert.equal((await held(w))?.number, 1);
      const taken = "list taken with 5 plans";
      assert.deepEqual(w.accounts.told.splice(0), [taken, "settled by none"]);
      const again = {
        listTaken: () => {},
        planGone: () => {},
        doorChanged: () => {},
        keysGone: () => true,
        settled: async () => {},
      };
      refusedWith(registerAccountsOnPlans(w.root, again), "accounts_registered");

      w.published.list = await w.key.sign({ ...listOf(), number: 2 });
      w.accounts.fails = true;
      await assert.rejects(w.fire(DAY));
      w.accounts.fails = false;
      await w.later(DAY);
      assert.equal((await held(w))?.number, 1);
      await w.fire();
      assert.equal((await held(w))?.number, 2);
      assert.deepEqual(w.accounts.told, [taken, "settled by machine:scheduler"]);
    },
});
