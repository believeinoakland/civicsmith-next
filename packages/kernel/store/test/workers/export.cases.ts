// The one reader of every declared table, for the package that exports the record.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  append,
  askHold,
  bindEveryScope,
  bindPackage,
  declareTable,
  type ExportClass,
  type ExportedRows,
  type Exporter,
  exportPurges,
  exportRows,
  exportTables,
  exportTombstones,
  exportWrites,
  expunge,
  nameExporter,
  type PackageStore,
  projectStore,
  purge,
  type Row,
  registerHoldCheck,
  run,
  type Scope,
  type Statement,
  type Store,
  sql,
  type TableDeclaration,
  transact,
} from "../../contract.ts";
import {
  actor,
  attribution,
  entriesTable,
  notesTable,
  pkg,
  refusedWith,
  STORE_NAME,
  storeOver,
  testClock,
  value,
} from "./support.ts";

const APP = pkg("app-log");

const classed = (name: string, exportClass: ExportClass, derivedFrom: readonly string[] = []): TableDeclaration =>
  value(declareTable({ ...notesTable(name), exportClass, derivedFrom }));

const made = (
  name: string,
  statement: (t: Parameters<TableDeclaration["migrations"][0]["statements"]>[0]) => Statement,
  key: readonly string[] = [],
) =>
  value(
    declareTable({
      name,
      mode: "mutable",
      key,
      purge: "clear",
      exportClass: "exported",
      bundleColumn: null,
      migrations: [{ step: 1, statements: (t) => [statement(t)] }],
    }),
  );

const bind = (store: Store, tables: readonly TableDeclaration[], scope: Exclude<Scope, "project"> = "corpus") =>
  value(bindPackage(store, { name: APP, scope, tables, idKinds: [], dependsOn: [] })) as PackageStore;

const write = (handle: PackageStore, statement: Statement) =>
  value(transact(handle, attribution(), (tx) => run(tx, statement)));

const exporterOf = (store: Store): Exporter => value(nameExporter(store, pkg("slice-export")));

/** Every page of a table from the start, each read again alone from its position to show it answers the same. */
function pagesOf(
  exporter: Exporter,
  table: string,
  limit: number,
  scope: Scope = "corpus",
  most = 100,
): readonly (readonly Row[])[] {
  const pages: (readonly Row[])[] = [];
  let after: string | null = null;
  do {
    const page: ExportedRows = value(exportRows(exporter, scope, APP, table, after, limit));
    assert.deepEqual(value(exportRows(exporter, scope, APP, table, after, limit)), page);
    pages.push(page.rows);
    assert.ok(pages.length <= most, `${table} is read without end`);
    after = page.next;
  } while (after !== null);
  return pages;
}

export const Cases = casesObject({
  // canon:5q5z28 — A package's tables are private by default; exposing one widens its interface and must be justified
  "one package is named to export, once; the next is refused and told which holds it": (state) => {
    const store = storeOver(state);
    value(nameExporter(store, pkg("slice-export")));
    const refused = nameExporter(store, pkg("app-other"));
    refusedWith(refused, "exporter_named");
    assert.equal(refused.ok ? null : refused.heldBy, "@civicsmith/slice-export");
    assert.throws(() => exportTables({} as Exporter, "head"), TypeError);
  },

  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "every declared table of a scope is named with its class and what it is rebuilt from, whether or not its rows travel":
    (state) => {
      const store = storeOver(state);
      bind(store, [
        classed("open", "exported"),
        classed("audit", "administrators_only"),
        classed("secrets", "never"),
        classed("cache", "exported", ["open", "@civicsmith/kernel-record"]),
        entriesTable(),
      ]);
      value(
        bindEveryScope(store, {
          name: pkg("kernel-record"),
          tables: [notesTable("bundles")],
          idKinds: [],
          dependsOn: [],
        }),
      );
      const exporter = exporterOf(store);
      assert.deepEqual(
        exportTables(exporter, "corpus").map((t) => [t.owner, t.table, t.exportClass, t.key, t.derivedFrom]),
        [
          [APP, "open", "exported", ["id"], []],
          [APP, "audit", "administrators_only", ["id"], []],
          [APP, "secrets", "never", ["id"], []],
          [APP, "cache", "exported", ["id"], ["open", "@civicsmith/kernel-record"]],
          [APP, "entries", "exported", ["bundle", "entry"], []],
          ["@civicsmith/kernel-record", "bundles", "exported", ["id"], []],
        ],
      );
      assert.deepEqual(
        exportTables(exporter, "meaning").map((t) => t.table),
        ["bundles"],
      );
    },

  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "the rows of a table never exported, or rebuilt by its rule, are withheld; an administrators' page says so": (
    state,
  ) => {
    const store = storeOver(state);
    const tables = [
      classed("audit", "administrators_only"),
      classed("secrets", "never"),
      classed("cache", "exported", ["audit"]),
    ];
    const handle = bind(store, tables);
    for (const table of tables) write(handle, sql`INSERT INTO ${table} (id, body) VALUES ('n1', 'x')`);
    const exporter = exporterOf(store);
    refusedWith(exportRows(exporter, "corpus", APP, "secrets", null, 10), "rows_withheld");
    refusedWith(exportRows(exporter, "corpus", APP, "cache", null, 10), "rows_withheld");
    assert.deepEqual(value(exportRows(exporter, "corpus", APP, "audit", null, 10)), {
      exportClass: "administrators_only",
      rows: [{ id: "n1", body: "x", bundle: null }],
      next: null,
      moves: 0,
      writes: 0,
    });
    refusedWith(exportRows(exporter, "corpus", APP, "elsewhere", null, 10), "table_unknown");
    refusedWith(exportRows(exporter, "corpus", pkg("app-other"), "audit", null, 10), "table_unknown");
    refusedWith(exportRows(exporter, "head", APP, "audit", null, 10), "table_unknown");
    for (const limit of [0, -1, 1.5, Number.NaN]) {
      refusedWith(exportRows(exporter, "corpus", APP, "audit", null, limit), "limit_malformed");
    }
  },

  // canon:p3qz7g — Exported rows travel in pages, each fingerprinted, fetched, checked and resumed alone
  "rows come in the order of their key, a page at a time, none lost or repeated, however the table is keyed": (
    state,
  ) => {
    const store = storeOver(state);
    const byPair = made("by_pair", (t) => sql`CREATE TABLE ${t} (a TEXT, b INTEGER, PRIMARY KEY (a, b)) WITHOUT ROWID`);
    const nullable = made("nullable", (t) => sql`CREATE TABLE ${t} (a TEXT, b TEXT)`, ["a", "b"]);
    const loose = made("loose", (t) => sql`CREATE TABLE ${t} (a TEXT)`);
    const bytes = made("bytes", (t) => sql`CREATE TABLE ${t} (a BLOB PRIMARY KEY)`);
    const entries = entriesTable();
    const handle = bind(store, [byPair, nullable, loose, bytes, entries]);
    write(handle, sql`INSERT INTO ${byPair} VALUES ('b', 1), ('a', 10), ('a', 2), ('c', 0), ('b', 0)`);
    write(
      handle,
      sql`INSERT INTO ${nullable} VALUES ('x', 'q'), (NULL, 'p'), ('x', NULL), (NULL, NULL), ('x', NULL), (NULL, NULL), ('w', 'z')`,
    );
    write(handle, sql`INSERT INTO ${loose} VALUES ('z'), ('a'), ('z')`);
    write(handle, sql`INSERT INTO ${bytes} VALUES (${new Uint8Array([2])}), (${new Uint8Array([1, 255])})`);
    value(
      transact(handle, attribution(), (tx) => {
        value(append(tx, entries, { bundle: "B2", entry: "e1", body: "first" }));
        return append(tx, entries, { bundle: "B1", entry: "e1", body: "second" });
      }),
    );
    const exporter = exporterOf(store);
    const expected: Record<string, readonly Row[]> = {
      by_pair: [
        { a: "a", b: 2 },
        { a: "a", b: 10 },
        { a: "b", b: 0 },
        { a: "b", b: 1 },
        { a: "c", b: 0 },
      ],
      nullable: [
        { a: null, b: null },
        { a: null, b: null },
        { a: null, b: "p" },
        { a: "w", b: "z" },
        { a: "x", b: null },
        { a: "x", b: null },
        { a: "x", b: "q" },
      ],
      loose: [{ a: "z" }, { a: "a" }, { a: "z" }],
      bytes: [{ a: new Uint8Array([1, 255]) }, { a: new Uint8Array([2]) }],
      entries: [
        { bundle: "B1", entry: "e1", body: "second", note: "none", write_order: 2 },
        { bundle: "B2", entry: "e1", body: "first", note: "none", write_order: 1 },
      ],
    };
    for (const [table, rows] of Object.entries(expected)) {
      for (const limit of [1, 2, 100]) {
        const pages = pagesOf(exporter, table, limit);
        assert.deepEqual(pages.flat(), rows, `${table} by ${limit}`);
        assert.ok(pages.every((page) => page.length <= limit));
      }
    }
  },

  // canon:p3qz7g — Exported rows travel in pages, each fingerprinted, fetched, checked and resumed alone
  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "no row is lost or repeated whatever a table's columns are called, however its key is written, and whatever it holds":
    (state) => {
      const store = storeOver(state);
      const rowid = made("rowid", (t) => sql`CREATE TABLE ${t} (rowid TEXT, "OID" TEXT)`, ["rowid"]);
      const cased = made("cased", (t) => sql`CREATE TABLE ${t} (Id TEXT, body TEXT)`, ["id"]);
      const keyword = made("keyword", (t) => sql`CREATE TABLE ${t} ("order" TEXT PRIMARY KEY, "a ""b" TEXT)`);
      const absent = made("absent", (t) => sql`CREATE TABLE ${t} (a TEXT)`, ["elsewhere", "a"]);
      const reals = made("reals", (t) => sql`CREATE TABLE ${t} (a REAL PRIMARY KEY)`);
      const large = made("large", (t) => sql`CREATE TABLE ${t} (a INTEGER PRIMARY KEY, b TEXT)`);
      const mixed = made("mixed", (t) => sql`CREATE TABLE ${t} (a, b INTEGER)`, ["a"]);
      const handle = bind(store, [rowid, cased, keyword, absent, reals, large, mixed]);
      write(handle, sql`INSERT INTO ${rowid} VALUES ('same', 'x'), ('same', 'x'), ('same', 'y')`);
      write(handle, sql`INSERT INTO ${cased} VALUES ('n2', 'b'), ('n1', 'a')`);
      write(handle, sql`INSERT INTO ${keyword} VALUES ('second', 'b'), ('first', 'a')`);
      write(handle, sql`INSERT INTO ${absent} VALUES ('z'), ('a')`);
      write(handle, sql`INSERT INTO ${reals} VALUES (9e999), (0.1), (-9e999), (0.30000000000000004), (0.3), (1e300)`);
      write(
        handle,
        sql`INSERT INTO ${large} VALUES (9007199254740993, 'b'), (9007199254740992, 'a'), (9007199254740994, 'c'), (-9223372036854775807, 'first')`,
      );
      write(
        handle,
        sql`INSERT INTO ${mixed} VALUES ('5', 5), (5, 3), (X'35', 7), (4, 2), ('10', 4), (NULL, 1), (CAST(X'35FF' AS TEXT), 6), (X'', 6)`,
      );
      const exporter = exporterOf(store);
      const expected: Record<string, readonly unknown[]> = {
        rowid: ["x", "x", "y"],
        cased: ["a", "b"],
        keyword: ["a", "b"],
        absent: ["a", "z"],
        reals: [Number.NEGATIVE_INFINITY, 0.1, 0.3, 0.30000000000000004, 1e300, Number.POSITIVE_INFINITY],
        large: ["first", "a", "b", "c"],
        mixed: [1, 2, 3, 4, 5, 6, 6, 7],
      };
      for (const [table, last] of Object.entries(expected)) {
        for (const limit of [1, 3]) {
          const pages = pagesOf(exporter, table, limit, "corpus", last.length);
          assert.deepEqual(
            pages.flat().map((row) => Object.values(row).at(-1)),
            last,
            `${table} by ${limit}`,
          );
        }
      }
      assert.deepEqual(
        exportTables(exporter, "corpus").map((t) => t.key),
        [["rowid"], ["Id"], ["order"], ["a"], ["a"], ["a"], ["a"]],
      );
    },

  // canon:p3qz7g — Exported rows travel in pages, each fingerprinted, fetched, checked and resumed alone
  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "a table's pages tell that a row was removed or took another key while they were read, and not that one was added or changed in its place":
    (state) => {
      const store = storeOver(state);
      const table = made("facts", (t) => sql`CREATE TABLE ${t} (id TEXT PRIMARY KEY, said TEXT)`);
      const handle = bind(store, [table]);
      const exporter = exporterOf(store);
      for (const id of ["a", "b", "c", "d"]) write(handle, sql`INSERT INTO ${table} (id, said) VALUES (${id}, 'x')`);
      const first = value(exportRows(exporter, "corpus", APP, "facts", null, 2));
      const moves = () => value(exportRows(exporter, "corpus", APP, "facts", first.next, 2)).moves;
      write(handle, sql`INSERT INTO ${table} (id, said) VALUES ('a2', 'x')`);
      write(
        handle,
        sql`INSERT INTO ${table} (id, said) VALUES ('d', 'y') ON CONFLICT (id) DO UPDATE SET id = 'd', said = 'y'`,
      );
      assert.equal(moves(), first.moves);
      const seen = [first.moves];
      for (const move of [
        sql`UPDATE ${table} SET id = 'a1' WHERE id = 'c'`,
        sql`DELETE FROM ${table} WHERE id = 'a1'`,
      ]) {
        write(handle, move);
        assert.ok(Number(moves()) > Number(seen.at(-1)));
        seen.push(moves());
      }
    },

  // canon:hv0erp — An export carries its own manifest and is checked on both sides
  "a table tells that anything was written in it since a page of it was read, and stands at one count while nothing is":
    (state) => {
      const store = storeOver(state);
      const table = made("facts", (t) => sql`CREATE TABLE ${t} (id TEXT PRIMARY KEY, said TEXT UNIQUE)`);
      const other = made("others", (t) => sql`CREATE TABLE ${t} (id TEXT PRIMARY KEY)`);
      const handle = bind(store, [table, other]);
      const exporter = exporterOf(store);
      const now = () => exportWrites(exporter, "corpus").map((one) => [one.owner, String(one.table), one.writes]);
      const read = () => value(exportRows(exporter, "corpus", APP, "facts", null, 10)).writes;
      write(handle, sql`INSERT INTO ${table} (id, said) VALUES ('a', 'x')`);
      assert.deepEqual(now(), [], "nothing is told of a table never read");
      let was = Number(read());
      for (const act of [
        sql`INSERT INTO ${table} (id, said) VALUES ('b', 'y')`,
        sql`UPDATE ${table} SET said = 'z' WHERE id = 'a'`,
        sql`INSERT OR REPLACE INTO ${table} (id, said) VALUES ('c', 'z')`,
        sql`DELETE FROM ${table} WHERE id = 'b'`,
      ]) {
        assert.equal(read(), was);
        write(handle, sql`INSERT INTO ${other} (id) VALUES (${`before ${was}`})`);
        assert.deepEqual(now(), [[APP, "facts", was]]);
        write(handle, act);
        const [[, , writes] = []] = now();
        assert.ok(Number(writes) > was);
        was = Number(writes);
      }
    },

  "a page is bounded by its bytes and by a thousand rows; a row past the bound travels alone": (state) => {
    const store = storeOver(state);
    const notes = notesTable();
    const marks = made("marks", (t) => sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY)`);
    const handle = bind(store, [notes, marks]);
    const large = "x".repeat(100 * 1024);
    for (const [id, body] of [
      ["n1", large],
      ["n2", large],
      ["n3", large],
      ["n4", large.repeat(5)],
      ["n5", "small"],
    ] as const) {
      write(handle, sql`INSERT INTO ${notes} (id, body) VALUES (${id}, ${body})`);
    }
    write(
      handle,
      sql`INSERT INTO ${marks} WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < 1001) SELECT i FROM n`,
    );
    const exporter = exporterOf(store);
    assert.deepEqual(
      pagesOf(exporter, "notes", 100).map((page) => page.map((row) => row.id)),
      [["n1", "n2"], ["n3"], ["n4"], ["n5"]],
    );
    assert.deepEqual(
      pagesOf(exporter, "marks", 5000).map((page) => page.length),
      [1000, 1],
    );
  },

  "a position is only one that table's page answered": (state) => {
    const store = storeOver(state);
    const notes = notesTable();
    const others = notesTable("others");
    const handle = bind(store, [notes, others]);
    for (const table of [notes, others]) write(handle, sql`INSERT INTO ${table} (id) VALUES ('n1'), ('n2')`);
    const exporter = exporterOf(store);
    const { next } = value(exportRows(exporter, "corpus", APP, "notes", null, 1));
    assert.ok(next !== null);
    refusedWith(exportRows(exporter, "corpus", APP, "others", next, 1), "position_malformed");
    const altered = (change: (after: unknown[]) => unknown[]): string => {
      const { after, ...rest } = JSON.parse(next) as { after: unknown[] };
      return JSON.stringify({ after: change(after), ...rest });
    };
    assert.equal(
      altered((after) => after),
      next,
    );
    for (const position of [
      "",
      "n1",
      "null",
      "{}",
      `${next} `,
      altered((after) => [...after, ...after]),
      altered(() => ["n1", "n1"]),
      altered((after) => [["integer", "1 OR 1"], ...after.slice(1)]),
      altered((after) => [["integer", 1], ...after.slice(1)]),
      altered((after) => [["toString", ""], ...after.slice(1)]),
    ]) {
      refusedWith(exportRows(exporter, "corpus", APP, "notes", position, 1), "position_malformed", position);
    }
  },

  // canon:pz0s2d — A row removed as unlawful to hold is not exported; a marker travels in its place
  // canon:xvmk0h — A source's records are exempt from purge and never leak
  "a removed row's tombstone travels with its table's class, and one whose key may tell what never leaves is withheld":
    async (state) => {
      const store = storeOver(state);
      const open = classed("open", "exported");
      const audit = classed("audit", "administrators_only");
      const links = classed("source_links", "never");
      const handle = bind(store, [open, audit, links]);
      for (const table of [open, links, audit]) {
        write(handle, sql`INSERT INTO ${table} (id, body) VALUES ('person-7', 'removed words')`);
        value(
          await askHold(handle, { form: "whole" }, (hold) =>
            transact(handle, attribution(), (tx) =>
              expunge(tx, table, { id: "person-7" }, { ground: "unlawful_to_hold" }, actor("ana"), hold),
            ),
          ),
        );
      }
      const exporter = exporterOf(store);
      const page = value(exportTombstones(exporter, "corpus", 0, 10));
      assert.deepEqual(
        page.tombstones.map((t) => [t.table, t.exportClass, t.key, t.ground.ground]),
        [
          ["open", "exported", { id: "person-7" }, "unlawful_to_hold"],
          ["audit", "administrators_only", { id: "person-7" }, "unlawful_to_hold"],
        ],
      );
      assert.equal(page.withheld, 1);
      assert.ok(!JSON.stringify(page).includes("source_links"));
      assert.ok(
        page.tombstones.every((t) => !("hold" in t)),
        "what the hold's check answered does not leave",
      );
      assert.ok(!JSON.stringify(page).includes("removed words"));
      assert.equal(page.next, null, "none remain");
      const undeclared = storeOver(state);
      bind(undeclared, [open]);
      assert.equal(value(exportTombstones(exporterOf(undeclared), "corpus", 0, 10)).withheld, 2);
    },

  // canon:pz0s2d — A row removed as unlawful to hold is not exported; a marker travels in its place
  "every tombstone is reached a page at a time, a page of withheld ones and a page cut at a thousand among them":
    async (state) => {
      const store = storeOver(state);
      const open = classed("open", "exported");
      const links = classed("source_links", "never");
      const handle = bind(store, [open, links]);
      const many = 1001;
      value(
        await askHold(handle, { form: "whole" }, (hold) =>
          transact(handle, attribution(), (tx) => {
            for (let i = 0; i < many; i++) {
              const table = i < 2 ? links : open;
              value(run(tx, sql`INSERT INTO ${table} (id) VALUES (${`n${i}`})`));
              value(expunge(tx, table, { id: `n${i}` }, { ground: "unlawful_to_hold" }, actor("ana"), hold));
            }
            return { ok: true as const, value: null };
          }),
        ),
      );
      const exporter = exporterOf(store);
      const withheld = value(exportTombstones(exporter, "corpus", 0, 2));
      assert.deepEqual([withheld.tombstones.length, withheld.withheld], [0, 2]);
      assert.ok(withheld.next !== null, "a page that carries none is not the last");
      const cut = value(exportTombstones(exporter, "corpus", 0, 5000));
      assert.equal(cut.tombstones.length + cut.withheld, 1000);
      assert.ok(cut.next !== null, "a page cut short of its limit is not the last");
      const last = value(exportTombstones(exporter, "corpus", cut.next, 1));
      assert.deepEqual([last.tombstones.map((t) => t.key), last.next], [[{ id: `n${many - 1}` }], null]);
      for (const limit of [0, -1, 1.5, Number.NaN]) {
        refusedWith(exportTombstones(exporter, "corpus", 0, limit), "limit_malformed", String(limit));
      }
    },

  // canon:4e3p4d — In corpus export each scope exports its part, and the verifier checks hashes across the whole
  "the project scope's part holds every project's rows and tombstones": async (state) => {
    const store = storeOver(state);
    const drafts = notesTable("drafts");
    const scopes = value(
      bindPackage(store, { name: APP, scope: "project", tables: [drafts], idKinds: [], dependsOn: [] }),
    );
    for (const n of [1, 2]) {
      const handle = projectStore(scopes, `PROJ-2026-000${n}` as Id<"PROJ">);
      write(handle, sql`INSERT INTO ${drafts} (id) VALUES (${`kept-${n}`}), (${`gone-${n}`})`);
      value(
        await askHold(handle, { form: "whole" }, (hold) =>
          transact(handle, attribution(), (tx) =>
            expunge(tx, drafts, { id: `gone-${n}` }, { ground: "unlawful_to_hold" }, actor("ana"), hold),
          ),
        ),
      );
    }
    const exporter = exporterOf(store);
    assert.deepEqual(
      pagesOf(exporter, "drafts", 10, "project")
        .flat()
        .map((row) => row.id),
      ["kept-1", "kept-2"],
    );
    assert.deepEqual(
      value(exportTombstones(exporter, "project", 0, 10)).tombstones.map((t) => [t.key, t.project]),
      [
        [{ id: "gone-1" }, "PROJ-2026-0001"],
        [{ id: "gone-2" }, "PROJ-2026-0002"],
      ],
    );
  },

  // canon:0c6kn6 — Purge
  // canon:xvmk0h — A source's records are exempt from purge and never leak
  "the exporter reads when each purge ran in a scope and which tables it cleared, never one whose rows never leave":
    async (state) => {
      const clock = testClock(Date.UTC(2026, 11, 22, 8, 0, 0));
      const store = storeOver(state, clock);
      value(registerHoldCheck(store, async () => false));
      const [notes, plain, links] = [notesTable("notes"), classed("plain", "exported"), classed("links", "never")];
      const handle = bind(store, [notes, plain, links]);
      const exporter = exporterOf(store);
      assert.deepEqual(value(exportPurges(exporter, "corpus", 0, 10)), { purges: [], next: 0 });
      write(handle, sql`INSERT INTO ${notes} (id, bundle) VALUES ('n1', 'B1'), ('n2', 'B2')`);
      for (const table of [plain, links]) write(handle, sql`INSERT INTO ${table} (id) VALUES ('x')`);
      const one = { form: "bundle", bundle: "B1" as Id<string> } as const;
      // canon:xvmk0h — A source's records are exempt from purge and never leak
      write(handle, sql`INSERT INTO ${links} (id, bundle) VALUES ('p', 'B3')`);
      value(await purge(store, STORE_NAME, { form: "bundle", bundle: "B3" as Id<string> }));
      assert.deepEqual(
        value(exportPurges(exporter, "corpus", 0, 10)).purges,
        [],
        "a purge that cleared only rows that never leave is not told",
      );
      value(await purge(store, STORE_NAME, one));
      value(await purge(store, STORE_NAME, one));
      assert.equal(value(exportPurges(exporter, "corpus", 0, 1)).purges.length, 1, "nor does it end a page early");
      const first = value(exportPurges(exporter, "corpus", 0, 10));
      const of = (table: string) => ({ owner: APP, table });
      assert.deepEqual(first.purges, [{ form: "bundle", at: "2026-12-22T08:00:00.000Z", tables: [of("notes")] }]);
      clock.advance(60_000);
      value(await purge(store, STORE_NAME, { form: "whole" }));
      value(await purge(store, STORE_NAME, { form: "whole" }));
      const then = value(exportPurges(exporter, "corpus", first.next, 1));
      assert.deepEqual(then.purges, [
        { form: "whole", at: "2026-12-22T08:01:00.000Z", tables: [of("notes"), of("plain")] },
      ]);
      const last = value(exportPurges(exporter, "corpus", then.next, 10));
      assert.deepEqual(
        last.purges.map((each) => each.tables),
        [[]],
      );
      assert.deepEqual(value(exportPurges(exporter, "corpus", last.next, 10)), { purges: [], next: last.next });
      assert.deepEqual(
        value(exportPurges(exporter, "meaning", 0, 10)).purges.map((each) => [each.form, each.tables]),
        [
          ["whole", []],
          ["whole", []],
        ],
        "a purge of one bundle is told only where it cleared a row",
      );
      refusedWith(exportPurges(exporter, "corpus", 0, 0), "limit_malformed");
    },
});
