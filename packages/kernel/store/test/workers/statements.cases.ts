// Statements through a handle: what they may name, reads, exposures, append-only tables, and the engine's refusals.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  append,
  bindPackage,
  declareExposure,
  declareTable,
  type MigratingTable,
  type PackageStore,
  read,
  run,
  type Statement,
  type Store,
  sql,
  transact,
} from "../../contract.ts";
import { attribution, entriesTable, notesTable, pkg, refusedWith, storeOver, value } from "./support.ts";

const write = (store: PackageStore, statement: Statement) => transact(store, attribution(), (tx) => run(tx, statement));

// An owner in the head with a table it exposes, a reader that depends on it, and a stranger that does not.
function exposed(store: Store) {
  const owner = pkg("app-owner");
  const notes = notesTable();
  const ownerStore = value(
    bindPackage(store, { name: owner, scope: "head", tables: [notes], idKinds: [], dependsOn: [] }),
  );
  const exposure = value(declareExposure(owner, "head", notes, ["id", "body"], "readers list notes by id"));
  const reader = value(
    bindPackage(store, { name: pkg("app-reader"), scope: "head", tables: [], idKinds: [], dependsOn: [owner] }),
  );
  const stranger = value(
    bindPackage(store, { name: pkg("app-stranger"), scope: "head", tables: [], idKinds: [], dependsOn: [] }),
  );
  const elsewhere = value(
    bindPackage(store, { name: pkg("app-elsewhere"), scope: "meaning", tables: [], idKinds: [], dependsOn: [owner] }),
  );
  value(write(ownerStore, sql`INSERT INTO ${notes} (id, body, bundle) VALUES (${"n1"}, ${"first"}, ${"B1"})`));
  return { notes, ownerStore, exposure, reader, stranger, elsewhere };
}

export const Cases = casesObject({
  // canon:mxqax7 — No package issues SQL directly; storage is reached only through the store's handle
  "every interpolated value is bound, never spliced into the text": (state) => {
    const notes = notesTable();
    const store = value(
      bindPackage(storeOver(state), {
        name: pkg("app-notes"),
        scope: "head",
        tables: [notes],
        idKinds: [],
        dependsOn: [],
      }),
    );
    const hostile = "x'); DROP TABLE notes; --";
    value(write(store, sql`INSERT INTO ${notes} (id, body) VALUES (${"n1"}, ${hostile})`));
    assert.deepEqual(value(read(store, sql`SELECT body FROM ${notes} WHERE id = ${"n1"}`)), [{ body: hostile }]);
  },

  "bytes, numbers, bigints and null are bound and read back as the values they are": (state) => {
    const kinds = value(
      declareTable({
        name: "values_held",
        mode: "mutable",
        key: [],
        purge: "clear",
        bundleColumn: null,
        migrations: [
          { step: 1, statements: (t) => [sql`CREATE TABLE ${t} (b BLOB, n REAL, i INTEGER, t TEXT, z TEXT)`] },
        ],
      }),
    );
    const store = value(
      bindPackage(storeOver(state), {
        name: pkg("app-values"),
        scope: "head",
        tables: [kinds],
        idKinds: [],
        dependsOn: [],
      }),
    );
    const bytes = new Uint8Array([0, 1, 254, 255]);
    value(write(store, sql`INSERT INTO ${kinds} VALUES (${bytes}, ${1.5}, ${42n}, ${"text"}, ${null})`));
    const [row] = value(read(store, sql`SELECT b, n, i, t, z FROM ${kinds}`));
    assert.deepEqual(row, { b: bytes, n: 1.5, i: 42, t: "text", z: null });
    assert.ok(row?.b instanceof Uint8Array);
  },

  // canon:mxqax7 — No package issues SQL directly; storage is reached only through the store's handle
  // canon:rzqj80 — Every use of another package names an item of its contract
  "a statement naming another package's own table is refused before it runs": (state) => {
    const store = storeOver(state);
    const { notes, stranger } = exposed(store);
    refusedWith(read(stranger, sql`SELECT id FROM ${notes}`), "table_unreachable");
    refusedWith(write(stranger, sql`DELETE FROM ${notes}`), "table_unreachable");
  },

  // canon:f7yeyk — An exposure is declared in the owner's contract, and its columns are then interface
  "a package that depends on an owner reads the columns its exposure promises": (state) => {
    const { exposure, reader } = exposed(storeOver(state));
    assert.deepEqual(value(read(reader, sql`SELECT id, body FROM ${exposure}`)), [{ id: "n1", body: "first" }]);
    assert.deepEqual(value(read(reader, sql`SELECT x.id FROM ${exposure} AS x WHERE x.body = ${"first"}`)), [
      { id: "n1" },
    ]);
  },

  // canon:mxqax7 — No package issues SQL directly; storage is reached only through the store's handle
  "a column the exposure does not promise is refused; the table's own columns read as before for its owner": (
    state,
  ) => {
    const { exposure, reader, ownerStore, notes } = exposed(storeOver(state));
    refusedWith(read(reader, sql`SELECT bundle FROM ${exposure}`), "column_unexposed");
    refusedWith(read(reader, sql`SELECT x.bundle FROM ${exposure} AS x`), "column_unexposed");
    refusedWith(read(reader, sql`SELECT nothing_here FROM ${exposure}`), "statement_refused");
    assert.deepEqual(value(read(ownerStore, sql`SELECT bundle FROM ${notes}`)), [{ bundle: "B1" }]);
    assert.deepEqual(value(read(ownerStore, sql`SELECT bundle FROM ${exposure}`)), [{ bundle: "B1" }]);
  },

  // canon:5q5z28 — A package's tables are private by default; exposing one widens its interface and must be justified
  "only the owner writes an exposed table": (state) => {
    const { exposure, reader, ownerStore } = exposed(storeOver(state));
    refusedWith(write(reader, sql`INSERT INTO ${exposure} (id, body) VALUES (${"n2"}, ${"no"})`), "exposure_read_only");
    refusedWith(write(reader, sql`DELETE FROM ${exposure}`), "exposure_read_only");
    value(write(ownerStore, sql`UPDATE ${exposure} SET body = ${"edited"}`));
    assert.deepEqual(value(read(reader, sql`SELECT body FROM ${exposure}`)), [{ body: "edited" }]);
  },

  // canon:rzqj80 — Every use of another package names an item of its contract
  "an exposure is read only by a package that depends on its owner": (state) => {
    const { exposure, stranger } = exposed(storeOver(state));
    refusedWith(read(stranger, sql`SELECT id FROM ${exposure}`), "table_unreachable");
  },

  // canon:egtn5n — A table is exposed only within its scope
  "an exposure is read only within its scope": (state) => {
    const { exposure, elsewhere } = exposed(storeOver(state));
    refusedWith(read(elsewhere, sql`SELECT id FROM ${exposure}`), "table_unreachable");
  },

  "an exposure's columns follow its owner's migrations": (state) => {
    const store = storeOver(state);
    const owner = pkg("app-owner");
    const first = notesTable();
    const ownerStore = value(
      bindPackage(store, { name: owner, scope: "head", tables: [first], idKinds: [], dependsOn: [] }),
    );
    value(write(ownerStore, sql`INSERT INTO ${first} (id, body) VALUES (${"n1"}, ${"first"})`));
    const reader = value(
      bindPackage(store, { name: pkg("app-reader"), scope: "head", tables: [], idKinds: [], dependsOn: [owner] }),
    );
    const before = value(declareExposure(owner, "head", first, ["id", "body"], "readers list notes"));
    value(read(reader, sql`SELECT id FROM ${before}`));
    const rebuilt = value(
      declareTable({
        ...first,
        migrations: [
          ...first.migrations,
          {
            step: 2,
            statements: (t) => [sql`ALTER TABLE ${t} DROP COLUMN body`, sql`ALTER TABLE ${t} ADD COLUMN body TEXT`],
          },
        ],
      }),
    );
    const restarted = storeOver(state);
    value(bindPackage(restarted, { name: owner, scope: "head", tables: [rebuilt], idKinds: [], dependsOn: [] }));
    const again = value(
      bindPackage(restarted, { name: pkg("app-reader"), scope: "head", tables: [], idKinds: [], dependsOn: [owner] }),
    );
    const after = value(declareExposure(owner, "head", rebuilt, ["id", "body"], "readers list notes"));
    assert.deepEqual(value(read(again, sql`SELECT id, body FROM ${after}`)), [{ id: "n1", body: null }]);
  },

  "a migrating table is named only by the migration it was given to": (state) => {
    let kept: MigratingTable | null = null;
    const table = value(
      declareTable({
        name: "kept",
        mode: "mutable",
        key: [],
        purge: "clear",
        bundleColumn: null,
        migrations: [
          {
            step: 1,
            statements: (t) => {
              kept = t;
              return [sql`CREATE TABLE ${t} (a TEXT)`];
            },
          },
        ],
      }),
    );
    const store = value(
      bindPackage(storeOver(state), {
        name: pkg("app-kept"),
        scope: "head",
        tables: [table],
        idKinds: [],
        dependsOn: [],
      }),
    );
    assert.ok(kept !== null);
    refusedWith(read(store, sql`SELECT a FROM ${kept as MigratingTable}`), "table_unreachable");
  },

  // canon:mxqax7 — No package issues SQL directly; storage is reached only through the store's handle
  "a read that would write is refused, and writes nothing": (state) => {
    const notes = notesTable();
    const store = value(
      bindPackage(storeOver(state), {
        name: pkg("app-notes"),
        scope: "head",
        tables: [notes],
        idKinds: [],
        dependsOn: [],
      }),
    );
    const refused = read(store, sql`INSERT INTO ${notes} (id) VALUES (${"n1"}) RETURNING id`);
    refusedWith(refused, "statement_refused");
    assert.equal(refused.ok ? null : refused.engineCode, "SQLITE_READONLY");
    assert.deepEqual(value(read(store, sql`SELECT id FROM ${notes}`)), []);
  },

  "the engine's refusal carries its code": (state) => {
    const notes = notesTable();
    const store = value(
      bindPackage(storeOver(state), {
        name: pkg("app-notes"),
        scope: "head",
        tables: [notes],
        idKinds: [],
        dependsOn: [],
      }),
    );
    const syntax = read(store, sql`SELEC id FROM ${notes}`);
    refusedWith(syntax, "statement_refused");
    assert.equal(syntax.ok ? null : syntax.engineCode, "SQLITE_ERROR");
    value(write(store, sql`INSERT INTO ${notes} (id) VALUES (${"n1"})`));
    value(
      transact(store, attribution(), (tx) => {
        const twice = run(tx, sql`INSERT INTO ${notes} (id) VALUES (${"n1"})`);
        refusedWith(twice, "statement_refused");
        assert.equal(twice.ok ? null : twice.engineCode, "SQLITE_CONSTRAINT_PRIMARYKEY");
        return { ok: true as const, value: null };
      }),
    );
  },

  // canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
  // canon:28aawv — The append-only surfaces
  "an append-only table refuses every update, delete and insert a statement makes, and keeps its rows": (state) => {
    const entries = entriesTable();
    const store = value(
      bindPackage(storeOver(state), {
        name: pkg("app-log"),
        scope: "corpus",
        tables: [entries],
        idKinds: [],
        dependsOn: [],
      }),
    );
    const statements = [
      sql`UPDATE ${entries} SET body = ${"changed"}`,
      sql`DELETE FROM ${entries}`,
      sql`INSERT INTO ${entries} (bundle, entry, body) VALUES (${"B1"}, ${"e2"}, ${"sideways"})`,
      sql`INSERT OR REPLACE INTO ${entries} (bundle, entry, body) VALUES (${"B1"}, ${"e1"}, ${"replaced"})`,
    ];
    value(transact(store, attribution(), (tx) => append(tx, entries, { bundle: "B1", entry: "e1", body: "kept" })));
    for (const statement of statements) refusedWith(write(store, statement), "table_append_only");
    assert.deepEqual(value(read(store, sql`SELECT entry, body FROM ${entries}`)), [{ entry: "e1", body: "kept" }]);
  },

  "a refused statement ends nothing by itself: the work goes on, and what else it wrote lands": (state) => {
    const notes = notesTable();
    const store = value(
      bindPackage(storeOver(state), {
        name: pkg("app-notes"),
        scope: "head",
        tables: [notes],
        idKinds: [],
        dependsOn: [],
      }),
    );
    const done = transact(store, attribution(), (tx) => {
      value(run(tx, sql`INSERT INTO ${notes} (id) VALUES (${"n1"})`));
      refusedWith(run(tx, sql`INSERT INTO ${notes} (id) VALUES (${"n1"})`), "statement_refused");
      return run(tx, sql`INSERT INTO ${notes} (id) VALUES (${"n2"})`);
    });
    value(done);
    assert.deepEqual(value(read(store, sql`SELECT id FROM ${notes} ORDER BY id`)), [{ id: "n1" }, { id: "n2" }]);
  },
});
