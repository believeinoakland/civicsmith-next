// What was made in a hidden project is fenced to it: every read, list, count, input and slot answers a caller outside it
// as if it were not held; and who may name a project as a record's focus is whoever joined it.
import assert from "node:assert/strict";
import { findIn } from "@civicsmith/kernel-dimension";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  ANALYSIS_PACKAGE,
  acceptCalculation,
  addWorkbook,
  adoptBinding,
  bindingResolver,
  bindWorkbookInput,
  calculationsOf,
  createCalculation,
  declareTable,
  exportCalculation,
  freezeSet,
  freezeUses,
  gradeFactsOf,
  occurrenceEvidence,
  readCalculation,
  readMoneyIngest,
  readTable,
  readWorkbook,
  recordDraw,
  recordVisit,
  rosterSource,
  spotCheck,
  staleSince,
  tableValidOn,
  writeMoneyFromTable,
} from "../../contract.ts";
import {
  act,
  capture,
  captured,
  column,
  day,
  entity,
  fireOnce,
  heldUses,
  identifier,
  later,
  looked,
  occurrenceOf,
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

export const Cases = casesObject({
  // canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  // canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
  "a calculation made in a hidden project over open inputs is absent to a caller outside it, however it is reached":
    async (s) => {
      const w = await world(s);
      const t = value(await table(w, CSV, COLUMNS)).written;
      const obligation = (await heldUses(w, ["waiver"])).power;
      const occurrence = await occurrenceOf(w, obligation);
      const made = value(
        await count(w, { table: t.key }, { focus: PROJECT_A, evidenceOf: [{ obligation, occurrence }] }),
      ).written;
      await wrote(w, acceptCalculation, { calculation: made.id, reason: "It is so." });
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

  // canon:m3nb22 — A count is a disclosure
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  // canon:r2pxqg — When an input changes, the calculation is marked stale and those registered are told once; nothing recomputes by itself
  "a table declared in a hidden project supersedes nothing for a caller outside it, and an open one still does": async (
    s,
  ) => {
    const w = await world(s);
    const { bo, ann } = w.ctx;
    const vintage = { key: "closed", valid: VALID };
    const obligation = (await heldUses(w, ["waiver"])).power;
    const occurrence = await occurrenceOf(w, obligation);
    const t = value(await table(w, CSV, COLUMNS, { vintage }, bo)).written;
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
      current: value(
        occurrenceEvidence(w.analysis)(ctx, {
          obligation,
          version: 1,
          occurrence,
          trigger: {} as never,
          due: {} as never,
        } as never),
      ).map((one) => one.current),
      table: (await looked(w, readTable, { table: t.key, after: null, limit: 1 }, ctx)).table,
    });
    const before = await standing();
    const hidden = value(await table(w, LATER_CSV, COLUMNS, { ...HIDDEN, vintage })).written;
    await pass(w);
    await pass(w);
    assert.deepEqual(await standing(), before);
    const theirs = await standing(ann);
    assert.deepEqual(
      [theirs.grades, theirs.exported, theirs.found, theirs.current, theirs.table.supersededBy],
      [["stale", "stale"], false, 2, [false], hidden.key],
    );
    assert.deepEqual(
      theirs.feed.items.map((one) => one.calculation),
      ids,
    );
    // An open table of the same vintage supersedes for everyone, though the hidden one came first.
    const open = value(await table(w, `${LATER_CSV}Roads,no\r\n`, COLUMNS, { vintage }, bo)).written;
    await pass(w);
    await pass(w);
    const after = await standing();
    assert.deepEqual(
      [after.grades, after.found, after.current, after.table.supersededBy],
      [["stale", "stale"], 2, [false], open.key],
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
    assert.deepEqual([first.items.map((one) => one.id), first.next], [[mine[0]], mine[0]]);
    const rest = value(await list(first.next)) as typeof first;
    assert.deepEqual([rest.items.map((one) => one.id), rest.next], [[mine[1]], null]);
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

  // canon:yw3b6b — A hidden project answers as an id that names nothing
  // canon:883tks — Money facts are written from a table only at a member's request, from adopted column roles, for rows whose payer and payee resolve
  "a binding adopted and an ingest asked over a hidden project's table are absent to a caller who declares the same bytes":
    async (s) => {
      const w = await world(s);
      const { bo, ann } = w.ctx;
      const csv = "vendor,payer,amount,paid\r\nV-100,V-999,5.00,2025-03-15\r\n";
      const columns = [
        column("vendor", "string", { role: "payee", resolves: { space: "vendor" } }),
        column("payer", "string", { role: "payer", resolves: { space: "vendor" } }),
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
      const t = value(await table(w, csv, columns, HIDDEN)).written;
      const theirs = await wrote(w, adoptBinding, { table: t.key, roles, reason: "It is so." });
      const asked = { binding: theirs.key, rows: [2], reason: null };
      const { ingest } = await wrote(w, writeMoneyFromTable, asked);
      const resolve = (ctx: typeof bo) => value(bindingResolver(w.analysis)(ctx, t.key, theirs.key))?.adoptedBy ?? null;
      const read = (ctx: typeof bo) => act(w, readMoneyIngest, { ingest, after: null, limit: 10 }, ctx);
      later(w, 60);
      value(await table(w, csv, columns, {}, bo));
      // Seeing the bytes openly tells nothing of what was done with them in the project.
      refusedWith(await act(w, writeMoneyFromTable, asked, bo), "binding_unknown");
      refusedWith(await read(bo), "ingest_unknown");
      assert.deepEqual([resolve(bo), resolve(ann)], [null, "ann"]);
      const own = await wrote(w, adoptBinding, { table: t.key, roles, reason: "It is so." }, bo);
      assert.deepEqual([own.key, own.by, own.at > theirs.at], [theirs.key, "bo", true]);
      assert.deepEqual([resolve(bo), resolve(ann)], ["bo", "ann"]);
      refusedWith(await read(bo), "ingest_unknown");
      value(await read(ann));
      assert.deepEqual(await wrote(w, adoptBinding, { table: t.key, roles, reason: "It is so." }), theirs);
    },

  // canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
  // canon:m3nb22 — A count is a disclosure
  "a roster made in a hidden project is read by none outside it, and decides nothing of the same roster held openly":
    async (s) => {
      const w = await world(s);
      const office = await entity(w, "office", "Town Clerk");
      await identifier(w, office, "vendor", "V-500");
      const csv = "unit,staff,post\r\nV-500,V-501,Deputy Clerk\r\n";
      const columns = [
        column("unit", "string", { role: "roster_organisation", resolves: { space: "vendor" } }),
        column("staff", "string", { role: "roster_person", resolves: { space: "vendor" } }),
        column("post", "string", { role: "roster_post" }),
      ];
      const vintage = { key: "staff", valid: VALID };
      const roster = (ctx = w.ctx.bo) =>
        value(
          rosterSource(w.analysis)(ctx, { organisation: office, units: [], at: day("2025-06-01") as never }),
        ).flatMap((one) => one.entries.map((entry) => entry.person));
      value(await table(w, csv, columns, { ...HIDDEN, vintage }));
      assert.deepEqual([roster(), roster(w.ctx.ann)], [[], [null]]);
      // The person is registered only now, so what the project's own declaration matched is not what this one does.
      const person = await entity(w, "person", "Dana Reyes");
      await identifier(w, person, "vendor", "V-501");
      value(await table(w, csv, columns, { vintage }, w.ctx.bo));
      assert.deepEqual([roster(), roster(w.ctx.ann)], [[person], [null]]);
    },
});
