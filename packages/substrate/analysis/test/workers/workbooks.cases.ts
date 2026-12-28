// Workbooks: held from a capture as a calculation, bound to their sources, recomputed by the worker's engine or
// recorded not recomputed here, linted, noted and checked; none of it a gate.
import assert from "node:assert/strict";
import { sha256 } from "@civicsmith/kernel-grammar";
import type { ForeignCode } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptCalculation,
  addWorkbook,
  bindWorkbookInput,
  calculationsOf,
  type EngineCell,
  exportCalculation,
  noteLint,
  readCalculation,
  readWorkbook,
  recomputeWorkbook,
  recordMethodNote,
  recordSecondCheck,
  type SheetEngine,
  staleSince,
  standingMark,
  unbindWorkbookInput,
} from "../../contract.ts";
import {
  act,
  capture,
  captured,
  column,
  erring,
  fireOnce,
  issued,
  later,
  looked,
  PROJECT_A,
  page,
  refusedWith,
  remade,
  spreadsheet,
  table,
  value,
  type World,
  world,
  wrote,
  YEAR,
} from "./support.ts";

/** A small model: two inputs, their total, a rate written into a formula, an error left in a cell, and a constant
 *  below a total's range. */
const BOOK = () =>
  erring(
    spreadsheet([
      {
        name: "Model",
        rows: [
          [{ number: "100" }, { formula: "SUM(A1:A2)", cached: { number: "300" } }],
          [{ number: "200" }, { formula: "A1*1.05", cached: { number: "105" } }],
          [{ number: "7" }, { text: "#DIV/0!" }],
          [null, { formula: "NOW()", cached: { number: "46000" } }],
        ],
      },
    ]),
  );

/** A fake worker answering each formula cell from the map given, by address, or that it cannot compute it. */
function worker(
  values: Readonly<Record<string, string | null>>,
  refuse: string | null = null,
  of: { readonly doubted?: string; readonly volatile?: string; readonly kind?: EngineCell["kind"] } = {},
): SheetEngine & { readonly asked: string[] } {
  const engine = { name: "test-engine", version: "1.0", agreement: null };
  const asked: string[] = [];
  return {
    asked,
    recompute: async (capture) => {
      asked.push(capture);
      if (refuse !== null) return { engine, cells: { ok: false, code: refuse as ForeignCode } };
      const cells: EngineCell[] = Object.entries(values).map(([cell, v]) => ({
        sheet: "Model",
        cell,
        value: v,
        kind: v === null ? null : (of.kind ?? "number"),
        cannotCompute: v === null ? ("function_unsupported" as ForeignCode) : null,
        doubt: cell === of.doubted ? ("function_unsupported" as ForeignCode) : null,
        volatile: cell === of.volatile,
      }));
      return { engine, cells: { ok: true, value: cells } };
    },
  };
}

/** The spreadsheet with its one cell format made a date's. */
const dated = (bytes: Uint8Array): Uint8Array =>
  remade(bytes, "xl/styles.xml", "styleSheet", (styles) =>
    styles.replace('"Calibri"', '"Calibr"').replace(/(<cellXfs.*?)numFmtId="0"/, '$1numFmtId="14"'),
  );

/** The spreadsheet with its one cached text given the cell type said. */
const typed = (bytes: Uint8Array, type: "e" | "str" | "d" | "n"): Uint8Array =>
  remade(bytes, "xl/worksheets/sheet1.xml", "worksheet", (sheet) => {
    assert.ok(sheet.includes('t="str"'));
    return sheet.replace('t="str"', `t="${type}"`.padEnd('t="str"'.length));
  });

/** The spreadsheet with its second row hidden, whose one cell holds 5.0000000000, made 5 to make room. */
const secondHidden = (bytes: Uint8Array): Uint8Array =>
  remade(bytes, "xl/worksheets/sheet1.xml", "worksheet", (sheet) =>
    sheet.replace('<row r="2">', '<row r="2" hidden="1">').replace("5.0000000000", "5"),
  );

/** An XLS whose sheet Model holds 7 in A1, and in B1 a formula of a token no reader can write out, its value cached. */
function unreadFormula(): Uint8Array {
  const u16 = (...all: number[]) => all.flatMap((n) => [n & 255, (n >> 8) & 255]);
  const u32 = (...all: number[]) => all.flatMap((n) => [n & 255, (n >>> 8) & 255, (n >>> 16) & 255, (n >>> 24) & 255]);
  const f64 = (n: number) => [...new Uint8Array(new Float64Array([n]).buffer)];
  const ascii = (text: string) => [...text].map((c) => c.charCodeAt(0));
  const record = (type: number, data: readonly number[]) => [...u16(type, data.length), ...data];
  const begin = (kind: number) => record(0x809, [...u16(0x600, kind, 0x0dbb, 0x07cc), ...u32(0, 6)]);
  const end = record(0x0a, []);
  const globals = (sheetAt: number) => [
    ...begin(0x05),
    ...record(0x85, [...u32(sheetAt), 0, 0, 5, 0, ...ascii("Model")]),
    ...end,
  ];
  const tokens = [0x7f, 1, 2];
  const formula = [...u16(0, 1, 0), ...f64(14), ...u16(0), ...u32(0), ...u16(tokens.length), ...tokens];
  const sheet = [...begin(0x10), ...record(0x203, [...u16(0, 0, 0), ...f64(7)]), ...record(0x06, formula), ...end];
  const stream = [...globals(globals(0).length), ...sheet];
  // The compound file: a header, one sector of its allocation table, one of its directory, and the stream's eight, the
  // fewest a stream outside the small one may have.
  const [free, last, table, sectors] = [-1, -2, -3, 8];
  const out = new Uint8Array(512 * (3 + sectors));
  out.set([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]);
  out.set([...u16(0x3e, 3, 0xfffe, 9, 6), 0, 0, 0, 0, 0, 0, ...u32(0, 1, 1, 0, 4096, last, 0, last, 0)], 24);
  out.set(u32(0, ...Array(108).fill(free)), 76);
  const chain = Array.from({ length: sectors }, (_, i) => (i === sectors - 1 ? last : i + 3));
  out.set(u32(table, last, ...chain, ...Array(126 - sectors).fill(free)), 512);
  const entry = (at: number, name: string, type: number, child: number, start: number, size: number) => {
    out.set(u16(...ascii(name)), at);
    out.set([...u16((name.length + 1) * 2), type, 1, ...u32(free, free, child)], at + 64);
    out.set(u32(start, size), at + 116);
  };
  entry(1024, "Root Entry", 5, 1, last, 0);
  entry(1152, "Workbook", 2, free, 2, sectors * 512);
  out.set(stream, 1536);
  return out;
}

/** Holds the model as a workbook, as Ann; answers the calculation. */
const added = async (w: World, bytes = BOOK(), restricted = false) =>
  (
    await wrote(w, addWorkbook, {
      capture: capture(w, bytes, restricted),
      question: "What does the model total?",
      period: YEAR,
      focus: null,
    })
  ).calculation;

/** Every row that analysis' and datasets' tables hold, as text. */
const everyRow = ({ storage: { sql } }: DurableObjectState): string =>
  sql
    .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND (name LIKE '%analysis%' OR name LIKE '%datasets%')")
    .toArray()
    .map(({ name }) => JSON.stringify(sql.exec(`SELECT * FROM "${name}"`).toArray()))
    .join("\n");

export const Cases = casesObject({
  // canon:cc06b1 — A workbook is a calculation whose engine is a held capture of a member's spreadsheet, keyed by that file
  // canon:4zqt8h — A workbook's grade facts: bound inputs by capture, unbound inputs as testimony, formula results undetermined
  // canon:w44jb0 — Lint reports the usual spreadsheet defects, changes nothing and blocks nothing
  "a workbook is held as a calculation keyed by its capture, linted, its formulas' results undetermined": async (s) => {
    const w = await world(s);
    const id = await added(w);
    const calc = await looked(w, readCalculation, { calculation: id });
    assert.deepEqual(
      [calc.engine, calc.kind, calc.recipe, calc.results.value],
      ["workbook", null, null, { undetermined: { undetermined: true, why: "input_undetermined" } }],
    );
    // Nobody was asked over which period its formulas combine figures, so nothing is said of it.
    // canon:h8fhyy — Resolution, way of combining and standing are chosen for each calculation, and show with its result
    assert.equal(calc.terms.figures, null);
    const book = await looked(w, readWorkbook, { calculation: id });
    assert.equal(book.capture, calc.workbook);
    assert.deepEqual(book.lint.map((one) => [one.kind, one.cell]).sort(), [
      ["constant_in_formula", "B2"],
      ["error_value", "B3"],
      ["range_short", "B1"],
    ]);
    assert.deepEqual(
      book.grade.inputs.map((one) => [one.name, one.why]),
      [
        ["unbound", "testimony"],
        ["formulas", "engine_unmeasured"],
      ],
    );
    assert.deepEqual(book.grade.grade, { scale: "capture", letter: null });
    refusedWith(await act(w, exportCalculation, { calculation: id }), "export_refused");
  },

  // canon:w44jb0 — Lint reports the usual spreadsheet defects, changes nothing and blocks nothing
  "a text that reads as an error is no error value, and a cell the file types as an error is one": async (s) => {
    const w = await world(s);
    const book = spreadsheet([
      { name: "Model", rows: [[{ text: "#N/A" }, { formula: "A1", cached: { text: "#N/A" } }]] },
    ]);
    const errors = async (bytes: Uint8Array) =>
      (await looked(w, readWorkbook, { calculation: await added(w, bytes) })).lint.map((one) => [one.kind, one.cell]);
    assert.deepEqual(await errors(book), []);
    assert.deepEqual(await errors(typed(book, "e")), [["error_value", "B1"]]);
  },

  // canon:w44jb0 — Lint reports the usual spreadsheet defects, changes nothing and blocks nothing
  "a number stored as text is linted, and an identifier that a number would not keep is not": async (s) => {
    const w = await world(s);
    const texts = ["7", "-1.5", "0", "00123", "123456789012345", "1234567890123456", "Clerk"];
    const id = await added(
      w,
      spreadsheet([{ name: "Model", rows: [...texts.map((text) => [{ text }]), [{ number: "8" }]] }]),
    );
    assert.deepEqual(
      (await looked(w, readWorkbook, { calculation: id })).lint.map((one) => [one.kind, one.cell]),
      ["A1", "A2", "A3", "A5"].map((cell) => ["number_as_text", cell]),
    );
  },

  "a workbook whose cells and findings are longer than a row may be is held and read whole": async (s) => {
    const w = await world(s);
    const rows = Array.from({ length: 40_000 }, (_, i) => [{ text: `${i + 1}` }]);
    const id = await added(w, spreadsheet([{ name: "Model", rows: [...rows, [{ text: "\u{1F600}".repeat(9) }]] }]));
    const { lint } = await looked(w, readWorkbook, { calculation: id });
    assert.deepEqual([lint.length, lint.at(-1)?.cell], [40_000, "A40000"]);
    const noted = { kind: "number_as_text", sheet: "Model", cell: "A39999", note: "They are counts." };
    assert.equal((await wrote(w, noteLint, { calculation: id, ...noted })).notes.length, 1);
  },

  // canon:w44jb0 — Lint reports the usual spreadsheet defects, changes nothing and blocks nothing
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a formula that could not be read is linted, and what it may read is undetermined until it is bound": async (s) => {
    const w = await world(s);
    const id = await added(w, unreadFormula());
    const book = async () => looked(w, readWorkbook, { calculation: id });
    const { lint, grade } = await book();
    assert.deepEqual(lint, [{ kind: "formula_unread", sheet: "Model", cell: "B1", notes: [] }]);
    const undetermined = { scale: "capture", letter: null };
    const formulas = { name: "formulas", grade: undetermined, why: "engine_unmeasured", parties: null };
    assert.deepEqual(grade.inputs, [
      { name: "unread", grade: undetermined, why: "formula_unread", parties: null },
      formulas,
    ]);
    const noted = { calculation: id, kind: "formula_unread", sheet: "Model", cell: "B1", note: "It doubles A1." };
    assert.equal((await wrote(w, noteLint, noted)).notes[0]?.note, "It doubles A1.");
    const source = { figure: { value: "7", sign: "+", precision: "exact" }, cites: page(captured(w)) };
    await wrote(w, bindWorkbookInput, { calculation: id, sheet: "Model", range: "A1", source });
    assert.deepEqual(
      (await book()).grade.inputs.map((one) => one.why),
      ["derivation_cap", "engine_unmeasured"],
    );
  },

  // canon:88xr2y — A live cloud spreadsheet is never an engine
  "holding a workbook refuses what is not a member's act, a capture unseen or not a workbook, and malformed parts":
    async (s) => {
      const w = await world(s);
      const base = { capture: capture(w, BOOK()), question: "q", period: YEAR, focus: null };
      refusedWith(await act(w, addWorkbook, base, w.ctx.sessionless), "not_a_member");
      refusedWith(await act(w, addWorkbook, { ...base, question: " " }), "text_malformed");
      refusedWith(await act(w, addWorkbook, { ...base, period: { value: "soon" } }), "date_malformed");
      refusedWith(await act(w, addWorkbook, { ...base, capture: sha256("none") }), "capture_unknown");
      refusedWith(await act(w, addWorkbook, { ...base, capture: "https://docs.example/sheet" }), "arguments_malformed");
      refusedWith(await act(w, addWorkbook, { ...base, capture: capture(w, "a,b\r\n1,2\r\n") }), "port_refused");
      refusedWith(await act(w, addWorkbook, { ...base, focus: PROJECT_A }, w.ctx.bo), "focus_refused");
    },

  // canon:mq0fdw — Each bound cell is compared with its source, and a binding that differs is shown as differing, never corrected or refused
  "a cell that states another currency than its source, a percentage, or one end of a range differs": async (s) => {
    const w = await world(s);
    const cells = ["$100", "€250", "7%", "7", "7 to 9"].map((text) => [{ text }]);
    const id = await added(w, spreadsheet([{ name: "Model", rows: cells }]));
    const t = value(
      await table(w, "line,amount\r\nfees,100.00\r\nfines,250\r\n", [
        column("line"),
        column("amount", "number", { unit: "USD" }),
      ]),
    ).written;
    const bind = (range: string, source: Record<string, unknown>) =>
      wrote(w, bindWorkbookInput, { calculation: id, sheet: "Model", range, source });
    const cites = page(captured(w));
    await bind("A1:A2", { table: t.key, range: "B2:B3" });
    await bind("A3", { figure: { value: "7", sign: "+", precision: "exact", currency: "USD" }, cites });
    const range = { low: "7", high: "9", sign: "+", precision: "range" };
    await bind("A4", { figure: range, cites });
    await bind("A5", { figure: range, cites });
    const book = await looked(w, readWorkbook, { calculation: id });
    assert.deepEqual(
      book.comparisons.map((one) => [one.agree, one.differing]),
      [
        [1, [{ cell: "A2", held: "€250", source: "250" }]],
        [0, [{ cell: "A3", held: "7%", source: "USD 7" }]],
        [0, [{ cell: "A4", held: "7", source: "7 to 9" }]],
        [1, []],
      ],
    );
  },

  // canon:w8nq59 — A binding ties a rectangle of input cells to a source, and a range holding formulas cannot be bound
  // canon:mq0fdw — Each bound cell is compared with its source, and a binding that differs is shown as differing, never corrected or refused
  "inputs are bound to a table's range or a figure, compared cell for cell, and withdrawn kept": async (s) => {
    const w = await world(s);
    const id = await added(w);
    const t = value(
      await table(w, "line,amount\r\nfees,100.00\r\nfines,250\r\n", [column("line"), column("amount", "number")]),
    ).written;
    const bound = await wrote(w, bindWorkbookInput, {
      calculation: id,
      sheet: "Model",
      range: "A1:A2",
      source: { table: t.key, range: "B2:B3" },
    });
    assert.deepEqual([bound.sheet, bound.range, bound.withdrawn], ["Model", "A1:A2", null]);
    const figured = await wrote(w, bindWorkbookInput, {
      calculation: id,
      sheet: "Model",
      range: "A3",
      source: { figure: { value: "7", sign: "+", precision: "exact" }, cites: page(captured(w)) },
    });
    const book = await looked(w, readWorkbook, { calculation: id });
    assert.deepEqual(book.comparisons, [
      { binding: bound.id, agree: 1, differ: 1, differing: [{ cell: "A2", held: "200", source: "250" }] },
      { binding: figured.id, agree: 1, differ: 0, differing: [] },
    ]);
    // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
    w.fakes.kept.set(w.fakes.captures.get(t.capture ?? "")?.document ?? "", () => true);
    const told = await looked(w, readWorkbook, { calculation: id }, w.ctx.assistant);
    assert.deepEqual([told.comparisons[0]?.differ, told.comparisons[0]?.differing, told.membersOnly], [1, [], true]);
    assert.deepEqual(
      [told.lint, (await looked(w, readWorkbook, { calculation: id })).comparisons],
      [book.lint, book.comparisons],
    );
    assert.deepEqual(
      book.grade.inputs.map((one) => [one.name, one.why]),
      [
        [bound.id, "derivation_cap"],
        [figured.id, "derivation_cap"],
        ["formulas", "engine_unmeasured"],
      ],
    );
    const bind = (over: Record<string, unknown>, ctx = w.ctx.ann) =>
      act(
        w,
        bindWorkbookInput,
        { calculation: id, sheet: "Model", range: "A4", source: { table: t.key, range: "B2" }, ...over },
        ctx,
      );
    refusedWith(await bind({ range: "B1" }), "range_refused");
    refusedWith(await bind({ range: "A2:A3" }), "range_refused");
    refusedWith(await bind({ sheet: "Other" }), "range_refused");
    refusedWith(await bind({ range: "A4:A9999999" }), "range_refused");
    refusedWith(await bind({ range: "A4:A4:A4" }), "range_refused");
    refusedWith(await bind({ source: { table: t.key, range: "Z9" } }), "range_refused");
    refusedWith(await bind({ source: { table: sha256("none"), range: "B2" } }), "table_unknown");
    refusedWith(
      await bind(
        { source: { figure: { value: "1", sign: "+", precision: "exact" }, cites: page(captured(w, true)) } },
        w.ctx.bo,
      ),
      "passage_unknown",
    );
    refusedWith(await bind({}, w.ctx.sessionless), "not_a_member");
    refusedWith(await bind({ calculation: "CALC-2026-9999" }), "workbook_unknown");
    refusedWith(await bind({ source: "the ledger" }), "arguments_malformed");
    w.fakes.hypotheses.add("HYP-2026-0001");
    refusedWith(await bind({ source: { table: "HYP-2026-0001", range: "B2" } }), "hypothesis_cited");
    const withdrawn = await wrote(w, unbindWorkbookInput, { calculation: id, binding: bound.id, reason: "wrong rows" });
    assert.equal(withdrawn.withdrawn?.reason, "wrong rows");
    refusedWith(
      await act(w, unbindWorkbookInput, { calculation: id, binding: bound.id, reason: "again" }),
      "binding_withdrawn",
    );
    refusedWith(
      await act(w, unbindWorkbookInput, { calculation: id, binding: figured.id, reason: " " }),
      "text_malformed",
    );
    // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
    refusedWith(
      await act(w, unbindWorkbookInput, {
        calculation: id,
        binding: figured.id,
        reason: "https://db.example.com/?q=jane doe",
      }),
      "text_malformed",
    );
    const after = await looked(w, readWorkbook, { calculation: id });
    assert.deepEqual([after.bindings.length, after.comparisons.map((one) => one.binding)], [2, [figured.id]]);
    const untested = await world(s, { hypothesisTest: false });
    refusedWith(
      await act(untested, bindWorkbookInput, {
        calculation: id,
        sheet: "Model",
        range: "C1",
        source: { table: t.key, range: "B2" },
      }),
      "hypotheses_unreadable",
    );
  },

  // canon:w8nq59 — A binding ties a rectangle of input cells to a source, and a range holding formulas cannot be bound
  "of two bindings of the same cells made at once, one stands and the other is refused": async (s) => {
    const w = await world(s);
    const id = await added(w);
    const source = { figure: { value: "7", sign: "+", precision: "exact" }, cites: page(captured(w)) };
    const bind = () => act(w, bindWorkbookInput, { calculation: id, sheet: "Model", range: "A3", source });
    const both = await Promise.all([bind(), bind()]);
    assert.deepEqual(both.map((one) => (one.ok ? "bound" : one.code)).sort(), ["bound", "range_refused"]);
    assert.equal((await looked(w, readWorkbook, { calculation: id })).bindings.length, 1);
  },

  // canon:w44jb0 — Lint reports the usual spreadsheet defects, changes nothing and blocks nothing
  "a range that stops short of its data is linted in a row or a column, whatever the function that reads it": async (
    s,
  ) => {
    const w = await world(s);
    const n = (number: string) => ({ number });
    const read = (formula: string) => ({ formula, cached: n("1") });
    const rows = [
      [n("1"), n("2"), n("3"), read("SUM(A1:B1)"), read("SUM(A1:C1)")],
      [n("4"), n("5"), n("6"), read("AVERAGE(A1:A2)"), read("1+MAX(Model!B1:C2)")],
      [n("7"), n("8"), { text: "note" }, read("MAX(A1:A3)"), read("MAX(C1:C2)")],
    ];
    const id = await added(w, spreadsheet([{ name: "Model", rows }]));
    const { lint } = await looked(w, readWorkbook, { calculation: id });
    assert.deepEqual(
      lint.filter((one) => one.kind === "range_short").map((one) => one.cell),
      ["D1", "D2", "E2"],
    );
    // A label that reads as a figure is no number, and a number kept as text is one.
    const below = ["2019-2020", "5%", "about 5", "00123", "7"].map((label, i) => ({
      name: `S${i}`,
      rows: [[n("1"), read("SUM(A1:A2)")], [n("2")], [{ text: label }]],
    }));
    const labeled = await looked(w, readWorkbook, { calculation: await added(w, spreadsheet(below)) });
    assert.deepEqual(
      labeled.lint.filter((one) => one.kind === "range_short").map((one) => one.sheet),
      ["S4"],
    );
  },

  // canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
  "a large workbook whose every row is summed is held and read in a moment": async (s) => {
    const w = await world(s);
    const five = ["1", "2", "3", "4", "5"].map((number) => ({ number }));
    const rows = Array.from({ length: 20_000 }, (_, i) => [
      ...five,
      { formula: `SUM(A${i + 1}:E${i + 1})`, cached: { number: "15" } },
    ]);
    const id = await added(w, spreadsheet([{ name: "Model", rows }]));
    const { lint, grade } = await looked(w, readWorkbook, { calculation: id });
    assert.deepEqual([lint, grade.inputs.map((one) => one.name)], [[], ["unbound", "formulas"]]);
  },

  // canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
  "a workbook is not held in a project its member left while the file was read": async (s) => {
    const w = await world(s);
    const address = capture(w, spreadsheet([{ name: "Model", rows: [[{ number: "1" }]] }]));
    const held = w.fakes.captures.get(address);
    if (held === undefined) assert.fail("the capture is held");
    w.fakes.captures.set(address, {
      ...held,
      get bytes() {
        w.fakes.positions.set(`ann ${PROJECT_A}`, "invited");
        return held.bytes;
      },
    });
    refusedWith(
      await act(w, addWorkbook, { capture: address, question: "q", period: YEAR, focus: PROJECT_A }),
      "focus_refused",
    );
  },

  // canon:9gak8a — Without the spreadsheet worker, the instance answers that the workbook is not recomputed here, and why
  // canon:40mtmb — A workbook the engine cannot recompute is recorded and disclosed as "not recomputed here", with the reason
  // canon:3xh66w — A workbook is recomputed only by a member's act, never on a read
  "with no worker, or one that refuses, a recompute is recorded not recomputed here, with why": async (s) => {
    const w = await world(s);
    const id = await added(w);
    const none = await wrote(w, recomputeWorkbook, { calculation: id });
    assert.deepEqual(
      [none.outcome, none.why, none.engine],
      ["not_recomputed_here", { why: "no_worker", code: null }, null],
    );
    assert.deepEqual([none.counts.volatile, none.volatile.length], [1, 1]);
    const refusing = await world(s, { sheets: worker({}, "workbook_unsupported") });
    const other = await added(refusing);
    const refused = await wrote(refusing, recomputeWorkbook, { calculation: other });
    assert.deepEqual(refused.why, { why: "worker_refused", code: "workbook_unsupported" });
    assert.equal(refused.engine?.name, "test-engine");
    assert.equal((await looked(w, readWorkbook, { calculation: id })).recomputes.length, 1);
    refusedWith(await act(w, recomputeWorkbook, { calculation: id }, w.ctx.sessionless), "not_a_member");
    refusedWith(await act(w, recomputeWorkbook, { calculation: "CALC-2026-9999" }), "workbook_unknown");
    const withWorker = await world(s, { sheets: worker({}) });
    const gone = await added(withWorker);
    withWorker.fakes.captures.clear();
    refusedWith(await act(withWorker, recomputeWorkbook, { calculation: gone }), "port_refused");
  },

  // canon:hh9c9q — The system recomputes a workbook's formulas with its own pinned engine, and compares each with the cached value
  // canon:56smyt — Numbers agree within a relative difference of 1e-9, and a recompute is recorded as agrees, differs, partial or not recomputed here
  // canon:xydm9p — A cell the engine cannot compute is listed with its cause, and a volatile cell is listed and never compared
  // canon:7maxag — Agreement is agreement between two engines, never called accuracy
  "the worker's engine recomputes each formula, compared with its cached value, a volatile cell never compared": async (
    s,
  ) => {
    const sheets = worker({ B1: "300.0000000001", B2: "105", B4: "1" });
    const agreeing = await world(s, { sheets });
    const one = await wrote(agreeing, recomputeWorkbook, { calculation: await added(agreeing) });
    assert.deepEqual(
      [one.outcome, one.counts],
      ["agrees", { agree: 2, differ: 0, cannotCompute: 0, volatile: 1, staleCache: 0, uncached: 0 }],
    );
    assert.equal(one.engine?.name, "test-engine");
    assert.deepEqual(one.volatile, [{ sheet: "Model", cell: "B4" }]);
    assert.deepEqual(sheets.asked, [sha256(BOOK())]);
    const partial = await world(s, { sheets: worker({ B1: "300", B2: null }) });
    const two = await wrote(partial, recomputeWorkbook, { calculation: await added(partial) });
    assert.deepEqual(
      [two.outcome, two.cannotCompute],
      ["partial", [{ sheet: "Model", cell: "B2", cause: "function_unsupported" }]],
    );
    const differing = await world(s, { sheets: worker({ B1: "301", B2: "105" }) });
    assert.equal(
      (await wrote(differing, recomputeWorkbook, { calculation: await added(differing) })).outcome,
      "differs",
    );
  },

  // canon:xydm9p — A cell the engine cannot compute is listed with its cause, and a volatile cell is listed and never compared
  "a value the engine doubts is no disagreement, and a cell it finds volatile is never compared": async (s) => {
    const recomputed = async (sheets: SheetEngine) => {
      const w = await world(s, { sheets });
      return wrote(w, recomputeWorkbook, { calculation: await added(w) });
    };
    const doubted = await recomputed(worker({ B1: "300", B2: "0" }, null, { doubted: "B2" }));
    assert.deepEqual(
      [doubted.outcome, doubted.cannotCompute],
      ["partial", [{ sheet: "Model", cell: "B2", cause: "function_unsupported" }]],
    );
    const agreed = await recomputed(worker({ B1: "300", B2: "105" }, null, { doubted: "B2" }));
    assert.equal(agreed.outcome, "agrees");
    const resting = await recomputed(worker({ B1: "300", B2: "0" }, null, { volatile: "B2" }));
    assert.deepEqual(
      [resting.outcome, resting.volatile],
      [
        "agrees",
        [
          { sheet: "Model", cell: "B2" },
          { sheet: "Model", cell: "B4" },
        ],
      ],
    );
  },

  // canon:hh9c9q — The system recomputes a workbook's formulas with its own pinned engine, and compares each with the cached value
  "a date the file caches is compared by the number it stores": async (s) => {
    const bytes = dated(
      spreadsheet([{ name: "Model", rows: [[{ formula: "44830+3", cached: { number: "44833" } }]] }]),
    );
    for (const [value, outcome] of [
      ["44833", "agrees"],
      ["44834", "differs"],
    ] as const) {
      const w = await world(s, { sheets: worker({ A1: value }) });
      assert.equal((await wrote(w, recomputeWorkbook, { calculation: await added(w, bytes) })).outcome, outcome);
    }
  },

  // canon:56smyt — Numbers agree within a relative difference of 1e-9, and a recompute is recorded as agrees, differs, partial or not recomputed here
  // canon:7maxag — Agreement is agreement between two engines, never called accuracy
  // canon:8ghvb1 — Undetermined is a first-class answer
  "text agrees only exactly, a cell with no cached value is counted apart, and no agreement is said where none was found":
    async (s) => {
      const found = async (
        cached: { readonly text: string } | { readonly number: string } | null,
        formula = "1+1",
        text = false,
      ) => {
        const w = await world(s, { sheets: worker({ A1: "7" }, null, text ? { kind: "text" } : {}) });
        const id = await added(w, spreadsheet([{ name: "Model", rows: [[{ formula, cached }]] }]));
        const { outcome, counts } = await wrote(w, recomputeWorkbook, { calculation: id });
        return [outcome, counts.agree, counts.differ, counts.uncached];
      };
      assert.deepEqual(await found({ number: "7" }), ["agrees", 1, 0, 0]);
      assert.deepEqual(await found({ text: "7" }), ["differs", 0, 1, 0]);
      assert.deepEqual(await found({ text: "7" }, "1+1", true), ["agrees", 1, 0, 0]);
      assert.deepEqual(await found({ number: "7" }, "1+1", true), ["differs", 0, 1, 0]);
      assert.deepEqual(await found(null), ["partial", 0, 0, 1]);
      assert.deepEqual(await found({ number: "7" }, "NOW()"), ["partial", 0, 0, 0]);
    },

  // canon:56smyt — Numbers agree within a relative difference of 1e-9, and a recompute is recorded as agrees, differs, partial or not recomputed here
  // canon:pm595q — A cell whose cached value is an error while the engine gives a value is a stale cache, not a disagreement
  "a cached value is compared as the kind the file types it: an error, a text like one, a date in words, a bare decimal":
    async (s) => {
      for (const [cached, type, computed, kind, outcome, staleCache] of [
        ["#N/A", "e", "7", "number", "partial", 1],
        ["#N/A", "e", "#N/A", "text", "partial", 1],
        ["#N/A", "e", "#N/A", "error", "agrees", 0],
        ["#N/A", "str", "7", "number", "differs", 0],
        ["#N/A", "str", "#N/A", "error", "differs", 0],
        ["2024-05-01", "d", "45413", "number", "agrees", 0],
        ["2024-05-01T12:00:00", "d", "45413.5", "number", "agrees", 0],
        ["2024-05-01", "d", "45414", "number", "differs", 0],
        // The day a time at another offset falls on is not told, so nothing is compared with it.
        ["2024-05-01T12:00:00+02:00", "d", "45413.5", "number", "partial", 0],
        [".5", "n", "0.5", "number", "agrees", 0],
      ] as const) {
        const w = await world(s, { sheets: worker({ A1: computed }, null, { kind }) });
        const book = spreadsheet([{ name: "Model", rows: [[{ formula: "1+1", cached: { text: cached } }]] }]);
        const made = await wrote(w, recomputeWorkbook, { calculation: await added(w, typed(book, type)) });
        assert.deepEqual([made.outcome, made.counts.staleCache], [outcome, staleCache], `${cached} as ${type}`);
      }
    },

  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
  "a telephone number in a workbook's text is held nowhere and bound to nothing, and is compared as the file has it":
    async (s) => {
      const w = await world(s, {
        sheets: worker({ B1: "Call 510-555-0123", B3: "Call 510-555-0147" }, null, { kind: "text" }),
      });
      const cached = { text: "Call 510-555-0123" };
      const rows = [
        [{ text: "510-555-0123" }, { formula: '"Call "&A1', cached }],
        [{ number: "5105550188" }, { text: "Ada Park" }],
        [{ text: "A1" }, { formula: 'HYPERLINK("tel:510-555-0123","Call "&A1)', cached }],
      ];
      const id = await added(w, spreadsheet([{ name: "Model", rows }]));
      const t = value(
        await table(w, "name,pay\r\nAda Park,5105550188\r\n510-555-0147,7\r\n", [
          column("name"),
          column("pay", "number"),
        ]),
      ).written;
      const bind = (range: string, of: string) =>
        act(w, bindWorkbookInput, { calculation: id, sheet: "Model", range, source: { table: t.key, range: of } });
      refusedWith(await bind("A1", "B2"), "range_refused");
      refusedWith(await bind("B2", "A2:A3"), "range_refused");
      value(await bind("A2", "B2"));
      const { outcome, counts, differing } = await wrote(w, recomputeWorkbook, { calculation: id });
      assert.deepEqual([outcome, counts.agree, counts.differ], ["differs", 1, 1]);
      const left = "Call [telephone number left out]";
      assert.deepEqual(differing, [{ sheet: "Model", cell: "B3", cached: left, computed: left }]);
      const [compared] = (await looked(w, readWorkbook, { calculation: id })).comparisons;
      assert.deepEqual([compared?.agree, compared?.differ], [1, 0]);
      const held = everyRow(s);
      assert.ok(held.includes("Ada Park") && !held.includes("555-0"));
    },

  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
  "a telephone number that only its column's heading or its row's words name is held nowhere, and a row's sum stays":
    async (s) => {
      const computed = { B6: "612 345 671", B7: "612 345 672", B8: "612 345 673" };
      const w = await world(s, { sheets: worker(computed, null, { kind: "text" }) });
      const rows = [
        [{ text: "Name" }, { text: "Phone" }, { text: "Code" }],
        [{ text: "Ada Park" }, { text: "612 345 678" }, { text: "612 345 670" }],
        [{ text: "Bo Lund" }, { formula: "B2", cached: { text: "612 345 678" } }, null],
        [{ text: "Telephone" }, null, { text: "45000" }],
        [{ text: "Telephone" }, null, { text: "612 345 679" }],
        // What a formula quotes, and what the engine finds where the file says another thing, or nothing.
        [{ text: "Cy" }, { formula: 'HYPERLINK("a","612 345 671")', cached: { text: "n/a" } }, null],
        [{ text: "Di" }, { formula: "B2", cached: { text: "" } }, null],
        [
          { text: "Ed" },
          { formula: "B2", cached: { number: "7" } },
          { formula: '"612 345 674"', cached: { text: "" } },
        ],
        // A cell that names a value's kind, down to the next table's headings; and a budget's line.
        [{ text: "Kind" }, null, { text: "Value" }],
        [{ text: "Home phone" }, null, { text: "5550142" }],
        [null, null, { text: "5550143" }],
        // The headings of the next table end it, with no empty row between.
        [{ text: "Item" }, null, { text: "2026" }],
        [{ text: "Home phone" }, null, { text: "5550144" }],
      ];
      const id = await added(w, spreadsheet([{ name: "Model", rows }]));
      const { differing } = await wrote(w, recomputeWorkbook, { calculation: id });
      assert.deepEqual(
        differing.map(({ cell, computed }) => [cell, computed]),
        ["B6", "B7", "B8"].map((cell) => [cell, "[telephone number left out]"]),
      );
      const held = everyRow(s);
      const kept = [670, 671, 672, 673, 674, 678, 679].filter((end) => held.includes(`612 345 ${end}`));
      assert.deepEqual([kept, held.includes("45000")], [[670, 674], true]);
      assert.deepEqual(
        ["5550142", "5550143", "5550144"].map((one) => held.includes(one)),
        [false, false, true],
      );
    },

  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
  "sheets named by a telephone number are held under what is left of their names, each its own, and work as before":
    async (s) => {
      const [first, second, total] = ["Lee 510-555-0123", "Lee 510-555-0147", "510-555-0188"];
      const cell = (sheet: string, value: string): EngineCell => ({
        sheet,
        cell: "A1",
        value,
        kind: "number",
        cannotCompute: null,
        doubt: null,
        volatile: false,
      });
      const w = await world(s, {
        sheets: { recompute: async () => ({ engine: null, cells: { ok: true, value: [cell(total, "3")] } }) },
      });
      const id = await added(
        w,
        spreadsheet([
          { name: first, rows: [[{ number: "7" }]] },
          { name: second, rows: [[{ number: "9" }]] },
          { name: total, rows: [[{ formula: `2*'${second}'!A1`, cached: { number: "18" } }]] },
        ]),
      );
      const t = value(await table(w, "pay\r\n9\r\n", [column("pay", "number")])).written;
      const bind = (sheet: string) =>
        act(w, bindWorkbookInput, { calculation: id, sheet, range: "A1", source: { table: t.key, range: "A2" } });
      const left = "[telephone number left out]";
      // Bound by the file's own name, it is the sheet the formula reads.
      assert.equal(value(await bind(second)).written.sheet, `Lee ${left} (2)`);
      refusedWith(await bind(`Lee ${left}`), "range_refused");
      assert.equal(value(await bind(`Lee ${left} (1)`)).written.sheet, `Lee ${left} (1)`);
      const { differing } = await wrote(w, recomputeWorkbook, { calculation: id });
      assert.deepEqual(differing, [{ sheet: left, cell: "A1", cached: "18", computed: "3" }]);
      const read = await looked(w, readWorkbook, { calculation: id });
      assert.deepEqual(
        read.comparisons.map(({ agree }) => agree),
        [1, 0],
      );
      assert.deepEqual(
        read.lint.map(({ kind, sheet }) => [kind, sheet]),
        [["constant_in_formula", left]],
      );
      assert.ok(!read.grade.inputs.some(({ name }) => name === "unbound"), "every constant a formula reads is bound");
      assert.ok(!everyRow(s).includes("555-01"));
    },

  // canon:hh9c9q — The system recomputes a workbook's formulas with its own pinned engine, and compares each with the cached value
  // canon:2r71bh — Nothing about a workbook is a gate
  "a workbook is worked out again as it is accepted, and accepted whatever that finds, which is kept and answered":
    async (s) => {
      const accept = async (sheets: SheetEngine | null, before: (w: World, id: string) => void = () => {}) => {
        const w = await world(s, { sheets });
        const id = await added(w);
        before(w, id);
        const { recompute } = await wrote(w, acceptCalculation, { calculation: id, reason: "It is so." });
        const { status, accepted } = await looked(w, readCalculation, { calculation: id });
        assert.equal(accepted?.by, "ann");
        const book = await looked(w, readWorkbook, { calculation: id });
        assert.deepEqual([book.recomputes, book.atAcceptance], [[recompute], 0]);
        return { status, ...recompute };
      };
      const differs = await accept(worker({ B1: "300", B2: "106" }));
      assert.deepEqual(
        [differs.status, differs.outcome, differs.differing],
        ["differs", "differs", [{ sheet: "Model", cell: "B2", cached: "105", computed: "106" }]],
      );
      const agrees = await accept(worker({ B1: "300", B2: "105" }));
      assert.deepEqual([agrees.status, agrees.outcome, agrees.differing], ["agrees", "agrees", []]);
      const without = await accept(null);
      assert.deepEqual(
        [without.status, without.outcome, without.why],
        ["unchecked", "not_recomputed_here", { why: "no_worker", code: null }],
      );
      const unread = await accept(worker({}), (w) => w.fakes.captures.clear());
      assert.deepEqual(
        [unread.outcome, unread.why],
        ["not_recomputed_here", { why: "file_unread", code: "capture_unknown" }],
      );
    },

  // canon:hh9c9q — The system recomputes a workbook's formulas with its own pinned engine, and compares each with the cached value
  "a workbook says which recompute was kept with its acceptance, whatever was worked out before and after it": async (
    s,
  ) => {
    const w = await world(s, { sheets: worker({ B1: "300", B2: "105" }) });
    const id = await added(w);
    const kept = async () => {
      const { recomputes, atAcceptance } = await looked(w, readWorkbook, { calculation: id });
      return [recomputes.length, atAcceptance];
    };
    await wrote(w, recomputeWorkbook, { calculation: id });
    assert.deepEqual(await kept(), [1, null]);
    await wrote(w, acceptCalculation, { calculation: id, reason: "It is so." });
    await wrote(w, recomputeWorkbook, { calculation: id });
    assert.deepEqual(await kept(), [3, 1]);
  },

  // canon:hh9c9q — The system recomputes a workbook's formulas with its own pinned engine, and compares each with the cached value
  "a workbook another member accepts while the engine works is accepted once, with one recompute": async (s) => {
    const working = worker({ B1: "300", B2: "105" });
    let meanwhile: (() => Promise<unknown>) | null = null;
    const w = await world(s, {
      sheets: {
        recompute: async (digest) => {
          const run = meanwhile;
          meanwhile = null;
          await run?.();
          return working.recompute(digest);
        },
      },
    });
    const id = await added(w);
    const given = { calculation: id, reason: "It is so." };
    meanwhile = () => wrote(w, acceptCalculation, given, w.ctx.ada);
    refusedWith(await act(w, acceptCalculation, given), "already_accepted");
    assert.equal((await looked(w, readCalculation, { calculation: id })).accepted?.by, "ada");
    assert.equal((await looked(w, readWorkbook, { calculation: id })).recomputes.length, 1);
  },

  // canon:zwwx4j — A method note states purpose, sources, steps and limitations, each required, and every note is kept
  // canon:9aeeeh — A second member's check is optional and disclosed, and the author cannot check their own workbook
  // canon:2r71bh — Nothing about a workbook is a gate
  "notes against lint, method notes and second checks are kept, and the author does not check their own": async (s) => {
    const w = await world(s);
    const id = await added(w);
    const noted = await wrote(w, noteLint, {
      calculation: id,
      kind: "error_value",
      sheet: "Model",
      cell: "B3",
      note: "left on purpose",
    });
    assert.deepEqual(
      noted.notes.map((one) => one.note),
      ["left on purpose"],
    );
    refusedWith(
      await act(w, noteLint, { calculation: id, kind: "error_value", sheet: "Model", cell: "A1", note: "n" }),
      "finding_unknown",
    );
    refusedWith(
      await act(w, noteLint, { calculation: id, kind: "typo", sheet: "Model", cell: "B3", note: "n" }),
      "vocabulary_unknown",
    );
    refusedWith(
      await act(w, noteLint, { calculation: id, kind: "error_value", sheet: "Model", cell: "B3", note: "" }),
      "text_malformed",
    );
    // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
    refusedWith(
      await act(w, noteLint, {
        calculation: id,
        kind: "error_value",
        sheet: "Model",
        cell: "B3",
        note: "https://db.example.com/?q=jane doe",
      }),
      "text_malformed",
    );
    const parts = { purpose: "p", sources: "s", steps: "t", limitations: "l" };
    await wrote(w, recordMethodNote, { calculation: id, ...parts });
    await wrote(w, recordMethodNote, { calculation: id, ...parts, purpose: "p2" });
    refusedWith(await act(w, recordMethodNote, { calculation: id, ...parts, steps: " " }), "text_malformed");
    refusedWith(
      await act(w, recordSecondCheck, { calculation: id, outcome: "agrees", note: null }),
      "own_check_refused",
    );
    refusedWith(
      await act(w, recordSecondCheck, { calculation: id, outcome: "fine", note: null }, w.ctx.ada),
      "vocabulary_unknown",
    );
    await wrote(w, recordSecondCheck, { calculation: id, outcome: "disagrees", note: "row 2" }, w.ctx.ada);
    const book = await looked(w, readWorkbook, { calculation: id });
    assert.deepEqual(
      [book.methodNotes.map((one) => one.purpose), book.checks.map((one) => [one.outcome, one.by])],
      [["p", "p2"], [["disagrees", "ada"]]],
    );
    refusedWith(await act(w, recordMethodNote, { calculation: id, ...parts }, w.ctx.sessionless), "not_a_member");
  },

  // canon:4xadaf — A workbook whose capture, or any bound source, the viewer may not see is withheld whole
  "a workbook whose capture or a bound source a caller may not see is withheld whole": async (s) => {
    const w = await world(s);
    const hidden = await added(w, BOOK(), true);
    refusedWith(await act(w, readWorkbook, { calculation: hidden }, w.ctx.bo), "workbook_unknown");
    const open = await added(w);
    await wrote(w, bindWorkbookInput, {
      calculation: open,
      sheet: "Model",
      range: "A3",
      source: { figure: { value: "7", sign: "+", precision: "exact" }, cites: page(captured(w, true)) },
    });
    refusedWith(await act(w, readWorkbook, { calculation: open }, w.ctx.bo), "workbook_unknown");
    refusedWith(await act(w, readCalculation, { calculation: open }, w.ctx.bo), "calculation_unknown");
    const [binding] = (await looked(w, readWorkbook, { calculation: open })).bindings;
    assert.notEqual(binding, undefined);
    // A withdrawn binding is still answered by a read, so its hidden source still withholds the workbook.
    await wrote(w, unbindWorkbookInput, { calculation: open, binding: binding?.id, reason: "wrong source" });
    refusedWith(await act(w, readWorkbook, { calculation: open }, w.ctx.bo), "workbook_unknown");
    refusedWith(await act(w, readCalculation, { calculation: open }, w.ctx.bo), "calculation_unknown");
  },

  // canon:r2pxqg — When an input changes, the calculation is marked stale and those registered are told once; nothing recomputes by itself
  // canon:56smyt — Numbers agree within a relative difference of 1e-9, and a recompute is recorded as agrees, differs, partial or not recomputed here
  "a workbook is found by a bound table, marked stale when the table is superseded by a source later by its own date, and stands as its recompute found":
    async (s) => {
      const w = await world(s, { sheets: worker({ B1: "300", B2: "105", B4: "1" }) });
      const id = await added(w);
      const v = {
        key: "fees",
        valid: { valid: { from: "2025-01-01", to: "2025-12-31", precision: "day", zone: "America/Halifax" } },
      };
      const cols = [column("line"), column("amount", "number")];
      const declared = async (fees: number, on: string) => {
        const csv = `line,amount\r\nfees,${fees}\r\nfines,200\r\n`;
        return value(await table(w, csv, cols, { vintage: v, capture: await issued(w, csv, on) })).written;
      };
      const t = await declared(100, "2025-03-03");
      await wrote(w, bindWorkbookInput, {
        calculation: id,
        sheet: "Model",
        range: "A1:A2",
        source: { table: t.key, range: "B2:B3" },
      });
      const found = await looked(w, calculationsOf, { focus: null, input: t.key, after: null, limit: 10 });
      assert.deepEqual(
        found.items.map((one) => one.id),
        [id],
      );
      await wrote(w, recomputeWorkbook, { calculation: id });
      assert.equal((await looked(w, readCalculation, { calculation: id })).status, "agrees");
      // An older file brought in afterward stales nothing.
      await declared(90, "2025-02-03");
      later(w, 61);
      await fireOnce(w);
      assert.equal((await looked(w, readCalculation, { calculation: id })).status, "agrees");
      await declared(110, "2025-04-03");
      later(w, 61);
      await fireOnce(w);
      assert.equal((await looked(w, readCalculation, { calculation: id })).status, "stale");
      const feed = value(staleSince(w.analysis, w.ctx.ann, null, 10)).items;
      assert.deepEqual(
        feed.map((one) => one.calculation),
        [id],
      );
    },

  // canon:w8nq59 — A binding ties a rectangle of input cells to a source, and a range holding formulas cannot be bound
  // canon:4zqt8h — A workbook's grade facts: bound inputs by capture, unbound inputs as testimony, formula results undetermined
  // canon:w44jb0 — Lint reports the usual spreadsheet defects, changes nothing and blocks nothing
  "a label no formula reads is no input, and totals that do not cross-foot are linted": async (s) => {
    const w = await world(s);
    const labeled = await added(
      w,
      spreadsheet([{ name: "Model", rows: [[{ text: "Total" }, { formula: "1+1", cached: { number: "2" } }]] }]),
    );
    assert.deepEqual(
      (await looked(w, readWorkbook, { calculation: labeled })).grade.inputs.map((one) => one.name),
      ["formulas"],
    );
    const total = (formula: string, cached: string) => ({ formula, cached: { number: cached } });
    const footed = (grand: string) =>
      spreadsheet([
        {
          name: "Model",
          rows: [
            [{ number: "1" }, { number: "2" }, total("SUM(A1:B1)", "3")],
            [{ number: "3" }, { number: "4" }, total("SUM(A2:B2)", "7")],
            [total("SUM(A1:A2)", "4"), total("SUM(B1:B2)", "6"), total("SUM(C1:C2)", grand)],
          ],
        },
      ]);
    const lint = async (bytes: Uint8Array) =>
      (await looked(w, readWorkbook, { calculation: await added(w, bytes) })).lint
        .filter((one) => one.kind === "totals_not_cross_footed")
        .map((one) => one.cell);
    assert.deepEqual(await lint(footed("10")), []);
    assert.deepEqual(await lint(footed("11")), ["C3"]);
  },

  // canon:4zqt8h — A workbook's grade facts: bound inputs by capture, unbound inputs as testimony, formula results undetermined
  // canon:w44jb0 — Lint reports the usual spreadsheet defects, changes nothing and blocks nothing
  "a constant read through whole columns or rows is an unbound input, and only one a formula reads is linted as hidden":
    async (s) => {
      const w = await world(s);
      const read = async (formula: string) => {
        const bytes = spreadsheet([
          { name: "Model", rows: [[null, { formula, cached: { number: "5" } }], [{ number: "5.0000000000" }]] },
        ]);
        const { grade, lint } = await looked(w, readWorkbook, { calculation: await added(w, secondHidden(bytes)) });
        return [grade.inputs.map((one) => one.name), lint.map((one) => [one.kind, one.cell])];
      };
      const input = [["unbound", "formulas"], [["hidden_input", "A2"]]];
      assert.deepEqual(await read("SUM(A:A)"), input);
      assert.deepEqual(await read("SUM($2:$3)"), input);
      assert.deepEqual(await read("SUM(C:C)"), [["formulas"], []]);
    },

  // canon:h1yv81 — A table over its size bound is refused, naming its size and the bound
  "a workbook over its bound of cells is refused": async (s) => {
    const w = await world(s);
    const rows = Array.from({ length: 250_001 }, () => [{ number: "1" }]);
    const refused = await act(w, addWorkbook, {
      capture: capture(w, spreadsheet([{ name: "Big", rows }])),
      question: "q",
      period: YEAR,
      focus: null,
    });
    refusedWith(refused, "workbook_over");
  },

  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "the mark of a calculation moves with a method note, a check, a binding and an input that reads otherwise, and with nothing else":
    async (s) => {
      const w = await world(s, { sheets: worker({ B1: "300", B2: "105", B4: "1" }) });
      const id = await added(w);
      const marks = [standingMark(w.analysis, id)];
      const moved = async (done: Promise<unknown>) => {
        await done;
        const mark = standingMark(w.analysis, id);
        const isNew = !marks.includes(mark);
        marks.push(mark);
        return isNew;
      };
      const pass = async () => {
        later(w, 61);
        await fireOnce(w);
      };
      const vintage = {
        key: "fees",
        valid: { valid: { from: "2025-01-01", to: "2025-12-31", precision: "day", zone: "America/Halifax" } },
      };
      const declared = async (fees: number, on: string) => {
        const csv = `line,amount\r\nfees,${fees}\r\nfines,200\r\n`;
        const columns = [column("line"), column("amount", "number")];
        return value(await table(w, csv, columns, { vintage, capture: await issued(w, csv, on) })).written;
      };
      const { key } = await declared(100, "2025-03-03");
      const tied = { calculation: id, sheet: "Model", range: "A1:A2", source: { table: key, range: "B2:B3" } };
      const lint = { calculation: id, kind: "error_value", sheet: "Model", cell: "B3", note: "left on purpose" };
      const method = { calculation: id, purpose: "p", sources: "s", steps: "t", limitations: "l" };
      const check = { calculation: id, outcome: "agrees", note: null };
      assert.ok(await moved(wrote(w, recordMethodNote, method)));
      assert.ok(await moved(wrote(w, recordSecondCheck, check, w.ctx.ada)));
      assert.ok(await moved(wrote(w, recomputeWorkbook, { calculation: id })));
      const bound = await wrote(w, bindWorkbookInput, tied);
      assert.ok(await moved(Promise.resolve()));
      // Withdrawn, no binding stands, as at first, and the mark is another all the same.
      assert.ok(
        await moved(wrote(w, unbindWorkbookInput, { calculation: id, binding: bound.id, reason: "wrong rows" })),
      );
      assert.ok(await moved(wrote(w, bindWorkbookInput, tied)));
      assert.ok(!(await moved(wrote(w, noteLint, lint))));
      const other = await added(w, spreadsheet([{ name: "Model", rows: [[{ number: "1" }]] }]));
      assert.ok(!(await moved(wrote(w, recordMethodNote, { ...method, calculation: other }))));
      assert.ok(!(await moved(pass())));
      await declared(110, "2025-04-03");
      assert.ok(await moved(pass()));
      assert.ok(!(await moved(pass())));
      assert.equal(standingMark(w.analysis, "CALC-2026-none" as never), null);
    },
});
