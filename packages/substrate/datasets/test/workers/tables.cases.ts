// Declaring tables from captures, reading them, and which version is valid on a date; and the start's registrations.
import assert from "node:assert/strict";
import { boundOf } from "@civicsmith/found-runtime-limits";
import { sha256 } from "@civicsmith/kernel-grammar";
import { bindPackage, declareTable as declareStored, openStore, parseStoreName } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  DATASETS_PACKAGE,
  declareTable,
  readDraw,
  readTable,
  recordDraw,
  registerHypothesisTest,
  stateTableData,
  type Table,
  type TableTaking,
  tableSources,
  tablesHeld,
  tableValidOn,
  tableWhole,
  takeUpTable,
} from "../../contract.ts";
import {
  act,
  capture,
  captured,
  column,
  day,
  type HeldCapture,
  issued,
  issuedOn,
  later,
  looked,
  PROJECT_A,
  page,
  portEllery,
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

const PHONE = "[telephone number left out]";
const ADDRESS = "[street address left out]";

/** Every row that this package's tables hold, as text. */
const everyRow = ({ storage: { sql } }: DurableObjectState): string =>
  sql
    .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%datasets%'")
    .toArray()
    .map(({ name }) => JSON.stringify(sql.exec(`SELECT * FROM "${name}"`).toArray()))
    .join("\n");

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
      // A vintage is the same whatever order its parts are sent in.
      const dated = vintage("ledger", "2025-01-01", "2025-12-31");
      const { from, to, precision, zone } = dated.valid.valid;
      const held = await wrote(w, declareTable, { ...given, vintage: dated });
      const turned = { valid: { valid: { zone, precision, to, from } }, key: "ledger" };
      await wrote(w, declareTable, { ...given, vintage: turned }, w.ctx.bo);
      assert.equal((await wrote(w, declareTable, { ...given, vintage: turned }, w.ctx.bo)).by, held.by);
      const typed = value(await table(w, CSV, [column("name"), column("amount"), column("paid")])).written;
      assert.notEqual(typed.key, first.key);
      // The same cells at other rows of a sheet are another table, each read by the numbers its own sheet gave.
      const lower = value(await table(w, CSV.replace("\r\n", "\r\n\r\n"), COLUMNS)).written;
      const numbers = async (key: string) =>
        (await looked(w, readTable, { table: key, after: null, limit: 9 })).rows.items.map((one) => one.row);
      assert.deepEqual(
        [await numbers(first.key), await numbers(lower.key)],
        [
          [2, 3, 4],
          [3, 4, 5],
        ],
      );
    },

  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
  // canon:w57fr8 — A table is held as canonical bytes with its schema and declared header, identified by their fingerprint
  "a telephone number and a home address are left out of a table before it is keyed, and a number given as one stays":
    async (s) => {
      const w = await world(s);
      const payroll = [
        ["name", "home address", "cell phone", "note", "pay"],
        ["Ada Park", "12 Oak Street", "510-555-0123", "Call (510) 555-0147 after five", "5105550123"],
        ["Ben Cole", "", "", "On leave", "510-555-0188"],
      ];
      const columns = [
        ...["name", "home address", "cell phone", "note"].map((name) => column(name)),
        column("pay", "number"),
      ];
      const csv = (mark: string) => payroll.map((row) => `${row.join(mark)}\r\n`).join("");
      const held = value(await table(w, csv(","), columns)).written;
      assert.equal(value(await table(w, csv(";"), columns)).written.key, held.key);
      const rows = async (key: string) =>
        (await looked(w, readTable, { table: key, after: null, limit: 9 })).rows.items.map((one) => one.cells);
      assert.deepEqual(await rows(held.key), [
        ["Ada Park", ADDRESS, PHONE, `Call ${PHONE} after five`, "5105550123"],
        ["Ben Cole", null, null, "On leave", PHONE],
      ]);
      assert.deepEqual(held.leftOut, {
        cells: ["home address", "cell phone", "note", "pay"].map((column) => ({ column, count: 1 })),
        streetsSought: true,
      });
      assert.equal(held.undetermined.count, 0);
      const budget = value(
        await table(w, "line,Telephone\r\nCity Hall,1200.50\r\nLibrary,800\r\n", [
          column("line"),
          column("Telephone", "number"),
        ]),
      ).written;
      assert.deepEqual(await rows(budget.key), [
        ["City Hall", "1200.50"],
        ["Library", "800"],
      ]);
      assert.deepEqual(budget.leftOut?.cells, []);
      // A cell that names its value's kind, and one that says how a request came in.
      const kinds = value(
        await table(
          w,
          "Name,Kind,Value,Source,Request\r\nCy Diaz,Home phone,5550142,Phone,5550143\r\nCy Diaz,Permit,5550144,Mail,7\r\n",
          ["Name", "Kind", "Value", "Source", "Request"].map((name) => column(name)),
        ),
      ).written;
      assert.deepEqual(await rows(kinds.key), [
        ["Cy Diaz", "Home phone", PHONE, "Phone", "5550143"],
        ["Cy Diaz", "Permit", "5550144", "Mail", "7"],
      ]);
      // A number to call, in whatever form a workbook writes it; and a mark that the file came with.
      const calls = spreadsheet([
        { name: "Calls", rows: [[{ text: "phone" }], [{ number: "5.105550123E9" }], [{ text: PHONE }]] },
      ]);
      const extent = { sheet: "Calls", range: null };
      const called = value(
        await table(w, "", [column("phone", "number")], { capture: capture(w, calls), extent }),
      ).written;
      assert.deepEqual(await rows(called.key), [[PHONE], [PHONE]]);
      assert.deepEqual([called.leftOut?.cells, called.undetermined.count], [[{ column: "phone", count: 2 }], 0]);
      const all = everyRow(s);
      assert.ok(all.includes("Ada Park"));
      for (const one of ["Oak", "555-0", "0147"]) assert.ok(!all.includes(one), one);
    },

  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
  "a sheet named by a telephone number is held under what is left of its name, and is found again in the file": async (
    s,
  ) => {
    const w = await world(s);
    const sheet = (name: string, who: string) => ({ name, rows: [[{ text: "name" }], [{ text: who }]] });
    const of = capture(w, spreadsheet([sheet("Lee 510-555-0123", "Ada Park"), sheet("Lee 510-555-0147", "Ben Cole")]));
    const from = (named: string) =>
      table(w, "", [column("name")], { capture: of, extent: { sheet: named, range: "A1:A2" } });
    const held = value(await from("Lee 510-555-0147")).written;
    const shown = { sheet: `Lee ${PHONE}`, range: "A1:A2" };
    assert.deepEqual(held.extent, shown);
    const typed = value(
      await takeUpTable(w.datasets, w.ctx.ann, {
        makes: { types: { table: held.key, columns: [column("name", "number")] } },
        open: () => null,
        mark: () => ({ ok: true, value: true }),
      }),
    ).made;
    const read = await looked(w, readTable, { table: typed, after: null, limit: 9 });
    assert.deepEqual([read.table.extent, read.rows.items[0]?.cells], [shown, ["Ben Cole"]]);
    refusedWith(await from(shown.sheet), "port_refused", "two sheets are held under it");
    assert.equal(tableSources(w.datasets)(w.ctx.ann, held.key)[0]?.passage.extent.kind, "document");
    assert.ok(!everyRow(s).includes("555-01"));
    const alone = capture(w, spreadsheet([sheet("Notes", "Cy Diaz"), sheet("510-555-0123", "Ada Park")]));
    const again = value(
      await table(w, "", [column("name")], { capture: alone, extent: { sheet: PHONE, range: null } }),
    ).written;
    assert.equal(
      (await looked(w, readTable, { table: again.key, after: null, limit: 9 })).rows.items[0]?.cells[0],
      "Ada Park",
    );
  },

  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
  "a heading that holds a telephone number is held under what is left of it, and names its column as before": async (
    s,
  ) => {
    const w = await world(s);
    const [pat, lee] = ["510-555-0123", "510-555-0147"];
    const csv = `${pat},${lee},Visits\r\nAda Park,Ben Cole,3\r\n`;
    const given = { capture: capture(w, csv) };
    const held = value(await table(w, csv, [column(pat), column(lee), column("Visits")], given)).written;
    const names = [`${PHONE} (1)`, `${PHONE} (2)`, "Visits"];
    assert.deepEqual([held.header, held.columns.map(({ name }) => name)], [names, names]);
    const columns = [column(`${PHONE} (1)`), column(`${PHONE} (2)`), column("Visits", "number")];
    const { made } = value(
      await takeUpTable(w.datasets, w.ctx.ann, {
        makes: { types: { table: held.key, columns } },
        open: () => null,
        mark: () => ({ ok: true, value: true }),
      }),
    );
    // The file's own heading row is no row, and a mark in a heading names no column of numbers.
    for (const key of [held.key, made])
      assert.deepEqual((await looked(w, readTable, { table: key, after: null, limit: 9 })).rows.items, [
        { row: 2, cells: ["Ada Park", "Ben Cole", "3"] },
      ]);
    assert.ok(!everyRow(s).includes("555-01"));
    const office = column(pat, "string", { contacts: "not_personal" });
    const kept = value(await table(w, csv, [office, column(lee), column("Visits")], given)).written;
    assert.deepEqual(kept.header, [pat, PHONE, "Visits"]);
  },

  // canon:h6t7f0 — Every change to a package's tables ships with its migration
  "a table declared before what was left out was told is kept, and doesn't say": async (s) => {
    const randomness = { fill: (bytes: Uint8Array) => crypto.getRandomValues(bytes) };
    const store = value(openStore(s.storage, value(parseStoreName("ellery-team")), { now: () => 0 }, randomness));
    // Every table as its first step made it, its key of the columns it then had.
    const tables = DATASETS_PACKAGE.tables.map((one) => {
      const key = one.name === "table_row" ? ["data_table", "seq"] : one.key;
      return value(declareStored({ ...one, key, migrations: one.migrations.slice(0, 1) } as never));
    });
    value(bindPackage(store, { ...DATASETS_PACKAGE, tables }));
    const { sql } = s.storage;
    const name = String(
      sql.exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%datasets%data_table'").one().name,
    );
    const columns = sql
      .exec(`SELECT name FROM pragma_table_info('${name}') WHERE "notnull" = 1`)
      .toArray()
      .map((one) => String(one.name));
    assert.ok(!columns.includes("left_out"));
    sql.exec(`INSERT INTO "${name}" (${columns.join(", ")}) VALUES (${columns.map(() => "'x'").join(", ")})`);
    await world(s);
    assert.deepEqual(sql.exec(`SELECT key, left_out FROM "${name}"`).toArray(), [{ key: "x", left_out: null }]);
  },

  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
  "a table read while no street could be told says that they were looked for once it is read again and they were":
    async (s) => {
      const {
        language: _,
        language_words: __,
        ...wordless
      } = portEllery() as ReturnType<typeof portEllery> & Record<"language" | "language_words", unknown>;
      const csv = "site\r\nDepot\r\n";
      const read = async (profile: () => ReturnType<typeof portEllery>) => {
        const w = await world(s, { profile });
        const { key, leftOut } = value(await table(w, csv, [column("site")])).written;
        return { key, leftOut };
      };
      const first = await read(() => wordless as ReturnType<typeof portEllery>);
      assert.deepEqual(first.leftOut, { cells: [], streetsSought: false });
      assert.deepEqual(await read(portEllery), { key: first.key, leftOut: { cells: [], streetsSought: true } });
    },

  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
  "a column whose addresses a member says are nobody's home keeps them, however it is read again": async (s) => {
    const w = await world(s);
    const csv = "site,address\r\nDepot,40 Mill Road\r\n";
    const given = {
      capture: capture(w, csv),
      vintage: vintage("sites", "2025-01-01", "2025-12-31"),
    };
    const cells = async (key: string) => (await looked(w, readTable, { table: key, after: null, limit: 9 })).rows.items;
    const cut = value(await table(w, csv, [column("site"), column("address")], given)).written;
    assert.deepEqual(await cells(cut.key), [{ row: 2, cells: ["Depot", ADDRESS] }]);
    const kept = value(
      await table(w, csv, [column("site"), column("address", "string", { contacts: "not_personal" })], given),
    ).written;
    assert.deepEqual(await cells(kept.key), [{ row: 2, cells: ["Depot", "40 Mill Road"] }]);
    assert.deepEqual([kept.leftOut?.cells, kept.columns[1]?.contacts], [[], "not_personal"]);
    const { table: earlier } = await looked(w, readTable, { table: cut.key, after: null, limit: 1 });
    assert.equal(earlier.supersededBy, kept.key);
    const typed = await takeUpTable(w.datasets, w.ctx.ann, {
      makes: { types: { table: kept.key, columns: [column("site"), column("address", "string", { unit: "place" })] } },
      open: () => null,
      mark: () => ({ ok: true, value: true }),
    });
    const { made } = value(typed);
    assert.notEqual(made, kept.key);
    assert.deepEqual(await cells(made), await cells(kept.key));
    refusedWith(
      await table(w, csv, [column("site"), column("address", "string", { contacts: "mine" })]),
      "schema_refused",
    );
  },

  "two members who declare one table at once hold it once, as whoever was first": async (s) => {
    const w = await world(s);
    const given = {
      capture: capture(w, CSV),
      extent: { whole: "file" },
      columns: COLUMNS,
      header: ["name", "amount", "paid"],
      vintage: null,
      focus: null,
    };
    const [ann, bo] = await Promise.all([wrote(w, declareTable, given), wrote(w, declareTable, given, w.ctx.bo)]);
    assert.deepEqual(bo, ann);
  },

  // canon:fahg3b — The assistant may propose a recipe, a table's types or structure, and explain lint; each is a proposal a member adopts
  // canon:fxd85v — Another package's handle may join a transaction open in the same scope
  "a proposed table is declared with the proposal's mark in one act or not at all, and judged again after every wait":
    async (s) => {
      const w = await world(s);
      const document = (address: string) => w.fakes.captures.get(address)?.document as string;
      const address = capture(w, CSV);
      const given = {
        capture: address,
        extent: { whole: "file" },
        columns: COLUMNS,
        header: ["name", "amount", "paid"],
        vintage: null,
        focus: PROJECT_A,
      };
      const marked: string[] = [];
      const take = (over: Partial<TableTaking<"decided">> = {}) =>
        takeUpTable(w.datasets, w.ctx.ann, {
          makes: { table: given },
          open: () => null,
          mark: (_, key) => {
            marked.push(key);
            return { ok: true, value: true };
          },
          ...over,
        });
      const held = async () =>
        (await looked(w, tablesHeld, { after: null, limit: 10 })).items.map((one) => [one.key, one.focus]);
      // Refused or thrown by the mark, nothing stands.
      refusedWith(await take({ mark: () => ({ ok: false, code: "decided" }) }), "decided");
      const failing = () => {
        throw new Error("the mark fails");
      };
      await assert.rejects(take({ mark: failing }), /the mark fails/);
      // Decided, or changed, during a wait: `open` is asked before anything and after each of the three.
      const after = (waits: number, act: () => "decided" | null) => {
        let asked = 0;
        return () => (asked++ === waits ? act() : null);
      };
      for (const waits of [0, 1, 2, 3]) refusedWith(await take({ open: after(waits, () => "decided") }), "decided");
      const meanwhile = (act: () => void) =>
        after(3, () => {
          act();
          return null;
        });
      refusedWith(
        await take({ open: meanwhile(() => w.fakes.notInUse.add(document(address))) }),
        "document_not_in_use",
      );
      w.fakes.notInUse.clear();
      const left = meanwhile(() => w.fakes.positions.set(`ann ${PROJECT_A}`, "uninvited"));
      refusedWith(await take({ open: left }), "focus_refused");
      w.fakes.positions.clear();
      assert.deepEqual([await held(), marked], [[], []]);

      const { made } = value(await take());
      assert.deepEqual([value(await take()).made, marked], [made, [made, made]], "one held already is marked too");
      const typed = await take({
        makes: { types: { table: made, columns: [column("name"), column("amount"), column("paid")] } },
      });
      const other = value(typed).made;
      assert.deepEqual(await held(), [
        [other, PROJECT_A],
        [made, PROJECT_A],
      ]);
      refusedWith(
        await take({ makes: { types: { table: sha256("none") as never, columns: COLUMNS } } }),
        "table_unknown",
      );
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
      assert.deepEqual(await act(w, declareTable, roles({}, { role: "amount", unit: "percent" })), {
        ok: false,
        code: "schema_refused",
        facts: [
          { name: "field", code: "column_unit", owner: DATASETS_PACKAGE.name },
          { name: "number", value: 2 },
        ],
      });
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
    const facts = [
      { name: "size", value: 1_001_000 },
      { name: "bound", value: boundOf("table", "cells") },
    ];
    assert.deepEqual(refused, { ok: false, code: "table_over", facts });
    refusedWith(await table(w, `a\r\n${"x".repeat(2_000_000)}\r\n`, [column("a")]), "table_over", "one row too long");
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

  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  "a table's rows are read a page at a time, a hidden table reads as unknown, and one kept inside the team is a member's":
    async (s) => {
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

      // The cells are the words of the file it was declared from: the assistant is told that they are kept, and given none.
      const { assistant, ann } = w.ctx;
      const list = { after: null, limit: 9 };
      const free = value(await table(w, CSV.replace("Acme", "Arbor"), COLUMNS)).written;
      const { key: draw } = await wrote(w, recordDraw, { set: held.key, n: 1, seed: "s", question: null, focus: null });
      const file = w.fakes.captures.get(held.capture as string)?.document as string;
      w.fakes.keptIn.set(file, () => true);
      refusedWith(await act(w, readTable, { table: held.key, ...list }, assistant), "not_a_session");
      const listed = async (ctx: typeof ann) => {
        const { items, membersOnly } = await looked(w, tablesHeld, list, ctx);
        return [items.map(({ key }) => key), membersOnly];
      };
      assert.deepEqual(await listed(assistant), [[free.key, hidden.key], true]);
      assert.deepEqual(await listed(ann), [[free.key, hidden.key, held.key], undefined]);
      const drew = async (ctx: typeof ann) => {
        const { things, membersOnly } = await looked(w, readDraw, { draw, ...list }, ctx);
        return [things.items.map(({ row }) => row !== null), membersOnly];
      };
      assert.deepEqual(
        [await drew(assistant), await drew(ann)],
        [
          [[false], true],
          [[true], undefined],
        ],
      );
      for (const ctx of [assistant, ann])
        assert.equal(value(tableWhole(w.datasets, ctx, held.key)).membersOnly, ctx === assistant ? true : undefined);
      assert.equal((await looked(w, readTable, { table: held.key, ...list })).rows.items.length, 3);

      // The words by which another document says how settled the table is are kept by themselves, and the table is given.
      const letter = captured(w);
      const standing = { standing: "final", words: "So it says", passage: page(letter) };
      const said = { standing, resolution: null, sourceDate: null };
      await wrote(w, stateTableData, { table: free.key, capture: free.capture, focus: null, said });
      w.fakes.keptIn.set(letter, () => true);
      const settled = async (ctx: typeof ann) => {
        const { table: read, rows } = await looked(w, readTable, { table: free.key, ...list }, ctx);
        const { said: by, ...told } = read.standing;
        assert.deepEqual([rows.items.length, by?.by], [3, "ann"]);
        return told;
      };
      const wordless = { standing: "final", words: null, passage: null, membersOnly: true };
      assert.deepEqual([await settled(assistant), await settled(ann)], [wordless, standing]);
      const whole = value(tableWhole(w.datasets, assistant, free.key));
      assert.deepEqual(
        [whole.membersOnly, whole.table.standing.standing, whole.rows().length],
        [undefined, "final", 3],
      );
      assert.deepEqual(await listed(assistant), [[free.key, hidden.key], true]);
    },

  // canon:b1yzkc — Asked for the table valid on a date, the answer is that vintage or undetermined, never the latest by default
  "the table valid on a date is the vintage that settles it, or undetermined with why, never the latest": async (s) => {
    const w = await world(s);
    const declared = async (csv: string, v: unknown): Promise<Table> =>
      value(await table(w, csv, COLUMNS, { vintage: v })).written;
    const y24 = await declared(CSV, vintage("roster", "2024-01-01", "2024-12-31"));
    const y25 = await declared(CSV.replace("Acme", "Acne"), vintage("roster", "2025-01-01", "2025-12-31"));
    assert.deepEqual(await looked(w, tableValidOn, { vintage: "roster", at: "2024-06-01" }), {
      table: y24.key,
      removed: [],
    });
    assert.deepEqual(await looked(w, tableValidOn, { vintage: "roster", at: "2025-06-01" }), {
      table: y25.key,
      removed: [],
    });
    const none = await looked(w, tableValidOn, { vintage: "roster", at: "2026-06-01" });
    assert.deepEqual(none, { undetermined: "none_settles", tables: [y24.key, y25.key].sort(), removed: [] });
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

  // canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
  "of two tables of one vintage and period the one whose source is later by its own date supersedes, whichever was declared first":
    async (s) => {
      const w = await world(s);
      const v = vintage("count", "2025-11-04", "2025-11-04");
      const declared = async (csv: string, address: string, columns = COLUMNS) =>
        value(await table(w, csv, columns, { vintage: v, capture: address })).written.key;
      const standing = async (key: string) => {
        const read = await looked(w, readTable, { table: key, after: null, limit: 1 });
        return [read.table.supersededBy, read.table.unordered];
      };
      const certified = await declared(CSV, await issued(w, CSV, "2025-12-02"));
      const night = CSV.replace("Acme", "Acne");
      const older = await declared(night, await issued(w, night, "2025-11-05"));
      assert.deepEqual(
        [await standing(certified), await standing(older)],
        [
          [null, null],
          [certified, null],
        ],
      );
      const amended = CSV.replace("Acme", "Arch");
      const address = await issued(w, amended, "2026-01-15");
      const latest = await declared(amended, address);
      assert.deepEqual(
        [await standing(certified), await standing(latest)],
        [
          [latest, null],
          [null, null],
        ],
      );
      // One whose document states no date stands beside the others, out of order, until a date is drawn from it.
      const undated = CSV.replace("Acme", "Apex");
      const held = capture(w, undated);
      const beside = await declared(undated, held);
      assert.deepEqual(
        [await standing(beside), await standing(latest)],
        [
          [null, latest],
          [null, beside],
        ],
      );
      await issuedOn(w, w.fakes.captures.get(held)?.document ?? "", "2025-11-20");
      assert.deepEqual(
        [await standing(beside), await standing(latest), await standing(older)],
        [
          [latest, null],
          [null, null],
          [latest, null],
        ],
      );
      // The same capture read again, a column's type corrected, takes the place of the first reading.
      const corrected = await declared(amended, address, [column("name"), column("amount", "number"), column("paid")]);
      assert.deepEqual(
        [await standing(latest), await standing(corrected)],
        [
          [corrected, null],
          [null, null],
        ],
      );
      // The oldest cells come again from the latest file of all: they stand, and no two supersede each other.
      const again = `\ufeff${night}`;
      assert.equal(await declared(again, await issued(w, again, "2026-02-20")), older);
      assert.deepEqual(
        [await standing(older), await standing(corrected)],
        [
          [null, null],
          [older, null],
        ],
      );
    },

  // canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
  // canon:afjdth — Each dataset starts with its natural resolution, that of the data in the captured document
  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
  "a table is declared with what its source says of its data, and what nobody says is undetermined, never final":
    async (s) => {
      const w = await world(s);
      const address = capture(w, CSV);
      const none = { standing: null, resolution: null, sourceDate: null };
      const passage = page(w.fakes.captures.get(address)?.document ?? "");
      const said = {
        standing: { standing: "preliminary", words: " Unofficial results ", passage },
        resolution: { whole: { start: "2025-01-01", end: "2025-03-31" } },
        sourceDate: { date: day("2025-04-02"), reason: "The clerk's covering letter" },
      };
      const held = value(await table(w, CSV, COLUMNS, { capture: address, said })).written;
      const by = { by: "ann", at: held.at };
      assert.deepEqual(
        [held.standing, held.resolution, held.sourceDate],
        [
          { standing: "preliminary", words: "Unofficial results", passage, said: by },
          { whole: { unit: "quarter", start: "2025-01-01", end: "2025-03-31" }, said: by },
          { ...said.sourceDate, said: by },
        ],
      );
      const silent = value(await table(w, CSV.replace("Acme", "Arch"), COLUMNS)).written;
      assert.deepEqual(
        [silent.standing, silent.resolution, silent.sourceDate],
        [{ standing: "undetermined", why: "not_stated", said: null }, { undetermined: "not_stated", said: null }, null],
      );
      // A column that holds each row's period tells the resolution, and one that holds each row's standing holds it alone.
      const periods = [column("of", "string", { role: "period" }), column("status", "string", { role: "standing" })];
      const byRow = async (first: string, second: string, columns = periods, over: object | null = null, at = w) => {
        const csv = `of,status\r\n${first},Final\r\n${second},Unofficial\r\n`;
        const { standing, resolution } = value(await table(at, csv, columns, { said: over })).written;
        return [standing, resolution];
      };
      const apart = { standing: "undetermined", why: "by_row", said: null };
      assert.deepEqual(await byRow("2025-01", "2025-02-01/2025-02-28"), [
        apart,
        { rows: { unit: "month" }, said: null },
      ]);
      assert.deepEqual(await byRow("2025-01", "2025"), [apart, { undetermined: "units_differ", said: null }]);
      assert.deepEqual(await byRow("2025-01", "2025-02~"), [apart, { undetermined: "cell_unread", said: null }]);
      // A cell that is undetermined as its column's type states no period, though it reads like one.
      const typed = [column("of", "date", { role: "period" }), periods[1] as (typeof periods)[number]];
      assert.deepEqual(await byRow("2025-01", "2025-02", typed), [apart, { undetermined: "cell_unread", said: null }]);
      const roster = [column("of", "string", { role: "roster_period" }), column("status")];
      assert.deepEqual((await byRow("2025-01", "2025-02", roster))[1], { rows: { unit: "month" }, said: null });
      // A member's word goes before the cells', which name no year as a fiscal one.
      const fiscal = { rows: { unit: "fiscal_year", body: "Port Ellery" } };
      const [, corrected] = await byRow("2024", "2025", periods, { ...none, resolution: fiscal });
      assert.deepEqual(corrected, { ...fiscal, said: by });
      // Where the jurisdiction doesn't say when a week begins, no unit is denied.
      const weeks = ["2025-01-06/2025-01-12", "2025-01-13/2025-01-19"] as const;
      const { week_start: _, ...unsaid } = portEllery() as ReturnType<typeof portEllery> & { week_start?: unknown };
      const bare = await world(s, { profile: () => unsaid as ReturnType<typeof portEllery> });
      assert.deepEqual((await byRow(...weeks, periods, null, bare))[1], { undetermined: "unit_unknown", said: null });
      // Declared again, the table held takes what the member says of it now.
      const settled = { ...none, standing: { ...said.standing, standing: "final" } };
      const again = value(await table(w, CSV, COLUMNS, { capture: address, said: settled })).written;
      assert.deepEqual(
        [again.key, again.standing.standing, again.resolution, again.sourceDate],
        [held.key, "final", held.resolution, held.sourceDate],
      );
      const inverted = { whole: { start: "2025-03-31", end: "2025-01-01" } };
      assert.deepEqual(await table(w, CSV, COLUMNS, { said: { ...none, resolution: inverted } }), {
        ok: false,
        code: "date_malformed",
        facts: [
          { name: "field", code: "whole_period", owner: DATASETS_PACKAGE.name },
          { name: "reason", code: "range_inverted", owner: "@civicsmith/found-civil-time" },
        ],
      });
      const quoting = (words: string) => ({ ...said, standing: { ...said.standing, words } });
      for (const [wrong, code] of [
        [{ ...said, standing: { ...said.standing, standing: "wrong" } }, "vocabulary_unknown"],
        [{ ...said, sourceDate: { ...said.sourceDate, reason: " " } }, "text_malformed"],
        [quoting("Call 510-555-0123"), "phone_in_text"],
        [quoting("Final, says 12 Oak Street"), "street_address_in_text"],
      ] as const)
        refusedWith(await table(w, CSV, COLUMNS, { said: wrong }), code);
      const later = { table: held.key, capture: address, focus: null, said: quoting("Call 510-555-0123") };
      assert.deepEqual(await act(w, stateTableData, later), {
        ok: false,
        code: "phone_in_text",
        facts: [{ name: "field", code: "words", owner: DATASETS_PACKAGE.name }],
      });
    },

  // canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
  "a date a member gives a source orders two tables, and gives way to a date the document states of itself": async (
    s,
  ) => {
    const w = await world(s);
    const v = vintage("count", "2025-11-04", "2025-11-04");
    const amended = CSV.replace("Acme", "Arch");
    const [undated, dated] = [capture(w, CSV), await issued(w, amended, "2025-12-02")];
    const one = value(await table(w, CSV, COLUMNS, { vintage: v, capture: undated })).written;
    const other = value(await table(w, amended, COLUMNS, { vintage: v, capture: dated })).written;
    assert.equal(other.unordered, one.key);
    const reason = "The clerk's covering letter";
    const given = (on: string) => ({
      table: one.key,
      capture: undated,
      focus: null,
      said: { standing: null, resolution: null, sourceDate: { date: day(on), reason } },
    });
    const earlier = await wrote(w, stateTableData, given("2025-11-05"));
    assert.deepEqual([earlier.supersededBy, earlier.unordered], [other.key, null]);
    const corrected = await wrote(w, stateTableData, given("2026-01-15"));
    assert.deepEqual([corrected.supersededBy, corrected.unordered], [null, null]);
    await issuedOn(w, w.fakes.captures.get(undated)?.document ?? "", "2025-11-20");
    const { table: read } = await looked(w, readTable, { table: one.key, after: null, limit: 1 });
    assert.deepEqual([read.supersededBy, read.sourceDate?.reason], [other.key, reason]);
  },

  // canon:sma7zs — A table is declared by a member from a captured source, never by a machine
  // canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "what a source says of a table's data is said later and corrected, the earlier kept for whoever may not see the later":
    async (s) => {
      const w = await world(s);
      const address = capture(w, CSV);
      const held = value(await table(w, CSV, COLUMNS, { capture: address })).written;
      const says = (standing: string, document: string) => ({
        standing: { standing, words: "As the clerk calls them", passage: page(document) },
        resolution: null,
        sourceDate: null,
      });
      const given = (said: unknown) => ({ table: held.key, capture: address, focus: null, said });
      const open = w.fakes.captures.get(address)?.document ?? "";
      const none = { standing: { standing: "undetermined" }, resolution: null, sourceDate: null };
      const untold = await wrote(w, stateTableData, given(none), w.ctx.bo);
      assert.equal(untold.standing.said?.by, "bo", "that it can't be told is said by whoever says it");
      const first = await wrote(w, stateTableData, given(says("partial", open)), w.ctx.bo);
      assert.deepEqual(
        [first.key, first.by, first.standing.standing, first.standing.said?.by],
        [held.key, "ann", "partial", "bo"],
      );
      const dated = { standing: null, resolution: { rows: { unit: "day" } }, sourceDate: null };
      later(w, 1);
      const hidden = captured(w, true);
      await wrote(w, stateTableData, given(says("final", hidden)));
      const { said } = (await wrote(w, stateTableData, given(dated))).resolution;
      const told = async (ctx: typeof w.ctx.ann) => {
        const { table: read } = await looked(w, readTable, { table: held.key, after: null, limit: 1 }, ctx);
        return [read.standing.standing, read.standing.said, read.resolution];
      };
      const rows = { rows: { unit: "day" }, said };
      assert.deepEqual(await told(w.ctx.ann), ["final", said, rows]);
      assert.deepEqual(await told(w.ctx.bo), ["partial", first.standing.said, rows]);
      // Saying again what is told already leaves it as whoever said it.
      later(w, 1);
      const again = await wrote(w, stateTableData, given(says("partial", open)), w.ctx.bo);
      assert.deepEqual(again.standing, first.standing);
      // The same place read again with other types is of the same data, and is told the same of it.
      const typed = await takeUpTable(w.datasets, w.ctx.ann, {
        makes: { types: { table: held.key, columns: [column("name"), column("amount"), column("paid")] } },
        open: () => null,
        mark: () => ({ ok: true, value: true }),
      });
      const reread = await looked(w, readTable, { table: value(typed).made, after: null, limit: 1 });
      assert.deepEqual([reread.table.standing.standing, reread.table.resolution], ["final", rows]);
      const back = await wrote(w, stateTableData, given(none));
      assert.deepEqual(back.standing, {
        standing: "undetermined",
        why: "not_stated",
        said: { by: "ann", at: back.standing.said?.at },
      });
      assert.deepEqual(await act(w, stateTableData, given(says("final", hidden)), w.ctx.bo), {
        ok: false,
        code: "passage_unknown",
        items: [hidden],
      });
      refusedWith(await act(w, stateTableData, given({ ...none, standing: null })), "arguments_malformed");
      refusedWith(await act(w, stateTableData, { ...given(none), capture: "0".repeat(64) }), "table_unknown");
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
        removed: [],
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

    // Each end of a range is read in the column's locale, and either may be what makes it undetermined.
    const ranges = async (locale: string | null) => {
      const read = value(
        await table(w, "amount\r\n1.500-2.000\r\n500-1.200\r\n0.125\r\n", [column("amount", "number", { locale })]),
      ).written;
      const { items } = (await looked(w, readTable, { table: read.key, after: null, limit: 10 })).rows;
      return [items.map((one) => one.cells[0]), read.undetermined.listed.map((one) => one.row)];
    };
    assert.deepEqual(await ranges("decimal_comma"), [["1,500-2,000", "500-1,200", "0,125"], [4]]);
    assert.deepEqual(await ranges(null), [
      ["1.500-2.000", "500-1.200", "0.125"],
      [2, 3],
    ]);
  },

  // canon:xn3q5q — A figure two locales would read differently, with no locale stated, is undetermined
  "a number that a workbook stores as one is held as that number whatever locale its column states": async (s) => {
    const w = await world(s);
    const rows = [
      [{ text: "amount" }],
      [{ number: "12.345" }],
      [{ number: "1234.5" }],
      [{ text: "1.234,5" }],
      [{ text: "1.234" }],
    ];
    const bytes = spreadsheet([{ name: "Ledger", rows }]);
    const held = async (locale: string | null) => {
      const read = await wrote(w, declareTable, {
        capture: capture(w, bytes),
        extent: { sheet: "Ledger", range: null },
        columns: [column("amount", "number", { locale })],
        header: ["amount"],
        vintage: null,
        focus: null,
      });
      const { items } = (await looked(w, readTable, { table: read.key, after: null, limit: 10 })).rows;
      return [items.map((one) => one.cells[0]), read.undetermined.listed.map((one) => one.row)];
    };
    assert.deepEqual(await held("decimal_comma"), [["12.3450", "1234.5", "1,234.5", "1,234"], []]);
    assert.deepEqual(await held(null), [
      ["12.3450", "1234.5", "1.234,5", "1.234"],
      [4, 5],
    ]);
  },

  "the hypothesis test fills once, before a call is served its first call": async (s) => {
    const w = await world(s);
    refusedWith(
      registerHypothesisTest(w.datasets, () => false),
      "slot_closed",
    );
    let fresh: ReturnType<typeof registerHypothesisTest> | null = null;
    await world(s, {
      hypothesisTest: false,
      before: (datasets) => {
        fresh = registerHypothesisTest(datasets, () => false);
      },
    });
    assert.deepEqual(fresh, { ok: true, value: true });
  },
});
