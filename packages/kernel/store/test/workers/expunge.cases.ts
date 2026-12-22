// Expunging, and the tombstones it leaves.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  append,
  bindPackage,
  declareTable,
  type ExpungeGround,
  expunge,
  type PackageStore,
  projectStore,
  purge,
  type Row,
  read,
  registerHoldCheck,
  run,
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
  notesTable,
  pkg,
  refusedWith,
  STORE_NAME,
  storeOver,
  testClock,
  value,
} from "./support.ts";

const ana = actor("ana");
const confidential: ExpungeGround = { ground: "confidential" };

type SetUp = { store: Store; handle: PackageStore; notes: TableDeclaration; entries: TableDeclaration };

function setUp(state: DurableObjectState): SetUp {
  const store = storeOver(state, testClock(Date.UTC(2026, 11, 21, 12, 0, 0)));
  const notes = notesTable();
  const entries = entriesTable();
  const handle = value(
    bindPackage(store, { name: pkg("app-log"), scope: "corpus", tables: [notes, entries], idKinds: [], dependsOn: [] }),
  );
  value(
    transact(handle, attribution(), (tx) => {
      value(
        run(
          tx,
          sql`INSERT INTO ${notes} (id, body, bundle) VALUES (${"n1"}, ${"secret"}, ${"B1"}), (${"n2"}, ${"kept"}, ${"B1"})`,
        ),
      );
      value(append(tx, entries, { bundle: "B1", entry: "e1", body: "secret" }));
      value(append(tx, entries, { bundle: "B1", entry: "e2", body: "secret too" }));
      return append(tx, entries, { bundle: "B2", entry: "e1", body: "kept" });
    }),
  );
  value(registerHoldCheck(store, async () => false));
  return { store, handle, notes, entries };
}

const expungeIn = (handle: PackageStore, table: TableDeclaration, key: Row, ground: ExpungeGround = confidential) =>
  transact(handle, attribution(), (tx) => expunge(tx, table, key, ground, ana));

export const Cases = casesObject({
  // canon:2fvj3r — Expunging
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  "expunging removes the rows holding the key, append-only or not, and leaves a tombstone holding none of their content":
    (state) => {
      const { handle, notes, entries } = setUp(state);
      const tombstone = value(expungeIn(handle, entries, { bundle: "B1" }));
      assert.deepEqual(tombstone, {
        owner: "@civicsmith/app-log",
        table: "entries",
        key: { bundle: "B1" },
        ground: { ground: "confidential" },
        by: ana,
        at: "2026-12-21T12:00:00.000Z",
      });
      assert.deepEqual(value(read(handle, sql`SELECT bundle, entry FROM ${entries}`)), [{ bundle: "B2", entry: "e1" }]);
      value(expungeIn(handle, notes, { id: "n1" }, { ground: "court_order", order: "Case 26-CV-118, order of 3 Dec" }));
      assert.deepEqual(value(read(handle, sql`SELECT id FROM ${notes}`)), [{ id: "n2" }]);
      const listed = tombstones(handle, 0, 10);
      assert.deepEqual(
        listed.tombstones.map((t) => [t.table, t.key, t.ground.ground]),
        [
          ["entries", { bundle: "B1" }, "confidential"],
          ["notes", { id: "n1" }, "court_order"],
        ],
      );
      assert.ok(!JSON.stringify(listed).includes("secret"), "no tombstone holds what was removed");
    },

  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  "each of the four grounds is kept with what it names; one that names no order or demand where it needs one is refused":
    (state) => {
      const { handle, notes, entries } = setUp(state);
      const grounds: ExpungeGround[] = [
        { ground: "unlawful_to_hold" },
        { ground: "confidential" },
        { ground: "court_order", order: "Order 7" },
        { ground: "lawful_demand", demandKind: "subpoena", demand: "Demand 12" },
      ];
      const keys: [TableDeclaration, Row][] = [
        [notes, { id: "n1" }],
        [notes, { id: "n2" }],
        [entries, { bundle: "B1", entry: "e1" }],
        [entries, { bundle: "B1", entry: "e2" }],
      ];
      grounds.forEach((ground, i) => {
        const [table, key] = keys[i]!;
        assert.deepEqual(value(expungeIn(handle, table, key, ground)).ground, ground);
      });
      assert.deepEqual(
        tombstones(handle, 0, 10).tombstones.map((t) => t.ground),
        grounds,
      );
      const incomplete = [
        { ground: "court_order", order: "" },
        { ground: "court_order", order: "  " },
        { ground: "lawful_demand", demandKind: "", demand: "Demand 12" },
        { ground: "lawful_demand", demandKind: "subpoena", demand: "" },
        { ground: "a_reason_of_my_own" },
      ] as unknown as ExpungeGround[];
      for (const ground of incomplete)
        refusedWith(expungeIn(handle, entries, { bundle: "B2" }, ground), "ground_incomplete");
      assert.equal(
        value(read(handle, sql`SELECT count(*) AS n FROM ${entries}`))[0]?.n,
        1,
        "a refused expunging removes nothing",
      );
    },

  "expunging reaches only the package's own tables, by a key of their columns, and refuses a key no row holds": (
    state,
  ) => {
    const { store, handle, entries } = setUp(state);
    const other = value(
      bindPackage(store, { name: pkg("app-other"), scope: "corpus", tables: [], idKinds: [], dependsOn: [] }),
    );
    refusedWith(expungeIn(other, entries, { bundle: "B1" }), "table_unreachable");
    refusedWith(expungeIn(handle, entries, {}), "row_malformed");
    refusedWith(expungeIn(handle, entries, { colour: "red" }), "row_malformed");
    refusedWith(expungeIn(handle, entries, { bundle: "B9" }), "nothing_to_expunge");
    assert.equal(value(read(handle, sql`SELECT count(*) AS n FROM ${entries}`))[0]?.n, 3);
    assert.deepEqual(tombstones(handle, 0, 10).tombstones, []);
  },

  "an expunging in work that is refused is undone, its tombstone with it": (state) => {
    const { handle, entries } = setUp(state);
    const refused = transact(handle, attribution(), (tx) => {
      value(expunge(tx, entries, { bundle: "B1" }, confidential, ana));
      return { ok: false as const, code: "undone" as const };
    });
    refusedWith(refused, "undone");
    assert.equal(value(read(handle, sql`SELECT count(*) AS n FROM ${entries}`))[0]?.n, 3);
    assert.deepEqual(tombstones(handle, 0, 10), { tombstones: [], next: 0 });
  },

  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  "tombstones outlive every purge and every later expunging, and are listed in the order written, a page at a time":
    async (state) => {
      const { store, handle, notes, entries } = setUp(state);
      value(expungeIn(handle, entries, { bundle: "B1", entry: "e1" }));
      value(expungeIn(handle, entries, { bundle: "B1", entry: "e2" }));
      value(expungeIn(handle, notes, { id: "n1" }));
      value(await purge(store, STORE_NAME, { form: "bundle", bundle: "B2" as Id<string> }));
      value(await purge(store, STORE_NAME, { form: "whole" }));
      const first = tombstones(handle, 0, 2);
      assert.deepEqual(
        first.tombstones.map((t) => t.key),
        [
          { bundle: "B1", entry: "e1" },
          { bundle: "B1", entry: "e2" },
        ],
      );
      const second = tombstones(handle, first.next, 2);
      assert.deepEqual(
        second.tombstones.map((t) => t.key),
        [{ id: "n1" }],
      );
      const end = tombstones(handle, second.next, 2);
      assert.deepEqual(end, { tombstones: [], next: second.next });
      assert.deepEqual(tombstones(handle, 0, 0).tombstones, []);
      assert.equal(tombstones(handle, -5, 10).tombstones.length, 3, "a position before the start reads from it");
    },

  "a key's bytes and whole numbers are kept as given": (state) => {
    const store = storeOver(state);
    const blobs = value(
      declareTable({
        name: "blobs",
        mode: "mutable",
        key: ["digest", "size"],
        purge: "clear",
        exportClass: "exported",
        bundleColumn: null,
        migrations: [{ step: 1, statements: (t) => [sql`CREATE TABLE ${t} (digest BLOB, size INTEGER)`] }],
      }),
    );
    const handle = value(
      bindPackage(store, { name: pkg("app-blobs"), scope: "corpus", tables: [blobs], idKinds: [], dependsOn: [] }),
    );
    const digest = new Uint8Array([0, 15, 16, 255]);
    value(transact(handle, attribution(), (tx) => run(tx, sql`INSERT INTO ${blobs} VALUES (${digest}, ${9n})`)));
    value(expungeIn(handle, blobs, { digest, size: 9n }));
    assert.deepEqual(tombstones(handle, 0, 1).tombstones[0]?.key, { digest, size: 9n });
  },

  "a project's tombstones are listed through that project's handle": (state) => {
    const store = storeOver(state);
    const drafts = notesTable("drafts");
    const scopes = value(
      bindPackage(store, { name: pkg("app-drafts"), scope: "project", tables: [drafts], idKinds: [], dependsOn: [] }),
    );
    const one = projectStore(scopes, "PROJ-2026-0001" as never);
    const two = projectStore(scopes, "PROJ-2026-0002" as never);
    for (const [handle, id] of [
      [one, "d1"],
      [two, "d2"],
    ] as const) {
      value(transact(handle, attribution(), (tx) => run(tx, sql`INSERT INTO ${drafts} (id) VALUES (${id})`)));
      value(expungeIn(handle, drafts, { id }));
    }
    assert.deepEqual(
      tombstones(one, 0, 10).tombstones.map((t) => t.key),
      [{ id: "d1" }],
    );
    assert.deepEqual(
      tombstones(two, 0, 10).tombstones.map((t) => t.key),
      [{ id: "d2" }],
    );
  },

  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  // canon:2fvj3r — Expunging
  "an expunging's key names only the table's key and bundle columns, so no tombstone holds content": (state) => {
    const { store, handle, notes, entries } = setUp(state);
    refusedWith(expungeIn(handle, notes, { body: "secret" }), "row_malformed");
    refusedWith(expungeIn(handle, notes, { id: "n1", body: "secret" }), "row_malformed");
    refusedWith(expungeIn(handle, entries, { body: "secret" }), "row_malformed");
    const unkeyed = value(
      declareTable({
        name: "loose",
        mode: "mutable",
        key: [],
        purge: "clear",
        exportClass: "exported",
        bundleColumn: null,
        migrations: [{ step: 1, statements: (t) => [sql`CREATE TABLE ${t} (body TEXT)`] }],
      }),
    );
    const other = value(
      bindPackage(store, { name: pkg("app-loose"), scope: "corpus", tables: [unkeyed], idKinds: [], dependsOn: [] }),
    );
    value(transact(other, attribution(), (tx) => run(tx, sql`INSERT INTO ${unkeyed} (body) VALUES (${"secret"})`)));
    refusedWith(expungeIn(other, unkeyed, { body: "secret" }), "row_malformed");
    value(expungeIn(handle, notes, { bundle: "B1" }));
    assert.ok(!JSON.stringify(tombstones(handle, 0, 10)).includes("secret"), "no tombstone holds what was removed");
    assert.equal(tombstones(handle, 0, 10).tombstones.length, 1);
  },

  // canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
  "an expunging does not reach the published scope's past editions": (state) => {
    const store = storeOver(state);
    const editions = entriesTable("editions");
    const published = value(
      bindPackage(store, {
        name: pkg("app-editions"),
        scope: "published",
        tables: [editions],
        idKinds: [],
        dependsOn: [],
      }),
    );
    value(
      transact(published, attribution(), (tx) =>
        append(tx, editions, { bundle: "B1", entry: "e1", body: "as published" }),
      ),
    );
    refusedWith(expungeIn(published, editions, { bundle: "B1" }), "table_unreachable");
    assert.deepEqual(value(read(published, sql`SELECT body FROM ${editions}`)), [{ body: "as published" }]);
    assert.deepEqual(tombstones(published, 0, 10).tombstones, []);
  },
});
