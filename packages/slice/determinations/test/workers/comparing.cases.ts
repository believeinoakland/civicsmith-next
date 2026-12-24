// The comparison before a determination: asked for, sent by the assistant and held apart, drawn on or set aside; and
// what a conflict in the record gives one to start from.
import assert from "node:assert/strict";
import { flagCandidate, takeUpCandidate } from "@civicsmith/slice-contradiction";
import { declareBenchmark } from "@civicsmith/substrate-norms";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { by, type CasesEnv, DUES, LISTING, TIPS, type World, world } from "./support.ts";

const ALL = { request: null, after: null, limit: 50 } as const;
const open = (w: World, who: "bo" | "cy" | "run" = "bo") => w.done(who, C.openComparisons, ALL);

/** A comparison of the act a case starts from with its law and one that nobody is bound by. */
async function compared(w: World) {
  const scene = await w.scene();
  const { norm, requires, shown, event, office } = scene;
  const benchmark = await w.law(null);
  await w.done("ann", declareBenchmark, { norm: benchmark.norm, body: office, reason: "To compare by." });
  const row = { did: { piece: shown }, reading: "diverges", note: by("It took thirty days.") } as const;
  const proposal: C.ComparisonProposal = {
    project: TIPS,
    event,
    office,
    norms: [
      { norm, portion: null, rows: [{ requires, ...row }] },
      { norm: benchmark.norm, portion: null, rows: [{ requires: benchmark.requires, ...row }] },
    ],
    unanswered: ["Who opened the letter?"],
  };
  return { ...scene, benchmark, proposal };
}

export const Cases = casesObject({
  // canon:n6hchy — Reaching a determination: a machine comparison, a member's outcome per norm
  // canon:bjt473 — A comparison prepared before a determination carries rows and never an outcome
  // canon:dwfzth — A machine comparison of an act against a norm never yields a breach, a verdict or a determination
  // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
  // canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
  "a comparison is asked of the member, sent by the assistant as rows alone, and held apart until a determination names it":
    async (state, env: CasesEnv) => {
      const w = await world(state, env);
      const { proposal, stated, norm, event, office } = await compared(w);
      const asked = { project: TIPS, event, office, norms: [{ norm, portion: null }] };
      const { request } = await w.done("bo", C.askForComparison, asked);
      const last = w.requests.at(-1);
      assert.deepEqual([last?.id, last?.ask, last?.subject], [request, asked, TIPS]);

      const sent = { request, proposal };
      const send = (args: { request: unknown; proposal: unknown }, who: "run" | "cy" = "run") =>
        w.ask(who, C.proposeComparison as never, args as never);
      const outcome = { ...proposal, norms: proposal.norms.map((one) => ({ ...one, outcome: "noncompliant" })) };
      const refused = await send({ request, proposal: outcome });
      assert.equal(!refused.ok && refused.code, "arguments_malformed");
      const outside = await send(sent, "cy");
      assert.equal(!outside.ok && outside.code, "project_absent");
      const held = await send(sent);
      assert.ok(held.ok);
      const { proposal: id } = held.value as { readonly proposal: string };

      const [one] = await open(w);
      assert.deepEqual(
        [one?.id, one?.request, one?.machine, one?.proposal.unanswered],
        [id, request, true, ["Who opened the letter?"]],
      );
      // Against a law that binds nobody the same row reads below it, and in neither place as a breach.
      assert.deepEqual(
        one?.proposal.norms.map(({ rows }) => rows[0]?.reading),
        ["diverges", "below_benchmark"],
      );
      assert.deepEqual([await open(w, "cy"), (await w.done("bo", C.determinations, LISTING)).items], [[], []]);

      const determination = await w.determines({ ...stated, comparison: id });
      assert.deepEqual((await w.shownOf(determination)).comparison, { proposal: id, machine: true });
      assert.deepEqual(await open(w), []);
      const aside = { proposal: id, reason: "Not now." } as never;
      assert.equal(await w.refused("bo", C.setComparisonAside, aside), "comparison_unknown");
    },

  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  "a comparison set aside is final, and one that names what a member may not see is not theirs to list or to name":
    async (state, env: CasesEnv) => {
      const w = await world(state, env);
      const { proposal, stated, norm, requires } = await compared(w);
      const secret = await w.read("The clerk told us so in confidence.\n");
      await w.limit(secret, [DUES]);
      const piece = (await w.passage(secret, null, "ann")).passage;
      const rows = [{ requires, did: { piece }, reading: "open" as const, note: null }];
      const send = async (its: C.ComparisonProposal) => {
        const held = await w.ask("ann", C.proposeComparison as never, { request: null, proposal: its } as never);
        assert.ok(held.ok);
        return (held.value as { readonly proposal: string }).proposal;
      };
      const hidden = await send({ ...proposal, norms: [{ norm, portion: null, rows }] });
      const plain = await send(proposal);
      assert.deepEqual(
        (await open(w)).map((one) => [one.id, one.machine]),
        [[plain, false]],
      );
      assert.equal(await w.refused("bo", C.determine, { ...stated, comparison: hidden }), "comparison_unknown");
      const aside = await w.done("bo", C.setComparisonAside, { proposal: plain, reason: "It misses a row." } as never);
      assert.deepEqual([aside.by, aside.reason, await open(w)], ["bo", "It misses a row.", []]);
      assert.equal(await w.refused("bo", C.determine, { ...stated, comparison: plain }), "comparison_unknown");
    },

  // canon:537qee — Obligation against act is routed to the determination
  // canon:nh6ewp — The published form of an obligation-against-act finding
  "a question opened from a conflict gives what is required and what was done, by the side the member names": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const rule = await w.passage(await w.read("Each letter is answered in ten days.\n"));
    const done = await w.passage(await w.read("The letter was answered in thirty days.\n"));
    const flagged = { a: rule, b: done, reason: "They cannot both be so." };
    const { candidate } = await w.done("ann", flagCandidate, flagged as never);
    const taking = { candidate, around: "a", words: "Was the letter answered in time?", drafted: null, project: null };
    const { question } = await w.done("ann", takeUpCandidate, {
      ...taking,
      about: [],
      acknowledged: [],
      limited: false,
    } as never);
    // Which of the two is `a` says nothing of either, so the member names the one they read as the standard.
    const from = async (standard: "a" | "b") => {
      const { requires, did } = await w.done("bo", C.comparisonFrom, { question, standard });
      return [requires.words?.trim(), did.words?.trim()];
    };
    const [required, answered] = ["Each letter is answered in ten days.", "The letter was answered in thirty days."];
    const [first, second] = [await from("a"), await from("b")];
    const expected = [required, answered];
    assert.deepEqual(first[0] === required ? [first, second] : [second, first], [expected, expected.toReversed()]);
    const plain = await w.open("Was it so?");
    assert.equal(await w.refused("bo", C.comparisonFrom, { question: plain, standard: "a" }), "not_a_contradiction");
  },
});
