import assert from "node:assert/strict";
import { drawOn } from "@civicsmith/slice-project-stances";
import { dischargeStage } from "@civicsmith/substrate-calendar";
import { declareRelation, testify } from "@civicsmith/substrate-entities";
import { deriveThrough } from "@civicsmith/substrate-ties";
import { holdEventFound } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, MINE, TIPS, type Who, type World } from "@civicsmith/world";
import { bring, capture, limit } from "@civicsmith/world/intake-capture";
import { lettersOf, passageGone } from "@civicsmith/world/letters";
import { paragraph } from "@civicsmith/world/slice-content";
import { cited, opened } from "@civicsmith/world/slice-inquiry";
import { entity } from "@civicsmith/world/substrate-entities";
import { tiesOf } from "@civicsmith/world/substrate-ties";
import { aboveOf } from "@civicsmith/world-stances";
import * as C from "../../contract.ts";
import { condition, evidence, FIRST, flow, paid, placed, purchase, stated } from "./support.ts";
import { projectsOf, world } from "./world.ts";

const progress = (w: World, who: Who = "ann") => w.done(who, C.progressOf, { project: TIPS });
const gaps = (w: World, who: Who = "ann") => w.done(who, C.gapsOf, { project: TIPS, ...FIRST });
const stands = ({ state, why }: C.Progress) => [state, why];
const named = (page: { readonly gaps: { readonly items: readonly C.Gap[] } }) =>
  page.gaps.items.map((gap) => [gap.lacks, gap.lacks === "stage" ? gap.stage.stage : null]);
const paper = async (w: World, words: string, limitedTo?: string) =>
  String((await bring(w, words, limitedTo === undefined ? {} : ({ limitedTo: [limitedTo] } as never))).document);
/** The instances that the only need of the condition reads. */
async function instances(w: World, who: Who = "ann", state: C.InstanceRead["state"] | null = null) {
  const [need] = (await progress(w, who)).needs;
  assert.ok(need);
  return (await w.done(who, C.instancesOf, { project: TIPS, need: need.key, state, ...FIRST })).items;
}

const MET = { value: "2026-02-01", precision: "day", zone: "America/Los_Angeles" };
export const Cases = casesObject({
  // canon:f4mp44 — An objective with no condition shows that its progress cannot be computed, never that it is met
  // canon:erj0js — Gap
  // canon:wz8wnr — Set the objective's success condition and read progress and gaps
  "progress is read from what stands in each flow, and what is missing is the work list": async (state, env) => {
    const w = world(state, env);
    assert.deepEqual(stands(await progress(w)), ["cannot_be_computed", "no_objective"]);
    await stated(w, "Whether the tips were bought lawfully.");
    assert.deepEqual(stands(await progress(w)), ["cannot_be_computed", "no_condition"]);
    assert.deepEqual(await gaps(w), {
      progress: "cannot_be_computed",
      gaps: { items: [], next: null, withheld: false, sourceWithheld: false },
      adopted: { findings: [], more: false },
      removed: [],
    });
    await purchase(w);
    const board = await entity(w, "body", "The harbor board");
    const [a, b] = [await entity(w, "body", "Pier one"), await entity(w, "body", "Pier two")];
    for (const from of [a, b])
      await w.done("ann", declareRelation, {
        from,
        to: board,
        kind: "member_of",
        justification: "The charter says so.",
        cites: null,
      } as never);
    const [award, invoice] = [await paper(w, "The award."), await paper(w, "The invoice.")];
    const needs = [flow(board, { through: "member_of", share: 50 })];
    await w.done("ann", C.setCondition, condition(needs));
    const none = await gaps(w);
    assert.deepEqual([none.progress, named(none)], ["not_met", [["any_instance", null]]]);
    assert.deepEqual(
      (await progress(w)).needs.map((need) => need.needs === "flow" && need.why),
      ["nothing_matched"],
    );

    await placed(w, a, "award", award);
    await placed(w, b, "award", award);
    await placed(w, b, "invoice", invoice);
    const half = await progress(w);
    assert.deepEqual(stands(half), ["met", null]);
    const [need] = half.needs;
    assert.ok(need?.needs === "flow");
    assert.deepEqual([need.matched, need.meeting, need.short, need.undetermined, need.share], [2, 1, 1, 0, 50]);
    // The scheduler reads the relation too, as it works out the gaps that order the work.
    await w.settle();
    assert.equal(C.openGapReader(projectsOf(w))(a as never, null), true);
    const read = await instances(w);
    assert.deepEqual(
      read.map((one) => [one.of, one.state, one.lacks.map(({ stage }) => stage)]),
      [
        [a, "short", ["invoice"]],
        [b, "meets", []],
      ],
    );
    assert.deepEqual(
      (await instances(w, "ann", "meets")).map(({ of }) => of),
      [b],
    );
    const left = await gaps(w);
    const [gap] = left.gaps.items;
    assert.ok(gap?.lacks === "stage" && gap.of === a && gap.stage.stage === "invoice");
    assert.deepEqual([left.progress, left.gaps.items.length], ["met", 1]);
    const asked = { project: TIPS, need: "need-none", state: null, ...FIRST };
    assert.equal(await w.refused("ann", C.instancesOf, asked), "need_unknown");
    const wrong = { project: TIPS, after: "nowhere", limit: 5 };
    assert.equal(await w.refused("ann", C.gapsOf, wrong), "position_malformed");
    assert.equal(await w.refused("dee", C.progressOf, { project: TIPS }), "not_a_participant");
  },

  // canon:jh2h1e — A gap closes when a records request for it was answered that no such record exists, and progress says so
  // canon:sjvtj7 — Showing that a rule was followed meets the objective as fully as showing it was broken
  "a stage counts as held once it is lawfully skipped or no record of it exists, and the instance says which": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    await purchase(w);
    await stated(w, "Whether the tips were bought lawfully.");
    const board = await entity(w, "body", "The harbor board");
    await placed(w, board, "award", await paper(w, "The award."));
    await w.done("ann", C.setCondition, condition([flow(board, { stages: ["award", "invoice", "payment"] })]));
    const first = await gaps(w);
    assert.deepEqual(named(first), [
      ["stage", "invoice"],
      ["stage", "payment"],
    ]);
    const page = await w.done("ann", C.gapsOf, { project: TIPS, after: null, limit: 1 });
    const rest = await w.done("ann", C.gapsOf, { project: TIPS, after: page.gaps.next, limit: 1 });
    assert.deepEqual([...page.gaps.items, ...rest.gaps.items], first.gaps.items);
    assert.deepEqual([rest.gaps.next, rest.adopted], [null, null]);
    const order = await paper(w, "An order excuses the invoice.");
    await w.done("ann", dischargeStage, {
      ...{ progression: "purchase", entity: board, stage: "invoice", reason: "The order says so." },
      document: { document: order, extent: paragraph(0) },
    });
    let answers: ReturnType<C.NoneExistsReader> = [];
    assert.equal(C.registerNoneExists(projectsOf(w), (_, { stage }) => (stage === "payment" ? answers : [])).ok, true);
    assert.equal(C.registerNoneExists(projectsOf(w), () => []).ok, false);
    assert.deepEqual(named(await gaps(w)), [["stage", "payment"]]);
    answers = null;
    assert.deepEqual(stands(await progress(w)), ["undetermined", "some_undetermined"]);
    assert.deepEqual((await gaps(w)).gaps.items, []);
    const [at] = (await instances(w)).map(() => first.gaps.items[0]?.gap);
    assert.ok(at);
    const request = "ACT-2026-0001" as never;
    answers = [{ request, at: (await progress(w)).at }];
    assert.deepEqual(stands(await progress(w)), ["met", null]);
    const [read] = await instances(w);
    assert.deepEqual(
      [
        read?.discharged.map(({ stage }) => stage),
        read?.noneExists.map((one) => [one.stage, one.request]),
        read?.lacks,
      ],
      [["invoice"], [["payment", request]], []],
    );
  },

  // canon:hjgryg — A total is given only within one kind, phase or stage, basis, currency and period
  // canon:8ghvb1 — Undetermined is a first-class answer
  "what an instance comes to is added up where it may be, and one known to lie outside the bounds is none of the need's":
    async (state, env) => {
      const w = world(state, env);
      await purchase(w);
      await stated(w, "What was spent on tips.");
      const board = await entity(w, "body", "The harbor board");
      const papers = [await paper(w, "Paid 60 dollars."), await paper(w, "Paid 50 dollars.")];
      await placed(w, board, "award", String(papers[0]));
      const amount = { min: "100", max: null, currency: "USD", kind: "payment", phase: null, from: null, to: null };
      const set = async (given: object, was: string | null) => {
        const needs = [flow(board, { stages: ["award"], amount: { ...amount, ...given } })];
        return (await w.done("ann", C.setCondition, condition(needs, { was }))).act;
      };
      const comesTo = async () => (await instances(w)).map((one) => [one.state, one.amount]);
      const act = await set({}, null);
      assert.deepEqual(await comesTo(), [["undetermined", { total: null, why: "not_addable", apart: null }]]);
      const first = await paid(w, board, String(papers[0]), "$60", "2026-03-01");
      // Known to be too little, it is no instance of the need, and none is left.
      assert.deepEqual(await comesTo(), []);
      const none = await gaps(w);
      assert.deepEqual([none.progress, named(none)], ["not_met", [["any_instance", null]]]);
      const second = await paid(w, board, String(papers[1]), "$50", "2026-04-01");
      // canon:hbn2e5 — A total across axes is refused, and the refusal names the axis
      const [[, two] = []] = await comesTo();
      assert.ok(typeof two === "object" && two?.total === null && two.apart !== null);
      const { differs, ...apart } = two.apart;
      assert.deepEqual(
        differs.map(({ axis, values }) => [axis, values.toSorted()]),
        [["period", ["2026-03-01", "2026-04-01"]]],
      );
      const suggested = { over: { unit: "year" }, start: "2026-01-01", end: "2026-12-31" };
      assert.deepEqual(apart, { overlapping: [], suggested });
      const over = await set({ from: "2026-01-01", to: "2026-12-31" }, act);
      assert.deepEqual(await comesTo(), [["meets", { total: "110", from: [first, second].sort() }]]);
      // Beside a smaller one, which counts neither for nor against it, the need is met.
      const [pier, harbor] = [await entity(w, "body", "Pier one"), await entity(w, "body", "The harbor")];
      for (const from of [board, pier])
        await w.done("ann", declareRelation, {
          ...{ from, to: harbor, kind: "member_of", justification: "The charter says so.", cites: null },
        } as never);
      const small = await paper(w, "Paid 5 dollars.");
      await placed(w, pier, "award", small);
      await paid(w, pier, small, "$5", "2026-03-01");
      const year = { from: "2026-01-01", to: "2026-12-31" };
      const both = flow(harbor, { through: "member_of", stages: ["award"], amount: { ...amount, ...year } });
      const { act: wide } = await w.done("ann", C.setCondition, condition([both], { was: over }));
      assert.deepEqual(stands(await progress(w)), ["met", null]);
      assert.deepEqual(
        (await instances(w)).map(({ of }) => of),
        [board],
      );
      // The scheduler reads the amounts too, as it works out the gaps that order the work.
      await w.settle();
      assert.equal(C.openGapReader(projectsOf(w))(board as never, null), false);
      // Nor is what stands in the smaller one a source of the work.
      const award = String(papers[0]);
      const rests = () => C.restingReader(projectsOf(w))(null, 10)?.sources.map(({ document }) => document);
      assert.deepEqual(rests(), [award]);
      const { watched } = await w.done("ann", C.watchWork, { project: TIPS, watched: true, reason: "It isn't over." });
      assert.deepEqual(
        watched?.sources.map(({ document }) => document),
        [award],
      );
      const late = await set({ from: "2026-03-15" }, wide);
      assert.deepEqual(await comesTo(), []);
      await w.settle();
      assert.equal(C.openGapReader(projectsOf(w))(board as never, null), true);
      // A day far off, as by a slip in its year, leaves the condition readable all the same.
      const early = await set({ to: "0206-06-30" }, late);
      const nothing = { differs: [], overlapping: [], suggested: null };
      assert.deepEqual(await comesTo(), [["undetermined", { total: null, why: "not_addable", apart: nothing }]]);
      await set({ from: "9500-01-01" }, early);
      assert.deepEqual(await comesTo(), [["undetermined", { total: null, why: "not_addable", apart: nothing }]]);
    },

  // canon:tnxf4b — The removal of cited material is never silent
  "whoever sees a letter is told that an amount is judged without what was read in what went from it": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    lettersOf(w);
    await purchase(w);
    await stated(w, "What was spent on tips.");
    const board = await entity(w, "body", "The harbor board");
    const [open, letter] = [await paper(w, "Paid 60 dollars."), await paper(w, "Paid 50 dollars.", DUES)];
    await placed(w, board, "award", open);
    await paid(w, board, open, "$60", "2026-03-01");
    await paid(w, board, letter, "$50", "2026-04-01");
    // One names the item placed alone, and not whose instance it is.
    const bill = await paper(w, "Paid 7 dollars.", DUES);
    const passage = { document: open, extent: paragraph(0) };
    const event = await w.done("ann", holdEventFound, {
      ...{ kind: "meeting", status: "scheduled", passage, directness: "direct", where: null, within: null },
      date: { passage, kind: "meeting", value: MET, method: "read" },
      concerns: [board],
    } as never);
    await placed(w, board, "invoice", event.id);
    await paid(w, event.id, bill, "$7", "2026-05-01");
    const year = { currency: "USD", kind: "payment", phase: null, from: "2026-01-01", to: "2026-12-31" };
    const set = async (min: string, was: string | null) => {
      const needs = [flow(board, { stages: ["award"], amount: { ...year, min, max: null } })];
      return (await w.done("ann", C.setCondition, condition(needs, { was }))).act;
    };
    const told = async (who: Who) => {
      const [need] = (await progress(w, who)).needs;
      const ofNeed = need?.needs === "flow" ? need.removed : null;
      return [ofNeed, (await instances(w, who)).map(({ amount, removed }) => [amount?.total, removed])];
    };
    const act = await set("40", null);
    assert.deepEqual(await told("ann"), [[], [["117", []]]]);
    const ofItem = await passageGone(w, bill);
    assert.deepEqual(await told("ann"), [[ofItem], [["110", [ofItem]]]]);
    const note = await passageGone(w, letter);
    const both = [ofItem, note].sort((a, b) => (a.document < b.document ? -1 : 1));
    assert.deepEqual(await told("ann"), [both, [["60", both]]]);
    assert.deepEqual(await told("bo"), [[], [["60", []]]]);
    // By what is left it is none of the need's, which the need alone can say then.
    await set("100", act);
    assert.deepEqual(
      [await told("ann"), await told("bo")],
      [
        [both, []],
        [[], []],
      ],
    );
    // canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
    const { opened, tells } = aboveOf(w);
    opened.set(TIPS, "team");
    const other = await passageGone(w, open);
    const ofNeed = async () => {
      const [need] = (await w.done("dee", C.progressOf, { project: TIPS })).needs;
      const { removed } = await w.done("dee", C.gapsOf, { project: TIPS, after: null, limit: 50 });
      return [need?.needs === "flow" ? need.removed : null, removed];
    };
    assert.deepEqual(await ofNeed(), [[other], [other]]);
    tells.add(open);
    assert.deepEqual(await ofNeed(), [[], []]);
  },

  // canon:tnxf4b — The removal of cited material is never silent
  "whoever sees a letter is told that what a finding's letters were read through went from it": async (state, env) => {
    const w = world(state, env);
    tiesOf(w);
    lettersOf(w);
    await stated(w, "Who took the tips.");
    const [notes, letter] = [await paper(w, "The office took them."), await paper(w, "As the office wrote.")];
    const question = await opened(w, "Who took them?", { about: [{ document: letter }] });
    await cited(w, question, { document: notes, place: null } as never);
    const office = await entity(w, "office", "The harbor office");
    for (const document of [notes, letter]) {
      const reference = { passage: { document, extent: paragraph(0) }, text: "office", key: null, name: null };
      await w.done("ann", testify, { document, entity: office, basis: "I know it.", reference } as never);
    }
    await w.settle();
    await w.done("ann", deriveThrough, { entity: office, bound: null } as never);
    await limit(w, letter, [DUES]);
    await w.done("ann", drawOn, { project: TIPS, question });
    await w.done("ann", C.setCondition, condition([evidence(question, { capture: null, connection: "D" })]));
    const told = async (who: Who) => {
      const [need] = (await progress(w, who)).needs;
      return [need?.state, need?.removed, (await gaps(w, who)).removed];
    };
    assert.deepEqual(await told("ann"), ["met", [], []]);
    const note = await passageGone(w, letter);
    assert.deepEqual(
      [await told("ann"), await told("bo")],
      [
        ["not_met", [note], [note]],
        ["not_met", [], []],
      ],
    );
  },

  // canon:07h1b2 — The objective is the measure throughout, and the evidence decides it
  // canon:s801ga — An ancestor a member may not see is stated only as an incompleteness
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "two members are each told what they may see, and what a need names and one may not see is said to be left out":
    async (state, env) => {
      const w = world(state, env);
      await purchase(w);
      await stated(w, "Who took the tips.");
      const { document } = await capture(w, "https://harbor.example.gov/tips.txt", "The office took the tips.");
      const question = await opened(w, "Who took them?", { about: [{ document }] });
      const linked = { capture: null, connection: "B" };
      const hidden = await opened(w, "What do we know?", { project: MINE });
      await w.done("ann", drawOn, { project: TIPS, question });
      const board = await entity(w, "body", "The harbor board");
      await placed(w, board, "award", await paper(w, "The award."));
      const kept = await paper(w, "An invoice given in confidence.", MINE);
      await placed(w, board, "invoice", kept);
      const set = await w.done("ann", C.setCondition, condition([flow(board), evidence(question, linked)]));
      const forAnn = await gaps(w);
      assert.deepEqual(named(forAnn), [["evidence", null]]);
      const forBo = await gaps(w, "bo");
      // Nothing of the project's names the document, so what is missing for want of it is as if it were not held.
      assert.deepEqual(
        [named(forBo), forBo.gaps.withheld],
        [
          [
            ["stage", "invoice"],
            ["evidence", null],
          ],
          false,
        ],
      );
      await cited(w, question, { document, place: paragraph(0) });
      assert.deepEqual(stands(await progress(w)), ["met", null]);
      assert.deepEqual(stands(await progress(w, "bo")), ["not_met", null]);
      await w.done("ann", C.setCondition, condition([evidence(question, linked), evidence(hidden)], { was: set.act }));
      assert.deepEqual(stands(await progress(w)), ["not_met", null]);
      const unsaid = await progress(w, "bo");
      assert.deepEqual([stands(unsaid), unsaid.needs.length], [["undetermined", "withheld"], 1]);
      assert.equal((await gaps(w, "bo")).gaps.withheld, true);

      // canon:wqpag1 — With the condition unmet and nothing left to try, the members choose to watch, close or revise
      // canon:m3nb22 — A count is a disclosure
      const closing = { project: TIPS, as: "resolved", why: null, supersededBy: null } as const;
      const { life } = await w.done("ann", C.closeProject, closing);
      assert.ok(life.is === "closed" && life.left);
      assert.deepEqual([life.left.state, life.left.gaps.length, life.left.withheld], ["not_met", 1, false]);
      const read = (await w.done("bo", C.projectLife, { project: TIPS, ...FIRST })).life;
      assert.deepEqual(read.is === "closed" && read.left, {
        state: "undetermined",
        gaps: [],
        more: false,
        withheld: true,
      });
    },
});
