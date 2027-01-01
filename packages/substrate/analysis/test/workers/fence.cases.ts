// What was made in a hidden project is fenced to it: every read, list, count, input and slot answers a caller outside it
// as if it were not held; and who may name a project as a record's focus is whoever joined it.
import assert from "node:assert/strict";
import { findIn } from "@civicsmith/kernel-dimension";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { freezeSet, readTable } from "@civicsmith/substrate-datasets";
import { type EvidenceAsk, type ObligationId, occurrencesOf } from "@civicsmith/substrate-obligations";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  ANALYSIS_PACKAGE,
  acceptCalculation,
  addWorkbook,
  bindWorkbookInput,
  calculationsOf,
  createCalculation,
  exportCalculation,
  gradeFactsOf,
  occurrenceEvidence,
  readCalculation,
  readWorkbook,
  staleSince,
} from "../../contract.ts";
import {
  act,
  capture,
  captured,
  column,
  day,
  fireOnce,
  heldDuty,
  issued,
  later,
  looked,
  PROJECT_A,
  refusedWith,
  spreadsheet,
  table,
  value,
  type World,
  world,
  wrote,
  YEAR,
} from "./support.ts";

const CSV = "office,closed\r\nClerk,yes\r\n";
const COLUMNS = [column("office"), column("closed")];

const counting = (ref: unknown, over: Record<string, unknown> = {}) => ({
  question: "How many?",
  terms: { counts: "requests", population: null, definition: null, measuresOn: day("2026-02-20") },
  period: YEAR,
  kind: "count",
  inputs: [{ name: "n", ref }],
  recipe: null,
  threshold: null,
  methodNote: null,
  evidenceOf: [],
  focus: null,
  ...over,
});

const count = (w: World, ref: unknown, over: Record<string, unknown> = {}, ctx = w.ctx.ann) =>
  act(w, createCalculation, counting(ref, over), ctx);

const VALID = { valid: { from: "2025-01-01", to: "2025-12-31", precision: "day", zone: "America/Halifax" } };
const HIDDEN = { focus: PROJECT_A };
const LATER_CSV = `${CSV}Ports,no\r\n`;

/** An hour on, with the staleness consumer run over every calculation. */
const pass = async (w: World) => {
  later(w, 61);
  await fireOnce(w);
};

/** What a duty's one occurrence asks of what measured it, under no rule of its own. */
async function askOf(w: World, obligation: string): Promise<EvidenceAsk> {
  const at = { asOf: "2026-03-09T16:00:00Z", from: null, to: null };
  const [one = assert.fail("the duty derives one occurrence")] = (await looked(w, occurrencesOf, { obligation, ...at }))
    .occurrences;
  const { key: occurrence, trigger, due } = one;
  return { obligation: obligation as ObligationId, version: 1, occurrence, trigger, due, rule: null };
}

export const Cases = casesObject({
  // canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  // canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
  "a calculation made in a hidden project over open inputs is absent to a caller outside it, however it is reached":
    async (s) => {
      const w = await world(s);
      const t = value(await table(w, CSV, COLUMNS)).written;
      const { obligation } = await heldDuty(w);
      const ask = await askOf(w, obligation);
      const { occurrence } = ask;
      const made = value(
        await count(w, { table: t.key }, { focus: PROJECT_A, evidenceOf: [{ obligation, occurrence }] }),
      ).written;
      await wrote(w, acceptCalculation, { calculation: made.id, reason: "It is so." });
      const evidence = (ctx = w.ctx.ann) =>
        value(occurrenceEvidence(w.analysis)(ctx, ask)).evidence.map((one) => one.calculation as string);
      const byInput = async (ctx = w.ctx.ann) =>
        (await looked(w, calculationsOf, { focus: null, input: t.key, after: null, limit: 10 }, ctx)).items.map(
          (one) => one.id as string,
        );
      const fenced = async (ctx = w.ctx.bo) => {
        refusedWith(await act(w, readCalculation, { calculation: made.id }, ctx), "calculation_unknown");
        refusedWith(await act(w, exportCalculation, { calculation: made.id }, ctx), "calculation_unknown");
        refusedWith(
          await act(w, acceptCalculation, { calculation: made.id, reason: "It is so." }, w.ctx.bo),
          "calculation_unknown",
        );
        refusedWith(gradeFactsOf(w.analysis, ctx, made.id), "calculation_unknown");
        refusedWith(heldAndVisible(w.intake.hold, ctx, made.id as never), "id_unknown");
        refusedWith(await count(w, { calculation: made.id }, { kind: "total" }, w.ctx.bo), "input_unknown");
        assert.deepEqual([await byInput(ctx), evidence(ctx)], [[], []]);
      };
      await fenced();
      assert.deepEqual([await byInput(), evidence()], [[made.id], [made.id]]);
      // Discoverable, the project may be learned of, so what was made in it is the team's to read.
      w.fakes.discoverable.add(PROJECT_A);
      assert.deepEqual([await byInput(w.ctx.bo), evidence(w.ctx.bo)], [[made.id], [made.id]]);
      assert.equal((await looked(w, readCalculation, { calculation: made.id }, w.ctx.bo)).focus, null);
      w.fakes.discoverable.clear();
      await fenced();
    },

  // canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
  "a workbook made in a hidden project, and what is computed over a table or a set made there, are for nobody outside it":
    async (s) => {
      const w = await world(s);
      const own = { focus: PROJECT_A };
      const t = value(await table(w, CSV, COLUMNS, own)).written;
      refusedWith(await count(w, { table: t.key }, {}, w.ctx.bo), "input_unknown");
      const set = await wrote(w, freezeSet, { query: "the project's question", ids: [captured(w)], ...own });
      refusedWith(await count(w, { set: set.key }, {}, w.ctx.bo), "input_unknown");
      const bytes = spreadsheet([{ name: "Model", rows: [[{ number: "1" }]] }]);
      const added = { capture: capture(w, bytes), question: "What is it?", period: YEAR, ...own };
      const { calculation } = await wrote(w, addWorkbook, added);
      refusedWith(await act(w, readWorkbook, { calculation }, w.ctx.bo), "workbook_unknown");
      await looked(w, readWorkbook, { calculation });
    },

  // canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
  // canon:9vkpjy — Every act on a project checks the actor's own position
  "a project is named as a focus only by who joined it, whatever custody shows them": async (s) => {
    const w = await world(s);
    const t = value(await table(w, CSV, COLUMNS)).written;
    const bytes = spreadsheet([{ name: "Model", rows: [[{ number: "1" }]] }]);
    const book = { capture: capture(w, bytes), question: "What is it?", period: YEAR, focus: PROJECT_A };
    const named = async () => [
      await count(w, { table: t.key }, { focus: PROJECT_A }, w.ctx.ada),
      await act(w, addWorkbook, book, w.ctx.ada),
    ];
    for (const position of ["uninvited", "invited"] as const) {
      w.fakes.positions.set(`ada ${PROJECT_A}`, position);
      for (const one of await named()) refusedWith(one as Parameters<typeof refusedWith>[0], "focus_refused");
    }
    // Custody still reads what the project's own member made in it.
    const made = value(await count(w, { table: t.key }, { focus: PROJECT_A })).written;
    assert.equal((await looked(w, readCalculation, { calculation: made.id }, w.ctx.ada)).focus, PROJECT_A);
    w.fakes.positions.set(`ada ${PROJECT_A}`, "owner");
    for (const one of await named()) assert.equal(one.ok, true);
  },

  // canon:m3nb22 — A count is a disclosure
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  // canon:r2pxqg — When an input changes, the calculation is marked stale and those registered are told once; nothing recomputes by itself
  "a table declared in a hidden project supersedes nothing for a caller outside it, and an open one still does": async (
    s,
  ) => {
    const w = await world(s);
    const { bo, ann } = w.ctx;
    const vintage = { key: "closed", valid: VALID };
    const { obligation } = await heldDuty(w);
    const ask = await askOf(w, obligation);
    const { occurrence } = ask;
    const t = value(await table(w, CSV, COLUMNS, { vintage, capture: await issued(w, CSV, "2025-02-03") }, bo)).written;
    const made = value(await count(w, { table: t.key }, { evidenceOf: [{ obligation, occurrence }] }, bo)).written;
    await wrote(w, acceptCalculation, { calculation: made.id, reason: "It is so." }, bo);
    const twice = {
      method: "bio-calc/1",
      inputs: [{ name: "n", kind: "figure" }],
      steps: [{ as: "m", op: "round", of: "n", places: 0, mode: "half_even" }],
      output: "m",
    };
    const over = value(await count(w, { calculation: made.id }, { recipe: twice }, bo)).written;
    const ids = [made.id, over.id];
    const standing = async (ctx = bo) => ({
      reads: await Promise.all(ids.map((calculation) => looked(w, readCalculation, { calculation }, ctx))),
      grades: ids.map((id) => value(gradeFactsOf(w.analysis, ctx, id)).status),
      exported: (await act(w, exportCalculation, { calculation: made.id }, ctx)).ok,
      found: value(
        findIn(w.reader, ctx, ANALYSIS_PACKAGE.name, {
          types: null,
          terms: null,
          entities: null,
          documents: null,
          fields: [{ field: "status", is: "=", value: "stale" }] as never,
          on: null,
          order: null,
          after: null,
          limit: 10,
        }),
      ).items.length,
      feed: value(staleSince(w.analysis, ctx, null, 10)),
      evidence: value(occurrenceEvidence(w.analysis)(ctx, ask)).evidence,
      table: (await looked(w, readTable, { table: t.key, after: null, limit: 1 }, ctx)).table,
    });
    const before = await standing();
    const hidden = value(
      await table(w, LATER_CSV, COLUMNS, { ...HIDDEN, vintage, capture: await issued(w, LATER_CSV, "2025-03-03") }),
    ).written;
    await pass(w);
    await pass(w);
    assert.deepEqual(await standing(), before);
    const theirs = await standing(ann);
    /** What makes it stale to anybody, as the one call that sees everything is told: whether each does so to everybody. */
    const causes = () =>
      value(occurrenceEvidence(w.analysis)(w.ctx.scheduler, ask)).evidence.map(({ stalings }) =>
        stalings?.map(({ by }) => by === null).sort(),
      );
    assert.deepEqual(causes(), [[false]]);
    /** Whether it counts as evidence, and which of the causes told of its being stale stand. */
    const counts = ({ evidence }: Awaited<ReturnType<typeof standing>>) =>
      evidence.map(({ current, stalings }) => [current, stalings?.map((one) => one.stands)]);
    assert.deepEqual(
      [theirs.grades, theirs.exported, theirs.found, counts(theirs), theirs.table.supersededBy],
      [["stale", "stale"], false, 2, [[false, [true]]], hidden.key],
    );
    assert.deepEqual(
      theirs.feed.items.map((one) => one.calculation),
      ids,
    );
    // An open table of the same vintage supersedes for everyone, though the hidden one came first.
    const last = `${LATER_CSV}Roads,no\r\n`;
    const open = value(
      await table(w, last, COLUMNS, { vintage, capture: await issued(w, last, "2025-04-03") }, bo),
    ).written;
    await pass(w);
    await pass(w);
    const after = await standing();
    assert.deepEqual(causes(), [[false, true]]);
    assert.deepEqual(
      [after.grades, after.found, counts(after), after.table.supersededBy],
      [["stale", "stale"], 2, [[false, [true]]], open.key],
    );
    assert.deepEqual(
      after.feed.items.map((one) => one.calculation),
      ids,
    );
    // Who was told already is not told again; and the feed is taken up from any position it gave.
    assert.deepEqual(value(staleSince(w.analysis, ann, theirs.feed.next, 10)), { items: [], next: theirs.feed.next });
    const first = value(staleSince(w.analysis, bo, null, 1));
    assert.deepEqual(value(staleSince(w.analysis, bo, first.next, 10)), {
      items: after.feed.items.slice(1),
      next: after.feed.next,
    });
  },

  // canon:m3nb22 — A count is a disclosure
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a page's position tells a caller nothing of the calculations withheld from them": async (s) => {
    const w = await world(s);
    const t = value(await table(w, CSV, COLUMNS, {}, w.ctx.bo)).written;
    const secret = value(await count(w, { table: t.key }, HIDDEN)).written;
    const mine: string[] = [];
    for (let i = 0; i < 2; i++) mine.push(value(await count(w, { table: t.key }, {}, w.ctx.bo)).written.id);
    const list = (after: unknown) => act(w, calculationsOf, { focus: null, input: t.key, after, limit: 1 }, w.ctx.bo);
    const first = value(await list(null)) as { readonly items: readonly { id: string }[]; readonly next: string };
    assert.deepEqual([first.items.map((one) => one.id), first.next], [[mine[1]], mine[1]]);
    const rest = value(await list(first.next)) as typeof first;
    assert.deepEqual([rest.items.map((one) => one.id), rest.next], [[mine[0]], null]);
    refusedWith(await list(secret.id), "position_malformed");
    refusedWith(await list("CALC-2026-0123456789abcdef"), "position_malformed");
  },

  // canon:bqt7qs — Each input carries its capture grade, capped by derivation, and the calculation's grade is its weakest input's
  // canon:m3nb22 — A count is a disclosure
  "bytes a hidden project declared from a weaker capture grade nothing for a caller who sees them declared openly":
    async (s) => {
      const w = await world(s);
      const { bo, ann } = w.ctx;
      const weak = capture(w, CSV, false, { scale: "capture", letter: null });
      const hidden = value(await table(w, CSV, COLUMNS, { ...HIDDEN, capture: weak })).written;
      const t = value(await table(w, CSV, COLUMNS, {}, bo)).written;
      assert.equal(hidden.key, t.key);
      const letters = async (calculation: string, ctx = bo) => {
        const { grade } = await looked(w, readCalculation, { calculation }, ctx);
        assert.deepEqual(value(gradeFactsOf(w.analysis, ctx, calculation)).grade, grade);
        return [grade.grade.letter, grade.inputs[0]?.grade.letter];
      };
      const anns = value(await count(w, { table: t.key })).written.id;
      const bos = value(await count(w, { table: t.key }, {}, bo)).written.id;
      assert.deepEqual(await letters(anns), await letters(bos));
      assert.deepEqual(
        [await letters(anns), await letters(anns, ann)],
        [
          ["C", "C"],
          [null, null],
        ],
      );
      const recipe = {
        method: "bio-calc/1",
        inputs: [{ name: "n", kind: "figure" }],
        steps: [{ as: "m", op: "round", of: "n", places: 0, mode: "half_even" }],
        output: "m",
      };
      const over = value(await count(w, { calculation: anns }, { recipe })).written.id;
      assert.deepEqual(
        [await letters(over), await letters(over, ann)],
        [
          ["C", "C"],
          [null, null],
        ],
      );
      const book = capture(w, spreadsheet([{ name: "Model", rows: [[{ text: "Clerk" }]] }]));
      const added = { capture: book, question: "What is it?", period: YEAR, focus: null };
      const { calculation } = await wrote(w, addWorkbook, added, bo);
      const source = { table: t.key, range: "A2" };
      await wrote(w, bindWorkbookInput, { calculation, sheet: "Model", range: "A1", source }, bo);
      const read = await looked(w, readWorkbook, { calculation }, bo);
      assert.deepEqual([read.grade.inputs[0]?.grade.letter, await letters(calculation)], ["C", ["C", "C"]]);
    },
});
