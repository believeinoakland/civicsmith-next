// Since when a calculation is stale is told to each by how they read its figures: from the day on which they came to read
// them otherwise, once, and never by a document that they can't see. Ann is in project A, Bea in B, Carl in both, and Bo
// in none.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  adoptBinding,
  freezeSet,
  readMoneyIngest,
  stateTableData,
  writeMoneyFromTable,
} from "@civicsmith/substrate-datasets";
import { type MoneyFactId, sayWhetherSame, stateStanding } from "@civicsmith/substrate-money";
import {
  declareObligation,
  type EvidenceAsk,
  type ObligationId,
  occurrencesOf,
  overdueNoticed,
} from "@civicsmith/substrate-obligations";
import { addParticipant } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptCalculation,
  type CalculationId,
  calculationForCase,
  createCalculation,
  gradeFactsOf,
  markedStale,
  occurrenceEvidence,
  type StalePosition,
  staleSince,
} from "../../contract.ts";
import {
  capture,
  captured,
  column,
  day,
  entity,
  event,
  fireOnce,
  forgetReading,
  heldDuty,
  identifier,
  later,
  limitedSince,
  looked,
  occurrenceOf,
  PROJECT_A,
  PROJECT_B,
  PROJECT_C,
  PROJECTS,
  page,
  payment,
  RULE,
  statedEvent,
  table,
  targetPolicy,
  value,
  type World,
  world,
  wrote,
  YEAR,
} from "./support.ts";

const TERMS = { counts: "what was paid", population: null, definition: null, measuresOn: day("2026-02-20") };

type Total = {
  readonly ctx?: CallContext;
  readonly figures?: unknown;
  readonly focus?: string | null;
  readonly evidenceOf?: readonly { readonly obligation: string; readonly occurrence: string }[];
};
/** A total of the facts, or of a calculation's figure, made by Bo where nobody else is named; answers its id. */
async function total(
  w: World,
  ref: { readonly moneyFacts: readonly string[] } | { readonly calculation: string },
  { ctx = w.ctx.bo, figures = null, focus = null, evidenceOf = [] }: Total = {},
): Promise<CalculationId> {
  const over = {
    method: "bio-calc/1",
    inputs: [{ name: "paid", kind: "figure" }],
    steps: [{ as: "n", op: "round", of: "paid", places: 0, mode: "half_even" }],
    output: "n",
  };
  const given = {
    question: "What was paid?",
    terms: { ...TERMS, figures },
    period: YEAR,
    kind: "total",
    inputs: [{ name: "paid", ref }],
    recipe: "calculation" in ref ? over : null,
    threshold: null,
    methodNote: null,
    evidenceOf,
    focus,
  };
  return (await wrote(w, createCalculation, given, ctx)).id;
}

/** Who paid and who was. */
const parties = async (w: World) =>
  [await entity(w, "body", "Town of Ellery"), await entity(w, "institution", "Acme Paving")] as const;

/** A payment read in a document (restricted to project A where asked), which another says is final. */
async function paid(w: World, restricted = false, by?: Awaited<ReturnType<typeof parties>>): Promise<MoneyFactId> {
  const [town, vendor] = by ?? (await parties(w));
  const standing = { standing: "final", words: "As adopted", passage: page(captured(w)) };
  return payment(w, town, vendor, "$900.00", restricted, { standing });
}

/** A payment read from the row of a table that its source calls final, declared in a project where one is named; answers it
 *  with the table and its capture, and what a letter says of how settled the table's data is (`by`). */
async function fromRow(w: World, [town, vendor]: Awaited<ReturnType<typeof parties>>, focus: string | null = null) {
  await identifier(w, town, "vendor", "V-999");
  await identifier(w, vendor, "vendor", "V-100");
  const csv = "vendor,payer,amount,paid\r\nV-100,V-999,1500.00,2025-03-15\r\n";
  const from = capture(w, csv);
  const by = (standing: string, to: boolean | Id<string> = false) => ({
    standing: { standing, words: `It is ${standing}`, passage: page(captured(w, to)) },
    resolution: null,
    sourceDate: null,
  });
  const columns = [
    column("vendor", "string", { role: "payee", resolves: { space: "vendor" } }),
    column("payer", "string", { role: "payer", resolves: { space: "vendor" } }),
    column("amount", "number", { role: "amount", unit: "USD" }),
    column("paid", "date", { role: "period" }),
  ];
  const { key } = value(await table(w, csv, columns, { capture: from, said: by("final"), focus })).written;
  const roles = {
    ...{ amount: { column: "amount" }, payer: { column: "payer" }, payee: { column: "vendor" } },
    ...{ period: { column: "paid" }, kind: { value: "payment" }, phase: { value: "actual" } },
    ...{ stage: { value: "paid" }, basis: { value: "cash" }, currency: { value: "USD" } },
  };
  const binding = await wrote(w, adoptBinding, { table: key, roles, reason: "It is so." });
  const { ingest } = await wrote(w, writeMoneyFromTable, { binding: binding.key, rows: [2], reason: null });
  await fireOnce(w);
  const [row] = (await looked(w, readMoneyIngest, { ingest, after: null, limit: 10 })).outcomes.items;
  if (row === undefined || !("written" in row)) assert.fail("the row is written as a payment");
  return { from, by, key, fact: row.written };
}

/** The share that a table of one office has of one of two, set against a policy's target; answers it with how the first
 *  table's data is said to stand by a letter, which is limited where asked, and how that table is declared again. The
 *  first table is declared in a project where one is named. */
async function share(w: World, norm: string, { evidenceOf = [], focus = null }: Total = {}) {
  const columns = [column("office")];
  const csv = "office\r\nClerk\r\n";
  const from = capture(w, csv);
  const final = { standing: "final", words: "As adopted", passage: page(captured(w)) };
  const said = { standing: final, resolution: null, sourceDate: null };
  const declared = async (project: string | null, ctx?: CallContext) =>
    value(await table(w, csv, columns, { capture: from, said, focus: project }, ctx)).written.key;
  const part = await declared(focus);
  const whole = value(await table(w, "office\r\nClerk\r\nPorts\r\n", columns)).written.key;
  const { id } = await wrote(w, createCalculation, {
    question: "What share was answered?",
    terms: { counts: "answers", population: "requests", definition: "answered", measuresOn: day("2026-02-20") },
    period: YEAR,
    kind: "target",
    inputs: [
      { name: "part", ref: { table: part } },
      { name: "all", ref: { table: whole } },
    ],
    recipe: {
      method: "bio-calc/1",
      inputs: [
        { name: "part", kind: "table" },
        { name: "all", kind: "table" },
      ],
      steps: [
        { as: "n", op: "count", from: "part" },
        { as: "d", op: "count", from: "all" },
        { as: "share", op: "ratio", numerator: "n", denominator: "d" },
      ],
      output: "share",
    },
    threshold: { norm, path: null },
    methodNote: null,
    evidenceOf,
    focus: null,
  });
  const states = async (on: string, standing: string, to: boolean | Id<string> = false) => {
    w.clock.set(Date.parse(`${on}T10:00:00Z`));
    const by = { standing, words: `It is ${standing}`, passage: page(captured(w, to)) };
    await wrote(w, stateTableData, { table: part, capture: from, focus, said: { ...said, standing: by } }, w.ctx.ada);
  };
  return { id, states, declared };
}

/** On a day, a letter says of the payment how settled it is; answers the letter. */
async function says(w: World, on: string, fact: string, standing: string, to: boolean | Id<string> = false) {
  w.clock.set(Date.parse(`${on}T10:00:00Z`));
  const letter = captured(w, to);
  const said = { standing, words: `It is ${standing}`, passage: page(letter) };
  await wrote(w, stateStanding, { fact, standing: said }, w.ctx.ada);
  return letter;
}

/** An hour on, with the staleness consumer run over every calculation. */
const pass = async (w: World) => {
  later(w, 61);
  await fireOnce(w);
};

const readers = ["ann", "bo", "bea", "carl"] as const;
type Who = (typeof readers)[number];

/** Since what day the calculation is stale to each, as the feed tells it after a position; none to whom it isn't told. */
const since = (w: World, id: string, after: StalePosition | null = null) =>
  Object.fromEntries(
    readers.flatMap((who): readonly (readonly [Who, string])[] =>
      value(staleSince(w.analysis, w.ctx[who], after, 50))
        .items.filter(({ calculation }) => calculation === id)
        .map(({ at }) => [who, at.slice(5, 10)]),
    ),
  );
/** The days on which it was marked stale by what each sees. */
const marked = (w: World, id: CalculationId, ...who: readonly Who[]) =>
  who.map((one) => [...new Set(markedStale(w.analysis, w.ctx[one], id).map((at) => at.slice(5, 10)))]);
/** To whom it reads as stale, of those who see it. */
const staleTo = (w: World, id: string) =>
  readers.filter((who) => {
    const read = gradeFactsOf(w.analysis, w.ctx[who], id);
    return read.ok && read.value.status === "stale";
  });
/** Where the feed ends now. */
const position = (w: World) => value(staleSince(w.analysis, w.ctx.scheduler, null, 500)).next;

/** What makes evidence of a duty stale, or did, as the call is told it. */
function stalings(w: World, of: EvidenceAsk, ctx: CallContext) {
  const [one] = value(occurrenceEvidence(w.analysis)(ctx, of)).evidence;
  return one?.stalings ?? [];
}
/** The same as the scheduler's call has it: of each, whether it is so to everybody, and whether it stands. */
const marks = (w: World, of: EvidenceAsk) =>
  stalings(w, of, w.ctx.scheduler).map(({ by, stands }) => [by === null, stands]);

/** The one occurrence of a duty, and by what its evidence is asked. */
async function dutyOf(w: World) {
  const { obligation } = await heldDuty(w);
  const at = { asOf: "2026-03-09T16:00:00Z", from: null, to: null };
  const [one] = (await looked(w, occurrencesOf, { obligation, ...at })).occurrences;
  if (one === undefined) assert.fail("the duty derives one occurrence");
  const { key: occurrence, trigger, due } = one;
  const of: EvidenceAsk = { obligation: obligation as ObligationId, version: 1, occurrence, trigger, due, rule: null };
  return { of, evidenceOf: [{ obligation, occurrence }] };
}

/** A calculation of the payment that is named and accepted as evidence of a duty. */
async function evidenced(w: World, fact: string, ctx: CallContext = w.ctx.bo) {
  const { of, evidenceOf } = await dutyOf(w);
  const id = await total(w, { moneyFacts: [fact] }, { ctx, evidenceOf });
  await wrote(w, acceptCalculation, { calculation: id, reason: "It is so." }, ctx);
  return { id, of };
}

export const Cases = casesObject({
  // canon:r2pxqg — When an input changes, the calculation is marked stale and those registered are told once; nothing recomputes by itself
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:m3nb22 — A count is a disclosure
  "each is told of a calculation once, from the day that they came to read its figures otherwise": async (s) => {
    const w = await world(s);
    const fact = await paid(w);
    const { id, of } = await evidenced(w, fact);
    /** Whether a case would carry it as stale to each of Ann and Bo, whom the pass hasn't told yet. */
    const inCase = () =>
      (["ann", "bo"] as const).map(
        (who) => value(calculationForCase(w.analysis, w.ctx[who], id)).calculation.status === "stale",
      );

    await says(w, "2026-04-05", fact, "preliminary", true);
    assert.deepEqual([staleTo(w, id), inCase()], [[], [true, false]], "before the pass");
    await pass(w);
    assert.deepEqual([since(w, id), staleTo(w, id)], [{ ann: "04-05", carl: "04-05" }, ["ann", "carl"]]);
    assert.deepEqual([marks(w, of), stalings(w, of, w.ctx.bo)], [[[false, true]], []]);
    const seen = position(w);

    await says(w, "2026-04-20", fact, "preliminary");
    assert.deepEqual(
      [staleTo(w, id), inCase()],
      [
        ["ann", "carl"],
        [true, true],
      ],
      "before the pass",
    );
    await pass(w);
    const all = { ann: "04-05", bo: "04-20", bea: "04-20", carl: "04-05" };
    const both = [
      [false, true],
      [false, true],
      [true, true],
    ];
    const isTold = () => assert.deepEqual([since(w, id), marks(w, of)], [all, both]);
    isTold();
    assert.deepEqual(since(w, id, seen), { bo: "04-20", bea: "04-20" }, "nobody is told twice");
    await pass(w);
    isTold();

    await says(w, "2026-04-25", fact, "final");
    await pass(w);
    assert.deepEqual([since(w, id), staleTo(w, id)], [{}, []]);
    assert.deepEqual(marked(w, id, "ann", "bo"), [["04-05", "04-20"], ["04-20"]], "by what each sees, though lifted");
    const [anns, bos] = [stalings(w, of, w.ctx.ann), stalings(w, of, w.ctx.bo)];
    assert.deepEqual([anns.map((one) => one.stands), bos.map((one) => one.stands)], [[false], [false]]);
    assert.notEqual(anns[0]?.by, bos[0]?.by, "each keeps what they were told by");
  },

  // canon:r2pxqg — When an input changes, the calculation is marked stale and those registered are told once; nothing recomputes by itself
  // canon:m3nb22 — A count is a disclosure
  "of papers of two projects each is told by those they see, and one that undoes another is told to who sees both":
    async (s) => {
      const w = await world(s);
      const [parted, undone, stood] = [await paid(w), await paid(w), await paid(w)];
      const of = (fact: string) => total(w, { moneyFacts: [fact] });
      const [two, back, still] = [await of(parted), await of(undone), await of(stood)];

      await says(w, "2026-04-05", parted, "preliminary", true);
      await says(w, "2026-04-05", undone, "preliminary");
      await says(w, "2026-04-05", stood, "preliminary", true);
      await pass(w);
      const seen = position(w);
      await says(w, "2026-04-09", undone, "final", true);
      await says(w, "2026-04-09", stood, "final", PROJECT_B);
      await says(w, "2026-04-09", parted, "preliminary", PROJECT_B);
      await pass(w);
      // Each paper by itself is enough: Carl goes by the one that came first.
      assert.deepEqual(since(w, two), { ann: "04-05", bea: "04-09", carl: "04-05" });
      assert.deepEqual(since(w, two, seen), { bea: "04-09" });
      // An open letter, by which it is stale to all; then one of A, by which the old standing holds.
      assert.deepEqual([since(w, back), since(w, back, seen)], [{ bo: "04-05", bea: "04-05" }, {}]);
      // A letter of A, and then one of B by which the old standing holds: Ann's is one run.
      assert.deepEqual([since(w, still), since(w, still, seen)], [{ ann: "04-05" }, {}]);
    },

  // canon:r2pxqg — When an input changes, the calculation is marked stale and those registered are told once; nothing recomputes by itself
  "two letters that do it only together do it for who sees both": async (s) => {
    const w = await world(s);
    const [town, vendor] = await parties(w);
    const fact = await paid(w, false, [town, vendor]);
    const { id, of } = await evidenced(w, fact);
    w.clock.set(Date.parse("2026-04-09T10:00:00Z"));
    const read = (letter: string) =>
      payment(w, town, vendor, "$950.00", false, { source: { passage: page(letter) } }, w.ctx.ada);
    const facts = [fact, await read(captured(w, true)), await read(captured(w, PROJECT_B))];
    await wrote(w, sayWhetherSame, { facts, same: true, reason: "One invoice." }, w.ctx.ada);
    await pass(w);
    assert.deepEqual([since(w, id), marks(w, of)], [{ carl: "04-09" }, [[false, true]]]);
  },

  // canon:m3nb22 — A count is a disclosure
  "of more projects than are told apart, who is in all that a mark names isn't kept in it by a letter of one more":
    async (s) => {
      const w = await world(s);
      const fact = await paid(w);
      const id = await total(w, { moneyFacts: [fact] });
      const isStaleTo = (projects: readonly Id<string>[]) => {
        const ctx: CallContext = { ...w.ctx.bo, sight: { ...w.ctx.bo.sight, projects } };
        return value(gradeFactsOf(w.analysis, ctx, id)).status === "stale";
      };
      const five = PROJECTS.slice(0, 5);
      const [first, , , , , sixth] = PROJECTS;
      if (first === undefined || sixth === undefined) assert.fail("there are six projects");
      const all = () => [isStaleTo([]), isStaleTo([first]), isStaleTo(five), isStaleTo(PROJECTS)];

      for (const [at, project] of five.entries()) await says(w, `2026-04-0${at + 1}`, fact, "preliminary", project);
      await pass(w);
      assert.deepEqual(all(), [false, true, true, true]);
      for (const [at, project] of five.entries()) await says(w, `2026-04-1${at}`, fact, "final", project);
      await says(w, "2026-04-20", fact, "preliminary", sixth);
      await pass(w);
      assert.deepEqual(all(), [false, false, false, true]);
    },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a letter limited since takes from the others what they were told by it, and one that had no part in it nothing":
    async (s) => {
      const w = await world(s);
      const fact = await paid(w);
      const { id, of } = await evidenced(w, fact);
      const idle = await says(w, "2026-04-04", fact, "final");
      const letter = await says(w, "2026-04-05", fact, "preliminary");
      await pass(w);
      const all = { ann: "04-05", bo: "04-05", bea: "04-05", carl: "04-05" };
      assert.deepEqual([since(w, id), marks(w, of)], [all, [[true, true]]]);
      limitedSince(w, idle);
      assert.deepEqual([since(w, id), marks(w, of)], [all, [[true, true]]]);
      limitedSince(w, letter);
      const theirs = () =>
        assert.deepEqual([since(w, id), stalings(w, of, w.ctx.bo)], [{ ann: "04-05", carl: "04-05" }, []]);
      theirs();
      assert.deepEqual(marked(w, id, "ann", "bo"), [["04-05"], []]);
      await pass(w);
      theirs();
    },

  // canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
  // canon:m3nb22 — A count is a disclosure
  "beside papers of other projects that change nothing, one letter makes one mark": async (s) => {
    const w = await world(s);
    const fact = await paid(w);
    const { id, of } = await evidenced(w, fact);
    await says(w, "2026-04-03", fact, "final", PROJECT_B);
    await says(w, "2026-04-04", fact, "final", PROJECT_C);
    await says(w, "2026-04-05", fact, "preliminary", true);
    await pass(w);
    assert.deepEqual([since(w, id), marks(w, of)], [{ ann: "04-05", carl: "04-05" }, [[false, true]]]);
  },

  // canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
  "a calculation upon a limited paper is stale to who sees it, and that is everybody of these": async (s) => {
    const w = await world(s);
    const fact = await paid(w, true);
    const { id, of } = await evidenced(w, fact, w.ctx.ann);
    await says(w, "2026-04-05", fact, "preliminary");
    await pass(w);
    const told = [
      [false, true],
      [true, true],
    ];
    assert.deepEqual([since(w, id), marks(w, of)], [{ ann: "04-05", carl: "04-05" }, told]);
  },

  // canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "one upon a calculation of a hidden project is stale to who is in that by what they see, not by what the whole record has":
    async (s) => {
      const w = await world(s);
      const [fact, other] = [await paid(w), await paid(w)];
      const under = await total(w, { moneyFacts: [other] }, { ctx: w.ctx.ann, focus: PROJECT_A });
      const { id } = await wrote(w, createCalculation, {
        question: "What share was paid?",
        terms: { ...TERMS, population: "payments", definition: "paid", figures: null },
        period: YEAR,
        kind: "ratio",
        inputs: [
          { name: "paid", ref: { moneyFacts: [fact] } },
          { name: "all", ref: { calculation: under } },
        ],
        recipe: {
          method: "bio-calc/1",
          inputs: [
            { name: "paid", kind: "table" },
            { name: "all", kind: "figure" },
          ],
          steps: [
            { as: "sum", op: "sum", from: "paid", field: "amount" },
            { as: "share", op: "ratio", numerator: "sum", denominator: "all" },
          ],
          output: "share",
        },
        threshold: null,
        methodNote: null,
        evidenceOf: [],
        focus: null,
      });
      await says(w, "2026-04-05", fact, "preliminary", true);
      await says(w, "2026-04-06", fact, "final", PROJECT_B);
      await pass(w);
      // To Carl, who sees both letters, nothing changed; Bo and Bea see no such calculation.
      assert.deepEqual([since(w, id), staleTo(w, id)], [{ ann: "04-06" }, ["ann"]]);
    },

  // canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "what one project's letter says of the table that a payment is a row of is told to its members, whatever another's says since":
    async (s) => {
      const w = await world(s);
      const { from, by, key, fact } = await fromRow(w, await parties(w));
      const id = await total(w, { moneyFacts: [fact] });
      const states = async (on: string, standing: string, to: Id<string>) => {
        w.clock.set(Date.parse(`${on}T10:00:00Z`));
        await wrote(w, stateTableData, { table: key, capture: from, focus: null, said: by(standing, to) }, w.ctx.ada);
      };
      await states("2026-04-05", "preliminary", PROJECT_B);
      await states("2026-04-06", "final", PROJECT_A);
      await pass(w);
      assert.deepEqual(since(w, id), { bea: "04-06" });
    },

  // canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "another state of a payment, read from a table of a hidden project, is told to who is in that": async (s) => {
    const w = await world(s);
    const by = await parties(w);
    const row = await fromRow(w, by, PROJECT_A);
    const paidOn = { period: day("2025-03-15"), fiscal: null };
    const fact = await payment(w, ...by, "$900.00", false, { period: paidOn });
    const id = await total(w, { moneyFacts: [fact] });
    w.clock.set(Date.parse("2026-04-05T10:00:00Z"));
    await wrote(w, sayWhetherSame, { facts: [fact, row.fact], same: true, reason: "One invoice." }, w.ctx.ada);
    await pass(w);
    assert.deepEqual([since(w, id), staleTo(w, id)], [{ ann: "04-05", carl: "04-05" }, ["ann", "carl"]]);
    assert.deepEqual(marked(w, id, "ann", "bo"), [["04-05"], []], "no paper is hidden here, but the project is");
  },

  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  // canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
  "one set against a policy that is itself limited, though its text isn't, is stale to who sees the policy by what they see":
    async (s) => {
      const w = await world(s);
      const harbour = await entity(w, "body", "Harbour Board");
      const least = { value: "0.2", sign: "+", precision: "exact" };
      const only = { restrictedTo: [PROJECT_A] };
      const { id: norm } = await targetPolicy(w, harbour, "at_least", least, false, false, undefined, only);
      const { id, states } = await share(w, norm);
      await states("2026-04-05", "preliminary");
      await states("2026-04-06", "final", PROJECT_B);
      await pass(w);
      // To Carl, who sees both letters, nothing changed; Bo and Bea see no such calculation.
      assert.deepEqual([since(w, id), staleTo(w, id)], [{ ann: "04-06" }, ["ann"]]);
    },

  // canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
  // canon:m3nb22 — A count is a disclosure
  "stale to all who see it is said by whoever sees it now: a table that another project declares too shows it to others":
    async (s) => {
      const w = await world(s);
      const harbour = await entity(w, "body", "Harbour Board");
      const norm = (await targetPolicy(w, harbour, "at_least", { value: "0.2", sign: "+", precision: "exact" })).id;
      const { of, evidenceOf } = await dutyOf(w);
      const { id, states, declared } = await share(w, norm, { evidenceOf, focus: PROJECT_A });
      await wrote(w, acceptCalculation, { calculation: id, reason: "It is so." });
      await states("2026-04-05", "preliminary", true);
      await pass(w);
      const told = { ann: "04-05", carl: "04-05" };
      const toAll = [
        [false, true],
        [true, true],
      ];
      assert.deepEqual([since(w, id), marks(w, of)], [told, toAll]);
      await declared(PROJECT_B, w.ctx.bea);
      const some = () =>
        assert.deepEqual([since(w, id), staleTo(w, id), marks(w, of)], [told, ["ann", "carl"], [[false, true]]]);
      some();
      await pass(w);
      some();
    },

  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:m3nb22 — A count is a disclosure
  "over a set that names what not everybody sees and nothing tells whom it is limited to, nobody is told by the pass":
    async (s) => {
      const w = await world(s);
      const [town, vendor] = await parties(w);
      const fact = await paid(w, false, [town, vendor]);
      const meeting = await statedEvent(w, captured(w, true), "meeting", "2025-06-01", [], true);
      const attestation = meeting.attestations[0]?.id;
      if (attestation === undefined) assert.fail("the meeting is attested");
      const given = { event: meeting.id, entity: town, role: "present", attestation, vote: null };
      const part = await wrote(w, addParticipant, given);
      const over = async (ids: readonly string[]) => {
        const set = await wrote(w, freezeSet, { query: "who was there", ids, focus: null });
        const { id } = await wrote(w, createCalculation, {
          question: "What was paid for each?",
          terms: { ...TERMS, population: "who was there", definition: "paid", figures: null },
          period: YEAR,
          kind: "ratio",
          inputs: [
            { name: "paid", ref: { moneyFacts: [fact] } },
            { name: "there", ref: { set: set.key } },
          ],
          recipe: {
            method: "bio-calc/1",
            inputs: [
              { name: "paid", kind: "table" },
              { name: "there", kind: "table" },
            ],
            steps: [
              { as: "sum", op: "sum", from: "paid", field: "amount" },
              { as: "n", op: "count", from: "there" },
              { as: "each", op: "ratio", numerator: "sum", denominator: "n" },
            ],
            output: "each",
          },
          threshold: null,
          methodNote: null,
          evidenceOf: [],
          focus: null,
        });
        return id;
      };
      const [untold, known] = [await over([part.id]), await over([meeting.id])];
      await says(w, "2026-04-05", fact, "preliminary");
      await pass(w);
      assert.deepEqual([since(w, untold), staleTo(w, untold)], [{}, []]);
      assert.equal(value(calculationForCase(w.analysis, w.ctx.ann, untold)).calculation.status, "stale");
      assert.deepEqual(since(w, known), { ann: "04-05", carl: "04-05" });
    },

  // canon:2hwcny — Two amounts that two documents seem to state of one payment aren't added until a member says whether it is one or two
  // canon:8ghvb1 — Undetermined is a first-class answer
  "what a hidden event tells apart is one or two to who can't see it, and to them alone": async (s) => {
    const w = await world(s);
    const [town, vendor] = await parties(w);
    const minutes = captured(w);
    const [spring, summer, autumn] = [
      await event(w, "meeting", day("2025-04-01")),
      await event(w, "meeting", day("2025-06-01")),
      // The document that draws its day is of project A, and the minutes are not limited yet.
      await statedEvent(w, minutes, "meeting", "2025-09-01", [], true),
    ];
    const of = (concerns: readonly string[], letter: string) =>
      payment(w, town, vendor, "$900.00", false, { concerns, source: { passage: page(letter) } }, w.ctx.ada);
    const [first, second] = [await of([spring.id], captured(w)), await of([summer.id], captured(w))];
    const other = await of([autumn.id], captured(w, PROJECT_B));
    await wrote(w, sayWhetherSame, { facts: [second, other], same: true, reason: "One invoice." }, w.ctx.ada);
    // The state that Bea chose is the one that all see, and the other is left out.
    const id = await total(w, { moneyFacts: [first, second] }, { ctx: w.ctx.bea, figures: { named: [second] } });
    w.clock.set(Date.parse("2026-04-05T10:00:00Z"));
    limitedSince(w, minutes);
    await pass(w);
    assert.deepEqual([since(w, id), staleTo(w, id)], [{ bea: "04-05" }, ["bea"]]);
  },

  // canon:r2pxqg — When an input changes, the calculation is marked stale and those registered are told once; nothing recomputes by itself
  "a calculation upon another takes its mark over, and a mark of before whom it concerns was kept is made anew": async (
    s,
  ) => {
    const w = await world(s);
    const fact = await paid(w);
    const id = await total(w, { moneyFacts: [fact] });
    const upon = await total(w, { calculation: id });
    await says(w, "2026-04-05", fact, "preliminary", true);
    await pass(w);
    const seen = position(w);
    const anns = { ann: "04-05", carl: "04-05" };
    assert.deepEqual([since(w, id), since(w, upon)], [anns, {}]);
    forgetReading(s);
    assert.deepEqual([since(w, id), staleTo(w, id)], [anns, ["ann", "carl"]]);
    await pass(w);
    await pass(w);
    assert.deepEqual([since(w, id), since(w, id, seen)], [anns, {}], "made anew, it is one run");
    assert.deepEqual([since(w, upon), staleTo(w, upon)], [anns, ["ann", "carl"]]);
  },

  // canon:6t0dsw — An overdue occurrence of an adopted obligation reaches members once
  // canon:kqg8pf — A measured occurrence may cite a calculation as its evidence
  "a duty comes overdue to each once, on the day that what met it went stale to them, and that stays": async (s) => {
    const w = await world(s);
    const harbour = await entity(w, "body", "Harbour Board");
    const least = { value: "0.2", sign: "+", precision: "exact" };
    const norm = (await targetPolicy(w, harbour, "at_least", least)).id;
    const { obligation } = await wrote(w, declareObligation, {
      fields: {
        modality: "duty",
        obligor: harbour,
        obligee: null,
        actingFor: null,
        performance: { act: "answer requests", moneyFacts: [], reaches: [] },
        source: { kind: "norm", norm, path: null },
        commitsTo: null,
        trigger: { kind: "date", date: day("2026-02-02") },
        due: { basis: "rule", rule: RULE, office: null },
        exceptions: [],
        enforcer: null,
        observers: [],
        matter: null,
        reported: [],
        delegation: null,
        reviews: null,
        focus: null,
      },
      clause: "The harbour answers a fifth of its requests.",
    });
    const occurrence = await occurrenceOf(w, obligation);
    const { id, states } = await share(w, norm, { evidenceOf: [{ obligation, occurrence }] });
    await wrote(w, acceptCalculation, { calculation: id, reason: "It is so." });
    const noticed = () =>
      (["ann", "bo"] as const).map((who) =>
        value(overdueNoticed(w.obligations, w.ctx[who], null, 50)).items.map(({ asOf }) => asOf.slice(5, 10)),
      );
    await pass(w);
    assert.deepEqual(noticed(), [[], []]);
    await states("2026-04-05", "preliminary", true);
    await pass(w);
    assert.deepEqual(noticed(), [["04-05"], []]);
    await states("2026-04-20", "preliminary");
    await pass(w);
    assert.deepEqual(noticed(), [["04-05"], ["04-20"]]);
    await states("2026-04-25", "final");
    await pass(w);
    await pass(w);
    assert.deepEqual([staleTo(w, id), noticed()], [[], [["04-05"], ["04-20"]]]);
  },
});
