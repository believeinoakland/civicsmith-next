// What was made in a hidden project is fenced to it: every read, list, count, input and slot answers a caller outside it
// as if it were not held; and who may name a project as a record's focus is whoever joined it.
import assert from "node:assert/strict";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptCalculation,
  addWorkbook,
  calculationsOf,
  createCalculation,
  declareTable,
  exportCalculation,
  freezeSet,
  freezeUses,
  gradeFactsOf,
  occurrenceEvidence,
  readCalculation,
  readTable,
  readWorkbook,
  recordDraw,
  recordVisit,
  spotCheck,
  tableValidOn,
} from "../../contract.ts";
import {
  act,
  capture,
  captured,
  column,
  day,
  heldUses,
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

export const Cases = casesObject({
  // canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  // canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
  "a calculation made in a hidden project over open inputs is absent to a caller outside it, however it is reached":
    async (s) => {
      const w = await world(s);
      const t = value(await table(w, CSV, COLUMNS)).written;
      const obligation = (await heldUses(w, ["waiver"])).power;
      const occurrence = `OCC-${"a".repeat(32)}`;
      const made = value(
        await count(w, { table: t.key }, { focus: PROJECT_A, evidenceOf: [{ obligation, occurrence }] }),
      ).written;
      await wrote(w, acceptCalculation, { calculation: made.id });
      const evidence = (ctx = w.ctx.ann) =>
        value(
          occurrenceEvidence(w.analysis)(ctx, {
            obligation,
            version: 1,
            occurrence,
            trigger: {} as never,
            due: {} as never,
          } as never),
        ).map((one) => one.calculation as string);
      const byInput = async (ctx = w.ctx.ann) =>
        (await looked(w, calculationsOf, { focus: null, input: t.key, after: null, limit: 10 }, ctx)).items.map(
          (one) => one.id as string,
        );
      const fenced = async (ctx = w.ctx.bo) => {
        refusedWith(await act(w, readCalculation, { calculation: made.id }, ctx), "calculation_unknown");
        refusedWith(await act(w, exportCalculation, { calculation: made.id }, ctx), "calculation_unknown");
        refusedWith(await act(w, acceptCalculation, { calculation: made.id }, w.ctx.bo), "calculation_unknown");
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
  "a table, a workbook, a set and a draw made in a hidden project are absent to a caller outside it": async (s) => {
    const w = await world(s);
    const own = { focus: PROJECT_A };
    const valid = { valid: { from: "2025-01-01", to: "2025-12-31", precision: "day", zone: "America/Halifax" } };
    const old = value(await table(w, CSV, COLUMNS, { vintage: { key: "closed", valid } })).written;
    const vintage = { key: "closed", valid };
    const t = value(await table(w, `${CSV}Ports,no\r\n`, COLUMNS, { ...own, vintage })).written;
    const read = (key: string, ctx = w.ctx.bo) => act(w, readTable, { table: key, after: null, limit: 1 }, ctx);
    refusedWith(await read(t.key), "table_unknown");
    refusedWith(await count(w, { table: t.key }, {}, w.ctx.bo), "input_unknown");
    // The table that superseded an open one is named only to who may see it, and is no version of the dataset to others.
    assert.equal(
      (value(await read(old.key, w.ctx.ann)) as { table: { supersededBy: unknown } }).table.supersededBy,
      t.key,
    );
    assert.equal((value(await read(old.key)) as { table: { supersededBy: unknown } }).table.supersededBy, null);
    const at = { vintage: "closed", at: "2025-06-01" };
    assert.deepEqual(await looked(w, tableValidOn, at, w.ctx.bo), { table: old.key });

    const bytes = spreadsheet([{ name: "Model", rows: [[{ number: "1" }]] }]);
    const added = { capture: capture(w, bytes), question: "What is it?", period: YEAR, ...own };
    const { calculation } = await wrote(w, addWorkbook, added);
    refusedWith(await act(w, readWorkbook, { calculation }, w.ctx.bo), "workbook_unknown");
    await looked(w, readWorkbook, { calculation });

    const ids = [captured(w), captured(w)];
    const set = await wrote(w, freezeSet, { query: "the project's question", ids, ...own });
    refusedWith(await count(w, { set: set.key }, {}, w.ctx.bo), "input_unknown");
    refusedWith(
      await act(w, recordDraw, { set: set.key, n: 1, seed: "s", question: null, focus: null }, w.ctx.bo),
      "set_unknown",
    );
    const uses = await heldUses(w, ["waiver"]);
    const frozen = await wrote(w, freezeUses, { office: uses.clerk, from: null, to: null, ...own });
    refusedWith(await read(frozen.table.key), "table_unknown");
  },

  // canon:mwxrgv — A draw is made over a frozen set and reproduces exactly from its seed, the set's fingerprint and the items drawn
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "the same draw made in a hidden project and outside it is two, each with its own visits, and reproduces alike":
    async (s) => {
      const w = await world(s);
      const ids = [captured(w), captured(w)];
      const set = await wrote(w, freezeSet, { query: "all", ids, focus: null });
      const asked = { set: set.key, n: 1, seed: "s", question: "Is it?" };
      const theirs = await wrote(w, recordDraw, { ...asked, focus: PROJECT_A });
      const visit = { draw: theirs.key, finding: "yes", exhibits: [], observedAt: null, item: theirs.sample[0] };
      await wrote(w, recordVisit, { ...visit, testimony: captured(w, false, "ann") });
      const open = await wrote(w, recordDraw, { ...asked, focus: null }, w.ctx.bo);
      assert.notEqual(open.key, theirs.key);
      assert.deepEqual([open.sample, open.by, open.focus], [theirs.sample, "bo", null]);
      refusedWith(await act(w, spotCheck, { draw: open.key, confidence: null }, w.ctx.bo), "none_judged");
      refusedWith(await act(w, spotCheck, { draw: theirs.key, confidence: null }, w.ctx.bo), "set_unknown");
      refusedWith(
        await act(w, recordVisit, { ...visit, testimony: captured(w, false, "bo") }, w.ctx.bo),
        "set_unknown",
      );
      assert.equal((await looked(w, spotCheck, { draw: theirs.key, confidence: null })).estimate.yes, 1);
      assert.deepEqual(await wrote(w, recordDraw, { ...asked, focus: PROJECT_A }), theirs);
    },

  // canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
  // canon:9vkpjy — Every act on a project checks the actor's own position
  "a project is named as a focus only by who joined it, whatever custody shows them": async (s) => {
    const w = await world(s);
    const t = value(await table(w, CSV, COLUMNS)).written;
    const ids = [captured(w)];
    const set = await wrote(w, freezeSet, { query: "all", ids, focus: null });
    const bytes = spreadsheet([{ name: "Model", rows: [[{ number: "1" }]] }]);
    const book = { capture: capture(w, bytes), question: "What is it?", period: YEAR, focus: PROJECT_A };
    const declared = { capture: capture(w, CSV), extent: { whole: "file" }, columns: COLUMNS };
    const named = async () => [
      await count(w, { table: t.key }, { focus: PROJECT_A }, w.ctx.ada),
      await act(
        w,
        declareTable,
        { ...declared, header: ["office", "closed"], vintage: null, focus: PROJECT_A },
        w.ctx.ada,
      ),
      await act(w, freezeSet, { query: "q", ids, focus: PROJECT_A }, w.ctx.ada),
      await act(w, recordDraw, { set: set.key, n: 1, seed: "s", question: null, focus: PROJECT_A }, w.ctx.ada),
      await act(w, freezeUses, { office: null, from: null, to: null, focus: PROJECT_A }, w.ctx.ada),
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
});
