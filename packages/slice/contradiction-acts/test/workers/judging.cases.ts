// A judgment of a pair, by a member or by the assistant: what is held of it, what is refused, and what of a run over a
// hidden project anybody else is told.
import assert from "node:assert/strict";
import * as L from "@civicsmith/slice-contradiction";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { asked, type CallerName, MINE, sideTold, type World, world } from "./support.ts";

type Given = {
  readonly label?: L.JudgmentLabel;
  readonly reason?: string;
  readonly quoted?: { readonly a?: string; readonly b?: string };
};
/** The first pair the record gives, as whoever judges it names it. */
async function pairOf(w: World, who: CallerName = "ann") {
  const { pairs } = await w.done(who, C.pairsToCompare, { keys: null, about: null });
  const [pair] = pairs as readonly C.Pair[];
  if (pair === undefined) assert.fail("no pair");
  return { pair: { key: pair.key, a: asked(pair.a), b: asked(pair.b) }, words: { a: pair.a.words, b: pair.b.words } };
}
async function judgment(w: World, given: Given = {}) {
  const { pair, words } = await pairOf(w);
  const quoted = { a: String(words.a), b: String(words.b), ...given.quoted };
  const { label = "record", reason = "Both speak of one payment." } = given;
  return { request: null, proposal: { pair, label, quoted, reason } } as const;
}
const judge = async (w: World, who: CallerName, given: Given = {}) =>
  w.done(who, C.proposeJudgment, await judgment(w, given)) as Promise<{
    readonly proposal: string | null;
    readonly candidate: L.CandidateId;
    readonly already: boolean;
  }>;
const PERFECT = { work: "judgment", falseConflicts: { count: 0, of: 40 }, found: { count: 12, of: 20 } } as const;
const noConflictOf = async (w: World, who: CallerName = "ann") =>
  ((await w.done(who, C.pairsToCompare, { keys: null, about: null })).pairs[0] as C.Pair).noConflict;

export const Cases = casesObject({
  // canon:74sanv — The acceptance test is over-strictness, with recall reported beside it
  // canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
  "an AI's judgment is held only once it was measured under these instructions and called no false conflict": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    await w.apart();
    const sent = await judgment(w);
    const refused = () => w.refused("run", C.proposeJudgment, sent);
    assert.equal(await refused(), "judge_untested");
    let measured: C.Measured | null = null;
    const seen: unknown[] = [];
    const reader: C.MeasuredReader = (...given) => {
      seen.push(given);
      return measured;
    };
    assert.equal(C.registerMeasured(w.acts, reader).ok, true);
    const again = C.registerMeasured(w.acts, reader);
    assert.equal(!again.ok && again.code, "measured_registered");
    assert.equal(await refused(), "judge_untested");
    assert.deepEqual(seen, [["RUN-1", "judgment", C.MACHINE_INSTRUCTIONS.judgment.digest, "same_subject"]]);
    for (const falseConflicts of [
      { count: 1, of: 400 },
      { count: 0, of: 0 },
    ]) {
      measured = { ...PERFECT, falseConflicts };
      assert.equal(await refused(), "judge_untested");
    }
    measured = { work: "recommendation", named: { count: 9, of: 9 } };
    assert.equal(await refused(), "judge_untested");
    assert.equal((await w.listed()).none, "none_judged");
    measured = PERFECT;
    const { candidate, already, proposal } = await w.done("run", C.proposeJudgment, sent);
    assert.equal(already, false);
    assert.notEqual(proposal, null);
    const shown = await w.shown(candidate, "dee");
    // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
    // canon:m3nb22 — A count is a disclosure
    assert.deepEqual(shown.raised, {
      at: shown.raised.at,
      by: "machine",
      label: "record",
      reason: "Both speak of one payment.",
      quoted: sent.proposal.quoted,
    });
    assert.deepEqual([shown.weight, shown.joined?.key], ["duty", "same_subject"]);
    // canon:y69pab — A candidate is append-only
    const same = await judge(w, "cy", { label: "undetermined" });
    assert.deepEqual([same.candidate, same.already, same.proposal], [candidate, true, proposal]);
  },

  // canon:vpkf33 — The judgment returns one of five labels, both sides quoted, and one sentence of reason
  // canon:66gtrm — The three cases of contradiction: in the world, in the record, and neither
  "a judgment is refused where its label or its quotation cannot be, and turned with the pair it names": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    await w.apart();
    const refused = async (given: Given, who: CallerName = "ann") =>
      w.refused(who, C.proposeJudgment, await judgment(w, given));
    assert.equal(await refused({ label: "world" }), "label_misplaced");
    assert.equal(await refused({ quoted: { a: "forty thousand" } }), "quote_absent");
    assert.equal(await refused({ quoted: { b: " " } }), "quote_absent");
    assert.equal(await refused({ reason: "Two\nlines." }), "text_malformed");
    const { pair, words } = await pairOf(w);
    const turned = { key: pair.key, a: pair.b, b: pair.a };
    const proposal = {
      pair: turned,
      label: "record",
      quoted: { a: "missing", b: String(words.a) },
      reason: "They differ.",
    } as const;
    const answer = await w.ask("ann", C.proposeJudgment, { request: null, proposal });
    assert.deepEqual(answer.ok ? null : [answer.code, answer.facts], ["quote_absent", [sideTold("a")]]);
    const quoted = { a: "90,000", b: "40,000" };
    const isFirst = words.b?.includes("90,000") === true;
    const right = isFirst ? quoted : { a: quoted.b, b: quoted.a };
    const made = await w.done("ann", C.proposeJudgment, { request: null, proposal: { ...proposal, quoted: right } });
    const shown = await w.shown(made.candidate ?? assert.fail("not told"));
    assert.ok(shown.a.words?.includes(shown.raised.quoted?.a ?? "none"));
    assert.ok(shown.b.words?.includes(shown.raised.quoted?.b ?? "none"));
    assert.notEqual(shown.raised.quoted?.a, shown.raised.quoted?.b);
    const other = { ...pair, key: "same_passage" } as const;
    assert.equal(
      await w.refused("ann", C.proposeJudgment, { request: null, proposal: { ...proposal, pair: other } }),
      "pair_unformed",
    );
    w.here.idle.add("ann");
    assert.equal(await refused({}), "capability_missing");
  },

  // canon:n6qh7z — A candidate labeled precision or unrelated is never shown as a tension, and is counted
  // canon:xx89t3 — Every authored act is attributed
  "a judgment of no conflict is counted and told beside the pair, never as a conflict; a member may say otherwise":
    async (state, env) => {
      const w = await world(state, env);
      C.registerMeasured(w.acts, () => PERFECT);
      const { one, other } = await w.apart();
      const first = await judge(w, "run", { label: "precision" });
      assert.equal(await w.refused("ann", L.readCandidate, { candidate: first.candidate }), "candidate_unknown");
      assert.deepEqual(await w.marks(one.side), []);
      assert.deepEqual(await w.items(), []);
      assert.equal(L.contradictionsChangedAfter(w.contradictions, null, 100).changes.length, 0);
      const listed = await w.listed();
      assert.deepEqual([listed.items.length, listed.noConflict], [0, { precision: 1, unrelated: 0 }]);
      assert.equal(listed.none, "none_asked_for");
      const judged = await noConflictOf(w);
      assert.deepEqual([judged?.judged, judged?.label, judged?.by], [first.candidate, "precision", "machine"]);
      // The machine's own later word is passed over; a member's stands beside it.
      assert.deepEqual(await judge(w, "run", { label: "record" }), { ...first, already: true });
      const second = await judge(w, "bo", { label: "undetermined" });
      assert.equal(second.already, false);
      assert.equal((await w.shown(second.candidate)).weight, "lead");
      assert.equal((await noConflictOf(w))?.judged, first.candidate);

      // canon:034d87 — Duty, in a contradiction
      const { candidate } = second;
      assert.equal(
        await w.refused("ann", C.dismissLead, { candidate, as: "real_not_pursued", words: null }),
        "real_in_the_record",
      );
      assert.equal(await w.flag(one.side, other.side, "cy"), candidate);
      const duty = await w.shown(candidate);
      assert.deepEqual([duty.weight, duty.saidToConflict?.by], ["duty", "cy"]);
      // Only so is it a lead again, by name.
      const lead = await w.done("ann", C.reopenCandidate, { candidate, reason: "It could still be either." });
      assert.deepEqual([lead.weight, lead.saidToConflict], ["lead", null]);
      const again = await judge(w, "ann", { label: "record" });
      assert.deepEqual([again.candidate, again.already], [candidate, true]);
      assert.equal((await w.shown(candidate)).weight, "duty");
    },

  // canon:3b8zze — A question the assistant surfaced in a run over a hidden project is seen only there until a member's act opens it to the team
  // canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
  "what a run over a hidden project judged is that project's alone until a member acts on it": async (state, env) => {
    const w = await world(state, env);
    C.registerMeasured(w.acts, () => PERFECT);
    const { one } = await w.apart();
    const before = [await w.listed({}, "bo"), await w.items("bo"), await noConflictOf(w, "bo")];
    const start = L.contradictionsChangedAfter(w.contradictions, null, 100).next;
    const { candidate } = await judge(w, "hidden");
    assert.equal((await w.shown(candidate, "ann")).weight, "duty");
    assert.deepEqual(await w.told("ann"), [["machine_duties", "to_resolve"]]);
    assert.deepEqual([await w.listed({}, "bo"), await w.items("bo"), await noConflictOf(w, "bo")], before);
    assert.equal(await w.refused("bo", L.readCandidate, { candidate }), "candidate_unknown");
    assert.deepEqual(await w.marks(one.side, "bo"), []);
    assert.equal(L.contradictionsChangedAfter(w.contradictions, start, 100).changes.length, 0);
    await w.done("ann", C.sayOneIsWrong, { candidate, wrong: "a", reason: "It is another office." });
    assert.equal((await w.shown(candidate, "bo")).state, "resolved");
    assert.equal(L.contradictionsChangedAfter(w.contradictions, start, 100).changes.length > 0, true);
  },

  // canon:3b8zze — A question the assistant surfaced in a run over a hidden project is seen only there until a member's act opens it to the team
  "expunging what a hidden project's run said opens the conflict to all, and asking what may differ does not": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    C.registerMeasured(w.acts, () => PERFECT);
    await w.apart();
    const { candidate } = await judge(w, "hidden");
    await w.done("ann", C.askForRespects, { candidate });
    // It is that project's still, and a run elsewhere would not see it.
    assert.deepEqual(w.requests.at(-1)?.subject, MINE);
    assert.equal(await w.refused("bo", L.readCandidate, { candidate }), "candidate_unknown");
    await w.done("ann", L.expungeFromCandidate, {
      candidate,
      words: [{ raised: true }],
      ground: { ground: "unlawful_to_hold" },
      reason: "It names a child.",
    } as never);
    assert.equal((await w.shown(candidate, "bo")).raised.reason, null);
    assert.deepEqual(
      (await w.history(candidate, "bo")).map((act) => [act.did, act.words]),
      [
        ["expunged", "It names a child."],
        ["raised", null],
      ],
    );
  },

  // canon:3b8zze — A question the assistant surfaced in a run over a hidden project is seen only there until a member's act opens it to the team
  "one judged or flagged by somebody who cannot see that is new, everybody's, and takes its place": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    C.registerMeasured(w.acts, () => PERFECT);
    const { one, other } = await w.apart();
    const hidden = await judge(w, "hidden");
    // A second hidden project's run would be told nothing of the first either.
    const seen = await judge(w, "bo");
    assert.equal(seen.already, false);
    assert.notEqual(seen.candidate, hidden.candidate);
    assert.equal(await w.refused("ann", L.readCandidate, { candidate: hidden.candidate }), "candidate_unknown");
    assert.deepEqual(await w.ids({}, "ann"), [seen.candidate]);
    assert.equal(await w.flag(one.side, other.side, "ann"), seen.candidate);
  },

  // canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
  "pairs are asked for by name and never by their words, and one no rule forms is refused": async (state, env) => {
    const w = await world(state, env);
    await w.apart();
    const { pair } = await pairOf(w);
    const { request } = await w.done("ann", C.askForJudgments, { pairs: [pair] });
    const [asking] = w.requests;
    assert.deepEqual([asking?.id, asking?.kind, asking?.ask], [request, "judge_pairs", { pairs: [pair] }]);
    assert.equal(await w.refused("ann", C.askForJudgments, { pairs: [] }), "pairs_over");
    assert.equal(await w.refused("ann", C.pairsToJudge, { pairs: Array(51).fill(pair) }), "pairs_over");
    const other = { ...pair, key: "opposite_roles" } as const;
    assert.equal(await w.refused("ann", C.askForJudgments, { pairs: [pair, other] }), "pair_unformed");
    assert.deepEqual(await w.done("ann", C.pairsToJudge, { pairs: [other] }), [null]);
    assert.notEqual(await w.refused("run", C.askForJudgments, { pairs: [pair] }), "accepted");
  },
});
