// Transactions confined to one scope, joined by value, attributed, and the keyed appends made through them.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  append,
  bindPackage,
  joinTransaction,
  type PackageStore,
  projectStore,
  read,
  run,
  type Store,
  sql,
  type TableDeclaration,
  transact,
} from "../../contract.ts";
import {
  attribution,
  entriesTable,
  notesTable,
  pkg,
  raw,
  refusedWith,
  storeOver,
  testClock,
  value,
} from "./support.ts";

type Bound = { readonly store: PackageStore; readonly table: TableDeclaration };

function bound(store: Store, name: string, scope: "head" | "corpus" = "head"): Bound {
  const table = notesTable();
  return {
    store: value(bindPackage(store, { name: pkg(name), scope, tables: [table], idKinds: [], dependsOn: [] })),
    table,
  };
}

const ids = (on: Bound) => value(read(on.store, sql`SELECT id FROM ${on.table} ORDER BY id`)).map((row) => row.id);

const insert = (id: string, on: Bound) => sql`INSERT INTO ${on.table} (id) VALUES (${id})`;

export const Cases = casesObject({
  "everything a transaction's work writes lands together": (state) => {
    const notes = bound(storeOver(state), "app-notes");
    const done = transact(notes.store, attribution(), (tx) => {
      value(run(tx, insert("n1", notes)));
      return run(tx, insert("n2", notes));
    });
    assert.ok(done.ok);
    assert.deepEqual(ids(notes), ["n1", "n2"]);
  },

  "work that returns a refusal writes nothing, and the refusal is returned": (state) => {
    const notes = bound(storeOver(state), "app-notes");
    const refused = transact(notes.store, attribution(), (tx) => {
      value(run(tx, insert("n1", notes)));
      return { ok: false as const, code: "work_refused" as const };
    });
    assert.deepEqual(refused, { ok: false, code: "work_refused" });
    assert.deepEqual(ids(notes), []);
  },

  "work that throws writes nothing, and the throw goes on to the caller": (state) => {
    const notes = bound(storeOver(state), "app-notes");
    assert.throws(
      () =>
        transact(notes.store, attribution(), (tx) => {
          value(run(tx, insert("n1", notes)));
          throw new Error("defect");
        }),
      /defect/,
    );
    assert.deepEqual(ids(notes), []);
    assert.ok(
      transact(notes.store, attribution(), (tx) => run(tx, insert("n2", notes))).ok,
      "the object is free again",
    );
  },

  "opening a second transaction while one is open is a defect, and the open one goes on": (state) => {
    const store = storeOver(state);
    const a = bound(store, "app-a");
    const b = bound(store, "app-b");
    const done = transact(a.store, attribution(), (tx) => {
      assert.throws(() => transact(b.store, attribution(), (inner) => run(inner, insert("b1", b))), /already open/);
      return run(tx, insert("a1", a));
    });
    assert.ok(done.ok);
    assert.deepEqual(ids(a), ["a1"]);
    assert.deepEqual(ids(b), []);
  },

  "a transaction is used only while its work runs": (state) => {
    const notes = bound(storeOver(state), "app-notes");
    let kept: Parameters<typeof run>[0] | null = null;
    value(
      transact(notes.store, attribution(), (tx) => {
        kept = tx;
        return { ok: true as const, value: null };
      }),
    );
    assert.throws(() => run(kept as never, insert("n1", notes)), /no longer open/);
  },

  // canon:fxd85v — Another package's handle may join a transaction open in the same scope
  "another package's handle in the same scope joins an open transaction, and its writes land in the same commit": (
    state,
  ) => {
    const store = storeOver(state);
    const owner = bound(store, "app-owner");
    const record = bound(store, "app-record");
    value(
      transact(owner.store, attribution(), (tx) => {
        value(run(tx, insert("o1", owner)));
        return run(joinTransaction(tx, record.store), insert("r1", record));
      }),
    );
    assert.deepEqual([ids(owner), ids(record)], [["o1"], ["r1"]]);
    const refused = transact(owner.store, attribution(), (tx) => {
      value(run(tx, insert("o2", owner)));
      value(run(joinTransaction(tx, record.store), insert("r2", record)));
      return { ok: false as const, code: "undone" as const };
    });
    refusedWith(refused, "undone");
    assert.deepEqual([ids(owner), ids(record)], [["o1"], ["r1"]], "the joined writes are undone with the rest");
  },

  // canon:fxd85v — Another package's handle may join a transaction open in the same scope
  "a joined transaction writes the joining package's own tables, and no other's": (state) => {
    const store = storeOver(state);
    const owner = bound(store, "app-owner");
    const record = bound(store, "app-record");
    value(
      transact(owner.store, attribution(), (tx) => {
        refusedWith(run(joinTransaction(tx, record.store), insert("x", owner)), "table_unreachable");
        return { ok: true as const, value: null };
      }),
    );
  },

  // canon:p832q6 — No transaction spans two scopes
  "a handle in another scope, or on another project, cannot join: passing one is a defect": (state) => {
    const store = storeOver(state);
    const head = bound(store, "app-head");
    const corpus = bound(store, "app-corpus", "corpus");
    const drafts = notesTable();
    const scopes = value(
      bindPackage(store, { name: pkg("app-drafts"), scope: "project", tables: [drafts], idKinds: [], dependsOn: [] }),
    );
    const marks = notesTable();
    const markScopes = value(
      bindPackage(store, { name: pkg("app-marks"), scope: "project", tables: [marks], idKinds: [], dependsOn: [] }),
    );
    value(
      transact(head.store, attribution(), (tx) => {
        assert.throws(() => joinTransaction(tx, corpus.store), /same scope/);
        return { ok: true as const, value: null };
      }),
    );
    const one = projectStore(scopes, "PROJ-2026-0001" as never);
    value(
      transact(one, attribution(), (tx) => {
        assert.throws(() => joinTransaction(tx, projectStore(markScopes, "PROJ-2026-0002" as never)), /same project/);
        const joined = joinTransaction(tx, projectStore(markScopes, "PROJ-2026-0001" as never));
        return run(joined, sql`INSERT INTO ${marks} (id) VALUES (${"m1"})`);
      }),
    );
  },

  // canon:m86wyg — A write names the version of the component that produced it
  "a transaction that wrote names the component, its version and the actor; one that wrote nothing names none": (
    state,
  ) => {
    const clock = testClock(Date.UTC(2026, 11, 21, 10, 0, 0, 250));
    const notes = bound(storeOver(state, clock), "app-notes");
    value(transact(notes.store, attribution("app-notes", "member-b"), (tx) => run(tx, insert("n1", notes))));
    value(transact(notes.store, attribution("app-notes", "member-c"), (tx) => run(tx, sql`SELECT 1`)));
    assert.deepEqual(raw(state, "SELECT owner, component, version, actor, at FROM store__head__commits"), [
      {
        owner: "@civicsmith/app-notes",
        component: "@civicsmith/app-notes",
        version: "1.4.2",
        actor: "member-b",
        at: "2026-12-21T10:00:00.250Z",
      },
    ]);
  },

  // canon:m86wyg — A write names the version of the component that produced it
  "a transaction with no version or no named actor is a defect": (state) => {
    const notes = bound(storeOver(state), "app-notes");
    const work = () => ({ ok: true as const, value: null });
    const named = attribution();
    assert.throws(
      () => transact(notes.store, { ...named, producedBy: { ...named.producedBy, version: "" } }, work),
      TypeError,
    );
    assert.throws(() => transact(notes.store, { ...named, actor: "  " as never }, work), TypeError);
  },

  // canon:k297kf — Of two promotions at the same instant, the first written is the earlier
  "appended rows read back in the order they were written, by write_order": (state) => {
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
    for (const entry of ["z", "a", "m"]) {
      assert.deepEqual(
        transact(store, attribution(), (tx) => append(tx, entries, { bundle: "B1", entry, body: entry })),
        { ok: true, value: "appended" },
      );
    }
    const rows = value(read(store, sql`SELECT entry, write_order FROM ${entries} ORDER BY write_order`));
    assert.deepEqual(
      rows.map((row) => row.entry),
      ["z", "a", "m"],
    );
    const order = rows.map((row) => Number(row.write_order));
    assert.ok(order[0]! < order[1]! && order[1]! < order[2]!);
  },

  // canon:cwtj5p — The write path refuses a history key the bundle already holds
  "a row identical in every column is already held, and a different row under a held key is refused": (state) => {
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
    const appendRow = (row: Record<string, string | number | null>) =>
      transact(store, attribution(), (tx) => append(tx, entries, row));
    value(appendRow({ bundle: "B1", entry: "e1", body: "first" }));
    assert.deepEqual(appendRow({ bundle: "B1", entry: "e1", body: "first" }), { ok: true, value: "already_held" });
    assert.deepEqual(appendRow({ bundle: "B1", entry: "e1", body: "first", note: "none" }), {
      ok: true,
      value: "already_held",
    });
    refusedWith(appendRow({ bundle: "B1", entry: "e1", body: "second" }), "key_held");
    refusedWith(appendRow({ bundle: "B1", entry: "e1", body: "first", note: "other" }), "key_held");
    refusedWith(appendRow({ bundle: "B1", entry: "e1", body: null }), "key_held");
    value(appendRow({ bundle: "B2", entry: "e1", body: "first" }));
    assert.deepEqual(value(read(store, sql`SELECT bundle, entry, body, note FROM ${entries} ORDER BY write_order`)), [
      { bundle: "B1", entry: "e1", body: "first", note: "none" },
      { bundle: "B2", entry: "e1", body: "first", note: "none" },
    ]);
  },

  "a row that lacks a key column, names a column the table lacks, or names write_order is malformed": (state) => {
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
    const appendRow = (row: Record<string, unknown>) =>
      transact(store, attribution(), (tx) => append(tx, entries, row as never));
    refusedWith(appendRow({ bundle: "B1", body: "no entry" }), "row_malformed");
    refusedWith(appendRow({ bundle: "B1", entry: "e1", colour: "red" }), "row_malformed");
    refusedWith(appendRow({ bundle: "B1", entry: "e1", write_order: 1 }), "row_malformed");
    refusedWith(appendRow({ bundle: "B1", entry: "e1", body: 2n ** 60n }), "row_malformed");
    assert.deepEqual(value(read(store, sql`SELECT entry FROM ${entries}`)), []);
  },

  "append reaches only the package's own append-only tables": (state) => {
    const store = storeOver(state);
    const entries = entriesTable();
    const notes = notesTable();
    const log = value(
      bindPackage(store, {
        name: pkg("app-log"),
        scope: "corpus",
        tables: [entries, notes],
        idKinds: [],
        dependsOn: [],
      }),
    );
    const other = value(
      bindPackage(store, { name: pkg("app-other"), scope: "corpus", tables: [], idKinds: [], dependsOn: [] }),
    );
    refusedWith(
      transact(log, attribution(), (tx) => append(tx, notes, { id: "n1" })),
      "not_append_only",
    );
    refusedWith(
      transact(other, attribution(), (tx) => append(tx, entries, { bundle: "B1", entry: "e1" })),
      "not_append_only",
    );
  },
});
