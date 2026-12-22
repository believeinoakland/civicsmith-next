// Declaring tables from captures, reading them, and which version is valid on a date; and the start's registrations.
import assert from "node:assert/strict";
import { boundOf } from "@civicsmith/found-runtime-limits";
import { sha256 } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import { declareTable, readTable, registerHypothesisTest, type Table, tableValidOn } from "../../contract.ts";
import {
  act,
  capture,
  column,
  type HeldCapture,
  looked,
  PROJECT_A,
  refusedWith,
  spreadsheet,
  table,
  value,
  world,
  wrote,
} from "./support.ts";

const CSV = 'name,amount,paid\r\nAcme,"1,200.50",2025-01-03\r\nBolt,,2025-02-30\r\nCove,1.234,2025-03-01\r\n';
const COLUMNS = [column("name"), column("amount", "number"), column("paid", "date")];

const vintage = (key: string, from: string | null, to: string | null) => ({
  key,
  valid: { valid: { from, to, precision: "day", zone: "America/Halifax" } },
});

export const Cases = casesObject({
  // canon:w57fr8 — A table is held as canonical bytes with its schema and declared header, identified by their fingerprint
  // canon:cf3tg4 — An empty cell keeps its column, and each row keeps the row number its sheet gave it
  // canon:s1s8ce — A value that does not parse as its column's declared type is undetermined, never coerced
  // canon:xn3q5q — A figure two locales would read differently, with no locale stated, is undetermined
  "a table read to its end keeps its rows, empty cells and row numbers, and lists what does not parse as undetermined":
    async (s) => {
      const w = await world(s);
      const held = value(await table(w, CSV, COLUMNS)).written;
      assert.equal(held.rows, 3);
      assert.deepEqual(held.header, ["name", "amount", "paid"]);
      assert.deepEqual(held.undetermined, {
        count: 2,
        listed: [
          { row: 3, column: "paid", why: "type_mismatch" },
          { row: 4, column: "amount", why: "locale_ambiguous" },
        ],
      });
      const read = await looked(w, readTable, { table: held.key, after: null, limit: 10 });
      assert.deepEqual(read.rows.items, [
        { row: 2, cells: ["Acme", "1,200.50", "2025-01-03"] },
        { row: 3, cells: ["Bolt", null, "2025-02-30"] },
        { row: 4, cells: ["Cove", "1.234", "2025-03-01"] },
      ]);
      assert.deepEqual(
        [held.by, held.extent, held.focus, held.vintage, held.supersededBy],
        ["ann", { whole: "file" }, null, null, null],
      );
    },

  // canon:w57fr8 — A table is held as canonical bytes with its schema and declared header, identified by their fingerprint
  "the same table read from another delimiter has one fingerprint, and declaring it again answers the table held":
    async (s) => {
      const w = await world(s);
      const address = capture(w, CSV);
      const given = {
        capture: address,
        extent: { whole: "file" },
        columns: COLUMNS,
        header: ["name", "amount", "paid"],
        vintage: null,
        focus: null,
      };
      const first = await wrote(w, declareTable, given);
      const semicolons = "name;amount;paid\nAcme;1,200.50;2025-01-03\nBolt;;2025-02-30\nCove;1.234;2025-03-01\n";
      const second = value(await table(w, semicolons, COLUMNS)).written;
      assert.equal(second.key, first.key);
      assert.notEqual(second.capture, first.capture);
      assert.deepEqual(await wrote(w, declareTable, given), first);
      const typed = value(await table(w, CSV, [column("name"), column("amount"), column("paid")])).written;
      assert.notEqual(typed.key, first.key);
    },

  // canon:sma7zs — A table is declared by a member from a captured source, never by a machine
  // canon:9rdt90 — A source that cannot be read to its end is refused, and a short table is never made
  // canon:ygwm1a — A join runs only through an identifier space or a captured crosswalk, never on a name alone
  // canon:xt1he5 — A percentage is never an amount, and a currency mark in a cell wins over its column's
  "declaring a table refuses what is not a member's act, a capture unseen, a schema that does not fit, and a short read":
    async (s) => {
      const w = await world(s);
      const base = {
        capture: capture(w, CSV),
        extent: { whole: "file" },
        columns: COLUMNS,
        header: ["name", "amount", "paid"],
        vintage: null,
        focus: null,
      };
      refusedWith(await act(w, declareTable, base, w.ctx.sessionless), "not_a_member");
      refusedWith(await act(w, declareTable, base, w.ctx.assistant), "assistant_fenced");
      refusedWith(await act(w, declareTable, { ...base, extent: { whole: "pdf" } }), "arguments_malformed");
      refusedWith(await act(w, declareTable, { ...base, capture: sha256("none") }), "capture_unknown");
      const hidden = capture(w, CSV, true);
      refusedWith(await act(w, declareTable, { ...base, capture: hidden }, w.ctx.bo), "capture_unknown");
      refusedWith(await act(w, declareTable, { ...base, header: ["name", "amount", "when"] }), "schema_refused");
      refusedWith(await act(w, declareTable, { ...base, header: ["name", "name", "paid"] }), "schema_refused");
      refusedWith(
        await act(w, declareTable, { ...base, columns: [column("name"), column("amount", "money"), column("paid")] }),
        "vocabulary_unknown",
      );
      const roles = (one: Record<string, unknown>, two: Record<string, unknown>) => ({
        ...base,
        columns: [column("name", "string", one), column("amount", "number", two), column("paid", "date")],
      });
      refusedWith(await act(w, declareTable, roles({ role: "payer" }, {})), "schema_refused");
      refusedWith(
        await act(w, declareTable, roles({ role: "payer", resolves: { space: "vendor" } }, { role: "payer" })),
        "schema_refused",
      );
      refusedWith(await act(w, declareTable, roles({}, { role: "amount", unit: "percent" })), "schema_refused");
      refusedWith(await act(w, declareTable, roles({ role: "crosswalk_from" }, {})), "schema_refused");
      refusedWith(
        await act(w, declareTable, { ...base, capture: capture(w, "a,b,c,d\r\n1,2,3,4\r\n") }),
        "schema_refused",
      );
      refusedWith(await act(w, declareTable, { ...base, vintage: { key: "x", valid: "always" } }), "date_malformed");
      refusedWith(await act(w, declareTable, { ...base, focus: PROJECT_A }, w.ctx.bo), "focus_refused");
      refusedWith(
        await act(w, declareTable, { ...base, capture: capture(w, 'name,amount,paid\r\nx,"open,1\r\ny,2,3\r\n') }),
        "port_refused",
      );
      refusedWith(await act(w, declareTable, { ...base, capture: capture(w, "name amount paid\r\n") }), "port_refused");
      refusedWith(await act(w, declareTable, { ...base, extent: { sheet: "Sheet1", range: null } }), "port_refused");
      const untested = await world(s, { hypothesisTest: false });
      refusedWith(
        await act(untested, declareTable, { ...base, capture: capture(untested, CSV) }),
        "hypotheses_unreadable",
      );
    },

  // canon:h1yv81 — A table over its size bound is refused, naming its size and the bound
  "a table over its bound of cells is refused, naming its size and the bound": async (s) => {
    const w = await world(s);
    const names = Array.from({ length: 1000 }, (_, i) => `c${i}`);
    const row = names.map(() => "1").join(",");
    const csv = `${names.join(",")}\n${Array.from({ length: 1001 }, () => row).join("\n")}\n`;
    const refused = await table(
      w,
      csv,
      names.map((name) => column(name)),
    );
    refusedWith(refused, "table_over");
  },

  // canon:h1yv81 — A table over its size bound is refused, naming its size and the bound
  "a capture over the bytes a table may hold is refused as over, and never as unknown": async (s) => {
    const w = await world(s);
    const address = capture(w, CSV);
    const size = boundOf("table", "bytes") + 1;
    w.fakes.captures.set(address, { ...(w.fakes.captures.get(address) as HeldCapture), size });
    refusedWith(await table(w, CSV, COLUMNS, { capture: address }), "table_over");
  },

  // canon:cf3tg4 — An empty cell keeps its column, and each row keeps the row number its sheet gave it
  "a sheet's range reads its typed cells as written, a boolean in its canonical lower case": async (s) => {
    const w = await world(s);
    const bytes = spreadsheet([
      {
        name: "Ledger",
        rows: [
          [{ text: "vendor" }, { text: "paid" }],
          [{ text: "Acme" }, { boolean: true }],
          [null, null],
          [{ text: "Bolt" }, { boolean: false }],
        ],
      },
    ]);
    const held = await wrote(w, declareTable, {
      capture: capture(w, bytes),
      extent: { sheet: "Ledger", range: null },
      columns: [column("vendor"), column("paid", "boolean")],
      header: ["vendor", "paid"],
      vintage: null,
      focus: PROJECT_A,
    });
    const read = await looked(w, readTable, { table: held.key, after: null, limit: 10 });
    assert.deepEqual(read.rows.items, [
      { row: 2, cells: ["Acme", "true"] },
      { row: 4, cells: ["Bolt", "false"] },
    ]);
    assert.equal(held.focus, PROJECT_A);
    w.fakes.discoverable.add(PROJECT_A);
    assert.equal((await looked(w, readTable, { table: held.key, after: null, limit: 1 }, w.ctx.bo)).table.focus, null);
  },

  "a table's rows are read a page at a time, and a hidden table reads as unknown": async (s) => {
    const w = await world(s);
    const held = value(await table(w, CSV, COLUMNS)).written;
    const first = await looked(w, readTable, { table: held.key, after: null, limit: 2 });
    assert.deepEqual(
      first.rows.items.map((one) => one.row),
      [2, 3],
    );
    const second = await looked(w, readTable, { table: held.key, after: first.rows.next, limit: 2 });
    assert.deepEqual([second.rows.items.map((one) => one.row), second.rows.next], [[4], null]);
    refusedWith(await act(w, readTable, { table: held.key, after: "x", limit: 2 }), "position_malformed");
    refusedWith(await act(w, readTable, { table: held.key, after: null, limit: 501 }), "arguments_malformed");
    refusedWith(await act(w, readTable, { table: sha256("none"), after: null, limit: 2 }), "table_unknown");
    const hidden = await wrote(w, declareTable, {
      capture: capture(w, CSV.replace("Acme", "Arch"), true),
      extent: { whole: "export" },
      columns: COLUMNS,
      header: ["name", "amount", "paid"],
      vintage: null,
      focus: null,
    });
    refusedWith(await act(w, readTable, { table: hidden.key, after: null, limit: 2 }, w.ctx.bo), "table_unknown");
  },

  // canon:b1yzkc — Asked for the table valid on a date, the answer is that vintage or undetermined, never the latest by default
  "the table valid on a date is the vintage that settles it, or undetermined with why, never the latest": async (s) => {
    const w = await world(s);
    const declared = async (csv: string, v: unknown): Promise<Table> =>
      value(await table(w, csv, COLUMNS, { vintage: v })).written;
    const y24 = await declared(CSV, vintage("roster", "2024-01-01", "2024-12-31"));
    const y25 = await declared(CSV.replace("Acme", "Acne"), vintage("roster", "2025-01-01", "2025-12-31"));
    assert.deepEqual(await looked(w, tableValidOn, { vintage: "roster", at: "2024-06-01" }), { table: y24.key });
    assert.deepEqual(await looked(w, tableValidOn, { vintage: "roster", at: "2025-06-01" }), { table: y25.key });
    const none = await looked(w, tableValidOn, { vintage: "roster", at: "2026-06-01" });
    assert.deepEqual(none, { undetermined: "none_settles", tables: [y24.key, y25.key].sort() });
    await declared(CSV.replace("Bolt", "Boat"), vintage("roster", "2025-06-01", "2026-12-31"));
    assert.equal(
      ((await looked(w, tableValidOn, { vintage: "roster", at: "2025-07-01" })) as { undetermined?: string })
        .undetermined,
      "several_settle",
    );
    await declared(CSV.replace("Cove", "Cave"), vintage("roster", "2027-01-01", null));
    assert.equal(
      ((await looked(w, tableValidOn, { vintage: "roster", at: "2028-01-01" })) as { undetermined?: string })
        .undetermined,
      "vintage_open",
    );
    refusedWith(await act(w, tableValidOn, { vintage: "roster", at: "June" }), "date_malformed");
  },

  "a declaration of the same vintage and period supersedes the version held": async (s) => {
    const w = await world(s);
    const v = vintage("budget", "2025-01-01", "2025-12-31");
    const first = value(await table(w, CSV, COLUMNS, { vintage: v })).written;
    const second = value(await table(w, CSV.replace("Acme", "Acne"), COLUMNS, { vintage: v })).written;
    const read = await looked(w, readTable, { table: first.key, after: null, limit: 1 });
    assert.equal(read.table.supersededBy, second.key);
  },

  // canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
  "the same bytes declared from a public capture are seen through it, and a hidden capture of them is never told":
    async (s) => {
      const w = await world(s);
      const given = (address: string, over: Record<string, unknown> = {}) => ({
        capture: address,
        extent: { whole: "file" },
        columns: COLUMNS,
        header: ["name", "amount", "paid"],
        vintage: null,
        focus: null,
        ...over,
      });
      const hidden = capture(w, CSV, true);
      const ann = await wrote(w, declareTable, given(hidden, { focus: PROJECT_A }));
      const open = capture(w, CSV);
      const v = vintage("ledger", "2025-01-01", "2025-12-31");
      const bo = await wrote(w, declareTable, given(open, { vintage: v }), w.ctx.bo);
      assert.equal(bo.key, ann.key);
      assert.deepEqual([bo.capture, bo.by, bo.focus, bo.vintage], [open, "bo", null, v]);
      const read = await looked(w, readTable, { table: ann.key, after: null, limit: 10 }, w.ctx.bo);
      assert.deepEqual([read.table.capture, read.table.by, read.rows.items.length], [open, "bo", 3]);
      assert.deepEqual(await looked(w, tableValidOn, { vintage: "ledger", at: "2025-06-01" }, w.ctx.bo), {
        table: ann.key,
      });
      const own = await looked(w, readTable, { table: ann.key, after: null, limit: 10 });
      assert.deepEqual([own.table.capture, own.table.focus, own.rows.items], [hidden, PROJECT_A, read.rows.items]);
    },

  // canon:xn3q5q — A figure two locales would read differently, with no locale stated, is undetermined
  "a column's stated locale reads its figures, a decimal comma held in canonical form": async (s) => {
    const w = await world(s);
    const csv = 'name,amount\r\nAcme,"1.234,5"\r\nBolt,"2,5"\r\nCove,1.234\r\n';
    const declared = async (locale: string | null) =>
      table(w, csv, [column("name"), column("amount", "number", { locale })]);
    const none = value(await declared(null)).written;
    assert.deepEqual(
      none.undetermined.listed.map((one) => [one.row, one.why]),
      [
        [2, "type_mismatch"],
        [3, "type_mismatch"],
        [4, "locale_ambiguous"],
      ],
    );
    const comma = value(await declared("decimal_comma")).written;
    assert.equal(comma.undetermined.count, 0);
    const read = await looked(w, readTable, { table: comma.key, after: null, limit: 10 });
    assert.deepEqual(
      read.rows.items.map((one) => one.cells[1]),
      ["1,234.5", "2.5", "1,234"],
    );
    const point = value(await declared("decimal_point")).written;
    assert.deepEqual(
      point.undetermined.listed.map((one) => [one.row, one.why]),
      [
        [2, "type_mismatch"],
        [3, "type_mismatch"],
      ],
    );
    refusedWith(await declared("decimal_dot"), "vocabulary_unknown");
  },

  "the hypothesis test fills once, before analysis serves its first call": async (s) => {
    const w = await world(s);
    refusedWith(
      registerHypothesisTest(w.analysis, () => false),
      "slot_closed",
    );
    let fresh: ReturnType<typeof registerHypothesisTest> | null = null;
    await world(s, {
      hypothesisTest: false,
      before: (analysis) => {
        fresh = registerHypothesisTest(analysis, () => false);
      },
    });
    assert.deepEqual(fresh, { ok: true, value: true });
  },
});
