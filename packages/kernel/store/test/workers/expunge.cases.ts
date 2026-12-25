// Expunging, and the tombstones it leaves.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  append,
  askHold,
  bindPackage,
  declareTable,
  type ExpungeGround,
  expunge,
  type HoldAnswer,
  type HoldCheck,
  type OneBundle,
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
  tombstonesFor,
  transact,
  type WholeStore,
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

function setUp(state: DurableObjectState, check: HoldCheck | null = async () => false): SetUp {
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
  if (check !== null) value(registerHoldCheck(store, check));
  return { store, handle, notes, entries };
}

const WHOLE: WholeStore = { form: "whole" };

const expungeIn = (
  handle: PackageStore,
  table: TableDeclaration,
  key: Row,
  ground: ExpungeGround = confidential,
  over: WholeStore | OneBundle = WHOLE,
) =>
  askHold(handle, over, (hold) => transact(handle, attribution(), (tx) => expunge(tx, table, key, ground, ana, hold)));

export const Cases = casesObject({
  // canon:2fvj3r — Expunging
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  "expunging removes the rows holding the key, append-only or not, and leaves a tombstone holding none of their content":
    async (state) => {
      const { handle, notes, entries } = setUp(state);
      const tombstone = value(await expungeIn(handle, entries, { bundle: "B1" }));
      assert.deepEqual(tombstone, {
        owner: "@civicsmith/app-log",
        table: "entries",
        key: { bundle: "B1" },
        ground: { ground: "confidential" },
        by: ana,
        at: "2026-12-21T12:00:00.000Z",
        hold: { over: { form: "whole" }, stands: false },
      });
      assert.deepEqual(value(read(handle, sql`SELECT bundle, entry FROM ${entries}`)), [{ bundle: "B2", entry: "e1" }]);
      value(
        await expungeIn(
          handle,
          notes,
          { id: "n1" },
          { ground: "court_order", order: "Case 26-CV-118, order of 3 Dec" },
        ),
      );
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
    async (state) => {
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
      for (const [i, ground] of grounds.entries()) {
        const [table, key] = keys[i]!;
        assert.deepEqual(value(await expungeIn(handle, table, key, ground)).ground, ground);
      }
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
        refusedWith(await expungeIn(handle, entries, { bundle: "B2" }, ground), "ground_incomplete");
      assert.equal(
        value(read(handle, sql`SELECT count(*) AS n FROM ${entries}`))[0]?.n,
        1,
        "a refused expunging removes nothing",
      );
    },

  "expunging reaches only the package's own tables, by a key of their columns, and refuses a key no row holds": async (
    state,
  ) => {
    const { store, handle, entries } = setUp(state);
    const other = value(
      bindPackage(store, { name: pkg("app-other"), scope: "corpus", tables: [], idKinds: [], dependsOn: [] }),
    );
    refusedWith(await expungeIn(other, entries, { bundle: "B1" }), "table_unreachable");
    refusedWith(await expungeIn(handle, entries, {}), "row_malformed");
    refusedWith(await expungeIn(handle, entries, { colour: "red" }), "row_malformed");
    refusedWith(await expungeIn(handle, entries, { bundle: "B9" }), "nothing_to_expunge");
    assert.equal(value(read(handle, sql`SELECT count(*) AS n FROM ${entries}`))[0]?.n, 3);
    assert.deepEqual(tombstones(handle, 0, 10).tombstones, []);
  },

  "an expunging in work that is refused is undone, its tombstone with it": async (state) => {
    const { handle, entries } = setUp(state);
    const refused = await askHold(handle, WHOLE, (hold) =>
      transact(handle, attribution(), (tx) => {
        value(expunge(tx, entries, { bundle: "B1" }, confidential, ana, hold));
        return { ok: false as const, code: "undone" as const };
      }),
    );
    refusedWith(refused, "undone");
    assert.equal(value(read(handle, sql`SELECT count(*) AS n FROM ${entries}`))[0]?.n, 3);
    assert.deepEqual(tombstones(handle, 0, 10), { tombstones: [], next: 0 });
  },

  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  "tombstones outlive every purge and every later expunging, and are listed in the order written, a page at a time":
    async (state) => {
      const { store, handle, notes, entries } = setUp(state);
      value(await expungeIn(handle, entries, { bundle: "B1", entry: "e1" }));
      value(await expungeIn(handle, entries, { bundle: "B1", entry: "e2" }));
      value(await expungeIn(handle, notes, { id: "n1" }));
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

  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  "tombstones are read by table and key: those that agree with it, wider and narrower, a page at a time": async (
    state,
  ) => {
    const { store, handle, notes, entries } = setUp(state);
    const quoted = 'e"3\\é';
    value(transact(handle, attribution(), (tx) => append(tx, entries, { bundle: "B1", entry: quoted, body: "s" })));
    const e1 = { bundle: "B1", entry: "e1" };
    const e3 = { bundle: "B1", entry: quoted };
    const all = { bundle: "B1" };
    for (const [table, key] of [
      [entries, e1],
      [notes, { id: "n1" }],
      [entries, e3],
      [notes, all],
      [entries, all],
      [entries, { bundle: "B2" }],
    ] as const) {
      value(await expungeIn(handle, table, key));
    }
    const page = (table: TableDeclaration, key: Row, after = 0, limit = 10) =>
      value(tombstonesFor(handle, table, key, after, limit));
    const keys = (table: TableDeclaration, key: Row) => page(table, key).tombstones.map((t) => t.key);
    assert.deepEqual(keys(entries, all), [e1, e3, all]);
    assert.deepEqual(keys(entries, e1), [e1, all], "the row's own, and what took the whole bundle's");
    assert.deepEqual(keys(entries, e3), [e3, all]);
    assert.deepEqual(keys(entries, { entry: "e1" }), [e1], "one that names no column of the key is not told");
    assert.deepEqual(keys(notes, all), [all]);
    assert.deepEqual(keys(notes, { id: "n1" }), [{ id: "n1" }]);
    assert.deepEqual(keys(entries, { bundle: "B9" }), []);
    const first = page(entries, all, 0, 2);
    assert.deepEqual(
      first.tombstones,
      tombstones(handle, 0, 10).tombstones.filter((_, i) => i === 0 || i === 2),
    );
    const rest = page(entries, all, first.next, 2);
    assert.deepEqual(
      rest.tombstones.map((t) => t.key),
      [all],
    );
    assert.deepEqual(page(entries, all, rest.next, 2), { tombstones: [], next: rest.next });
    assert.deepEqual(page(entries, all, 0, 0), { tombstones: [], next: 0 });

    refusedWith(tombstonesFor(handle, entries, {}, 0, 10), "row_malformed");
    refusedWith(tombstonesFor(handle, entries, { body: "secret" }, 0, 10), "row_malformed");
    const other = value(
      bindPackage(store, { name: pkg("app-other"), scope: "corpus", tables: [], idKinds: [], dependsOn: [] }),
    );
    refusedWith(tombstonesFor(other, entries, all, 0, 10), "table_unreachable");
  },

  "a key's bytes and whole numbers are kept as given": async (state) => {
    const store = storeOver(state);
    value(registerHoldCheck(store, async () => false));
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
    value(await expungeIn(handle, blobs, { digest, size: 9n }));
    assert.deepEqual(tombstones(handle, 0, 1).tombstones[0]?.key, { digest, size: 9n });
    const found = (key: Row) => value(tombstonesFor(handle, blobs, key, 0, 10)).tombstones.length;
    assert.deepEqual(
      [found({ digest }), found({ digest, size: 9n }), found({ digest: new Uint8Array([0]) })],
      [1, 1, 0],
      "and are found by the same values",
    );
    value(transact(handle, attribution(), (tx) => run(tx, sql`INSERT INTO ${blobs} VALUES (${digest}, ${7})`)));
    value(await expungeIn(handle, blobs, { size: 7 }));
    for (const [size, times] of [
      [9n, 1],
      [9, 1],
      [7, 1],
      [7n, 1],
      [8, 0],
      [8n, 0],
      [9.5, 0],
      ["9", 0],
      [null, 0],
    ] as const) {
      assert.equal(found({ size }), times, `a whole number is one value, a number or a bigint: ${typeof size} ${size}`);
    }
  },

  "a project's tombstones are listed through that project's handle": async (state) => {
    const store = storeOver(state);
    value(registerHoldCheck(store, async () => false));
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
      value(await expungeIn(handle, drafts, { id }));
    }
    assert.deepEqual(
      tombstones(one, 0, 10).tombstones.map((t) => t.key),
      [{ id: "d1" }],
    );
    assert.deepEqual(
      tombstones(two, 0, 10).tombstones.map((t) => t.key),
      [{ id: "d2" }],
    );
    const found = (id: string) => value(tombstonesFor(one, drafts, { id }, 0, 10)).tombstones.length;
    assert.deepEqual([found("d1"), found("d2")], [1, 0], "by key too");
  },

  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  // canon:2fvj3r — Expunging
  "an expunging's key names only the table's key and bundle columns, so no tombstone holds content": async (state) => {
    const { store, handle, notes, entries } = setUp(state);
    refusedWith(await expungeIn(handle, notes, { body: "secret" }), "row_malformed");
    refusedWith(await expungeIn(handle, notes, { id: "n1", body: "secret" }), "row_malformed");
    refusedWith(await expungeIn(handle, entries, { body: "secret" }), "row_malformed");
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
    refusedWith(await expungeIn(other, unkeyed, { body: "secret" }), "row_malformed");
    value(await expungeIn(handle, notes, { bundle: "B1" }));
    assert.ok(!JSON.stringify(tombstones(handle, 0, 10)).includes("secret"), "no tombstone holds what was removed");
    assert.equal(tombstones(handle, 0, 10).tombstones.length, 1);
  },

  // canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
  "an expunging does not reach the published scope's past editions": async (state) => {
    const store = storeOver(state);
    value(registerHoldCheck(store, async () => false));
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
    for (const ground of [confidential, { ground: "lawful_demand", demandKind: "subpoena", demand: "12" }] as const)
      refusedWith(await expungeIn(published, editions, { bundle: "B1" }, ground), "table_unreachable");
    assert.deepEqual(value(read(published, sql`SELECT body FROM ${editions}`)), [{ body: "as published" }]);
    assert.deepEqual(tombstones(published, 0, 10).tombstones, []);
    // canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
    // canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
    const rest = { bundle: "B1", entry: "e2", body: "published after" };
    value(transact(published, attribution(), (tx) => append(tx, editions, rest)));
    for (const [entry, ground] of [
      ["e1", { ground: "court_order", order: "Order 7" }],
      ["e2", { ground: "unlawful_to_hold" }],
    ] as const)
      assert.deepEqual(value(await expungeIn(published, editions, { entry }, ground)).ground, ground);
    assert.deepEqual(value(read(published, sql`SELECT body FROM ${editions}`)), []);
    assert.equal(tombstones(published, 0, 10).tombstones.length, 2);
  },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "under a hold the confidential ground is refused and the other three proceed, each tombstone saying a hold stood":
    async (state) => {
      const asked: (WholeStore | OneBundle)[] = [];
      const { handle, notes, entries } = setUp(state, async (over) => {
        asked.push(over);
        return true;
      });
      const over: OneBundle = { form: "bundle", bundle: "B1" as Id<string> };
      refusedWith(await expungeIn(handle, entries, { bundle: "B1" }, confidential, over), "hold_in_place");
      assert.equal(value(read(handle, sql`SELECT count(*) AS n FROM ${entries}`))[0]?.n, 3, "nothing is removed");
      const grounds: ExpungeGround[] = [
        { ground: "unlawful_to_hold" },
        { ground: "court_order", order: "Order 7" },
        { ground: "lawful_demand", demandKind: "subpoena", demand: "Demand 12" },
      ];
      const keys: [TableDeclaration, Row][] = [
        [entries, { bundle: "B1", entry: "e1" }],
        [entries, { entry: "e2" }],
        [notes, { bundle: "B1" }],
      ];
      for (const [i, ground] of grounds.entries()) {
        const [table, key] = keys[i]!;
        value(await expungeIn(handle, table, key, ground, over));
      }
      assert.deepEqual(asked, [over, over, over, over]);
      assert.deepEqual(
        tombstones(handle, 0, 10).tombstones.map((t) => [t.ground, t.hold]),
        grounds.map((ground) => [ground, { over, stands: true }]),
      );
    },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "a hold that cannot be asked refuses the confidential ground alone, and the tombstone says it could not be told":
    async (state) => {
      const { handle, entries } = setUp(state, null);
      refusedWith(await expungeIn(handle, entries, { bundle: "B1" }), "hold_unknown");
      const done = value(await expungeIn(handle, entries, { bundle: "B1" }, { ground: "unlawful_to_hold" }));
      assert.deepEqual(done.hold, { over: { form: "whole" }, stands: null });
    },

  "a hold's answer covers only the bundle asked of, only while the work it was given to runs, and only its own store":
    async (state) => {
      const { handle, entries } = setUp(state);
      const unlawful: ExpungeGround = { ground: "unlawful_to_hold" };
      const over: OneBundle = { form: "bundle", bundle: "B2" as Id<string> };
      await assert.rejects(expungeIn(handle, entries, { bundle: "B1" }, unlawful, over), TypeError);
      await assert.rejects(expungeIn(handle, entries, { entry: "e1" }, unlawful, over), TypeError, "a row of B1 too");
      let kept: HoldAnswer | null = null;
      await askHold(handle, WHOLE, (hold) => {
        kept = hold;
      });
      const using = (hold: HoldAnswer) => () =>
        transact(handle, attribution(), (tx) => expunge(tx, entries, { bundle: "B1" }, unlawful, ana, hold));
      assert.ok(kept);
      assert.throws(using(kept), /spent/);
      assert.throws(using({ over: WHOLE, stands: false } as HoldAnswer), TypeError);
      await assert.rejects(
        askHold(handle, { form: "bundle", bundle: "" as Id<string> }, () => null),
        TypeError,
      );
      assert.equal(value(read(handle, sql`SELECT count(*) AS n FROM ${entries}`))[0]?.n, 3);
      const elsewhere = storeOver(state);
      const other = value(
        bindPackage(elsewhere, { name: pkg("app-two"), scope: "corpus", tables: [], idKinds: [], dependsOn: [] }),
      );
      await assert.rejects(
        askHold(other, WHOLE, (hold) => using(hold)()),
        /another store/,
      );
    },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "no hold placed between the check's answer and the expunging is passed, however the two calls fall": async (
    state,
  ) => {
    const { store, handle, notes, entries } = setUp(state, null);
    const holding = () => value(read(handle, sql`SELECT id FROM ${notes} WHERE body = 'hold'`)).length > 0;
    value(registerHoldCheck(store, async () => holding()));
    const writing = (statement: ReturnType<typeof sql>) =>
      value(transact(handle, attribution(), (tx) => run(tx, statement)));
    let stoodAtWork = false;
    const asking = (entry: string) =>
      askHold(handle, WHOLE, (hold) => {
        stoodAtWork = holding();
        return transact(handle, attribution(), (tx) =>
          expunge(tx, entries, { bundle: "B9", entry }, confidential, ana, hold),
        );
      });
    const refused: number[] = [];
    for (let turns = 0; turns < 8; turns++) {
      writing(sql`DELETE FROM ${notes} WHERE body = 'hold'`);
      value(transact(handle, attribution(), (tx) => append(tx, entries, { bundle: "B9", entry: `t${turns}` })));
      const going = asking(`t${turns}`);
      for (let turn = 0; turn < turns; turn++) await null;
      writing(sql`INSERT INTO ${notes} (id, body) VALUES ('h', 'hold')`);
      const done = await going;
      assert.equal(done.ok, !stoodAtWork, `the hold placed after ${turns} turns`);
      if (!done.ok) refused.push(turns);
    }
    assert.ok(refused.includes(1), "a hold placed in the next turn is seen");
  },

  "a check under which the storage object never stops changing cannot tell": async (state) => {
    const { handle, notes, entries, store } = setUp(state, null);
    let asks = 0;
    value(
      registerHoldCheck(store, async () => {
        asks++;
        value(transact(handle, attribution(), (tx) => run(tx, sql`INSERT INTO ${notes} (id) VALUES (${`w${asks}`})`)));
        return false;
      }),
    );
    refusedWith(await expungeIn(handle, entries, { bundle: "B1" }), "hold_unknown");
  },
});
