// Putting a copy back: what a restorer writes into a new copy, and what it refuses. A case fills a store, reads it as
// an export does, empties the object, and puts what it read into a new store over it.
import assert from "node:assert/strict";
import type { Id, IdKind } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  allocateId,
  append,
  askHold,
  bindEveryScope,
  bindPackage,
  closeRestoration,
  declareTable,
  type ExportedTombstone,
  type Exporter,
  exportIdFloors,
  exportPurges,
  exportRows,
  exportTables,
  exportTombstones,
  expunge,
  type IdFloor,
  isNewCopy,
  type Migration,
  nameExporter,
  nameRestorer,
  ofCompleteCopy,
  openRestoration,
  type PackageStore,
  projectStore,
  purge,
  type RestoredTable,
  type Restorer,
  type Row,
  read,
  recordId,
  registerHoldCheck,
  restorableTables,
  restoredSoFar,
  restoreRows,
  restoreTombstones,
  run,
  type Scope,
  type Statement,
  type Store,
  sql,
  type TableDeclaration,
  tombstones,
  transact,
} from "../../contract.ts";
import {
  actor,
  attribution,
  entriesTable,
  kind,
  notesTable,
  pkg,
  raw,
  refusedWith,
  STORE_NAME,
  storeOver,
  value,
} from "./support.ts";

const APP = pkg("app-log");
const RESTORE = pkg("slice-restore");
const SCOPES: readonly Scope[] = ["head", "corpus", "meaning", "project", "published"];
const BY = attribution("slice-restore", "operator");

type Bound = { readonly store: Store; readonly handle: PackageStore };
type Options = { readonly idKinds?: readonly IdKind<string>[]; readonly scope?: "corpus" | "head" };

function bound(state: DurableObjectState, tables: readonly TableDeclaration[], options: Options = {}): Bound {
  const store = storeOver(state);
  const { idKinds = [], scope = "corpus" } = options;
  return { store, handle: value(bindPackage(store, { name: APP, scope, tables, idKinds, dependsOn: [] })) };
}

const write = (handle: PackageStore, ...statements: readonly Statement[]) =>
  value(
    transact(handle, attribution(), (tx) => {
      for (const statement of statements) value(run(tx, statement));
      return { ok: true as const, value: null };
    }),
  );

const add = (handle: PackageStore, table: TableDeclaration, ...rows: readonly Row[]) =>
  value(
    transact(handle, attribution(), (tx) => {
      for (const row of rows) value(append(tx, table, row));
      return { ok: true as const, value: null };
    }),
  );

const rowsIn = (handle: PackageStore, table: TableDeclaration): readonly Row[] =>
  value(read(handle, sql`SELECT * FROM ${table}`));

const expunged = async (handle: PackageStore, table: TableDeclaration, key: Row) =>
  value(
    await askHold(handle, { form: "whole" }, (hold) =>
      transact(handle, attribution(), (tx) =>
        expunge(tx, table, key, { ground: "court_order", order: "No. 7" }, actor("ana"), hold),
      ),
    ),
  );

/** Everything an export carries of a store, page by page. */
type Carried = {
  readonly tables: readonly (RestoredTable & { readonly pages: readonly (readonly Row[])[] })[];
  readonly tombstones: readonly { readonly scope: Scope; readonly held: readonly ExportedTombstone[] }[];
  readonly floors: readonly IdFloor[];
};

function carriedFrom(exporter: Exporter, limit = 2): Carried {
  const tables = SCOPES.flatMap((scope) =>
    exportTables(exporter, scope).flatMap(({ owner, table, step, exportClass, derivedFrom }) => {
      if (exportClass === "never" || exportClass === "leaves_locked" || derivedFrom.length > 0) return [];
      const pages: (readonly Row[])[] = [];
      for (let after: string | null = null; ; ) {
        const page: { readonly rows: readonly Row[]; readonly next: string | null } = value(
          exportRows(exporter, scope, owner, table, after, limit),
        );
        pages.push(page.rows);
        if (page.next === null) return [{ scope, owner, table: String(table), step, pages }];
        after = page.next;
      }
    }),
  );
  return {
    tables,
    tombstones: SCOPES.map((scope) => ({
      scope,
      held: value(exportTombstones(exporter, scope, 0, 1000)).tombstones,
    })),
    floors: exportIdFloors(exporter),
  };
}

const carried = (store: Store): Carried => carriedFrom(value(nameExporter(store, pkg("slice-export"))));

/** Empties the object, as a new copy's is. */
const emptied = (state: DurableObjectState): Promise<void> => state.storage.deleteAll();

const opened = (store: Store, { tables, floors }: Carried): Restorer => {
  const restorer = value(nameRestorer(store, RESTORE));
  value(openRestoration(restorer, tables, floors));
  return restorer;
};

function putAll(restorer: Restorer, copy: Carried): void {
  for (const { pages, ...table } of copy.tables)
    for (const [page, rows] of pages.entries()) value(restoreRows(restorer, BY, table, page, rows));
  for (const { scope, held } of copy.tombstones) value(restoreTombstones(restorer, BY, scope, 0, held));
}

const steps = (name: string, ...statements: readonly Migration["statements"][]): TableDeclaration =>
  value(
    declareTable({
      name,
      mode: "append-only",
      key: ["id"],
      purge: "clear",
      exportClass: "exported",
      bundleColumn: null,
      migrations: statements.map((each, at) => ({ step: at + 1, statements: each })),
    }),
  );

const plain = (name: string, statement: Migration["statements"], more: object = {}): TableDeclaration =>
  value(
    declareTable({
      name,
      mode: "mutable",
      key: [],
      purge: "clear",
      exportClass: "exported",
      bundleColumn: null,
      migrations: [{ step: 1, statements: statement }],
      ...more,
    }),
  );

const NOTE = { scope: "corpus" as const, owner: APP, table: "notes" };

/** What an exporter answers of a table: its rows, or the refusal; the keys of its markers, and how many were withheld of
 *  the scope; and how many purges name it. */
function toldOf(exporter: Exporter, { name }: TableDeclaration) {
  const page = exportRows(exporter, "corpus", APP, name, null, 10);
  const markers = value(exportTombstones(exporter, "corpus", 0, 10));
  const { purges } = value(exportPurges(exporter, "corpus", 0, 10));
  return {
    rows: page.ok ? page.value.rows.map((row) => row.id) : page.code,
    markers: markers.tombstones.filter((one) => one.table === name).map((one) => one.key),
    withheld: markers.withheld,
    purges: purges.filter(({ tables }) => tables.some((one) => one.table === name)).length,
  };
}

const NOTHING_TOLD = { rows: "rows_withheld", markers: [], withheld: 1, purges: 0 };

/** Binds the tables, and has the first hold a row that stays, lose one to an expunging and another to a purge. */
async function lived(state: DurableObjectState, table: TableDeclaration, ...others: readonly TableDeclaration[]) {
  const { store, handle } = bound(state, [table, ...others]);
  value(registerHoldCheck(store, async () => false));
  write(handle, sql`INSERT INTO ${table} (id, bundle) VALUES ('kept', NULL), ('gone', NULL), ('purged', 'B1')`);
  await expunged(handle, table, { id: "gone" });
  value(await purge(store, STORE_NAME, { form: "bundle", bundle: "B1" as Id<string> }));
  return { store, handle, reduced: value(nameExporter(store, pkg("slice-export"))) };
}

export const Cases = casesObject({
  // canon:5q5z28 — A package's tables are private by default; exposing one widens its interface and must be justified
  "one package is named to put a copy back, once; the next is refused and told which holds it": (state) => {
    const store = storeOver(state);
    value(nameRestorer(store, RESTORE));
    const refused = nameRestorer(store, pkg("app-other"));
    refusedWith(refused, "restorer_named");
    assert.equal(refused.ok ? null : refused.heldBy, RESTORE);
    assert.throws(() => isNewCopy({} as Restorer, []), TypeError);
  },

  // canon:r1vgyv — A level 1 team's placement cannot be changed once its record is created; a team that must move makes a new copy by export and import
  // canon:p3qz7g — Exported rows travel in pages, each fingerprinted, fetched, checked and resumed alone
  "a copy put back exports, page for page, what it was put back from, in the order written": async (state) => {
    const entries = entriesTable();
    const odd = plain("odd", (t) => [
      sql`CREATE TABLE ${t} ("order" INTEGER PRIMARY KEY, "a ""b", twice INTEGER GENERATED ALWAYS AS ("order" * 2))`,
    ]);
    const loose = plain("loose", (t) => [sql`CREATE TABLE ${t} (a TEXT)`]);
    const reals = plain("reals", (t) => [sql`CREATE TABLE ${t} (a REAL)`]);
    const tables = [entries, odd, loose, reals];
    const from = bound(state, tables);
    add(
      from.handle,
      entries,
      { bundle: "B2", entry: "e1", body: "first" },
      { bundle: "B1", entry: "e1", body: null, note: null },
      { bundle: "B1", entry: "e2", body: "third" },
    );
    write(
      from.handle,
      sql`INSERT INTO ${odd} VALUES (-5, ${new Uint8Array([0, 255])}), (7, 'seven'), (9, 1.5), (10, NULL)`,
      sql`INSERT INTO ${loose} VALUES ('z'), ('a'), ('z')`,
      sql`INSERT INTO ${reals} VALUES (9e999), (-9e999), (0.1), (3)`,
    );
    const copy = carried(from.store);
    const before = tables.map((table) => rowsIn(from.handle, table));
    await emptied(state);
    const to = bound(state, tables);
    const restorer = opened(to.store, copy);
    putAll(restorer, copy);
    value(closeRestoration(restorer));
    assert.deepEqual(carried(to.store), copy);
    assert.deepEqual(raw(state, "SELECT name FROM sqlite_master WHERE name LIKE '%restoring%'"), []);
    for (const [i, table] of tables.entries())
      assert.deepEqual(new Set(rowsIn(to.handle, table)), new Set(before[i]), table.name);
    add(to.handle, entries, { bundle: "B9", entry: "e1", body: "after" });
    assert.deepEqual(
      value(read(to.handle, sql`SELECT body FROM ${entries} ORDER BY write_order`)).map((row) => row.body),
      ["first", null, "third", "after"],
      "a row added since comes after every one put back",
    );
    refusedWith(
      transact(to.handle, attribution(), (tx) => run(tx, sql`DELETE FROM ${entries}`)),
      "table_append_only",
      "its history is still only added to",
    );
  },

  // canon:r1vgyv — A level 1 team's placement cannot be changed once its record is created; a team that must move makes a new copy by export and import
  "a restoration opens only in a copy that holds no row that travels, no id, and nothing removed": async (state) => {
    const notes = notesTable();
    const cache = plain("cache", (t) => [sql`CREATE TABLE ${t} (id TEXT)`], { derivedFrom: ["notes"] });
    const secret = plain("secret", (t) => [sql`CREATE TABLE ${t} (id TEXT)`], { exportClass: "never" });
    const DOC = kind("DOC", "sequential");
    const fresh = async () => {
      await emptied(state);
      const made = bound(state, [notes, cache, secret], { idKinds: [DOC] });
      value(registerHoldCheck(made.store, async () => false));
      return { ...made, restorer: value(nameRestorer(made.store, RESTORE)) };
    };
    const ways: Record<string, (made: Bound) => unknown> = {
      "a row that travels": ({ handle }) => write(handle, sql`INSERT INTO ${notes} (id) VALUES ('n1')`),
      "a row of a table rebuilt": ({ handle }) => write(handle, sql`INSERT INTO ${cache} (id) VALUES ('n1')`),
      "an id issued": ({ handle }) => value(transact(handle, attribution(), (tx) => allocateId(tx, DOC, 2026, null))),
      "a purge": ({ store }) => purge(store, STORE_NAME, { form: "whole" }),
      "an expunging": async ({ handle }) => {
        write(handle, sql`INSERT INTO ${notes} (id) VALUES ('n1')`);
        await expunged(handle, notes, { id: "n1" });
      },
    };
    for (const [label, make] of Object.entries(ways)) {
      const made = await fresh();
      assert.equal(isNewCopy(made.restorer, []), true, label);
      await make(made);
      assert.equal(isNewCopy(made.restorer, []), false, label);
      refusedWith(openRestoration(made.restorer, [], []), "copy_not_empty", label);
    }
    const made = await fresh();
    write(made.handle, sql`INSERT INTO ${secret} (id) VALUES ('its own key')`);
    const carriedOnce = { ...NOTE, table: "secret", step: 0 };
    assert.equal(isNewCopy(made.restorer, [carriedOnce]), false, "a table that is to take rows holds one of its own");
    for (const step of [0, 1])
      refusedWith(openRestoration(made.restorer, [{ ...carriedOnce, step }], []), "copy_not_empty");
    assert.deepEqual(rowsIn(made.handle, secret), [{ id: "its own key" }]);
    value(openRestoration(made.restorer, [], []));
    refusedWith(openRestoration(made.restorer, [], []), "copy_not_empty", "one is opened once");
  },

  "a table this copy lacks, one of a later release and one rebuilt from others are refused by name, changing nothing": (
    state,
  ) => {
    const cache = plain("cache", (t) => [sql`CREATE TABLE ${t} (id TEXT)`], { derivedFrom: ["notes"] });
    const { store } = bound(state, [notesTable(), cache]);
    const restorer = value(nameRestorer(store, RESTORE));
    for (const [code, table] of [
      ["table_unknown", { ...NOTE, table: "elsewhere", step: 1 }],
      ["table_unknown", { ...NOTE, scope: "head", step: 1 }],
      ["table_newer", { ...NOTE, step: 2 }],
      ["table_derived", { ...NOTE, table: "cache", step: 1 }],
    ] as const) {
      const refused = openRestoration(
        restorer,
        [{ ...NOTE, step: 1 }, table],
        [{ prefix: "DOC", year: 2026, from: 101 }],
      );
      refusedWith(refused, code);
      assert.deepEqual(refused.ok ? null : refused.table, table);
    }
    assert.equal(restoredSoFar(restorer), null);
    assert.equal(isNewCopy(restorer, []), true);
    refusedWith(restoreRows(restorer, BY, NOTE, 0, []), "restoration_closed");
    refusedWith(restoreTombstones(restorer, BY, "corpus", 0, []), "restoration_closed");
    refusedWith(closeRestoration(restorer), "restoration_closed");
  },

  // canon:p3qz7g — Exported rows travel in pages, each fingerprinted, fetched, checked and resumed alone
  "a page is put back once, in its turn and whole, and a restart goes on from it": (state) => {
    const notes = notesTable();
    const first = bound(state, [notes]);
    const row = (id: string): Row => ({ id, body: null, bundle: null });
    const restorer = opened(first.store, { tables: [{ ...NOTE, step: 1, pages: [] }], tombstones: [], floors: [] });
    refusedWith(restoreRows(restorer, BY, NOTE, 1, [row("n2")]), "page_out_of_order");
    refusedWith(restoreRows(restorer, BY, NOTE, -1, []), "page_out_of_order");
    refusedWith(restoreRows(restorer, BY, { ...NOTE, table: "elsewhere" }, 0, []), "table_unknown");
    assert.equal(value(restoreRows(restorer, BY, NOTE, 0, [row("n1")])), "appended");
    assert.equal(value(restoreRows(restorer, BY, NOTE, 0, [row("n1")])), "already_held");
    for (const rows of [
      [row("n2"), { ...row("n3"), other: 1 }],
      [row("n2"), { id: "n3", body: null }],
      [row("n2"), { ...row("n3"), body: Number.NaN }],
      [row("n2"), { ...row("n3"), body: 2n ** 60n }],
      [row("n2"), row("n1")],
    ])
      refusedWith(restoreRows(restorer, BY, NOTE, 1, rows), "row_malformed");
    assert.deepEqual(
      rowsIn(first.handle, notes).map((each) => each.id),
      ["n1"],
    );
    const second = bound(state, [notes]);
    const again = value(nameRestorer(second.store, RESTORE));
    assert.deepEqual(restoredSoFar(again)?.tables, [{ ...NOTE, pages: 1, rows: 1 }]);
    value(restoreRows(again, BY, NOTE, 1, [row("n2")]));
    value(closeRestoration(again));
    assert.equal(restoredSoFar(again), null);
    assert.equal(rowsIn(second.handle, notes).length, 2);
    // canon:m86wyg — A write names the version of the component that produced it
    assert.deepEqual(raw(state, "SELECT owner, component, actor FROM store__corpus__commits"), [
      { owner: RESTORE, component: RESTORE, actor: "operator" },
      { owner: RESTORE, component: RESTORE, actor: "operator" },
    ]);
  },

  // canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
  "a table that leaves only in a complete copy is told of by that copy's reader alone, and is put back from it as any":
    async (state) => {
      const words = value(declareTable({ ...notesTable("words"), exportClass: "complete_copy_only" }));
      const { reduced } = await lived(state, words);
      const complete = ofCompleteCopy(reduced);
      assert.deepEqual(toldOf(reduced, words), NOTHING_TOLD);
      assert.deepEqual(toldOf(complete, words), { rows: ["kept"], markers: [{ id: "gone" }], withheld: 0, purges: 1 });
      const page = value(exportRows(complete, "corpus", APP, "words", null, 10));
      assert.equal(page.exportClass, "complete_copy_only", "its page says so");
      const copy = carriedFrom(complete);
      await emptied(state);
      const to = bound(state, [words]);
      const restorer = value(nameRestorer(to.store, RESTORE));
      write(to.handle, sql`INSERT INTO ${words} (id) VALUES ('its own')`);
      assert.equal(isNewCopy(restorer, []), false, "a row of it is a row that travels");
      write(to.handle, sql`DELETE FROM ${words}`);
      value(openRestoration(restorer, copy.tables, copy.floors));
      putAll(restorer, copy);
      value(closeRestoration(restorer));
      assert.deepEqual(rowsIn(to.handle, words), [{ id: "kept", body: null, bundle: null }]);
      assert.deepEqual(
        tombstones(to.handle, 0, 10).tombstones.map((one) => one.key),
        [{ id: "gone" }],
      );
    },

  // canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
  // canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
  "a table that leaves locked is told of by neither reader, and a restoration is held to none of its rows": async (
    state,
  ) => {
    const links = value(declareTable({ ...notesTable("links"), exportClass: "leaves_locked" }));
    const { reduced } = await lived(state, links);
    for (const exporter of [reduced, ofCompleteCopy(reduced)]) {
      assert.deepEqual(toldOf(exporter, links), NOTHING_TOLD);
      assert.deepEqual(
        exportTables(exporter, "corpus").map(({ table, exportClass }) => [table, exportClass]),
        [["links", "leaves_locked"]],
        "it is named with its class",
      );
    }
    const copy = carriedFrom(ofCompleteCopy(reduced));
    await emptied(state);
    const { store, handle } = bound(state, [links]);
    const restorer = value(nameRestorer(store, RESTORE));
    write(handle, sql`INSERT INTO ${links} (id) VALUES ('its own')`);
    assert.equal(isNewCopy(restorer, []), true);
    value(openRestoration(restorer, copy.tables, copy.floors));
    putAll(restorer, copy);
    refusedWith(restoreRows(restorer, BY, { ...NOTE, table: "links" }, 0, []), "table_unknown");
    write(handle, sql`INSERT INTO ${links} (id) VALUES ('meanwhile')`);
    value(closeRestoration(restorer));
    assert.deepEqual(
      rowsIn(handle, links).map((row) => row.id),
      ["its own", "meanwhile"],
    );
  },

  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "the reader of a complete copy is no way round a class that never leaves, nor to the rows of a table that is rebuilt":
    async (state) => {
      const secret = value(declareTable({ ...notesTable("secret"), exportClass: "never" }));
      const made = { exportClass: "complete_copy_only", derivedFrom: ["secret"] } as const;
      const index = value(declareTable({ ...notesTable("index"), ...made }));
      const complete = ofCompleteCopy((await lived(state, secret, index)).reduced);
      assert.deepEqual(toldOf(complete, secret), NOTHING_TOLD);
      refusedWith(exportRows(complete, "corpus", APP, "index", null, 10), "rows_withheld");
      assert.throws(() => ofCompleteCopy({} as Exporter), TypeError);
    },

  // canon:bj5zn3 — An id is unique within one instance and never reissued
  // canon:xvmk0h — A source's records are exempt from purge and never leak
  "no id is issued again in a copy put back, whether its row travelled, was removed or never left, and none is told":
    async (state) => {
      const DOC = kind("DOC", "sequential");
      const KNK = kind("KNK", "sequential");
      const CASE = kind("CASE", "opaque");
      const idKinds = [DOC, KNK, CASE];
      const notes = notesTable();
      const secret = plain("secret", (t) => [sql`CREATE TABLE ${t} (id TEXT)`], { exportClass: "never" });
      const from = bound(state, [notes, secret], { idKinds });
      value(registerHoldCheck(from.store, async () => false));
      const mint = (handle: PackageStore, of: IdKind<string>, into: TableDeclaration | null): string =>
        value(
          transact(handle, attribution(), (tx) => {
            const id = value(allocateId(tx, of, 2026, null));
            if (into !== null) value(run(tx, sql`INSERT INTO ${into} (id) VALUES (${id})`));
            return { ok: true as const, value: id as string };
          }),
        );
      const exporter = value(nameExporter(from.store, pkg("slice-export")));
      assert.deepEqual(exportIdFloors(exporter), [], "nothing was ever issued");
      const issued = [mint(from.handle, DOC, notes), mint(from.handle, DOC, notes), mint(from.handle, DOC, notes)];
      const [removed = "", purged = ""] = issued.slice(1);
      issued.push(mint(from.handle, KNK, secret));
      const held = mint(from.handle, CASE, notes);
      await expunged(from.handle, notes, { id: removed });
      write(from.handle, sql`UPDATE ${notes} SET bundle = 'B1' WHERE id = ${purged}`);
      value(await purge(from.store, STORE_NAME, { form: "bundle", bundle: "B1" as Id<string> }));
      const copy = carriedFrom(exporter);
      const told = JSON.stringify([copy.floors, copy.tables]);
      assert.ok(!told.includes(purged) && !told.includes("KNK-2026-0001"));
      assert.deepEqual(copy.floors, [
        { prefix: "DOC", year: 2026, from: 101 },
        { prefix: "KNK", year: 2026, from: 101 },
      ]);
      await emptied(state);
      const to = bound(state, [notes, secret], { idKinds });
      const restorer = opened(to.store, copy);
      putAll(restorer, copy);
      value(closeRestoration(restorer));
      for (const id of [held, removed])
        refusedWith(
          transact(to.handle, attribution(), (tx) => recordId(tx, id === held ? CASE : DOC, id as Id<string>)),
          "id_spent",
          "an id carried, by its row or its marker, is in the ledger",
        );
      assert.equal(mint(to.handle, DOC, null), "DOC-2026-0101");
      assert.equal(mint(to.handle, KNK, null), "KNK-2026-0101");
    },

  // canon:bj5zn3 — An id is unique within one instance and never reissued
  "a floor stands past every number issued, or recorded from another instance, at a whole hundred": (state) => {
    const DOC = kind("DOC", "sequential");
    const { store, handle } = bound(state, [], { idKinds: [DOC, kind("CASE", "opaque")] });
    const exporter = value(nameExporter(store, pkg("slice-export")));
    const floors = () => exportIdFloors(exporter).map(({ year, from }) => [year, from]);
    const record = (id: string) => value(transact(handle, attribution(), (tx) => recordId(tx, DOC, id as Id<"DOC">)));
    record("DOC-2025-0100");
    assert.deepEqual(floors(), [[2025, 101]]);
    record("DOC-2025-0101");
    record("DOC-2026-12345");
    assert.deepEqual(floors(), [
      [2025, 201],
      [2026, 12401],
    ]);
  },

  // canon:pz0s2d — A row removed as unlawful to hold is not exported; a marker travels in its place
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  "a tombstone is put back in its own project, and says nothing of the hold": async (state) => {
    const drafts = notesTable("drafts");
    const projects = ["PROJ-2026-aaaaaaaaaaaaaaaa", "PROJ-2026-bbbbbbbbbbbbbbbb"] as Id<"PROJ">[];
    const over = () => {
      const store = storeOver(state);
      const scopes = value(
        bindPackage(store, { name: APP, scope: "project", tables: [drafts], idKinds: [], dependsOn: [] }),
      );
      return { store, handles: projects.map((project) => projectStore(scopes, project)) };
    };
    const from = over();
    for (const [i, handle] of from.handles.entries()) {
      write(handle, sql`INSERT INTO ${drafts} (id) VALUES (${`gone-${i}`})`);
      await expunged(handle, drafts, { id: `gone-${i}` });
    }
    const before = from.handles.map((handle) => tombstones(handle, 0, 10).tombstones);
    const copy = carried(from.store);
    await emptied(state);
    const to = over();
    const restorer = opened(to.store, copy);
    putAll(restorer, copy);
    const held = copy.tombstones.find((one) => one.scope === "project")?.held ?? [];
    assert.equal(value(restoreTombstones(restorer, BY, "project", 0, held)), "already_held");
    refusedWith(restoreTombstones(restorer, BY, "project", 2, held), "page_out_of_order");
    assert.deepEqual(
      restoredSoFar(restorer)?.tombstones.map(({ scope, pages, held: n }) => [scope, pages, n]),
      SCOPES.map((scope) => [scope, 1, scope === "project" ? 2 : 0]),
    );
    value(closeRestoration(restorer));
    assert.deepEqual(
      to.handles.map((handle) => tombstones(handle, 0, 10).tombstones),
      before.map((all) => all.map((one) => ({ ...one, hold: { over: { form: "whole" }, stands: null } }))),
    );
  },

  // canon:h6t7f0 — Every change to a package's tables ships with its migration
  "rows taken by an earlier release are put back in its shape and brought forward by their owner's own migrations":
    async (state) => {
      const one: Migration["statements"] = (t) => [sql`CREATE TABLE ${t} (id TEXT NOT NULL, words TEXT)`];
      const two: Migration["statements"] = (t) => [
        sql`ALTER TABLE ${t} ADD COLUMN size INTEGER NOT NULL DEFAULT 0`,
        sql`CREATE INDEX ${t}_by_size ON ${t} (size)`,
      ];
      const old = steps("log", one);
      const log = steps("log", one, two);
      const earlier = bound(state, [old]);
      add(earlier.handle, old, { id: "a", words: "first" }, { id: "b", words: "second" }, { id: "c", words: null });
      const copy = carried(earlier.store);
      await emptied(state);
      const to = bound(state, [log]);
      const restorer = opened(to.store, copy);
      const [table] = copy.tables;
      assert.ok(table !== undefined);
      value(restoreRows(restorer, BY, table, 0, table.pages[0] ?? []));
      // The copy starts again with half its rows in the earlier shape.
      const restarted = bound(state, [log]);
      const again = value(nameRestorer(restarted.store, RESTORE));
      putAll(again, copy);
      value(closeRestoration(again));
      assert.deepEqual(rowsIn(restarted.handle, log), [
        { id: "a", words: "first", write_order: 1, size: 0 },
        { id: "b", words: "second", write_order: 2, size: 0 },
        { id: "c", words: null, write_order: 3, size: 0 },
      ]);
      assert.equal(carried(bound(state, [log]).store).tables[0]?.step, 2);
      refusedWith(
        transact(restarted.handle, attribution(), (tx) => run(tx, sql`UPDATE ${log} SET size = 1`)),
        "table_append_only",
      );
    },

  // canon:h6t7f0 — Every change to a package's tables ships with its migration
  "rows a later migration cannot take leave the restoration open": async (state) => {
    const one: Migration["statements"] = (t) => [sql`CREATE TABLE ${t} (id TEXT NOT NULL)`];
    const two: Migration["statements"] = (t) => [sql`CREATE UNIQUE INDEX ${t}_once ON ${t} (length(id))`];
    const table = { scope: "corpus", owner: APP, table: "log", step: 1 } as const;
    const { store } = bound(state, [steps("log", one, two)]);
    const restorer = value(nameRestorer(store, RESTORE));
    value(openRestoration(restorer, [table], []));
    value(
      restoreRows(restorer, BY, table, 0, [
        { id: "a", write_order: 1 },
        { id: "b", write_order: 2 },
      ]),
    );
    refusedWith(closeRestoration(restorer), "migration_failed");
    assert.equal(restoredSoFar(restorer)?.tables[0]?.rows, 2);
  },

  "a copy something else wrote in is not closed": async (state) => {
    const [notes, others] = [notesTable(), notesTable("others")];
    const open = async (planned: readonly RestoredTable[]) => {
      await emptied(state);
      const made = bound(state, [notes, others]);
      return {
        ...made,
        restorer: opened(made.store, { tables: planned as Carried["tables"], tombstones: [], floors: [] }),
      };
    };
    for (const table of [notes, others]) {
      const { handle, restorer } = await open([{ ...NOTE, step: 1 }]);
      value(restoreRows(restorer, BY, NOTE, 0, [{ id: "n1", body: null, bundle: null }]));
      write(handle, sql`INSERT INTO ${table} (id) VALUES ('from elsewhere')`);
      refusedWith(closeRestoration(restorer), "copy_disturbed", table.name);
    }
    const ways: Record<string, (table: TableDeclaration) => readonly Statement[]> = {
      "a row changed": (table) => [sql`UPDATE ${table} SET body = 'forged'`],
      "a row removed and one added": (table) => [
        sql`DELETE FROM ${table}`,
        sql`INSERT INTO ${table} (id) VALUES ('n2')`,
      ],
      "a row replaced": (table) => [sql`INSERT OR REPLACE INTO ${table} (id, body) VALUES ('n1', 'forged')`],
    };
    const closed = plain("notes", (t) => [sql`CREATE TABLE ${t} (id TEXT PRIMARY KEY, body TEXT, bundle TEXT)`], {
      exportClass: "never",
    });
    for (const table of [notes, closed])
      for (const [label, statements] of Object.entries(ways)) {
        await emptied(state);
        const made = bound(state, [table]);
        const restoring = opened(made.store, {
          tables: [{ ...NOTE, step: 1, pages: [] }],
          tombstones: [],
          floors: [],
        });
        value(restoreRows(restoring, BY, NOTE, 0, [{ id: "n1", body: null, bundle: null }]));
        write(made.handle, ...statements(table));
        assert.equal(rowsIn(made.handle, table).length, 1, label);
        refusedWith(closeRestoration(restoring), "copy_disturbed", label);
      }
    const { store, handle, restorer } = await open([{ ...NOTE, step: 1 }]);
    value(registerHoldCheck(store, async () => false));
    write(handle, sql`INSERT INTO ${notes} (id) VALUES ('n1')`);
    await expunged(handle, notes, { id: "n1" });
    refusedWith(closeRestoration(restorer), "copy_disturbed", "a tombstone");
  },

  // canon:sp4px8 — The text index is kept inside the protected store
  "a full-text index over a table's rows finds the ones put back, and is judged once they all are": async (state) => {
    const notes = notesTable();
    const index = plain(
      "index",
      (t) => [sql`CREATE VIRTUAL TABLE ${t} USING fts5(body, content='${notes}', content_rowid='rowid')`],
      { derivedFrom: ["notes"] },
    );
    const { store, handle } = bound(state, [notes, index]);
    const restorer = opened(store, { tables: [{ ...NOTE, step: 1, pages: [] }], tombstones: [], floors: [] });
    assert.deepEqual(
      restorableTables(restorer).map(({ scope, table, madeByStore }) => [scope, table, madeByStore]),
      [
        ["corpus", "notes", false],
        ["corpus", "index", true],
      ],
    );
    value(restoreRows(restorer, BY, NOTE, 0, [{ id: "n1", body: "the harbor lease", bundle: null }]));
    value(closeRestoration(restorer));
    assert.equal(value(read(handle, sql`SELECT body FROM ${index} WHERE ${index} MATCH 'harbor'`)).length, 1);
  },

  // canon:x5344y — Every package declares its scope, and the store hands out handles by scope
  "a table kept in every scope is put back in each": (state) => {
    const store = storeOver(state);
    const bundles = notesTable("bundles");
    const record = pkg("kernel-record");
    const stores = value(bindEveryScope(store, { name: record, tables: [bundles], idKinds: [], dependsOn: [] }));
    const tables = SCOPES.map((scope) => ({ scope, owner: record, table: "bundles", step: 1, pages: [] }));
    const restorer = opened(store, { tables, tombstones: [], floors: [] });
    for (const table of tables)
      value(restoreRows(restorer, BY, table, 0, [{ id: table.scope, body: null, bundle: null }]));
    value(closeRestoration(restorer));
    assert.deepEqual(
      rowsIn(stores.corpus, bundles).map((row) => row.id),
      ["corpus"],
    );
    assert.deepEqual(
      rowsIn(stores.published, bundles).map((row) => row.id),
      ["published"],
    );
  },
});
