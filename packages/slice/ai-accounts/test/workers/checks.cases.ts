// The privacy checks: none required until someone says so, what an answer with exceptions comes to, and a team's own.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  aiCatalog,
  aiChanges,
  answerCheck,
  type CheckId,
  myAi,
  type NotOffered,
  type OwnerGiven,
  ownersAi,
  removeCheck,
  requireCheck,
  type TeamCheckId,
  writeCheck,
} from "../../contract.ts";
import { EXCEPTED, from, KEYS, LARGE, MET, PRICES, reached, SMALL, stated, UNMET, withAi } from "./lists.ts";
import { at, refusedWith, value, type World, world } from "./support.ts";

const TEAM: OwnerGiven = { kind: "team" };
const OWN: OwnerGiven = { kind: "own" };
type Requires = { readonly for: OwnerGiven; readonly check: CheckId; readonly required: boolean };
const NO: { readonly acceptsExceptions: boolean } = { acceptsExceptions: false };

/** Why an AI is not offered to a caller for asking. */
async function why(w: World, session: string, ai = LARGE): Promise<readonly NotOffered[] | undefined> {
  const { entries } = await w.look(session, aiCatalog, { project: null });
  return entries.find((entry) => entry.ai.ai === ai)?.notOffered.ask;
}

export const Cases = casesObject({
  // canon:x28xse — The team alone decides which privacy checks are required; Civicsmith only suggests them
  "no check is required until someone says so, and each level adds to those above it and takes nothing from them":
    async (state) => {
      const w = await world(state);
      const ann = await w.member("ann");
      const project = await w.project(ann, "The Harbor");
      const it: OwnerGiven = { kind: "project", project };
      const check = "no_training" as const;
      const first = async () => (await w.look(ann, myAi, { project })).checks[0];
      const act = (session: string, of: Requires, acceptsExceptions = true) =>
        w.act(session, requireCheck, { ...of, acceptsExceptions });
      const { checks } = await w.look(ann, myAi, { project });
      assert.deepEqual(
        checks.map(({ required, by, acceptsExceptions }) => [required, by, acceptsExceptions]),
        Array(7).fill([false, [], null]),
      );
      refusedWith(await act(ann, { for: TEAM, check, required: true }), "not_an_administrator");
      refusedWith(await act(ann, { for: it, check: from<TeamCheckId>("check-none"), required: true }), "check_unknown");
      value(await act(ann, { for: it, check, required: true }));
      assert.deepEqual(await first(), { check, required: true, by: ["project"], acceptsExceptions: true });
      value(await act(ann, { for: it, check, required: false }));
      assert.equal((await first())?.required, false);

      value(await act(w.fay, { for: TEAM, check, required: true }));
      for (const who of [it, OWN]) refusedWith(await act(ann, { for: who, check, required: false }), "check_locked");
      // One that takes no exceptions has none taken, though the team would; and it may be taken back.
      const now = value(await act(ann, { for: OWN, check, required: true }, false)) as unknown as {
        readonly written: readonly object[];
      };
      assert.deepEqual(now.written[0], { check, required: true, by: ["team", "member"], acceptsExceptions: false });
      assert.deepEqual((await w.look(ann, ownersAi, { of: it })).checks[0]?.by, ["team"]);
      value(await act(ann, { for: OWN, check, required: false }));
      assert.deepEqual(await first(), { check, required: true, by: ["team"], acceptsExceptions: true });
    },

  // canon:ahzmz7 — For each suggested check, Civicsmith shows what the provider says, and the team judges whether that is enough
  "an answer with stated exceptions meets a check only where those who require it accept them": async (state) => {
    const list = withAi(LARGE, {
      plans: [reached(KEYS, stated(PRICES), { no_human_reading: stated(EXCEPTED), no_training: stated(UNMET) })],
    });
    const w = await world(state, { list });
    const { entries } = await w.look(w.fay, aiCatalog, { project: null });
    const held = entries.find((entry) => entry.ai.ai === LARGE)?.ai;
    assert.ok(held !== undefined && "plans" in held);
    // The provider's words, whole, with where and when they were read.
    assert.deepEqual(held.plans[0]?.checks.no_human_reading, stated(EXCEPTED));
    assert.deepEqual(await why(w, w.fay), []);
    const requires = (of: Requires, given = NO) => w.done(w.fay, requireCheck, { ...of, ...given });
    const [reading, training] = ["no_human_reading", "no_training"] as const;
    await requires({ for: TEAM, check: reading, required: true });
    assert.deepEqual(await why(w, w.fay), [{ why: "check_has_exceptions", check: reading }]);
    assert.deepEqual(await why(w, w.fay, SMALL), []);
    await requires({ for: TEAM, check: reading, required: true }, { acceptsExceptions: true });
    assert.deepEqual(await why(w, w.fay), []);
    await requires({ for: OWN, check: reading, required: true });
    assert.deepEqual(await why(w, w.fay), [{ why: "check_has_exceptions", check: reading }]);
    await requires({ for: OWN, check: reading, required: false });
    await requires({ for: TEAM, check: training, required: true }, { acceptsExceptions: true });
    assert.deepEqual(await why(w, w.fay), [{ why: "check_not_met", check: training }]);
  },

  // canon:r3nr7d — A team can write privacy checks of its own, and its administrators say which AIs meet them
  "a check the team wrote binds as a suggested one does, and an AI nobody answered for does not meet it": async (
    state,
  ) => {
    const w = await world(state);
    const ann = await w.member("ann");
    await w.account(w.fay, OWN);
    refusedWith(await w.act(ann, writeCheck, { words: "It is ours." }), "not_an_administrator");
    for (const words of ["  ", "w".repeat(2001)])
      refusedWith(await w.act(w.fay, writeCheck, { words }), "words_missing");
    const words = "Its company takes no contracts from police departments.";
    const written = await w.done(w.fay, writeCheck, { words });
    const { check } = written;
    assert.deepEqual(written, { check, words, by: "fay", at: at(w.now()), answers: [] });
    value(await w.choose(w.fay, w.asked("fay")));

    await w.done(w.fay, requireCheck, { for: TEAM, check, required: true, ...NO });
    const unanswered = [{ why: "check_unanswered", check }];
    assert.deepEqual(await why(w, ann), unanswered);
    refusedWith(await w.choose(w.fay, w.asked("fay")), "no_ai_offered");

    const say = (change: object = {}, session = w.fay) =>
      w.act(session, answerCheck, { check, ai: SMALL, answer: MET, basis: "Its annual report.", ...change });
    refusedWith(await say({}, ann), "not_an_administrator");
    refusedWith(await say({ check: "check-none" }), "check_unknown");
    refusedWith(await say({ ai: "nobody's" }), "ai_unknown");
    refusedWith(await say({ basis: " " }), "words_missing");
    refusedWith(await say({ answer: { met: "with_exceptions", exceptions: [] } }), "arguments_malformed");
    value(await say());
    assert.equal(value(await w.choose(w.fay, w.asked("fay"))).ai, SMALL);
    value(await say({ answer: UNMET, basis: "The news of today." }));
    assert.deepEqual(await why(w, ann, SMALL), [{ why: "check_not_met", check }]);
    // Every member reads who said so, when and on what basis.
    const { teamChecks } = await w.look(ann, aiCatalog, { project: null });
    const answer = { ai: SMALL, answer: UNMET, basis: "The news of today.", by: "fay", at: at(w.now()) };
    assert.deepEqual(teamChecks, [{ ...written, answers: [answer] }]);
    value(await say({ answer: EXCEPTED }));
    assert.deepEqual(await why(w, ann, SMALL), [{ why: "check_has_exceptions", check }]);
    const { changes } = await w.look(w.fay, aiChanges, { of: TEAM, after: null, limit: 1 });
    assert.deepEqual([changes[0]?.what, changes[0]?.by], ["check_answered", "fay"]);

    // Removed, it binds nobody, whoever required it.
    await w.done(ann, requireCheck, { for: OWN, check, required: true, ...NO });
    refusedWith(await w.act(ann, removeCheck, { check }), "not_an_administrator");
    await w.done(w.fay, removeCheck, { check });
    refusedWith(await w.act(w.fay, removeCheck, { check }), "check_unknown");
    assert.equal((await w.look(ann, myAi, { project: null })).checks.length, 7);
    assert.deepEqual(await why(w, ann), []);
    assert.ok(!JSON.stringify(await w.look(ann, aiCatalog, { project: null })).includes(words));
  },
});
