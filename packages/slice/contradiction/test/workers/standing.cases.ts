// How a candidate stands: the table at `CandidateState`, walked row by row. After each step it is asked what the
// candidate is, what is marked beside each side, and that every act for which it has no way is a defect.
import assert from "node:assert/strict";
import { recordObservation, withdrawObservation } from "@civicsmith/slice-content";
import { reopenQuestion, setQuestionAside } from "@civicsmith/slice-inquiry";
import { readQuestion } from "@civicsmith/slice-question-reading";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { concluded, DIFFERS, value, type World, world } from "./support.ts";

type Did = Exclude<C.ActToKeep["did"], "resolved_by_question" | "recommendation_set_aside"> | "taken_up";
type Stands = readonly [weight: C.Weight, state: C.CandidateState, a: string | null, b: string | null];

const ACTS = {
  said_to_conflict: { did: "said_to_conflict", words: "They do conflict." },
  no_difference_found: { did: "no_difference_found", words: "Both speak of one thing." },
  said_to_differ: DIFFERS,
  one_said_wrong: { did: "one_said_wrong", wrong: "a", words: "It misreads the ledger." },
  dismissed: { did: "dismissed", as: "same_fact", words: null },
  reopened: { did: "reopened", words: "It isn't settled." },
} as const satisfies Readonly<Record<Exclude<Did, "taken_up">, C.ActToKeep>>;
/** What a member may do where the two sides stand, by how the candidate stands; nothing while a question decides. */
const ON_A_DUTY: readonly Did[] = ["said_to_differ", "one_said_wrong", "taken_up"];
const REOPENED: readonly Did[] = ["reopened"];
const BY_ITS_QUESTION: readonly Did[] = [];

/** A walk over one candidate: each step, how it then stands, and the acts that it has a way for. */
function walker(w: World, candidate: string) {
  const act = (did: Did): Promise<unknown> =>
    did === "taken_up" ? w.takeUp(candidate) : w.act(candidate, ACTS[did]).then(value);
  return {
    act,
    stands: async (then: Stands, ways: readonly Did[]) => {
      const { weight, state, a, b } = await w.shown(candidate);
      const sides = [a, b].map(({ side }) => side as unknown as C.Side);
      const marks = C.tensionsOn(w.contradictions, await w.as("ann"), sides).map(
        (each) => each.marks.map(({ mark }) => mark).join() || null,
      );
      assert.deepEqual([weight, state, ...marks], then);
      for (const did of [...(Object.keys(ACTS) as Did[]), "taken_up"] as const)
        if (!ways.includes(did)) await assert.rejects(act(did), /kept on a candidate/, `${did} on ${then}`);
      assert.deepEqual((await w.shown(candidate)).state, state);
    },
  };
}
const seenOf = async (w: World, question: string) => (await w.done("ann", readQuestion, { question })).seen;
const reopen = async (w: World, question: string) =>
  w.done("ann", reopenQuestion, {
    question,
    seen: await seenOf(w, question),
    reason: "Look again.",
    acknowledged: [],
  });
const setAside = async (w: World, question: string) =>
  w.done("ann", setQuestionAside, { question, seen: await seenOf(w, question), to: "deferred", reason: "Not now." });

export const Cases = casesObject({
  // canon:m3g05t — A world candidate is a lead; an undetermined candidate is a lead, never a duty
  // canon:tkdmtt — A record candidate is a duty that cannot be muted and leaves only by resolution
  // canon:gmrm05 — A difference stated with evidence resolves in one act; without it, the candidate is explained, not yet shown
  // canon:1z5vwa — A stale mark moves nothing by itself; findings resting on that side get a re-evaluation notice
  "a lead and a duty stand, are marked and may be acted on as each act where the two sides stand has it": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { one, other } = await w.apart();
    const { act, stands } = walker(w, await w.judged(one.side, other.side, "undetermined"));
    const ON_A_LEAD: readonly Did[] = ["dismissed", "said_to_conflict", "taken_up"];
    await stands(["lead", "open", "lead", "lead"], ON_A_LEAD);
    await act("dismissed");
    await stands(["lead", "dismissed", null, null], REOPENED);
    await act("reopened");
    await stands(["lead", "open", "lead", "lead"], ON_A_LEAD);

    await act("said_to_conflict");
    const undoable = [...ON_A_DUTY, ...REOPENED];
    await stands(["duty", "open", "in_tension", "in_tension"], undoable);
    await act("said_to_differ");
    await stands(["duty", "explained", "explained", "explained"], undoable);
    const { observation, address } = await w.done("ann", recordObservation, {
      words: "The two ledgers are of two years.",
      observedAt: "2026-05-01",
      where: null,
      basis: "I read both.",
      relays: null,
      project: null,
      draft: null,
    });
    const candidate = (await w.ids())[0] ?? "";
    const shownBy = [{ passage: { document: observation, address } }] as unknown as readonly C.Evidence[];
    value(await w.act(candidate, { ...DIFFERS, respects: [{ respect: "scope", accepted: null, shownBy }] }));
    await stands(["duty", "resolved", "qualified", "qualified"], REOPENED);
    // What showed it is withdrawn.
    await w.done("ann", withdrawObservation, { observation, reason: "I am not sure." });
    await stands(["duty", "explained", "explained", "explained"], undoable);
    await act("one_said_wrong");
    await stands(["duty", "resolved", "stale", null], REOPENED);
    // The latest that stands is taken back, and nothing it had undone comes back.
    await act("reopened");
    await stands(["duty", "open", "in_tension", "in_tension"], undoable);
    await act("reopened");
    await stands(["lead", "open", "lead", "lead"], ON_A_LEAD);
  },

  // canon:m71rfn — A candidate a member takes up becomes an inquiry, with every obligation of a conclusion
  // canon:vg3drg — A contradiction inquiry is resolved by the question's own conclusion, never by one project's stance
  // canon:gkan9r — A resolution records its kind, in three families: dissolved, corrected, genuine
  // canon:10agp6 — An irreconcilable pair is concluded as both well supported, keeping both
  "while its question is open or concluded that alone decides, and once it is set aside the latest act does": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { one, other } = await w.apart();
    const duty = await w.flag(one.side, other.side);
    const { act, stands } = walker(w, duty);
    await stands(["duty", "open", "in_tension", "in_tension"], ON_A_DUTY);
    await act("said_to_differ");
    const question = await w.takeUp(duty);
    await stands(["duty", "taken_up", "in_tension", "in_tension"], BY_ITS_QUESTION);
    const said = { a: "of 2024", b: null };
    const respects = (shownBy: readonly C.Evidence[]) => [{ respect: "scope", accepted: null, shownBy }] as const;
    const evidence = [(await w.passage(await w.read("Two scopes.\n"))) as unknown as C.Evidence];
    const rows: readonly (readonly [Parameters<typeof w.conclude>[1], ...Stands])[] = [
      [{ kind: "differ", respects: respects([]), said }, "duty", "explained", "explained", "explained"],
      [{ kind: "differ", respects: respects(evidence), said }, "duty", "resolved", "qualified", "qualified"],
      [{ kind: "two_opinions", said }, "duty", "resolved", "qualified", "qualified"],
      [{ kind: "corrected", wrong: "b", reason: "Misread.", error: "misread" }, "duty", "resolved", null, "stale"],
      [{ kind: "reversal" }, "duty", "resolved", null, null],
      [{ kind: "obligation_against_act", obligation: "a" }, "duty", "resolved", null, null],
      [{ kind: "conflict_of_norms", reconciledBy: "later" }, "duty", "resolved", null, null],
      [{ kind: "irreconcilable" }, "duty", "resolved", "held_irreconcilable", "held_irreconcilable"],
    ];
    for (const [i, [turnedOut, ...then]] of rows.entries()) {
      await w.conclude(question, turnedOut, "ann", `v${i}`);
      await stands(then, BY_ITS_QUESTION);
      await reopen(w, question);
      await stands(["duty", "taken_up", "in_tension", "in_tension"], BY_ITS_QUESTION);
    }
    await setAside(w, question);
    await stands(["duty", "explained", "explained", "explained"], [...ON_A_DUTY, ...REOPENED]);
    await act("reopened");
    await stands(["duty", "open", "in_tension", "in_tension"], ON_A_DUTY);

    const [paid, owed] = [await w.read("It paid 40,000 dollars.\n"), await w.read("It paid 90,000 dollars.\n")];
    const lead = await w.flag(await w.passage(paid), await w.passage(owed));
    const ofLead = walker(w, lead);
    const second = await w.takeUp(lead);
    await ofLead.stands(["lead", "taken_up", null, null], BY_ITS_QUESTION);
    await w.conclude(second, { kind: "differ", respects: respects([]), said });
    await ofLead.stands(["lead", "explained", "explained", "explained"], BY_ITS_QUESTION);
    await reopen(w, second);
    await setAside(w, second);
    // What two sources say makes no duty, whoever says so.
    await ofLead.stands(["lead", "open", "lead", "lead"], ["dismissed", "taken_up"]);
  },

  // canon:8hjqyh — Two projects' different conclusions are plurality; ones that cannot both hold carry a tension mark
  "two projects' conclusions stand as a plurality until a member finds a difference, or none": async (state, env) => {
    const w = await world(state, env);
    const { candidate } = await concluded(w);
    const { act, stands } = walker(w, candidate);
    const ways: readonly Did[] = [...ON_A_DUTY, "no_difference_found"];
    await stands(["plurality", "open", "plurality", "plurality"], ways);
    await act("said_to_differ");
    await stands(["plurality", "resolved", "qualified", "qualified"], REOPENED);
    await act("reopened");
    await act("no_difference_found");
    await stands(["duty", "open", "in_tension", "in_tension"], [...ON_A_DUTY, ...REOPENED]);
    await act("reopened");
    await stands(["plurality", "open", "plurality", "plurality"], ways);
  },
});
