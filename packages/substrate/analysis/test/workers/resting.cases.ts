// What of analysis rests on a document that is about to be limited to some projects, as seen from outside them; and
// which documents a calculation's inputs were taken from; and what stays here of one that was expunged.
import assert from "node:assert/strict";
import type { HiddenReader } from "@civicsmith/kernel-authority";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type OutsideReader, standsOutside } from "@civicsmith/kernel-passages";
import {
  freezeSet,
  freezeUses,
  recordDraw,
  recordVisit,
  type TableKey,
  tableSources,
  tableStandIn,
} from "@civicsmith/substrate-datasets";
import { factsOutside, stateStanding } from "@civicsmith/substrate-money";
import { recordAdoption } from "@civicsmith/substrate-norm-binding";
import { declareObligation, dutiesOutside, linkUse, occurrencesOf } from "@civicsmith/substrate-obligations";
import { releasePolicy } from "@civicsmith/substrate-policies";
import { addParticipant, eventsOutside } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptAnalysisProposal,
  acceptCalculation,
  addWorkbook,
  analysesResting,
  bindWorkbookInput,
  calculationForCase,
  calculationRemoved,
  calculationsOf,
  calculationsOutside,
  createCalculation,
  gradeFactsOf,
  noteLint,
  openAnalysisProposals,
  proposeToAnalysis,
  readCalculation,
  readWorkbook,
  staleSince,
} from "../../contract.ts";
import {
  account,
  act,
  attested,
  B,
  capture,
  captured,
  column,
  day,
  entity,
  event,
  expungeDocument,
  fireOnce,
  givesWay,
  heldUses,
  later,
  looked,
  occurrenceOf,
  PROJECT_A,
  page,
  payment,
  RULE,
  refusedWith,
  requestId,
  spreadsheet,
  statedEvent,
  table,
  targetPolicy,
  value,
  type World,
  world,
  wrote,
  YEAR,
} from "./support.ts";

const OTHER = "PRJ-2026-0002" as Id<string>;
const COLUMNS = [column("office"), column("closed")];
const csv = (n: number) => `office,closed\r\nClerk ${n},yes\r\n`;

/** Every project but those a case opens is hidden. */
const hiddenIn =
  (w: World): HiddenReader =>
  (project) => ({ hidden: !w.fakes.discoverable.has(project), lastHidden: null });

/** How whatever the record names stands, as the composition root joins it. */
const stands =
  (w: World): OutsideReader =>
  (asked) =>
    standsOutside(w.intake.hold, {
      EVT: (some) => eventsOutside(w.time, some),
      MNY: (some) => factsOutside(w.money, () => w.ctx.scheduler, some),
      DUT: dutiesOutside(w.obligations, () => w.ctx.scheduler),
      CALC: calculationsOutside(w.analysis, hiddenIn(w), stands(w)),
    })(asked);

/** What rests on a document about to be limited to a project, by default Ann's. */
const resting = (w: World, on: string, within: Id<string> = PROJECT_A, how = stands(w)) =>
  analysesResting(w.analysis, hiddenIn(w), how)([on as Id<string>], [within], [PROJECT_A, OTHER])?.toSorted() ?? null;

/** A table declared from a fresh capture, with the document it lies in. */
async function held(w: World, n: number, over: Record<string, unknown> = {}, restricted = false) {
  const address = capture(w, csv(n), restricted);
  const { key } = value(await table(w, csv(n), COLUMNS, { capture: address, ...over })).written;
  return { key, document: w.fakes.captures.get(address)?.document as string };
}

const count = async (w: World, refs: readonly unknown[], over: Record<string, unknown> = {}) =>
  (
    await wrote(w, createCalculation, {
      question: "How many?",
      terms: { counts: "requests", population: null, definition: null, measuresOn: day("2026-02-20") },
      period: YEAR,
      kind: "count",
      inputs: refs.map((ref, i) => ({ name: `n${i}`, ref })),
      recipe: {
        method: "bio-calc/1",
        inputs: refs.map((_, i) => ({ name: `n${i}`, kind: "table" })),
        steps: [{ as: "n", op: "count", from: "n0" }],
        output: "n",
      },
      threshold: null,
      methodNote: null,
      evidenceOf: [],
      focus: null,
      ...over,
    })
  ).id;

/** A calculation counting the rows of its one input. */
const counted = (w: World, ref: unknown, over: Record<string, unknown> = {}) =>
  count(w, [ref], { recipe: null, ...over });

/** What makes a count a target measured against a norm: the share of the rows that are rows. */
const AGAINST = {
  kind: "target",
  terms: { counts: "requests", population: "all", definition: "each row", measuresOn: null },
  recipe: {
    method: "bio-calc/1",
    inputs: [{ name: "n0", kind: "table" }],
    steps: [
      { as: "n", op: "count", from: "n0" },
      { as: "share", op: "ratio", numerator: "n", denominator: "n" },
    ],
    output: "share",
  },
};

/** The difference of two calculations. */
const difference = (w: World, one: string, other: string, over: Record<string, unknown> = {}) =>
  count(w, [{ calculation: one }, { calculation: other }], { kind: "difference", recipe: null, ...over });

/** The documents behind each input of a calculation, and why where they are not all it rests on; to the scheduler unless said
 *  otherwise. */
const behind = (w: World, calculation: string, ctx = w.ctx.scheduler) =>
  value(gradeFactsOf(w.analysis, ctx, calculation))
    .restsOn()
    .map((one) => [one.name, one.documents.toSorted(), ...(one.whole ? [] : [one.why])]);

export const Cases = casesObject({
  // canon:0ntazy — A confidential source's grade in a published case cannot equal a named source's
  // canon:sbcvxz — The system says whether the grounds of a basis share an origin upstream
  "each input of a calculation tells the documents it was taken from, down through calculations": async (s) => {
    const w = await world(s);
    const [one, two] = [await held(w, 1), await held(w, 2)];
    const [read, said, listed] = [captured(w), captured(w), captured(w)];
    const payer = await entity(w, "institution", "Port Ellery");
    const fact = await payment(w, payer, await entity(w, "institution", "Paving Co"), "$5.00", false, {
      source: { passage: page(read) },
    });
    const first = await count(w, [{ table: one.key }, { moneyFacts: [fact] }]);
    assert.deepEqual(behind(w, first), [
      ["n0", [one.document]],
      ["n1", [read]],
    ]);
    const threshold = { value: { value: "3", sign: "+", precision: "exact" }, cites: page(said) };
    const measured = await difference(w, first, await counted(w, { table: two.key }), { threshold });
    assert.deepEqual(behind(w, measured), [
      ["n0", [one.document, read].toSorted()],
      ["n1", [two.document]],
      ["threshold", [said]],
    ]);
    const set = await wrote(w, freezeSet, { query: "all", ids: [listed, fact, measured], focus: null });
    const every = [listed, read, one.document, two.document, said].toSorted();
    assert.deepEqual(behind(w, await counted(w, { set: set.key })), [["n0", every]]);
    const { power, ordinance } = await heldUses(w, ["waiver"]);
    const mixed = await wrote(w, freezeSet, { query: "all", ids: [power, listed], focus: null });
    const over = await counted(w, { set: mixed.key });
    assert.deepEqual(behind(w, over), [["n0", [listed, ordinance].toSorted()]], "a power tells its norm's text");
  },

  // canon:0ntazy — A confidential source's grade in a published case cannot equal a named source's
  // canon:4zqt8h — A workbook's grade facts: bound inputs by capture, unbound inputs as testimony, formula results undetermined
  "a workbook's inputs tell their sources' documents, or its own file, and a policy's target those of its text": async (
    s,
  ) => {
    const w = await world(s);
    const file = spreadsheet([
      { name: "Model", rows: [[{ number: "1" }, { formula: "A1*2", cached: { number: "2" } }]] },
    ]);
    const address = capture(w, file, false, B);
    const own = w.fakes.captures.get(address)?.document as string;
    const asked = { capture: address, question: "What does it cost?", period: YEAR, focus: null };
    const { calculation } = await wrote(w, addWorkbook, asked);
    assert.deepEqual(behind(w, calculation), [
      ["unbound", [own]],
      ["formulas", [own]],
      ["workbook", [own]],
    ]);
    const source = await held(w, 1);
    const bound = await wrote(w, bindWorkbookInput, {
      calculation,
      sheet: "Model",
      range: "A1",
      source: { table: source.key, range: "A2" },
    });
    assert.deepEqual(behind(w, calculation), [
      [bound.id, [source.document]],
      ["formulas", [own]],
      ["workbook", [own]],
    ]);
    const values = capture(w, spreadsheet([{ name: "Values", rows: [[{ number: "1" }]] }]), false, B);
    const valuesOwn = w.fakes.captures.get(values)?.document as string;
    const typed = await wrote(w, addWorkbook, { ...asked, capture: values });
    const set = await wrote(w, freezeSet, { query: "all", ids: [typed.calculation], focus: null });
    assert.deepEqual(
      behind(w, await counted(w, { set: set.key })),
      [["n0", [valuesOwn]]],
      "one that computes nothing too",
    );
    const policy = await targetPolicy(w, await entity(w));
    const target = await counted(w, { table: source.key }, { ...AGAINST, threshold: { norm: policy.id, path: null } });
    const text = policy.held.state === "text" ? policy.held.text.map((one) => one.document) : [];
    assert.deepEqual(behind(w, target).at(-1), ["threshold", [...new Set(text)]]);
  },

  // canon:0ntazy — A confidential source's grade in a published case cannot equal a named source's
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a draw tells what it was drawn from, and with a question its visits; a frozen table of uses, its acts and powers":
    async (s) => {
      const w = await world(s);
      const one = await held(w, 1);
      const draw = { set: one.key, n: 1, seed: "s", question: "Was it?", focus: null };
      const drawn = await wrote(w, recordDraw, draw);
      const bare = await wrote(w, recordDraw, { ...draw, question: null });
      const [testimony, exhibit] = [captured(w, false, "ann"), captured(w)];
      const judged = await counted(w, { draw: drawn.key });
      assert.deepEqual(behind(w, judged), [["n0", [one.document]]]);
      for (const { key, sample } of [drawn, bare])
        await wrote(w, recordVisit, {
          draw: key,
          item: sample[0],
          testimony,
          finding: "yes",
          exhibits: [exhibit],
          observedAt: null,
        });
      const { clerk, power, ordinance } = await heldUses(w, []);
      const letter = captured(w);
      const waiver = await statedEvent(w, letter, "waiver", "2026-02-10", [clerk]);
      await wrote(w, linkUse, { obligation: power, event: waiver.id, linked: true, reason: "It cites § 12." });
      const uses = await wrote(w, freezeUses, { office: null, from: null, to: null, focus: null });
      const over = await count(w, [{ draw: drawn.key }, { table: uses.table.key }, { draw: bare.key }]);
      assert.deepEqual(behind(w, over), [
        ["n0", [one.document, testimony, exhibit].toSorted()],
        ["n1", [ordinance, letter].toSorted()],
        ["n2", [one.document]],
      ]);
    },

  // canon:m3nb22 — A count is a disclosure
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "that a hidden document too states what a frozen table of uses tells is told to the scheduler alone": async (s) => {
    const w = await world(s);
    const { clerk, power, ordinance } = await heldUses(w, []);
    const letter = captured(w);
    const waiver = await statedEvent(w, letter, "waiver", "2026-02-10", [clerk]);
    await wrote(w, linkUse, { obligation: power, event: waiver.id, linked: true, reason: "It cites § 12." });
    const secret = await attested(w, waiver.id, "2026-02-10", true);
    const subject = {
      event: waiver.id,
      entity: await entity(w, "institution", "Paving Co"),
      role: "subject",
      vote: null,
    };
    const frozen = async (attestation: string | undefined) => {
      await wrote(w, addParticipant, { ...subject, attestation });
      return (await wrote(w, freezeUses, { office: null, from: null, to: null, focus: null })).table.key;
    };
    const key = await frozen(waiver.attestations[0]?.id);
    const over = await counted(w, { table: key });
    const seen = [["n0", [letter, ordinance].toSorted()]];
    assert.deepEqual(behind(w, over, w.ctx.bo), seen);
    assert.equal(await frozen(secret.attestation), key);
    assert.deepEqual(behind(w, over, w.ctx.bo), seen, "nothing Bo is told moves");
    assert.deepEqual(behind(w, over), [["n0", [letter, ordinance, secret.document].toSorted()]]);
  },

  // canon:0ntazy — A confidential source's grade in a published case cannot equal a named source's
  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:m3nb22 — A count is a disclosure
  "a set tells the documents behind an event, a norm and a member's account, but not all where testimony attests an event":
    async (s) => {
      const w = await world(s);
      const letter = captured(w);
      const waiver = await statedEvent(w, letter, "waiver", "2026-02-10");
      const secret = await attested(w, waiver.id, "2026-02-11", true);
      const policy = await targetPolicy(w, await entity(w));
      const text = policy.held.state === "text" ? (policy.held.text[0]?.document as string) : "";
      const said = account(w);
      const ids = [waiver.id, policy.id, said];
      const told = await wrote(w, freezeSet, { query: "told", ids, focus: null });
      const heard = await event(w, "waiver", "2026-02-12");
      const word = await wrote(w, freezeSet, { query: "word", ids: [...ids, heard.id], focus: null });
      const over = await count(w, [{ set: told.key }, { set: word.key }]);
      const seen = [letter, text, said];
      const every = [...seen, secret.document].toSorted();
      assert.deepEqual(behind(w, over), [
        ["n0", every],
        ["n1", every, "word_alone"],
      ]);
      assert.deepEqual(
        behind(w, over, w.ctx.bo),
        [
          ["n0", seen.toSorted()],
          ["n1", seen.toSorted(), "word_alone"],
        ],
        "that another document attests the event is not told to who may not see it",
      );
    },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  // canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
  "a table and what is computed over it alone go with its document, and count where something outside cites them":
    async (s) => {
      const w = await world(s);
      const one = await held(w, 1);
      const first = await counted(w, { table: one.key });
      const second = await difference(w, first, first);
      assert.deepEqual([resting(w, one.document), resting(w, captured(w))], [[], []]);
      const citing = captured(w, false, "tester", [second]);
      assert.deepEqual(resting(w, one.document), [citing]);
    },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a calculation rests on the document of each thing it names, unless nobody outside sees another of them": async (
    s,
  ) => {
    const w = await world(s);
    const [one, two] = [await held(w, 1), await held(w, 2)];
    const both = await count(w, [{ table: one.key }, { table: two.key }]);
    assert.deepEqual([resting(w, one.document), resting(w, two.document)], [[both], [both]]);
    const said = captured(w);
    const figure = { value: "3", sign: "+", precision: "exact" };
    const base = await counted(w, { table: two.key });
    const measured = await difference(w, base, base, { threshold: { value: figure, cites: page(said) } });
    assert.deepEqual(resting(w, said), [measured]);
    const secret = await held(w, 3, {}, true);
    const open = await held(w, 4);
    await count(w, [{ table: open.key }, { table: secret.key }]);
    assert.deepEqual(resting(w, open.document), []);
    const payer = await entity(w, "institution", "Port Ellery");
    const read = captured(w);
    const fact = await payment(w, payer, await entity(w, "institution", "Paving Co"), "$5.00", false, {
      source: { passage: page(read) },
    });
    const paid = await count(w, [{ moneyFacts: [fact] }, { table: open.key }]);
    assert.deepEqual(resting(w, read), [paid]);
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  "a table another document shows whole stays, and so does what is computed over it": async (s) => {
    const w = await world(s);
    const one = await held(w, 1);
    const same = csv(1).replaceAll("\r\n", "\n");
    const again = value(await table(w, same, COLUMNS)).written;
    assert.equal(again.key, one.key);
    const other = await held(w, 2);
    await count(w, [{ table: one.key }, { table: other.key }]);
    assert.deepEqual(resting(w, one.document), []);
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  // canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
  "what a project not named made rests on the document, and what a hidden one that is named made does not": async (
    s,
  ) => {
    const w = await world(s);
    const [one, two] = [await held(w, 1), await held(w, 2)];
    const alone = await counted(w, { table: one.key }, { focus: PROJECT_A });
    const mixed = await count(w, [{ table: one.key }, { table: two.key }], { focus: PROJECT_A });
    assert.deepEqual(resting(w, one.document, OTHER), [alone, mixed].toSorted());
    assert.deepEqual(resting(w, one.document), []);
    w.fakes.discoverable.add(PROJECT_A);
    assert.deepEqual(resting(w, one.document), [mixed], "a project anybody may learn of shows what it made");
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  // canon:77a2gt — A draw the viewer may not see, or with any visit's testimony or exhibit hidden, is answered as absent
  "what is computed over a draw rests on each document of its set, and on every visit's testimony and exhibits": async (
    s,
  ) => {
    const w = await world(s);
    const [one, two] = [captured(w), captured(w)];
    const set = await wrote(w, freezeSet, { query: "late requests", ids: [one, two], focus: null });
    const drawn = await wrote(w, recordDraw, { set: set.key, n: 2, seed: "s", question: "Was it?", focus: null });
    const [testimony, exhibit] = [captured(w, false, "ann"), captured(w)];
    const visit = (item: string, exhibits: readonly string[], said = testimony) =>
      wrote(w, recordVisit, {
        draw: drawn.key,
        item,
        testimony: said,
        finding: "yes",
        exhibits,
        observedAt: day("2025-04-02"),
      });
    await visit(one, [exhibit]);
    const judged = await counted(w, { draw: drawn.key });
    const every = [one, two, testimony, exhibit];
    assert.deepEqual(
      every.map((document) => resting(w, document)),
      every.map(() => [judged]),
    );
    await visit(two, [], captured(w, true, "ann"));
    assert.deepEqual(
      every.map((document) => resting(w, document)),
      every.map(() => []),
      "nobody outside is answered it already",
    );
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  // canon:4xadaf — A workbook whose capture, or any bound source, the viewer may not see is withheld whole
  "a workbook rests on its own file and on each source bound to it": async (s) => {
    const w = await world(s);
    const file = spreadsheet([{ name: "Model", rows: [[{ number: "1" }]] }]);
    const address = capture(w, file, false, B);
    const own = w.fakes.captures.get(address)?.document as string;
    const { calculation } = await wrote(w, addWorkbook, {
      capture: address,
      question: "What does it cost?",
      period: YEAR,
      focus: null,
    });
    assert.deepEqual(resting(w, own), []);
    const source = await held(w, 1);
    await wrote(w, bindWorkbookInput, {
      calculation,
      sheet: "Model",
      range: "A1",
      source: { table: source.key, range: "A2" },
    });
    assert.deepEqual([resting(w, own), resting(w, source.document)], [[calculation], [calculation]]);
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  // canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
  "a calculation measured against a released policy whose text stays limited is seen by nobody outside, so it rests on nothing":
    async (s) => {
      const w = await world(s);
      const one = await held(w, 1);
      const policy = await targetPolicy(w, await entity(w), "at_least", undefined, false, true);
      await wrote(w, releasePolicy, { policy: policy.id, reason: "It may be public." }, w.ctx.ada);
      await counted(
        w,
        { table: one.key },
        {
          ...AGAINST,
          threshold: { norm: policy.id, path: null },
        },
      );
      assert.deepEqual(resting(w, one.document), []);
    },

  // canon:tnxf4b — The removal of cited material is never silent
  // canon:kqg8pf — A measured occurrence may cite a calculation as its evidence
  "an occurrence that a calculation met says that it went with a letter's old file or with a document, and so does the list it stood in":
    async (s) => {
      const w = await world(s);
      const follows = captured(w);
      await expungeDocument(w, follows, { ground: "unlawful_to_hold" });
      const { power } = await heldUses(w, ["waiver"]);
      const letter = await held(w, 1);
      const evidenceOf = [{ obligation: power, occurrence: await occurrenceOf(w, power) }];
      const made = await counted(w, { table: letter.key }, { evidenceOf });
      const fenced = await counted(w, { table: letter.key }, { evidenceOf, focus: PROJECT_A });
      // One that rests on its letter by a payment read there, and by nothing else.
      const billed = async (bill: string) => {
        const source = { passage: page(bill) };
        const fact = await payment(w, await entity(w), await entity(w), "$7.00", false, { source });
        return await count(w, [{ moneyFacts: [fact] }], { kind: "total", recipe: null, evidenceOf });
      };
      const [bill, whole, ledger] = [captured(w), captured(w), await held(w, 2)];
      const paid = [await billed(bill), await billed(whole)];
      const all = [made, fenced, ...paid, await counted(w, { table: ledger.key }, { evidenceOf })];
      for (const calculation of all) await wrote(w, acceptCalculation, { calculation, reason: "It is so." });
      const told = async (ctx: CallContext) => {
        const days = { asOf: "2026-03-09T16:00:00Z", from: null, to: null };
        const read = await looked(w, occurrencesOf, { obligation: power, ...days }, ctx);
        const [one] = read.occurrences;
        const listed = { input: null, after: null, limit: 10 };
        const { items, removed } = await looked(w, calculationsOf, { ...listed, focus: PROJECT_A }, ctx);
        const names = (notes: readonly { readonly document: string }[]) => notes.map(({ document }) => document);
        return [
          one?.evidence.map(({ calculation }) => calculation as string),
          names(one?.matchRemoved ?? []),
          names(read.removed),
          [items.map(({ id }) => id as string), names(removed)],
        ];
      };
      assert.deepEqual(await told(w.ctx.ann), [all, [], [], [[fenced], []]]);
      later(w, 1);
      await givesWay(w, letter.document, follows, "the letter without a passage");
      await givesWay(w, bill, follows, "the bill without a passage");
      const { document } = letter;
      for (const one of [whole, ledger.document]) await expungeDocument(w, one, { ground: "unlawful_to_hold" });
      const both = [document, bill, whole, ledger.document].toSorted();
      const gone = [
        [[], both, both, [[], [document]]],
        [[], both, both, [[], []]],
      ];
      assert.deepEqual([await told(w.ctx.ann), await told(w.ctx.bo)], gone);
      later(w, 1);
      await fireOnce(w);
      assert.deepEqual([await told(w.ctx.ann), await told(w.ctx.bo)], gone, "told alike once it is taken");
    },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  // canon:kqg8pf — A measured occurrence may cite a calculation as its evidence
  "a calculation rests on its document where an obligation that stays is left without what measured it": async (s) => {
    const w = await world(s);
    const { power } = await heldUses(w, ["waiver"]);
    const one = await held(w, 1);
    const evidenceOf = [{ obligation: power, occurrence: await occurrenceOf(w, power) }];
    const made = await counted(w, { table: one.key }, { evidenceOf });
    assert.deepEqual(resting(w, one.document), [made]);
    const going: OutsideReader = (asked) => {
      const how = stands(w)(asked);
      return (id) => (id === power ? "goes" : how(id));
    };
    assert.deepEqual(resting(w, one.document, PROJECT_A, going), [], "the obligation goes with it");
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  // canon:8ghvb1 — Undetermined is a first-class answer
  "what is computed over a frozen table of uses rests on each event, and nothing is told where how one stands can't be":
    async (s) => {
      const w = await world(s);
      const { events } = await heldUses(w, ["waiver", "discretion"]);
      const uses = await wrote(w, freezeUses, { office: null, from: null, to: null, focus: null });
      const made = await counted(w, { table: uses.table.key });
      const doc = captured(w);
      const saying =
        (said: "goes" | "apart" | null): OutsideReader =>
        (asked) => {
          const how = stands(w)(asked);
          return (id) => (id === events[0]?.id ? said : how(id));
        };
      assert.deepEqual(
        (["goes", "apart", null] as const).map((said) => resting(w, doc, PROJECT_A, saying(said))),
        [[made], [], null],
      );
      // A document that alone states whom an act concerned takes the table with it, though the act is seen without it.
      const only = await attested(w, events[0]?.id ?? "", "2026-02-10");
      const subject = { event: events[0]?.id, entity: await entity(w), role: "subject", vote: null };
      await wrote(w, addParticipant, { ...subject, attestation: only.attestation });
      const told = await wrote(w, freezeUses, { office: null, from: null, to: null, focus: null });
      const documents = [only.document as Id<string>];
      const how = calculationsOutside(
        w.analysis,
        hiddenIn(w),
        stands(w),
      )({
        documents,
        within: [PROJECT_A],
        projects: [PROJECT_A, OTHER],
      });
      const over = async (key: string) => how((await counted(w, { table: key })) as Id<string>);
      assert.deepEqual([await over(uses.table.key), await over(told.table.key)], ["loses", "goes"]);
    },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  // canon:ygwm1a — A join runs only through an identifier space or a captured crosswalk, never on a name alone
  "what is computed over a table resolved through a crosswalk rests on the crosswalk's document": async (s) => {
    const w = await world(s);
    const declared = async (text: string, columns: readonly unknown[], address = capture(w, text)) => {
      const { key } = value(await table(w, text, columns as never, { capture: address })).written;
      return { key, document: w.fakes.captures.get(address)?.document as string };
    };
    const pairs = "local,official\r\nacme,V-100\r\n";
    const ends = [
      column("local", "string", { role: "crosswalk_from" }),
      column("official", "string", { role: "crosswalk_to", resolves: { space: "vendor" } }),
    ];
    const walk = await declared(pairs, ends);
    const payee = column("vendor", "string", { role: "payee", resolves: { crosswalk: walk.key } });
    const paid = await declared("vendor,amount\r\nacme,5.00\r\n", [payee, column("amount", "number")]);
    const sum = await counted(w, { table: paid.key });
    await counted(w, { table: walk.key });
    assert.deepEqual(resting(w, walk.document), [sum], "what is counted over it alone goes");
    assert.deepEqual(resting(w, paid.document), [], "the crosswalk rests on nothing of the table's");
    const both = [walk.document as Id<string>, paid.document as Id<string>];
    assert.deepEqual(analysesResting(w.analysis, hiddenIn(w), stands(w))(both, [PROJECT_A], [PROJECT_A]), []);
    const secret = capture(w, "vendor,amount\r\nacme,6.00\r\n", true);
    await declared("vendor,amount\r\nacme,6.00\r\n", [payee, column("amount", "number")], secret);
    assert.deepEqual(resting(w, walk.document), [sum], "nor one nobody outside sees");
    const again = await declared(pairs.replaceAll("\r\n", "\n"), ends);
    assert.deepEqual(resting(w, walk.document), [], "another document shows the crosswalk whole");
    assert.deepEqual(behind(w, sum), [["n0", [...both, again.document].toSorted()]]);
    assert.deepEqual(behind(w, sum, w.ctx.bo), [["n0", both.toSorted()]], "by the declaration the call sees");
    const hidden = "local,official\r\nharbor,V-200\r\n";
    const away = await declared(hidden, ends, capture(w, hidden, true));
    const by = column("vendor", "string", { role: "payee", resolves: { crosswalk: away.key } });
    const open = await declared("vendor,amount\r\nharbor,7.00\r\n", [by, column("amount", "number")]);
    const seven = await counted(w, { table: open.key });
    assert.deepEqual(behind(w, seven), [["n0", [away.document, open.document].toSorted()]]);
    assert.deepEqual(
      behind(w, seven, w.ctx.bo),
      [["n0", [open.document], "untold"]],
      "no document is named to who may not see it",
    );
  },

  // canon:2fvj3r — Expunging
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "what was computed over an expunged document is gone, by whatever way it rested on it, and its question and acts stay":
    async (s) => {
      const w = await world(s);
      w.fakes.suggesting.add("ann");
      const rows = (name: string) => {
        const { sql } = s.storage;
        const [table] = sql
          .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE ?", `%analysis%${name}`)
          .toArray();
        return sql.exec(`SELECT * FROM "${table?.name}"`).toArray();
      };
      const expunged = async (document: string) => {
        await expungeDocument(w, document, { ground: "unlawful_to_hold" });
        later(w, 1);
        await fireOnce(w);
      };
      /** What of these is still held of a calculation, or of a proposal. */
      const left = (id: string) =>
        ["computed_row", "held_json", "workbook"].filter((name) => JSON.stringify(rows(name)).includes(id));
      const inDocument = captured(w);
      const [payer, payee] = [await entity(w), await entity(w)];
      const source = { passage: page(inDocument) };
      const paid = await payment(w, payer, payee, "$7,654.00", false, { source });
      const over = (refs: readonly unknown[], more: Record<string, unknown> = {}) =>
        count(w, refs, { kind: "total", recipe: null, ...more });
      const { power } = await heldUses(w, ["waiver"]);
      const evidenceOf = [{ obligation: power, occurrence: await occurrenceOf(w, power) }];
      const sum = await over([{ moneyFacts: [paid] }], { evidenceOf });
      const other = await over([{ moneyFacts: [await payment(w, payer, payee, "$10.00")] }]);
      const less = await difference(w, sum, other);
      const file = spreadsheet([
        {
          name: "Moorings",
          rows: [
            [{ number: "1" }, { number: "2" }],
            [{ text: "7" }, { text: "8" }],
          ],
        },
      ]);
      const address = capture(w, file, false, B);
      const book = await wrote(w, addWorkbook, {
        capture: address,
        question: "What of it?",
        period: YEAR,
        focus: null,
      });
      const { lint } = await looked(w, readWorkbook, { calculation: book.calculation });
      const [found] = lint;
      assert.ok(found !== undefined);
      const { kind, sheet, cell } = found;
      await wrote(w, noteLint, { calculation: book.calculation, kind, sheet, cell, note: "Typed so." });
      const read = await held(w, 1);
      const types = { table: read.key, columns: COLUMNS };
      const propose = (proposal: unknown) => act(w, proposeToAnalysis, { request: requestId(1), proposal } as never);
      value(await propose({ types }));
      const bound = { calculation: book.calculation, sheet: "Moorings", range: "A1" };
      const binding = await wrote(w, bindWorkbookInput, { ...bound, source: { table: read.key, range: "A2" } });

      await expunged(inDocument);
      for (const calculation of [sum, less]) {
        refusedWith(await act(w, readCalculation, { calculation }), "calculation_unknown");
        assert.deepEqual(left(calculation), []);
      }
      assert.deepEqual(left(other), ["computed_row", "held_json"]);
      const stays = rows("%calculation").find(({ id }) => id === sum);
      assert.deepEqual([stays?.question, stays?.author, stays?.result_key], ["How many?", "ann", ""]);
      assert.equal(rows("calc_evidence").length, 1);

      // A table goes from what was computed over it or proposed of it, a workbook that it was bound to with it.
      assert.equal(rows("%proposal").length, 1);
      await expunged(read.document);
      assert.equal(rows("%proposal").length, 0);
      assert.deepEqual(left(book.calculation), ["workbook"]);
      const went = value(staleSince(w.analysis, w.ctx.ann, null, 100)).items;
      assert.equal(went.find(({ calculation }) => calculation === book.calculation)?.input, binding.id);
      assert.deepEqual(
        rows("workbook_note").map(({ content }) => content),
        [JSON.stringify({ note: "Typed so." })],
      );
      assert.ok(!JSON.stringify([rows("workbook_binding"), rows("held_json")]).includes("Moorings"));
      await expunged(w.fakes.captures.get(address)?.document as string);
      assert.deepEqual(left(book.calculation), []);

      // The same bytes captured again bring back the table, and nothing that rested on it.
      const back = await held(w, 1);
      assert.equal(back.key, read.key);
      refusedWith(await act(w, readWorkbook, { calculation: book.calculation }), "workbook_unknown");
      assert.deepEqual(rows("gone_document"), []);
    },

  // canon:tnxf4b — The removal of cited material is never silent
  // canon:m3nb22 — A count is a disclosure
  "that a calculation went with an expunged document is told once, to whoever could see it and nobody more": async (
    s,
  ) => {
    const w = await world(s);
    const [open, closed] = [await held(w, 1), await held(w, 2, {}, true)];
    const [seen, hidden] = [await counted(w, { table: open.key }), await counted(w, { table: closed.key })];
    const told = (ctx: typeof w.ctx.ann, after: Parameters<typeof staleSince>[2] = null) =>
      value(staleSince(w.analysis, ctx, after, 10));
    for (const one of [open, closed]) await expungeDocument(w, one.document, { ground: "unlawful_to_hold" });
    later(w, 1);
    await fireOnce(w);
    const all = told(w.ctx.scheduler);
    const both = [seen, hidden].toSorted();
    assert.deepEqual(
      all.items.map(({ calculation, input }) => [calculation, input]).toSorted(),
      both.map((one) => [one, "n0"]),
    );
    assert.deepEqual(
      [w.ctx.ann, w.ctx.bo].map((ctx) =>
        told(ctx)
          .items.map(({ calculation }) => calculation)
          .toSorted(),
      ),
      [both, [seen]],
    );
    later(w, 120);
    await fireOnce(w);
    assert.deepEqual(told(w.ctx.scheduler, all.next).items, []);
  },

  // canon:tnxf4b — The removal of cited material is never silent
  // canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
  // canon:2fvj3r — Expunging
  "a calculation goes and is told by whatever stood behind it as its document was expunged, and one purged first stops nothing":
    async (s) => {
      const w = await world(s);
      const every = (name: string) =>
        s.storage.sql.exec(`SELECT * FROM "meaning__substrate_analysis__${name}"`).toArray();
      const left = (id: string) =>
        ["computed_row", "held_json"].filter((name) => JSON.stringify(every(name)).includes(id));
      const expunged = async (document: string) => {
        await expungeDocument(w, document, { ground: "unlawful_to_hold" });
        later(w, 1);
        assert.deepEqual((await fireOnce(w)).threw, []);
      };
      const told = (ctx: typeof w.ctx.ann, id: string) =>
        value(staleSince(w.analysis, ctx, null, 100)).items.filter(({ calculation }) => calculation === id).length;

      // Told by the project a table was declared in, though the calculation names none.
      const fenced = await held(w, 1, { focus: PROJECT_A });
      const inside = await counted(w, { table: fenced.key });
      refusedWith(await act(w, readCalculation, { calculation: inside }, w.ctx.bo), "calculation_unknown");
      await expunged(fenced.document);
      assert.deepEqual([told(w.ctx.ann, inside), told(w.ctx.bo, inside)], [1, 0]);

      // Over one that goes with the document that says how settled its figures are.
      const says = captured(w);
      const standing = { standing: "preliminary", words: "an estimate", passage: page(says) };
      const settled = await held(w, 2, { said: { standing, resolution: null, sourceDate: null } });
      const over = await counted(w, { table: settled.key });
      const less = await difference(w, over, await counted(w, { table: (await held(w, 3)).key }));
      await expunged(says);
      assert.deepEqual([told(w.ctx.ann, over), told(w.ctx.ann, less)], [1, 1]);
      assert.deepEqual([...left(over), ...left(less)], []);

      // Over a table of two documents, whichever of them its reader saw; and a set that names more than documents.
      const first = await held(w, 4, {}, true);
      const again = capture(w, `${csv(4)}\r\n`);
      const second = value(await table(w, csv(4), COLUMNS, { capture: again })).written;
      assert.equal(first.key, second.key);
      const both = await counted(w, { table: first.key });
      const one = await event(w, "waiver", "2026-02-10");
      const stated = await attested(w, one.id, "2026-02-10");
      const taking = { event: one.id, entity: await entity(w), role: "subject", vote: null };
      const { id: part } = await wrote(w, addParticipant, { ...taking, attestation: stated.attestation });
      const freeze = async (ids: readonly string[]) =>
        counted(w, { set: (await wrote(w, freezeSet, { query: "requests", ids, focus: null })).key });
      const among = captured(w);
      const [named, unnamed] = [await freeze([among, part]), await freeze([part])];
      await expunged(first.document);
      value(await act(w, readCalculation, { calculation: both }, w.ctx.bo));
      await expunged(w.fakes.captures.get(again)?.document as string);
      await expunged(among);
      await expunged(stated.document);
      for (const id of [both, named, unnamed])
        assert.deepEqual([told(w.ctx.ann, id), told(w.ctx.bo, id), left(id)], [1, 1, []]);

      // By what came to stand behind it since, and by what was held before that was noted.
      const drawn = await wrote(w, recordDraw, {
        ...{ set: (await held(w, 5)).key, n: 1, seed: "s", question: "Was it?", focus: null },
      });
      const visited = await counted(w, { draw: drawn.key });
      const [testimony, exhibit] = [account(w, "ann"), captured(w)];
      const visit = { draw: drawn.key, item: drawn.sample[0], testimony, finding: "yes", exhibits: [exhibit] };
      await wrote(w, recordVisit, { ...visit, observedAt: null });
      s.storage.sql.exec("DELETE FROM meaning__substrate_analysis__behind");
      await expunged(exhibit);
      assert.deepEqual([told(w.ctx.ann, visited), left(visited)], [1, []]);

      // One purged before it was heard of takes its calculation silently, and others are marked stale as before.
      const purged = await held(w, 6);
      const silent = await counted(w, { table: purged.key });
      await expungeDocument(w, purged.document, { ground: "unlawful_to_hold" });
      await w.purged(purged.document);
      for (const minutes of [1, 61]) {
        later(w, minutes);
        assert.deepEqual((await fireOnce(w)).threw, []);
      }
      assert.deepEqual([told(w.ctx.scheduler, silent), left(silent)], [0, []]);
      assert.ok(every("staleness_cursor").length === 1);
      assert.deepEqual(every("gone_document"), []);
    },

  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  // canon:tnxf4b — The removal of cited material is never silent
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:2fvj3r — Expunging
  "what was made of a letter's file that gave way is shown to nobody from then on, is told of once and goes once no hold keeps it, while what is made of the copy stands":
    async (s) => {
      const w = await world(s);
      w.fakes.suggesting.add("ann");
      const rows = (name: string) =>
        s.storage.sql.exec(`SELECT * FROM "meaning__substrate_analysis__${name}"`).toArray();
      const gone = async (ground: "confidential" | "unlawful_to_hold") => {
        const other = captured(w);
        await expungeDocument(w, other, { ground });
        return other;
      };
      const file = (n: number) =>
        spreadsheet([{ name: "Moorings", rows: [[{ number: String(n) }], [{ text: "7" }], [{ number: "3" }]] }]);
      const documentOf = (address: string) => w.fakes.captures.get(address)?.document as string;
      const outside = await held(w, 1);
      const [letter, sheet] = [captured(w, true), capture(w, file(1))];
      const enclosed = documentOf(sheet);

      // What is made of a letter that only Ann may see, and of a spreadsheet the team sent with one.
      const figure = (value: string, document: string) => ({
        figure: { value, sign: "+", precision: "exact" },
        cites: page(document),
      });
      const less = (one: string, over: Record<string, unknown> = {}) =>
        count(w, [figure("4217", one), figure("3", outside.document)], { kind: "difference", recipe: null, ...over });
      const { figure: value3, cites } = figure("3", letter);
      const book = async (capture: string) =>
        act(w, addWorkbook, { capture, question: "What of it?", period: YEAR, focus: null });
      const bound = async (calculation: string, source: unknown) =>
        wrote(w, bindWorkbookInput, { calculation, sheet: "Moorings", range: "A1", source });
      const standing = { standing: "preliminary", words: "an estimate", passage: page(letter) };
      const settled = await held(w, 2, { said: { standing, resolution: null, sourceDate: null } });
      const own = value(await book(sheet)).written.calculation;
      const [found] = (await looked(w, readWorkbook, { calculation: own })).lint;
      const { kind, sheet: name, cell } = found ?? {};
      await wrote(w, noteLint, { calculation: own, kind, sheet: name, cell, note: "Typed so." });
      const tied = value(await book(capture(w, file(9)))).written.calculation;
      const tie = await bound(tied, figure("9", letter));
      const inputs = new Map<string, string>([
        [await less(letter), "n0"],
        [await less(outside.document, { threshold: { value: value3, cites } }), "threshold"],
        [await counted(w, { table: settled.key }), "n0"],
        [tied, tie.id],
      ]);
      const mixed = await less(enclosed);
      const open = new Map<string, string>([
        [mixed, "n0"],
        [own, "workbook"],
      ]);
      const made = [...inputs.keys(), ...open.keys()];
      const { obligation } = await wrote(w, declareObligation, {
        fields: {
          ...{ modality: "duty", obligor: await entity(w), obligee: null, actingFor: null },
          ...{ performance: { act: "reply", moneyFacts: [], reaches: [] }, commitsTo: null },
          ...{ source: { kind: "recommendation", cites: page(letter), by: null } },
          ...{ trigger: { kind: "date", date: day("2026-02-02") }, due: { basis: "rule", rule: RULE, office: null } },
          ...{ exceptions: [], enforcer: null, observers: [], matter: null, reported: [], delegation: null },
          ...{ reviews: null, focus: null },
        },
        clause: "It asks for a reply.",
      });
      const occurrence = await occurrenceOf(w, obligation);
      const measured = await counted(w, { table: outside.key }, { evidenceOf: [{ obligation, occurrence }] });
      const extent = { sheet: "Moorings", range: null };
      const structure = { capture: sheet, extent, header: ["n"] };
      value(await act(w, proposeToAnalysis, { request: requestId(1), proposal: { structure } } as never));

      const seen = async (ids: readonly string[]) => {
        const read = await Promise.all(ids.map((calculation) => act(w, readCalculation, { calculation })));
        return read.filter((one) => one.ok).length;
      };
      const proposed = async () =>
        (await looked(w, openAnalysisProposals, { request: null, after: null, limit: 10 })).items.length;
      const told = (ctx: typeof w.ctx.ann) =>
        value(staleSince(w.analysis, ctx, null, 100))
          .items.map(({ calculation, input }) => [calculation as string, input])
          .toSorted();
      /** The letters that those told of are said to have gone with. */
      const noted = (ctx: typeof w.ctx.ann) =>
        value(staleSince(w.analysis, ctx, null, 100))
          .items.map(({ calculation, removed }) => {
            assert.deepEqual(calculationRemoved(w.analysis, ctx, calculation), removed);
            return [calculation, ...removed.map(({ document }) => document)].join(" ");
          })
          .toSorted();
      const evidence = async () => (await looked(w, readCalculation, { calculation: measured })).evidenceOf.length;
      const fired = async () => {
        later(w, 1);
        assert.deepEqual((await fireOnce(w)).threw, []);
      };
      const of = (...some: readonly ReadonlyMap<string, string>[]) => some.flatMap((one) => [...one]).toSorted();
      assert.deepEqual([await seen(made), await proposed(), await evidence()], [made.length, 1, 1]);
      assert.ok(resting(w, outside.document)?.includes(mixed as Id<string>));

      // Both give way, and a hold keeps what was made of them.
      later(w, 1);
      const follows = await gone("confidential");
      await givesWay(w, letter, follows, "the letter without a passage");
      const second = await givesWay(w, enclosed, follows, file(2));
      w.litigation.stands = true;
      const isHidden = async () => {
        assert.deepEqual([await seen(made), await proposed(), await evidence()], [0, 0, 0]);
        assert.ok(!resting(w, outside.document)?.includes(mixed as Id<string>));
      };
      await isHidden();
      assert.deepEqual(told(w.ctx.ann), []);
      await fired();
      await isHidden();
      assert.deepEqual([told(w.ctx.ann), told(w.ctx.bo)], [of(inputs, open), of(open)]);
      const went = (document: string, some: ReadonlyMap<string, string>) =>
        [...some.keys()].map((id) => `${id} ${document}`);
      const letters = [[...went(letter, inputs), ...went(enclosed, open)].toSorted(), went(enclosed, open).toSorted()];
      assert.deepEqual([noted(w.ctx.ann), noted(w.ctx.bo)], letters);
      assert.equal(rows("gave_way").length, 2);
      assert.ok(JSON.stringify(rows("held_json")).includes("4217"));

      // The copy is read as any document, a passage of it again where it gave way as it was judged.
      later(w, 1);
      const anew = value(await book(second)).written.calculation;
      const unlawful = await gone("unlawful_to_hold");
      w.meanwhile.run = async () => void (await givesWay(w, letter, unlawful, "the letter without another"));
      const again = await less(letter);
      assert.equal(await seen([anew, again]), 2);

      // With the hold away all of the old goes, and nothing of the copy; and none of it is told again.
      w.litigation.stands = false;
      later(w, 24 * 60);
      await fired();
      assert.deepEqual([rows("gave_way"), rows("proposal")], [[], []]);
      assert.equal(await seen([anew, again, measured]), 3);
      const holders = new Set(rows("held_json").map(({ holder }) => String(holder).split(" ")[0]));
      assert.deepEqual([made.filter((id) => holders.has(id)), holders.has(anew), holders.has(again)], [[], true, true]);
      assert.deepEqual(
        rows("workbook")
          .map(({ calculation }) => calculation)
          .toSorted(),
        [tied, anew].toSorted(),
      );
      assert.deepEqual(
        [rows("calc_evidence").map((one) => one.occurrence), rows("workbook_note").map((one) => one.content)],
        [["gone 1"], [JSON.stringify({ note: "Typed so." })]],
      );
      assert.deepEqual(
        rows("workbook_binding").map(({ source }) => source),
        ["{}"],
      );
      assert.deepEqual([told(w.ctx.ann), told(w.ctx.bo)], [of(inputs, open), of(open)]);
      assert.deepEqual([noted(w.ctx.ann), noted(w.ctx.bo)], letters, "told alike once it is removed");

      // A second time takes what was made of the first copy.
      await givesWay(w, enclosed, follows, file(3));
      assert.equal(await seen([anew]), 0);
      await fired();
      open.set(anew, "workbook");
      assert.deepEqual([told(w.ctx.bo), rows("gave_way")], [of(open), []]);

      // A document deleted shows nothing more before anything of it is taken.
      await expungeDocument(w, letter, { ground: "unlawful_to_hold" });
      assert.equal(await seen([again]), 0);
      assert.equal(told(w.ctx.ann).length, inputs.size + open.size);
      await fired();
      inputs.set(again, "n0");
      assert.deepEqual([told(w.ctx.ann), told(w.ctx.bo)], [of(inputs, open), of(open)]);
      assert.deepEqual([rows("gone_document"), rows("gave_way")], [[], []]);
      assert.ok(!JSON.stringify(rows("held_json")).includes("4217"));
    },

  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  // canon:tnxf4b — The removal of cited material is never silent
  "a workbook whose file gives way as it is read is refused, one made of the copy at that instant stands, a calculation that goes later with another document names that one, and a target tells that what made it bind went":
    async (s) => {
      const w = await world(s);
      const file = (n: number) => spreadsheet([{ name: "Moorings", rows: [[{ number: String(n) }]] }]);
      const documentOf = (address: string) => w.fakes.captures.get(address)?.document as string;
      const follows = captured(w);
      await expungeDocument(w, follows, { ground: "confidential" });
      const fired = async () => {
        later(w, 1);
        assert.deepEqual((await fireOnce(w)).threw, []);
      };
      const book = async (capture: string) =>
        act(w, addWorkbook, { capture, question: "What of it?", period: YEAR, focus: null });
      const seen = async (calculation: string) => (await act(w, readCalculation, { calculation })).ok;
      const noted = () =>
        new Map(
          value(staleSince(w.analysis, w.ctx.ann, null, 100)).items.map(({ calculation, removed }) => [
            calculation as string,
            removed.map(({ document }) => document),
          ]),
        );

      const [letter, sheet] = [captured(w), capture(w, file(1))];
      const ninth = capture(w, file(9));
      const [enclosed, own] = [documentOf(sheet), documentOf(ninth)];
      const early = value(await book(ninth)).written.calculation;
      // The cells of one table stand in the letter's enclosure and in another document.
      const listed = capture(w, csv(1));
      const other = capture(w, `${csv(1)}\r\n`);
      const [one, two] = [documentOf(listed), documentOf(other)];
      const { key } = value(await table(w, csv(1), COLUMNS, { capture: listed })).written;
      assert.equal(value(await table(w, csv(1), COLUMNS, { capture: other })).written.key, key);
      const over = await counted(w, { table: key });

      const harbour = await entity(w);
      const pledge = await targetPolicy(w, harbour, "at_least", undefined, true);
      const voted = await event(w, "vote", "2020-02-01");
      const { document: minutes } = await attested(w, voted.id, "2020-02-01");
      await wrote(w, recordAdoption, {
        ...{ norm: pledge.id, body: harbour, act: { event: voted.id }, cites: page(minutes) },
        ...{ from: { date: "2020-06-01" }, detail: null, reason: "The board took it up." },
      });
      const against = { ...AGAINST, threshold: { norm: pledge.id, path: null } };
      const bound = await looked(w, readCalculation, { calculation: await counted(w, { table: key }, against) });
      assert.deepEqual([bound.target?.reading.binds, bound.targetRemoved], [true, []]);

      // While the first is read its file gives way, twice in one millisecond, so that the last time is ahead of the clock.
      later(w, 1);
      let copy = "";
      w.meanwhile.run = async () => {
        await givesWay(w, enclosed, follows, file(2));
        copy = await givesWay(w, enclosed, follows, file(3));
      };
      refusedWith(await book(sheet), "capture_unknown");
      const anew = value(await book(copy)).written.calculation;
      for (const document of [letter, letter, one, minutes])
        await givesWay(w, document, follows, `a file without a passage, ${documentOf(copy)}`);
      const cites = page(letter);
      const figure = { value: "1", sign: "+", precision: "exact" };
      const tie = { sheet: "Moorings", range: "A1", source: { figure, cites } };
      for (const calculation of [anew, early]) await wrote(w, bindWorkbookInput, { calculation, ...tie });
      await fired();
      assert.deepEqual([await seen(anew), await seen(early), await seen(over)], [true, true, true]);
      assert.deepEqual([...noted().keys()], [bound.id]);
      const calculation = await counted(w, { table: key }, against);
      const read = async (ctx: typeof w.ctx.ann) => {
        const { target, targetRemoved } = await looked(w, readCalculation, { calculation }, ctx);
        return [target?.reading.binds, targetRemoved?.map(({ document }) => document)];
      };
      assert.deepEqual(
        [await read(w.ctx.ann), await read(w.ctx.bo)],
        [
          ["undetermined", [minutes]],
          ["undetermined", []],
        ],
      );

      for (const document of [two, own]) await expungeDocument(w, document, { ground: "unlawful_to_hold" });
      // Told alike before the pass that marks it: a table that another document held went with the last of them.
      const removed = [over, early].map((one) => calculationRemoved(w.analysis, w.ctx.ann, one));
      assert.deepEqual(
        removed.map((notes) => notes.map(({ document }) => document)),
        [[two], [own]],
      );
      await fired();
      const went = noted();
      assert.deepEqual(
        [await seen(over), await seen(early), went.get(over), went.get(early)],
        [false, false, [two], [own]],
      );
    },

  // canon:tnxf4b — The removal of cited material is never silent
  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  "what went of a threshold's norm, and of how settled a figure is, is told beside a calculation made on what is left, through another too, and is no part of what a case carries":
    async (s) => {
      const w = await world(s);
      const [ending, settling, follows] = [captured(w), captured(w), captured(w)];
      await expungeDocument(w, follows, { ground: "unlawful_to_hold" });
      const harbour = await entity(w);
      const [{ key }, repeal] = [await held(w, 1), await statedEvent(w, ending, "vote", "2030-01-01")];
      const until = { start: { stated: false }, end: { stated: true, event: repeal.id } };
      const pledge = await targetPolicy(w, harbour, "at_least", undefined, false, false, undefined, { period: until });
      const fact = await payment(w, harbour, await entity(w));
      const standing = { standing: "final", words: "Final.", passage: page(settling) };
      await wrote(w, stateStanding, { fact, standing });
      const against = { ...AGAINST, threshold: { norm: pledge.id, path: null } };
      const total = { kind: "total", recipe: null };
      const make = async () => {
        const paid = await count(w, [{ moneyFacts: [fact] }], total);
        return [await counted(w, { table: key }, against), paid, await difference(w, paid, paid)];
      };
      const told = async (made: readonly string[], ctx = w.ctx.ann) => {
        const read = [];
        for (const calculation of made) {
          const { figuresRemoved, targetRemoved } = await looked(w, readCalculation, { calculation }, ctx);
          read.push([targetRemoved, figuresRemoved].map((notes) => notes?.map(({ document }) => document)));
          const all = [...(targetRemoved ?? []), ...(figuresRemoved ?? [])];
          assert.deepEqual(calculationRemoved(w.analysis, ctx, calculation), all);
        }
        return read;
      };
      const none = [
        [[], []],
        [undefined, []],
        [undefined, []],
      ];
      assert.deepEqual(await told(await make()), none);
      later(w, 1);
      for (const letter of [ending, settling]) await givesWay(w, letter, follows, `a file without it, ${letter}`);
      later(w, 1);
      const made = await make();
      const [ofNorm, ofFigure] = [
        [[ending], []],
        [undefined, [settling]],
      ];
      assert.deepEqual(await told(made), [ofNorm, ofFigure, ofFigure]);
      // A payment stands on whom it joins, so who couldn't see what was removed isn't told; a law's force doesn't.
      assert.deepEqual(await told(made, w.ctx.bo), [ofNorm, ...none.slice(1)]);
      for (const id of made) {
        const carried = value(calculationForCase(w.analysis, w.ctx.ann, id)).calculation;
        assert.ok(!("targetRemoved" in carried) && !("figuresRemoved" in carried));
      }
      const kept = s.storage.sql.exec("SELECT * FROM meaning__substrate_analysis__held_json").toArray();
      assert.ok(!JSON.stringify(kept).includes("went"), "no note is kept");
    },

  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  "a figure of a letter that a member put in the place of what was proposed goes with the letter's file, and one of the copy stays":
    async (s) => {
      const w = await world(s);
      w.fakes.suggesting.add("ann");
      const table = await held(w, 1);
      const letter = captured(w);
      const asked = {
        ...{ question: "How many?", kind: "count", period: YEAR },
        terms: { counts: "requests", population: null, definition: null, measuresOn: null },
      };
      const counts = {
        inputs: [{ name: "n", ref: { table: table.key } }],
        recipe: {
          ...{ method: "bio-calc/1", inputs: [{ name: "n", kind: "table" }], output: "t" },
          steps: [{ as: "t", op: "count", from: "n" }],
        },
      };
      const takesUp = async (n: number, value: string) => {
        const proposed = { request: requestId(n), proposal: { recipe: { ...asked, ...counts } } };
        const { proposal } = await looked(w, proposeToAnalysis, proposed as never, w.ctx.assistant);
        const read = { figure: { value, sign: "+", precision: "exact" }, cites: page(letter) };
        const instead = {
          ...{ ...asked, kind: "difference", inputs: [{ name: "n", ref: read }] },
          recipe: {
            ...{ method: "bio-calc/1", inputs: [{ name: "n", kind: "figure" }], output: "t" },
            steps: [{ as: "t", op: "difference", a: "n", b: "n" }],
          },
        };
        const taken = { uptake: "edited", content: { recipe: instead } };
        await wrote(w, acceptAnalysisProposal, { proposal, taken, reason: "It is so." } as never);
        return proposal as string;
      };
      const uptakes = () =>
        s.storage.sql
          .exec("SELECT holder, run FROM meaning__substrate_analysis__held_json WHERE holder LIKE '% uptake'")
          .toArray()
          .map(({ holder, run }) => [holder, /4217|5317/u.exec(String(run))?.[0] ?? null]);
      const old = await takesUp(1, "4217");
      later(w, 1);
      const other = captured(w);
      await expungeDocument(w, other, { ground: "unlawful_to_hold" });
      await givesWay(w, letter, other, "the letter without a passage");
      later(w, 1);
      const anew = await takesUp(2, "5317");
      assert.deepEqual((await fireOnce(w)).threw, []);
      assert.deepEqual(
        new Map(uptakes() as [string, string | null][]),
        new Map([
          [`${old} uptake`, null],
          [`${anew} uptake`, "5317"],
        ]),
      );
    },

  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  // canon:2fvj3r — Expunging
  "no key of an expunged table stays anywhere, and the same table declared again is told of nothing that rested on it":
    async (s) => {
      const w = await world(s);
      w.fakes.suggesting.add("ann");
      const holding = (word: string) =>
        s.storage.sql
          .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE '\\_cf%' ESCAPE '\\'")
          .toArray()
          .map(({ name }) => String(name))
          .filter((name) => JSON.stringify(s.storage.sql.exec(`SELECT * FROM "${name}"`).toArray()).includes(word));
      const read = await held(w, 1);
      const over = await counted(w, { table: read.key });
      const types = { table: read.key, columns: [column("office"), column("closed", "boolean")] };
      const asked = { request: requestId(1), proposal: { types } };
      const { proposal } = value(await act(w, proposeToAnalysis, asked as never));
      const { made } = await wrote(w, acceptAnalysisProposal, {
        proposal,
        taken: { uptake: "as_proposed" },
        reason: "They are yes or no.",
      } as never);
      const drawn = await wrote(w, recordDraw, { set: read.key, n: 1, seed: "s", question: "Was it?", focus: null });
      const visit = { draw: drawn.key, item: drawn.sample[0], testimony: account(w, "ann"), finding: "yes" };
      assert.equal((await wrote(w, recordVisit, { ...visit, exhibits: [], observedAt: null })).item, drawn.sample[0]);
      const visited = await counted(w, { draw: drawn.key });
      const standIn = tableStandIn(w.datasets, read.key as TableKey) as TableKey;
      const sources = (named: string) =>
        tableSources(w.datasets)(null, named as TableKey).map(({ passage }) => passage.document);
      const expunged = async (document: string) => {
        await expungeDocument(w, document, { ground: "unlawful_to_hold" });
        later(w, 1);
        assert.deepEqual((await fireOnce(w)).threw, []);
      };
      assert.ok(holding(read.key).length > 0);

      await expunged(read.document);
      for (const key of [read.key, String(made)]) assert.deepEqual(holding(key), []);
      assert.deepEqual([sources(read.key), sources(standIn)], [[], [read.document]]);

      const back = await held(w, 1);
      assert.equal(back.key, read.key);
      assert.deepEqual([sources(back.key), sources(standIn)], [[back.document], [read.document]]);
      const anew = await counted(w, { table: back.key });
      const { items } = await looked(w, calculationsOf, { focus: null, input: back.key, after: null, limit: 10 });
      assert.deepEqual(
        items.map(({ id }) => id),
        [anew],
      );
      const told = () =>
        value(staleSince(w.analysis, w.ctx.ann, null, 10))
          .items.map(({ calculation }) => calculation)
          .toSorted();
      assert.deepEqual(told(), [over, visited].toSorted());

      // So where analysis hears of an expunging only after the table's rows went and it came in again.
      const heard = "meaning__substrate_analysis__deletions_read";
      s.storage.sql.exec(`UPDATE "${heard}" SET position = position + 1000`);
      const also = await count(w, [{ table: (await held(w, 2)).key }, { table: back.key }]);
      await expunged(back.document);
      await held(w, 1);
      refusedWith(await act(w, readCalculation, { calculation: anew }), "calculation_unknown");
      s.storage.sql.exec(`DELETE FROM "${heard}"`);
      later(w, 61);
      assert.deepEqual((await fireOnce(w)).threw, []);
      assert.deepEqual(told(), [over, visited, anew, also].toSorted());
      const [one] = value(staleSince(w.analysis, w.ctx.ann, null, 10)).items.filter(
        (each) => each.calculation === also,
      );
      assert.equal(one?.input, "n1", "the input that went is named, though its cells came in again");
    },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  "what was read in a document expunged already is told still to rest on it, whatever else of it is gone or limited":
    async (s) => {
      const w = await world(s);
      const [one, two] = [await held(w, 1), await held(w, 2)];
      const secret = await held(w, 3, {}, true);
      const beside = await count(w, [{ table: one.key }, { table: two.key }]);
      const limited = await count(w, [{ table: one.key }, { table: secret.key }], { focus: PROJECT_A });
      const less = await difference(w, beside, limited);
      const apart = await counted(w, { table: two.key });
      for (const { document } of [one, two]) await expungeDocument(w, document, { ground: "unlawful_to_hold" });
      const asked = { documents: [one.document as Id<string>], within: [], projects: [PROJECT_A, OTHER] };
      const told = [beside, limited, less, apart].map(calculationsOutside(w.analysis, hiddenIn(w), stands(w))(asked));
      assert.deepEqual(told, ["goes", "goes", "goes", "apart"]);
    },
});
