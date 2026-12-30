// What is done in secret and what a hidden question joined: that no answer of anybody who may not see it is otherwise
// for it, in any form.
import assert from "node:assert/strict";
import { readQuestion } from "@civicsmith/slice-question-reading";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { asked, type CallerName, MINE, UNLAWFUL, value, type World, world } from "./support.ts";

/** Everything a member is answered of one conflict. */
async function answered(w: World, candidate: string, who: CallerName) {
  const { a, b } = await w.shown(candidate, who);
  // How often it was taken up counts what the call may not see, for the package that has the hold and tells nobody.
  const { timesTakenUp: _, ...actedOn } =
    C.candidateToActOn(w.acting, await w.as(who), { candidate }) ?? assert.fail("no candidate");
  return {
    shown: await w.shown(candidate, who),
    history: await w.history(candidate, who),
    listed: await w.listed({}, who),
    marks: [await w.marks(asked(a), who), await w.marks(asked(b), who)],
    items: JSON.parse(JSON.stringify(await w.items(who))),
    open: C.recommendationsOpen(w.acting, await w.as(who), { request: null, after: null, limit: 50 }, w.work),
    judged: actedOn,
  };
}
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
    const { one, other } = await w.apart();
    const candidate = await w.judged(one.side, other.side, "record");
    const proposal = await w.recommend(candidate, "scope", "One counts the pier alone.", "bo");
    const before = await answered(w, candidate, "bo");
    assert.equal(before.judged.touched, false);
    assert.equal(before.open.length, 1);

    const question = await w.takeUp(candidate, MINE);
    await w.settle();
    assert.deepEqual(await answered(w, candidate, "bo"), before);
    const respects = [{ respect: "scope", accepted: proposal, shownBy: [] }] as const;
    const said = { a: "of my rent", b: null };
    const turnedOut = { kind: "differ", respects, said } as const;
    await w.conclude(question, turnedOut);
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
    assert.deepEqual([own.shown.state, own.open], ["explained", []]);
    assert.deepEqual(own.judged.differences[0]?.recommended, ["scope"]);

    // Taken up by somebody else, it is told as if nobody had said anything of it, and the recommendation is theirs.
    const second = await w.takeUp(candidate, null, "bo");
    assert.deepEqual(C.candidateToActOn(w.acting, await w.as("bo"), { question: second })?.differences, []);
    await w.conclude(second, { ...turnedOut, said: { a: null, b: null } }, "bo", "theirs");
    const again = C.candidateToActOn(w.acting, await w.as("bo"), { question: second });
    assert.deepEqual(
      again?.differences.map((each) => [each.respects[0]?.respect, each.by]),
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
    const [a, b] = [await w.passage(paid), await w.passage(owed)];
    const mine = await w.open("What did they take from me?", { project: MINE });
    await w.cite(mine, { document: paid, place: null });
    await w.cite(mine, { document: owed, place: null }, { role: "cuts_against" });
    await w.settle();
    const roles = { a: "supports", b: "cuts_against" } as const;
    const joining = { key: "opposite_roles", through: { question: mine }, roles } as const;
    const candidate = await w.judged(a, b, "world", { joined: joining as never });
    const joined = async (who: CallerName) => {
      const { shown, judged } = await answered(w, candidate, who);
      return [shown.joined, judged.joined];
    };
    assert.deepEqual(await joined("bo"), [null, null]);
    const [seen, told] = await joined("ann");
    assert.deepEqual(seen, told);
    // The roles go with the sides, in whichever order the candidate keeps them.
    const { a: first } = await w.shown(candidate);
    const isTurned = JSON.stringify(first.side).includes(b.passage.address);
    assert.deepEqual(seen, {
      ...joining,
      roles: isTurned ? { a: "cuts_against", b: "supports" } : roles,
    });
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
      for (const respect of ["scope", "meaning"] as const)
        made.push(await w.recommend(candidate, respect, "As her rent is.", "hidden"));
      const before = await answered(w, candidate, "bo");
      assert.deepEqual([before.shown.recommended, before.open], [[], []]);
      const [aside, gone] = made;
      const reason = "My landlord says otherwise.";
      value(await w.act(candidate, { did: "recommendation_set_aside", recommendation: aside as never, words: reason }));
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

  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  // canon:m3nb22 — A count is a disclosure
  "a recommendation set aside may still be taken, and that a hidden project had set it aside is told there alone":
    async (state, env) => {
      const w = await world(state, env);
      const { one, other } = await w.apart();
      const candidate = await w.flag(one.side, other.side);
      const aside = (await w.recommend(candidate, "scope", "As her rent is.", "hidden")) as never;
      const reason = "My landlord says otherwise.";
      const set = value(
        await w.act(candidate, { did: "recommendation_set_aside", recommendation: aside, words: reason }),
      );
      const respects = [{ respect: "scope", accepted: aside, shownBy: [] }] as const;
      value(await w.act(candidate, { did: "said_to_differ", words: null, respects, said: { a: null, b: null } }));
      await w.done("ann", C.expungeFromCandidate, expunge(candidate, [{ act: set.act }], "It is hers."));
      const [own, theirs] = [await answered(w, candidate, "ann"), await answered(w, candidate, "bo")];
      assert.deepEqual(
        own.shown.setAside.map((held) => [held.proposal, held.aside.by, held.aside.reason, held.taken?.by]),
        [[aside, "ann", null, "ann"]],
      );
      assert.deepEqual([own.open, own.shown.recommended, theirs.shown.setAside], [[], [], []]);
      assert.deepEqual(
        [own, theirs].map(({ history }) => history.map((each) => each.did)),
        [
          ["expunged", "said_to_differ", "recommendation_set_aside", "raised"],
          ["said_to_differ", "raised"],
        ],
      );
    },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:m3nb22 — A count is a disclosure
  "the same words expunged from acts not all may see are told gone to each who saw them, and why only of those named":
    async (state, env) => {
      const w = await world(state, env);
      const { one, other } = await w.apart();
      const candidate = await w.flag(one.side, other.side);
      const leak = "Dana Marsh was ill.";
      value(await w.act(candidate, { did: "one_said_wrong", wrong: "a", words: leak }, "bo"));
      value(await w.act(candidate, { did: "reopened", words: "It was not that." }, "bo"));
      const question = await w.takeUp(candidate, MINE);
      const wrong = { kind: "corrected", wrong: "a", reason: leak, error: "misread" } as const;
      await w.conclude(question, wrong);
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
