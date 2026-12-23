// Opening the store, binding packages with their migrations, the one package kept in every scope, and obtaining the
// team's storage object on the runtime's own namespace.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  append,
  bindEveryScope,
  bindPackage,
  declareTable,
  type Migration,
  obtainStorageObject,
  openStore,
  type PackageStore,
  projectStore,
  read,
  run,
  type Scope,
  sql,
  storagePlace,
  transact,
} from "../../contract.ts";
import {
  attribution,
  entriesTable,
  kind,
  notesTable,
  pkg,
  raw,
  refusedWith,
  STORE_NAME,
  storeOver,
  testClock,
  testRandomness,
  value,
} from "./support.ts";

const create: Migration = {
  step: 1,
  statements: (t) => [sql`CREATE TABLE ${t} (id TEXT PRIMARY KEY, body TEXT)`],
};
const addTitle: Migration = {
  step: 2,
  statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN title TEXT`, sql`UPDATE ${t} SET title = 'untitled'`],
};

const table = (migrations: readonly Migration[]) =>
  value(
    declareTable({
      name: "items",
      mode: "mutable",
      key: [],
      purge: "clear",
      exportClass: "exported",
      bundleColumn: null,
      migrations,
    }),
  );

const schema = (state: DurableObjectState) => raw(state, "SELECT type, name FROM sqlite_master ORDER BY name");

function write(store: PackageStore, statement: ReturnType<typeof sql>) {
  return transact(store, attribution(), (tx) => run(tx, statement));
}

export const Cases = casesObject({
  "opening writes nothing, and a binding that is not a storage object's storage is refused": (state) => {
    const before = schema(state);
    value(openStore(state.storage, STORE_NAME, testClock(), testRandomness()));
    assert.deepEqual(schema(state), before);
    for (const binding of [undefined, null, {}, state, { sql: {} }, { ...state.storage, sql: null }, "storage"]) {
      refusedWith(openStore(binding, STORE_NAME, testClock(), testRandomness()), "binding_unusable");
    }
  },

  // canon:h6t7f0 — Every change to a package's tables ships with its migration
  "binding runs a package's migrations in order and returns a handle on its own tables": (state) => {
    const items = table([create, addTitle]);
    const store = value(
      bindPackage(storeOver(state), {
        name: pkg("app-items"),
        scope: "head",
        tables: [items],
        idKinds: [],
        dependsOn: [],
      }),
    );
    value(write(store, sql`INSERT INTO ${items} (id, body) VALUES (${"i1"}, ${"first"})`));
    assert.deepEqual(value(read(store, sql`SELECT id, body, title FROM ${items}`)), [
      { id: "i1", body: "first", title: null },
    ]);
  },

  // canon:h6t7f0 — Every change to a package's tables ships with its migration
  "a migration runs once: binding again after a restart runs only the steps not yet run, against the stored data": (
    state,
  ) => {
    const declaration = (migrations: readonly Migration[]) => ({
      name: pkg("app-items"),
      scope: "head" as const,
      tables: [table(migrations)],
      idKinds: [],
      dependsOn: [],
    });
    const first = declaration([create]);
    const before = value(bindPackage(storeOver(state), first));
    value(write(before, sql`INSERT INTO ${first.tables[0]!} (id, body) VALUES (${"i1"}, ${"kept"})`));
    const second = declaration([create, addTitle]);
    const after = value(bindPackage(storeOver(state), second));
    assert.deepEqual(value(read(after, sql`SELECT id, body, title FROM ${second.tables[0]!}`)), [
      { id: "i1", body: "kept", title: "untitled" },
    ]);
    assert.ok(bindPackage(storeOver(state), second).ok, "a third binding has nothing to run");
  },

  // canon:h6t7f0 — Every change to a package's tables ships with its migration
  "a migration that fails keeps nothing of that package's migrations, and the package is not bound": (state) => {
    const broken: Migration = {
      step: 2,
      statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN title TEXT`, sql`NOT SQL`],
    };
    const store = storeOver(state);
    const name = pkg("app-items");
    const failing = {
      name,
      scope: "head" as const,
      tables: [notesTable(), table([create, broken])],
      idKinds: [],
      dependsOn: [],
    };
    const before = schema(state);
    refusedWith(bindPackage(store, failing), "migration_failed");
    assert.deepEqual(
      schema(state).filter((row) => String(row.name).includes("app_items")),
      before.filter((row) => String(row.name).includes("app_items")),
    );
    const fixed = table([create, addTitle]);
    const bound = value(bindPackage(store, { ...failing, tables: [notesTable(), fixed] }));
    assert.deepEqual(value(read(bound, sql`SELECT id, title FROM ${fixed}`)), []);
  },

  "stored data ahead of the steps declared fails the binding": (state) => {
    const declaration = (migrations: readonly Migration[]) => ({
      name: pkg("app-items"),
      scope: "head" as const,
      tables: [table(migrations)],
      idKinds: [],
      dependsOn: [],
    });
    value(bindPackage(storeOver(state), declaration([create, addTitle])));
    refusedWith(bindPackage(storeOver(state), declaration([create])), "migration_failed");
  },

  // canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
  // canon:28aawv — The append-only surfaces
  "a migration changes an append-only table's shape, never its rows, its columns or its guards": (state) => {
    const entries = entriesTable();
    const declaration = (extra: Migration["statements"] | null) => {
      const migrations = [...entries.migrations, ...(extra === null ? [] : [{ step: 2, statements: extra }])];
      return {
        name: pkg("app-log"),
        scope: "corpus" as const,
        tables: [value(declareTable({ ...entries, migrations }))],
        idKinds: [],
        dependsOn: [],
      };
    };
    const first = declaration(null);
    const log = first.tables[0]!;
    value(
      transact(value(bindPackage(storeOver(state), first)), attribution(), (tx) =>
        append(tx, log, { bundle: "B1", entry: "e1", body: "x" }),
      ),
    );
    const refused: Migration["statements"][] = [
      (t) => [sql`UPDATE ${t} SET note = 'migrated'`],
      (t) => [sql`DELETE FROM ${t}`],
      (t) => [sql`INSERT INTO ${t} (bundle, entry, body) VALUES ('B1', 'e2', 'sideways')`],
      (t) => [sql`DROP TABLE ${t}`],
      (t) => [sql`ALTER TABLE ${t} DROP COLUMN body`],
      (t) => [sql`ALTER TABLE ${t} RENAME COLUMN body TO text`],
      (t) => [sql`ALTER TABLE ${t} RENAME TO elsewhere`],
      (t) => [sql`CREATE TRIGGER ${t}_quiet BEFORE UPDATE ON ${t} BEGIN SELECT 1; END`],
    ];
    for (const statements of refused)
      refusedWith(bindPackage(storeOver(state), declaration(statements)), "migration_failed");
    const widened = declaration((t) => [sql`ALTER TABLE ${t} ADD COLUMN source TEXT`]);
    const after = value(bindPackage(storeOver(state), widened));
    assert.deepEqual(value(read(after, sql`SELECT entry, body, note, source FROM ${widened.tables[0]!}`)), [
      { entry: "e1", body: "x", note: "none", source: null },
    ]);
    refusedWith(write(after, sql`UPDATE ${widened.tables[0]!} SET note = 'edited'`), "table_append_only");
  },

  // canon:k297kf — Of two promotions at the same instant, the first written is the earlier
  "an append-only table keeps its rows' order however the statement that makes it is written": (state) => {
    const made: Readonly<Record<string, Migration["statements"]>> = {
      plain: (t) => [sql`CREATE TABLE ${t} (id TEXT NOT NULL, body TEXT, PRIMARY KEY (id), CHECK (body <> ''))`],
      spread: (t) => [
        sql`create table if not exists ${t}
        (id TEXT NOT NULL, body TEXT)`,
      ],
      remarked: (t) => [sql`CREATE TABLE ${t} /* what was said */ (id TEXT NOT NULL, body TEXT)`],
    };
    const tables = Object.entries(made).map(([name, statements]) =>
      value(declareTable({ ...entriesTable(), name, key: ["id"], migrations: [{ step: 1, statements }] })),
    );
    const store = value(
      bindPackage(storeOver(state), {
        name: pkg("app-log"),
        scope: "corpus",
        tables,
        idKinds: [],
        dependsOn: [],
      }),
    );
    for (const log of tables) {
      for (const id of ["b", "a"]) {
        value(transact(store, attribution(), (tx) => append(tx, log, { id, body: "said" })));
      }
      assert.deepEqual(value(read(store, sql`SELECT id, write_order FROM ${log} ORDER BY write_order`)), [
        { id: "b", write_order: 1 },
        { id: "a", write_order: 2 },
      ]);
    }
  },

  // canon:h6t7f0 — Every change to a package's tables ships with its migration
  "the migrations that make an append-only table may write its first rows by the places of its declared columns": (
    state,
  ) => {
    const made: Migration = { step: 1, statements: (t) => [sql`CREATE TABLE ${t} (id TEXT NOT NULL, body TEXT)`] };
    const filled: Migration = { step: 2, statements: (t) => [sql`INSERT INTO ${t} VALUES ('a', 'said')`] };
    const both: Migration = { step: 1, statements: (t) => [...made.statements(t), ...filled.statements(t)] };
    const tables = Object.entries({ apart: [made, filled], at_once: [both] }).map(([name, migrations]) =>
      value(declareTable({ ...entriesTable(), name, key: ["id"], migrations })),
    );
    const name = pkg("app-log");
    const store = value(bindPackage(storeOver(state), { name, scope: "corpus", tables, idKinds: [], dependsOn: [] }));
    for (const log of tables) {
      value(transact(store, attribution(), (tx) => append(tx, log, { id: "b", body: "added" })));
      assert.deepEqual(value(read(store, sql`SELECT id, body, write_order FROM ${log} ORDER BY write_order`)), [
        { id: "a", body: "said", write_order: null },
        { id: "b", body: "added", write_order: 1 },
      ]);
    }
  },

  // canon:h6t7f0 — Every change to a package's tables ships with its migration
  // canon:mxqax7 — No package issues SQL directly; storage is reached only through the store's handle
  "a migration changes only its own table, its indexes and its triggers": (state) => {
    const side = notesTable("side");
    const declaration = (extra: Migration["statements"] | null) => ({
      name: pkg("app-items"),
      scope: "head" as const,
      tables: [table(extra === null ? [create] : [create, { step: 2, statements: extra }]), side],
      idKinds: [],
      dependsOn: [],
    });
    value(bindPackage(storeOver(state), declaration(null)));
    const before = schema(state);
    const refused: Migration["statements"][] = [
      (t) => [sql`CREATE TABLE ${t}_extra (x TEXT)`],
      () => [sql`CREATE TABLE loose (x TEXT)`],
      () => [sql`CREATE TEMP TABLE scratch (x TEXT)`],
      () => [sql`DROP TABLE ${side}`],
      () => [sql`ALTER TABLE ${side} ADD COLUMN x TEXT`],
      () => [sql`CREATE INDEX ${side}_late ON ${side} (body)`],
      (t) => [sql`CREATE TRIGGER ${t}_spill AFTER INSERT ON ${side} BEGIN DELETE FROM ${t}; END`],
      () => [sql`CREATE VIEW peek AS SELECT 1`],
    ];
    for (const statements of refused) {
      refusedWith(bindPackage(storeOver(state), declaration(statements)), "migration_failed");
    }
    assert.deepEqual(schema(state), before);
    const stamped = declaration((t) => [
      sql`CREATE INDEX ${t}_by_body ON ${t} (body)`,
      sql`CREATE TRIGGER ${t}_stamp AFTER INSERT ON ${t} BEGIN UPDATE ${t} SET body = 'stamped' WHERE id = NEW.id; END`,
    ]);
    const store = value(bindPackage(storeOver(state), stamped));
    value(write(store, sql`INSERT INTO ${stamped.tables[0]!} (id, body) VALUES (${"i1"}, ${"given"})`));
    assert.deepEqual(value(read(store, sql`SELECT body FROM ${stamped.tables[0]!}`)), [{ body: "stamped" }]);
  },

  "a package's name is bound once, its tables' names are its own, and an id prefix is one package's": (state) => {
    const store = storeOver(state);
    const base = {
      scope: "head" as const,
      tables: [notesTable()],
      idKinds: [kind("NOTE", "sequential")],
      dependsOn: [],
    };
    value(bindPackage(store, { ...base, name: pkg("app-notes") }));
    refusedWith(bindPackage(store, { ...base, name: pkg("app-notes"), idKinds: [] }), "package_bound");
    refusedWith(
      bindPackage(store, { ...base, name: pkg("app-two"), tables: [notesTable(), notesTable()], idKinds: [] }),
      "table_duplicated",
    );
    const taken = bindPackage(store, { ...base, name: pkg("app-three") });
    refusedWith(taken, "prefix_taken");
    assert.equal(taken.ok ? null : taken.heldBy, "@civicsmith/app-notes");
    const twice = bindPackage(store, {
      ...base,
      name: pkg("app-four"),
      idKinds: [kind("TWO", "sequential"), kind("TWO", "opaque")],
    });
    refusedWith(twice, "prefix_taken");
    assert.ok(bindPackage(store, { ...base, name: pkg("app-five"), idKinds: [kind("FIVE", "opaque")] }).ok);
  },

  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "tables derived from each other are refused, however many are between them; one derived by steps binds": (state) => {
    const bind = (sources: Readonly<Record<string, readonly string[]>>) =>
      bindPackage(storeOver(state), {
        name: pkg("app-derived"),
        scope: "head",
        tables: Object.entries(sources).map(([name, derivedFrom]) =>
          value(declareTable({ ...notesTable(name), derivedFrom })),
        ),
        idKinds: [],
        dependsOn: [],
      });
    refusedWith(bind({ a: ["b"], b: ["a"] }), "source_undeclared");
    refusedWith(bind({ held: [], a: ["held", "b"], b: ["c"], c: ["a"] }), "source_undeclared");
    assert.ok(bind({ last: ["middle", "held"], middle: ["held"], held: [] }).ok);
  },

  "a table whose columns hide every name of the engine's row number is refused": (state) => {
    const bind = (statements: Migration["statements"]) =>
      bindPackage(storeOver(state), {
        name: pkg("app-items"),
        scope: "head",
        tables: [table([{ step: 1, statements }])],
        idKinds: [],
        dependsOn: [],
      });
    refusedWith(
      bind((t) => [sql`CREATE TABLE ${t} (rowid, _rowid_, OID)`]),
      "migration_failed",
    );
    assert.ok(bind((t) => [sql`CREATE TABLE ${t} (rowid, OID)`]).ok);
  },

  "a table derived from itself, or from a table its package does not declare, is refused": (state) => {
    const derived = (derivedFrom: readonly string[]) => value(declareTable({ ...notesTable("derived"), derivedFrom }));
    const bind = (derivedFrom: readonly string[]) =>
      bindPackage(storeOver(state), {
        name: pkg("app-derived"),
        scope: "head",
        tables: [notesTable(), derived(derivedFrom)],
        idKinds: [],
        dependsOn: [],
      });
    refusedWith(bind(["derived"]), "source_undeclared");
    refusedWith(bind(["notes", "elsewhere"]), "source_undeclared");
    refusedWith(bind(["@civicsmith/app-derived"]), "source_undeclared");
    assert.ok(bind(["notes", "@civicsmith/kernel-record"]).ok);
  },

  // canon:x5344y — Every package declares its scope, and the store hands out handles by scope
  "two packages may name a table alike; each handle reaches its own": (state) => {
    const store = storeOver(state);
    const mine = notesTable();
    const theirs = notesTable();
    const a = value(
      bindPackage(store, { name: pkg("app-a"), scope: "head", tables: [mine], idKinds: [], dependsOn: [] }),
    );
    const b = value(
      bindPackage(store, { name: pkg("app-b"), scope: "head", tables: [theirs], idKinds: [], dependsOn: [] }),
    );
    value(write(a, sql`INSERT INTO ${mine} (id, body) VALUES (${"n1"}, ${"a's"})`));
    assert.deepEqual(value(read(b, sql`SELECT id FROM ${theirs}`)), []);
    assert.deepEqual(value(read(a, sql`SELECT body FROM ${mine}`)), [{ body: "a's" }]);
  },

  // canon:x5344y — Every package declares its scope, and the store hands out handles by scope
  "the package kept in every scope has a handle on each scope, each reaching that scope's set of its tables": (
    state,
  ) => {
    const store = storeOver(state);
    const indexed: Migration = { step: 2, statements: (t) => [sql`CREATE INDEX ${t}_by_body ON ${t} (body)`] };
    const notes = value(declareTable({ ...notesTable(), migrations: [...notesTable().migrations, indexed] }));
    const record = value(
      bindEveryScope(store, { name: pkg("kernel-record"), tables: [notes], idKinds: [], dependsOn: [] }),
    );
    const scopes: readonly Exclude<Scope, "project">[] = ["head", "corpus", "meaning", "published"];
    for (const scope of scopes) {
      value(write(record[scope], sql`INSERT INTO ${notes} (id, body) VALUES (${scope}, ${"in " + scope})`));
    }
    const project = projectStore(record.project, "PROJ-2026-0001" as never);
    value(write(project, sql`INSERT INTO ${notes} (id, body) VALUES (${"project"}, ${"in project"})`));
    for (const scope of scopes) {
      assert.deepEqual(value(read(record[scope], sql`SELECT id FROM ${notes}`)), [{ id: scope }], scope);
    }
    assert.deepEqual(value(read(project, sql`SELECT id FROM ${notes}`)), [{ id: "project" }]);
  },

  // canon:x5344y — Every package declares its scope, and the store hands out handles by scope
  "one package only is kept in every scope; a name already bound cannot be": (state) => {
    const store = storeOver(state);
    value(bindPackage(store, { name: pkg("app-notes"), scope: "head", tables: [], idKinds: [], dependsOn: [] }));
    refusedWith(
      bindEveryScope(store, { name: pkg("app-notes"), tables: [], idKinds: [], dependsOn: [] }),
      "package_bound",
    );
    value(bindEveryScope(store, { name: pkg("kernel-record"), tables: [notesTable()], idKinds: [], dependsOn: [] }));
    const second = bindEveryScope(store, { name: pkg("app-other"), tables: [], idKinds: [], dependsOn: [] });
    refusedWith(second, "every_scope_taken");
    assert.equal(second.ok ? null : second.heldBy, "@civicsmith/kernel-record");
    refusedWith(
      bindPackage(store, { name: pkg("kernel-record"), scope: "head", tables: [], idKinds: [], dependsOn: [] }),
      "package_bound",
    );
  },

  // canon:vkf4bz — A project scope, one per project, holds the project's own thinking
  "a project-scoped package's handle names no project until one is opened from it": (state) => {
    const notes = notesTable();
    const scopes = value(
      bindPackage(storeOver(state), {
        name: pkg("app-drafts"),
        scope: "project",
        tables: [notes],
        idKinds: [],
        dependsOn: [],
      }),
    );
    assert.throws(() => read(scopes as never, sql`SELECT 1`), TypeError);
    const one = projectStore(scopes, "PROJ-2026-0001" as never);
    value(write(one, sql`INSERT INTO ${notes} (id, body, bundle) VALUES (${"d1"}, ${"draft"}, ${"PROJ-2026-0001"})`));
    assert.deepEqual(value(read(one, sql`SELECT id FROM ${notes} WHERE bundle = ${"PROJ-2026-0001"}`)), [{ id: "d1" }]);
  },

  // canon:r1vgyv — A level 1 team's placement cannot be changed once its record is created; a team that must move makes a new copy by export and import
  "on the runtime's namespace, the object obtained with a hint and a generation is the one its place names": async (
    _state,
    env,
  ) => {
    const bindings = { STORE: env.CASES, STORE_LOCATION: "wnam", STORE_GENERATION: "2" };
    const stub = value(obtainStorageObject(bindings, STORE_NAME)) as unknown as DurableObjectStub & {
      names(): Promise<string[]>;
    };
    assert.ok(stub.id.equals(env.CASES.idFromName(storagePlace(bindings, STORE_NAME).objectName)));
    assert.ok(stub.id.equals(env.CASES.idFromName("oakland-team~g2")));
    assert.ok((await stub.names()).length > 0, "the object answers");
  },
});
