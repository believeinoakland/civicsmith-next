// A comparison held apart from the record: asked for, sent, listed to who sees all it names, set aside or drawn on.
import assert from "node:assert/strict";
import { takeUpCandidate } from "@civicsmith/slice-contradiction-acts";
import { holdPortion } from "@civicsmith/substrate-norms";
import { casesObject } from "@civicsmith/workers-test/cases";
import { aiIn, DUES, TIPS, type Who, type World } from "@civicsmith/world";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { paragraph, passage } from "@civicsmith/world/slice-content";
import { conflict } from "@civicsmith/world/slice-contradiction";
import { opened } from "@civicsmith/world/slice-inquiry";
import {
  askForComparison,
  beginDetermination,
  type ComparisonProposal,
  comparisonFrom,
  openComparisons,
  proposeComparison,
  readDetermination,
  setComparisonAside,
  supersede,
} from "../../contract.ts";
import { adopts, compares, day, entity, event, finding, norm, says, stating } from "./support.ts";
import { world } from "./world.ts";

async function begun(w: World) {
  const office = await entity(w, "office", "Port Ellery Board");
  const its = await norm(w, "LP 101");
  const benchmark = await norm(w, "LP 202");
  await adopts(w, its, office);
  await compares(w, benchmark, office);
  const act = await event(w, day("2024-06-03"));
  const did = { piece: await passage(w, (await bring(w, "The minutes: the lease was signed.")).document) };
  const part = { document: benchmark.document, extent: paragraph(0) };
  await w.done("ann", holdPortion, { norm: benchmark.norm, path: "3 (b)", passage: part, requires: [] });
  const compared = async (one: typeof its, portion: string | null = null) => ({
    norm: one.norm,
    ...{ portion, found: [] },
    rows: [{ requires: await passage(w, one.document, 0), did, reading: "diverges", note: null } as const],
  });
  const proposal: ComparisonProposal = {
    project: TIPS,
    event: act,
    office,
    norms: [await compared(its), await compared(benchmark, " 3 (b) ")],
    unanswered: ["Was the tenant told?"],
  };
  return { office, its, act, proposal };
}
const open = (w: World, who: Who, request: string | null = null, after: string | null = null) =>
  w.done(who, openComparisons, { request, after, limit: 10 });
const sent = async (w: World, who: Who, proposal: ComparisonProposal, request: string | null = null) =>
  String((await w.done(who, proposeComparison, { request, proposal } as never)).proposal);

export const Cases = casesObject({
  // canon:bjt473 — A comparison prepared before a determination carries rows and never an outcome
  // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
  // canon:rq3rct — Measuring conduct against a norm
  "a comparison the assistant sends answers its request, is labeled its work, and reads below a benchmark": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { proposal } = await begun(w);
    const { project, event: its, office, norms } = proposal;
    const named = norms.map(({ norm: one, portion }) => ({ norm: one, portion }));
    const { request } = await w.done("ann", askForComparison, { project, event: its, office, norms: named });
    assert.deepEqual(w.requests.at(-1)?.ask, { project, event: its, office, norms: named });
    const id = await sent(w, aiIn(TIPS), proposal, request);
    const own = await sent(w, "bo", proposal);
    const listed = await open(w, "bo");
    assert.deepEqual(
      listed.map((one) => [one.id, one.machine]),
      [
        [id, true],
        [own, false],
      ],
    );
    assert.deepEqual(
      listed[0]?.proposal.norms.map(({ portion, rows }) => [portion, ...rows.map(({ reading }) => reading)]),
      [
        [null, "diverges"],
        ["3 (b)", "below_benchmark"],
      ],
    );
    assert.deepEqual(
      (await open(w, "ann", request)).map((one) => one.id),
      [id],
    );
    assert.deepEqual(
      (await open(w, "ann", null, id)).map((one) => one.id),
      [own],
    );
    assert.deepEqual(await open(w, "dee"), []);
    const again = { request: null, proposal } as const;
    assert.equal(await w.refused(aiIn(DUES), proposeComparison, again), "project_absent");
    const twice = { ...proposal, norms: [...norms, ...norms] };
    assert.equal(await w.refused("bo", proposeComparison, { ...again, proposal: twice }), "arguments_malformed");
    const outcome = { ...proposal, norms: norms.map((one) => ({ ...one, outcome: "noncompliant" })) } as never;
    assert.equal(await w.refused("bo", proposeComparison, { ...again, proposal: outcome }), "arguments_malformed");
  },

  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  // canon:3c03sk — Proposal
  "a comparison is drawn on once, set aside before or not, by its own act's determination or the one in its place":
    async (state, env) => {
      const w = world(state, env);
      const { office, its, act, proposal } = await begun(w);
      const found = await finding(w);
      const rests = { from: "published", ...(await found.publish()), finding: found.question } as const;
      const states = { event: act, office, findings: [rests], norms: [its] };
      const by = await stating(w, states);
      const id = await sent(w, aiIn(TIPS), proposal);
      const elsewhere = { ...by.act, event: await event(w, day("2024-07-01")) };
      const drawing = { ...by, comparison: id };
      const determining = (over: object) =>
        w.refused("ann", beginDetermination, { project: TIPS, ...drawing, ...over });
      assert.equal(await determining({ act: elsewhere }), "comparison_unknown");
      const { determination } = await w.done("ann", beginDetermination, { project: TIPS, ...drawing });
      const read = (await w.done("ann", readDetermination, { determination })).determination;
      assert.deepEqual(read.comparison, { proposal: id, machine: true, found: [] });
      assert.deepEqual(await open(w, "ann"), []);
      assert.equal(await determining({}), "comparison_unknown");
      const aside = { proposal: id, reason: null } as never;
      assert.equal(await w.refused("ann", setComparisonAside, aside), "comparison_unknown");
      const anew = { determination, by: drawing, reason: says("The minutes were corrected.") };
      const { determination: newest } = await w.done("ann", supersede, anew);

      // One that names what the caller may not see is as none to them.
      const other = await sent(w, "ann", proposal);
      const { rows } = proposal.norms[0] ?? { rows: [] };
      const [row] = rows;
      assert.ok(row !== undefined && row.did !== null && "piece" in row.did);
      await limit(w, row.did.piece.document, [DUES]);
      const setting = { proposal: other, reason: "It is out of date." } as never;
      assert.deepEqual(await open(w, "bo"), []);
      assert.equal(await w.refused("bo", supersede, { ...anew, determination: newest }), "comparison_unknown");
      assert.equal(await w.refused("bo", setComparisonAside, setting), "comparison_unknown");
      const { by: who, reason } = await w.done("ann", setComparisonAside, setting);
      assert.deepEqual([who, reason], ["ann", "It is out of date."]);
      assert.deepEqual(await open(w, "ann"), []);
      assert.equal(await w.refused("ann", setComparisonAside, setting), "comparison_unknown");

      // It stands apart, told to who sees all it names, and may be drawn on all the same, both acts kept.
      const asked = { request: null, after: null, limit: 10, aside: true } as const;
      const apart = async (who: Who, over: object = {}) =>
        (await w.done(who, openComparisons, { ...asked, ...over })).map((one) => [one.id, one.aside, one.taken?.by]);
      const [[, set] = []] = await apart("ann");
      assert.deepEqual(await apart("ann"), [[other, { ...(set as object), by: "ann", reason }, undefined]]);
      assert.deepEqual([await apart("bo"), await apart("ann", { about: [DUES] })], [[], []]);
      const drawnOn = { project: TIPS, ...by, comparison: other };
      await w.done("ann", beginDetermination, drawnOn);
      assert.deepEqual(await apart("ann", { about: [TIPS] }), [[other, set, "ann"]]);
      assert.equal(await w.refused("ann", beginDetermination, drawnOn), "comparison_unknown");
    },

  // canon:537qee — Obligation against act is routed to the determination
  // canon:nh6ewp — The published form of an obligation-against-act finding
  "the two sides of a conflict are a comparison's start, by the side the member says is the standard": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const rule = await passage(w, (await bring(w, "Every lease is put to a vote.")).document);
    const done = await passage(w, (await bring(w, "The chair signed the lease alone.")).document);
    const candidate = await conflict(w, { passage: rule }, { passage: done });
    const { question } = await w.done("ann", takeUpCandidate, {
      candidate,
      around: "a",
      words: "Was the lease put to a vote?",
      drafted: null,
      project: null,
      about: [],
      acknowledged: [],
      limited: false,
    });
    const from = async (standard: "a" | "b") => {
      const { requires, did } = await w.done("ann", comparisonFrom, { question, standard });
      return [requires.words, did.words];
    };
    const [required, acted] = await from("a");
    assert.ok(required !== acted);
    assert.deepEqual(await from("b"), [acted, required]);
    const plain = await opened(w, "Who chaired it?");
    assert.equal(await w.refused("ann", comparisonFrom, { question: plain, standard: "a" }), "not_a_contradiction");
  },
});
