// What a paper limited to another project does to a duty that a finding rests on: each is told of it by what they may
// see, and the letters are the same for all. Ann works in every project, Cy in the second alone, and Bo not in it.
import assert from "node:assert/strict";
import { DAY } from "@civicsmith/clock";
import type { Id } from "@civicsmith/kernel-grammar";
import type { LegTarget } from "@civicsmith/slice-basis";
import type { HeldLeg } from "@civicsmith/slice-question-keeping";
import { createEntity } from "@civicsmith/substrate-entities";
import { declareNorm } from "@civicsmith/substrate-norms";
import { declareObligation, occurrencesOf } from "@civicsmith/substrate-obligations";
import { askForDate, attest, chooseGoverning, holdEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { readQuestion, strengthOf } from "../../contract.ts";
import { DUES } from "./callers.ts";
import { para, using } from "./support.ts";
import { world } from "./world.ts";

const HOUR = DAY / 24;
const day = (value: string) => ({ value, precision: "day", zone: "America/Los_Angeles" });
const EACH = ["ann", "bo", "cy"] as const;

/** A duty set running on 1 November and due in February, under a law that stands until a meeting whose day papers give. */
async function begin(state: DurableObjectState, env: Parameters<typeof world>[1]) {
  const w = await world(state, env);
  const t = using(w);
  const { entity: port } = await t.done("ann", createEntity, { kind: "office", label: "The Port Clerk", aliases: [] });
  const { id: event } = await t.done("ann", holdEvent, {
    ...{ kind: "meeting", status: "scheduled", where: null, concerns: [], within: null },
    attestation: { testimony: { basis: "The clerk said so.", date: day("2030-12-31") } },
  } as never);
  const document = await t.read("Every lease is posted by the first of February.\n", "https://port.example.org/rule");
  const cites = { document, extent: para(0) };
  // Until a member attests its text nothing says how well the rule is held, and the duty earns no letter to lose.
  const { id: beside } = await t.asked("What does the rule say?");
  await t.attested(await t.cited(beside, t.cites({ document, place: para(0) })));
  const { id: norm } = await t.done("ann", declareNorm, {
    ...{ citation: "Oakland Municipal Code 1.01", kind: "ordinance", issuer: { name: "City of Oakland" } },
    ...{ held: { state: "text", text: [cites] }, basis: null, supersedes: null, inquiry: null },
    copy: { declared: "official", saysOfItself: [], currentThrough: null },
    period: { start: { stated: true, date: day("2020-01-01"), cites }, end: { stated: true, event } },
    ...{ reason: "It binds the port.", restrictedTo: null, detail: null },
  } as never);
  const { obligation } = await t.done("ann", declareObligation, {
    clause: "by the first of February",
    fields: {
      ...{ modality: "duty", obligor: port, obligee: null, actingFor: null, commitsTo: null },
      performance: { act: "Post the lease", moneyFacts: [], reaches: [] },
      source: { kind: "norm", norm, path: null },
      trigger: { kind: "date", date: day("2026-11-01") },
      due: { basis: "window", date: day("2027-02-01") },
      ...{ exceptions: [], enforcer: null, observers: [], matter: null, reported: [] },
      ...{ delegation: null, reviews: null, focus: null },
    },
  } as never);
  const asOf = `${new Date(w.clock.now()).toISOString().slice(0, 19)}Z`;
  const { occurrences } = await t.done("ann", occurrencesOf, { obligation, asOf, from: null, to: null });
  const target = { kind: "occurrence", obligation, occurrence: occurrences[0]?.key ?? "" } as LegTarget;
  await t.pass(2 * HOUR);

  const cited = async (words: string) => {
    const { id } = await t.asked(words);
    return { id, leg: await t.cited(id, t.cites(target)) };
  };
  /** Days on, a paper says on which day the law ended, and the hourly pass records what moved by it. */
  const says = async (ended: string, limitedTo: Id<string> | null = null) => {
    await t.pass(2 * DAY);
    const on = new Date(w.clock.now()).toISOString().slice(0, 10);
    const paper = await t.read(`The rule ended on ${ended}, as of ${on}.\n`, `https://port.example.org/${on}`);
    if (limitedTo !== null) await t.limit(paper, [limitedTo]);
    const passage = { document: paper, extent: para(0) };
    const read = { passage, kind: "meeting", value: day(ended), method: "typed" };
    const { id: datedFact } = await t.done("ann", askForDate, read as never);
    const { attestations } = await t.done("ann", attest, { event, attestation: { datedFact, passage } } as never);
    const attestation = String(attestations.at(-1)?.id);
    await t.done("ann", chooseGoverning, { event, attestation, reason: "It was written later." });
    await t.pass(2 * HOUR);
    return on;
  };
  type Cited = { readonly id: string; readonly leg: HeldLeg };
  /** What Ann, Bo and Cy are each told became of the duty, with the day, and by which move. */
  const told = async ({ id, leg }: Cited) => {
    const all = [];
    for (const who of EACH) all.push((await t.shown(id, leg, who)).conditions);
    return {
      days: all.map((one) => one.map(({ what, since }) => [what, since?.slice(0, 10)])),
      moves: all.map(([one]) => one?.move),
    };
  };
  /** What the leg earns and how the finding reads, with whether anything is said to be withheld, to each. */
  const read = async ({ id, leg }: Cited) => {
    const all = [];
    for (const who of EACH) {
      const { capture } = await t.shown(id, leg, who);
      const { basis } = await t.done(who, readQuestion, { question: id });
      const { axes } = await t.done(who, strengthOf, { question: id, version: null, asPublished: false });
      all.push([capture, basis.withheld, axes]);
    }
    return all;
  };
  return { ...t, target, cites: t.cites, citedOn: cited, says, told, read };
}

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
  // canon:xpbt1b — What would fall due after its source ended is no longer owed
  "that a duty moved is told to each from the day on which it did for them, and to nobody else": async (state, env) => {
    const t = await begin(state, env);
    const early = await t.citedOn("Was the lease posted?");
    assert.deepEqual((await t.told(early)).days, [[], [], []]);

    const hidden = await t.says("2026-11-15", DUES);
    assert.deepEqual((await t.told(early)).days, [[["occurrence_moved", hidden]], [], [["occurrence_moved", hidden]]]);
    // A leg written now stands on what Ann and Cy already know, and what Bo doesn't.
    const between = await t.citedOn("Was the notice posted?");
    assert.deepEqual((await t.told(between)).days, [[], [], []]);

    const open = await t.says("2026-11-15");
    assert.notEqual(open, hidden);
    const now = await t.told(early);
    assert.deepEqual(now.days, [
      [["occurrence_moved", hidden]],
      [["occurrence_moved", open]],
      [["occurrence_moved", hidden]],
    ]);
    assert.equal(now.moves[0], now.moves[2]);
    assert.notEqual(now.moves[0], now.moves[1]);
    assert.deepEqual((await t.told(between)).days, [[], [["occurrence_moved", open]], []]);
  },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:m3nb22 — A count is a disclosure
  // canon:xpbt1b — What would fall due after its source ended is no longer owed
  "a duty that only a hidden paper takes away is gone to who may see that, may be cited by who can't, and counts the same for all":
    async (state, env) => {
      const t = await begin(state, env);
      const finding = await t.citedOn("Was the lease posted?");
      const before = await t.read(finding);
      assert.deepEqual(before[0], before[1]);

      const hidden = await t.says("2026-10-15", DUES);
      assert.deepEqual((await t.told(finding)).days, [[["gone", hidden]], [], [["gone", hidden]]]);
      assert.deepEqual(await t.read(finding), before);
      const other = await t.held((await t.asked("Was the notice posted?")).id, "bo");
      const [ann, bo] = [
        await t.judged(other, t.cites(t.target), false, "ann"),
        await t.judged(other, t.cites(t.target), false, "bo"),
      ];
      assert.deepEqual([ann.ok ? null : ann.code, bo.ok], ["target_unknown", true]);

      const open = await t.says("2026-10-15");
      assert.deepEqual((await t.told(finding)).days, [[["gone", hidden]], [["gone", open]], [["gone", hidden]]]);
      const after = await t.read(finding);
      assert.deepEqual([after[0], after[2]], [after[1], after[1]]);
      assert.notDeepEqual(after, before);
    },
});
