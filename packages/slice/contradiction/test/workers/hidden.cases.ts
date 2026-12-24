// What is done in secret and what a hidden question joined: that no answer of anybody who may not see it is otherwise
// for it, in any form.
import assert from "node:assert/strict";
import { readQuestion } from "@civicsmith/slice-question-reading";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { asked, type CallerName, MINE, UNLAWFUL, type World, world } from "./support.ts";

const PERFECT = { work: "judgment", falseConflicts: { count: 0, of: 40 }, found: { count: 12, of: 20 } } as const;
/** Has the assistant judge the one pair a rule forms, in a run over a project everybody may find. */
async function judged(w: World, key: C.PairingKey, label: "record" | "world", who: CallerName = "run") {
  C.registerMeasured(w.contradictions, () => PERFECT);
  const { pairs } = await w.done("ann", C.pairsToCompare, { keys: [key], about: null });
  const [pair] = pairs as readonly C.Pair[];
  if (pair === undefined) assert.fail("no pair");
  const proposal = {
    pair: { key, a: asked(pair.a), b: asked(pair.b) },
    label,
    quoted: { a: String(pair.a.words), b: String(pair.b.words) },
    reason: "The two cannot both be so.",
  } as const;
  return (await w.done(who, C.proposeJudgment, { request: null, proposal })).candidate;
}
/** Everything a member is answered of one conflict. */
async function answered(w: World, candidate: string, who: CallerName) {
  const { a, b } = await w.shown(candidate, who);
  return {
    shown: await w.shown(candidate, who),
    history: await w.history(candidate, who),
    listed: await w.listed({}, who),
    marks: [await w.marks(asked(a), who), await w.marks(asked(b), who)],
    items: JSON.parse(JSON.stringify(await w.items(who))),
    open: await w.done(who, C.openRecommendations, { request: null, after: null, limit: 50 }),
    fared: await w.done(who, C.howJudgmentsFared, { since: null }),
  };
}
const recommend = (candidate: string, respect: C.Respect, reason: string) => ({
  request: null,
  proposal: { candidate, respects: [{ respect, reason }] },
});
const expunge = (candidate: string, words: readonly C.ExpungedWords[], reason: string) =>
  ({ candidate, words, ground: UNLAWFUL, reason }) as never;

export const Cases = casesObject({
  // canon:m3nb22 — A count is a disclosure
  // canon:79rgdn — A member's own matter is seen by the member alone unless they add others, and a public pattern may start a team question
  "a conflict taken up, concluded and expunged from in a private matter changes no answer of anybody else's": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    await w.apart();
    const candidate = await judged(w, "same_subject", "record");
    const { proposal } = await w.done(
      "bo",
      C.recommendRespects,
      recommend(candidate, "scope", "One counts the pier alone."),
    );
    const before = await answered(w, candidate, "bo");
    assert.equal((before.items as { detail: { code: string } }[])[0]?.detail.code, "no_member_acted");
    assert.equal(before.open.length, 1);

    const question = await w.takeUp(candidate, { project: MINE });
    await w.settle();
    assert.deepEqual(await answered(w, candidate, "bo"), before);
    const respects = [{ respect: "scope", accepted: proposal, shownBy: [] }] as const;
    const said = { a: "of my rent", b: null };
    const turnedOut = { kind: "differ", respects, said, wrongSubject: [] } as const;
    await w.done("ann", C.concludeCandidate, await w.conclude(question, turnedOut));
    await w.settle();
    assert.deepEqual(await answered(w, candidate, "bo"), before);
    const [act] = await w.history(candidate);
    assert.equal(act?.did, "said_to_differ");
    const words = [{ act: String(act?.act) }];
    assert.equal(
      await w.refused("bo", C.expungeFromCandidate, expunge(candidate, words, "It is hers.")),
      "nothing_there",
    );
    await w.done("ann", C.expungeFromCandidate, expunge(candidate, words, "It told of my rent."));
    assert.deepEqual(await answered(w, candidate, "bo"), before);
    // Who sees the question sees each, and what became of the recommendation.
    const own = await answered(w, candidate, "ann");
    assert.deepEqual(
      own.history.map((each) => [each.did, each.words]),
      [
        ["expunged", "It told of my rent."],
        ["said_to_differ", null],
        ["taken_up", null],
        ["raised", "The two cannot both be so."],
      ],
    );
    assert.deepEqual([own.shown.state, own.open, own.fared.recommendations[0]?.taken], ["explained", [], 1]);

    // Taken up by somebody else, it is told as if nobody had said anything of it, and the recommendation is theirs.
    const second = await w.done("bo", C.takeUpCandidate, {
      candidate,
      around: "a",
      words: "Which figure holds?",
      drafted: null,
      project: null,
      about: [],
      acknowledged: [],
      limited: false,
    });
    const read = await w.done("bo", C.contradictionQuestion, { question: second.question });
    assert.ok(read.respects.every((respect) => respect.said === null));
    const theirs = await w.conclude(second.question, { ...turnedOut, said: { a: null, b: null } }, "bo", "theirs");
    assert.equal(await w.refused("bo", C.concludeCandidate, theirs), "accepted");
    const again = await w.done("bo", C.contradictionQuestion, { question: second.question });
    assert.deepEqual(
      again.respects.filter((respect) => respect.said !== null).map((respect) => [respect.respect, respect.said?.by]),
      [["scope", "bo"]],
    );
  },

  // canon:64jrjc — Pairing runs as a member, and never reveals that a hidden project holds a conflicting claim
  // canon:m3nb22 — A count is a disclosure
  "a pair joined by a private question is told to others with no word or count of what joined it": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const [paid, owed] = [await w.read("It paid 40,000 dollars.\n"), await w.read("It paid 90,000 dollars.\n")];
    const mine = await w.open("What did they take from me?", { project: MINE });
    await w.cite(mine, { document: paid, place: null });
    await w.cite(mine, { document: owed, place: null }, { role: "cuts_against" });
    await w.settle();
    const candidate = await judged(w, "opposite_roles", "world");
    const joined = async (who: CallerName) => {
      const { shown, items, fared } = await answered(w, candidate, who);
      const [item] = items as { summary: { values: { joined: string | null } } }[];
      const counted = fared.dismissals.filter((each) => each.judged > 0).map((each) => [each.key, each.judged]);
      return [shown.joined?.key ?? null, item?.summary.values.joined, counted];
    };
    assert.deepEqual(await joined("bo"), [null, null, []]);
    assert.deepEqual(await joined("ann"), ["opposite_roles", "opposite_roles", [["opposite_roles", 1]]]);
    assert.equal(
      await w.refused("bo", C.candidates, {
        about: { question: mine },
        weights: null,
        states: null,
        order: "newest",
        after: null,
        limit: 5,
      }),
      "about_unknown",
    );
  },

  // canon:m3nb22 — A count is a disclosure
  // canon:3b8zze — A question the assistant surfaced in a run over a hidden project is seen only there until a member's act opens it to the team
  "what is done on a recommendation that a hidden project alone sees is told there alone, and goes with the project":
    async (state, env) => {
      const w = await world(state, env);
      const { one, other } = await w.apart();
      const candidate = await w.flag(one.side, other.side);
      const made: string[] = [];
      for (const respect of ["scope", "meaning"] as const) {
        const { proposal } = await w.done("ann", C.recommendRespects, recommend(candidate, respect, "As her rent is."));
        made.push(String(proposal));
      }
      // No AI passes the test for recommending yet, so what a run over the hidden project would hold is written here.
      const table = (name: string) => `meaning__slice_contradiction__${name}`;
      const { sql } = state.storage;
      sql.exec(`UPDATE ${table("recommendation")} SET hides = 1`);
      for (const proposal of made)
        sql.exec(
          `INSERT INTO ${table("run")} (thing, candidate, run, project) VALUES (?, ?, 'RUN-2', ?)`,
          proposal,
          candidate,
          MINE,
        );
      const before = await answered(w, candidate, "bo");
      assert.deepEqual([before.shown.recommended, before.open], [[], []]);
      const [aside, gone] = made;
      const reason = "My landlord says otherwise.";
      await w.done("ann", C.setAsideRecommendation, { proposal: aside as never, reason });
      const words = [{ recommendation: String(gone) }];
      assert.equal(
        await w.refused("bo", C.expungeFromCandidate, expunge(candidate, words, "It is hers.")),
        "nothing_there",
      );
      await w.done("ann", C.expungeFromCandidate, expunge(candidate, words, reason));
      assert.deepEqual(await answered(w, candidate, "bo"), before);
      const own = await answered(w, candidate, "ann");
      assert.deepEqual(
        own.history.map((each) => [each.did, each.words]),
        [
          ["expunged", reason],
          ["recommendation_set_aside", reason],
          ["raised", "They cannot both be so."],
        ],
      );
      assert.deepEqual(own.open, []);
      await w.cleared({ form: "bundle", bundle: MINE } as never);
      assert.deepEqual([w.keeps("landlord"), w.keeps("As her rent is")], [[], []]);
      assert.deepEqual((await w.history(candidate, "bo")).length, 1);
    },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:m3nb22 — A count is a disclosure
  "the same words expunged from acts not all may see are told gone to each who saw them, and why only of those named":
    async (state, env) => {
      const w = await world(state, env);
      const { one, other } = await w.apart();
      const candidate = await w.flag(one.side, other.side);
      const leak = "Dana Marsh was ill.";
      await w.done("bo", C.sayOneIsWrong, { candidate, wrong: "a", reason: leak });
      await w.done("bo", C.reopenCandidate, { candidate, reason: "It was not that." });
      const question = await w.takeUp(candidate, { project: MINE });
      const wrong = { kind: "corrected", wrong: "a", reason: leak, error: "misread" } as const;
      await w.done("ann", C.concludeCandidate, await w.conclude(question, wrong));
      const [act] = await w.history(candidate);
      await w.done(
        "ann",
        C.expungeFromCandidate,
        expunge(candidate, [{ act: String(act?.act) }], "My own matter names her."),
      );
      assert.deepEqual(w.keeps("Dana Marsh"), []);
      const told = async (who: CallerName) =>
        (await w.history(candidate, who)).map((each) => [each.did, each.by, each.words]);
      const open = [
        ["reopened", "bo", "It was not that."],
        ["one_said_wrong", "bo", null],
        ["raised", "ann", "They cannot both be so."],
      ];
      assert.deepEqual(await told("bo"), [["expunged", "ann", null], ...open]);
      const own = await told("ann");
      assert.equal(
        own.filter(([did, , words]) => did === "expunged" && words === "My own matter names her.").length,
        1,
      );
      assert.equal((await w.done("ann", readQuestion, { question })).state, "concluded");
    },
});
