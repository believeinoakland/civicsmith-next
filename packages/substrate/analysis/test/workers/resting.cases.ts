// What of analysis rests on a document that is about to be limited to some projects, as seen from outside them.
import assert from "node:assert/strict";
import type { HiddenReader } from "@civicsmith/kernel-authority";
import type { Id } from "@civicsmith/kernel-grammar";
import { type OutsideReader, standsOutside } from "@civicsmith/kernel-passages";
import { factsOutside } from "@civicsmith/substrate-money";
import { dutiesOutside } from "@civicsmith/substrate-obligations";
import { releasePolicy } from "@civicsmith/substrate-policies";
import { addParticipant, eventsOutside } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  addWorkbook,
  adoptBinding,
  analysesResting,
  bindWorkbookInput,
  calculationsOutside,
  createCalculation,
  freezeSet,
  freezeUses,
  recordDraw,
  recordVisit,
  writeMoneyFromTable,
} from "../../contract.ts";
import {
  attested,
  B,
  capture,
  captured,
  column,
  day,
  entity,
  heldUses,
  identifier,
  occurrenceOf,
  PROJECT_A,
  page,
  payment,
  spreadsheet,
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

/** The difference of two calculations. */
const difference = (w: World, one: string, other: string, over: Record<string, unknown> = {}) =>
  count(w, [{ calculation: one }, { calculation: other }], { kind: "difference", recipe: null, ...over });

export const Cases = casesObject({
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
  "a set rests on each document it holds, and a draw on its set's and on a visit's testimony and exhibits": async (
    s,
  ) => {
    const w = await world(s);
    const [one, two] = [captured(w), captured(w)];
    const freeze = (ids: readonly string[]) => wrote(w, freezeSet, { query: "late requests", ids, focus: null });
    const draw = (set: string, question: string | null) =>
      wrote(w, recordDraw, { set, n: 1, seed: "s", question, focus: null });
    const lone = await freeze([one]);
    const drawn = await draw(lone.key, "Was it answered?");
    assert.deepEqual(resting(w, one), []);
    const pair = await freeze([one, two]);
    assert.deepEqual(resting(w, one), [pair.key]);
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
    assert.deepEqual(
      [resting(w, testimony), resting(w, exhibit)],
      [[drawn.key, judged].toSorted(), [drawn.key, judged].toSorted()],
    );
    assert.deepEqual(resting(w, one), [pair.key, drawn.key, judged].toSorted(), "the visit's testimony stays");
    await visit(one, [], captured(w, true, "ann"));
    assert.deepEqual(resting(w, testimony), [], "nobody outside is answered an estimate already");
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
          threshold: { norm: policy.id, path: null },
        },
      );
      assert.deepEqual(resting(w, one.document), []);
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
  "a frozen table of uses rests on each event, and nothing is told where how one stands can't be": async (s) => {
    const w = await world(s);
    const { events } = await heldUses(w, ["waiver", "discretion"]);
    const uses = await wrote(w, freezeUses, { office: null, from: null, to: null, focus: null });
    const doc = captured(w);
    const saying =
      (said: "goes" | "apart" | null): OutsideReader =>
      (asked) => {
        const how = stands(w)(asked);
        return (id) => (id === events[0]?.id ? said : how(id));
      };
    assert.deepEqual(
      (["goes", "apart", null] as const).map((said) => resting(w, doc, PROJECT_A, saying(said))),
      [[uses.table.key], [], null],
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
  "a table resolved through a crosswalk rests on the crosswalk's document, and so does what is computed over it":
    async (s) => {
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
      assert.deepEqual(resting(w, walk.document), [paid.key, sum].toSorted(), "what is counted over it alone goes");
      assert.deepEqual(resting(w, paid.document), [], "the crosswalk rests on nothing of the table's");
      const both = [walk.document as Id<string>, paid.document as Id<string>];
      assert.deepEqual(analysesResting(w.analysis, hiddenIn(w), stands(w))(both, [PROJECT_A], [PROJECT_A]), []);
      const secret = capture(w, "vendor,amount\r\nacme,6.00\r\n", true);
      await declared("vendor,amount\r\nacme,6.00\r\n", [payee, column("amount", "number")], secret);
      assert.deepEqual(resting(w, walk.document), [paid.key, sum].toSorted(), "nor one nobody outside sees");
      await declared(pairs.replaceAll("\r\n", "\n"), ends);
      assert.deepEqual(resting(w, walk.document), [], "another document shows the crosswalk whole");
    },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  "an ingest goes with the table it writes from, and rests with it where another project made it": async (s) => {
    const w = await world(s);
    for (const number of ["V-100", "V-999"])
      await identifier(w, await entity(w, "institution", number), "vendor", number);
    const text = "vendor,payer,amount,paid\r\nV-100,V-999,5.00,2025-03-15\r\n";
    const resolves = { space: "vendor" };
    const columns = [
      column("vendor", "string", { role: "payee", resolves }),
      column("payer", "string", { role: "payer", resolves }),
      column("amount", "number", { role: "amount", unit: "USD" }),
      column("paid", "date", { role: "period" }),
    ];
    const roles = {
      amount: { column: "amount" },
      payer: { column: "payer" },
      payee: { column: "vendor" },
      period: { column: "paid" },
      kind: { value: "payment" },
      phase: { value: "actual" },
      basis: { value: "cash" },
      currency: { value: "USD" },
    };
    const address = capture(w, text);
    const document = w.fakes.captures.get(address)?.document as string;
    const { key } = value(await table(w, text, columns, { capture: address, focus: PROJECT_A })).written;
    const binding = (await wrote(w, adoptBinding, { table: key, roles, reason: "It is so." })).key;
    const { ingest } = await wrote(w, writeMoneyFromTable, { binding, rows: [2], reason: null });
    assert.deepEqual(resting(w, document, OTHER), [key, ingest].toSorted());
    assert.deepEqual(resting(w, document), []);
    w.fakes.discoverable.add(PROJECT_A);
    assert.deepEqual(resting(w, document), [], "it goes with the document");
  },
});
