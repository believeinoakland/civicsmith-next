// Purge: confirmed by the store's name, refused under a hold, clearing declared tables only.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  allocateId,
  append,
  bindEveryScope,
  bindPackage,
  declareTable,
  type HoldCheck,
  lastWholePurge,
  type OneBundle,
  type PackageStore,
  parseStoreName,
  projectStore,
  purge,
  purgesSoFar,
  read,
  registerHoldCheck,
  run,
  type Store,
  sql,
  type TableDeclaration,
  transact,
  type WholeStore,
} from "../../contract.ts";
import {
  attribution,
  entriesTable,
  kind,
  notesTable,
  pkg,
  refusedWith,
  STORE_NAME,
  storeOver,
  testClock,
  value,
} from "./support.ts";

const settings = value(
  declareTable({
    name: "settings",
    mode: "mutable",
    key: [],
    purge: "exempt",
    exportClass: "exported",
    bundleColumn: null,
    migrations: [{ step: 1, statements: (t) => [sql`CREATE TABLE ${t} (name TEXT, value TEXT)`] }],
  }),
);
const marks = value(
  declareTable({
    name: "marks",
    mode: "mutable",
    key: [],
    purge: "clear",
    exportClass: "exported",
    bundleColumn: null,
    migrations: [{ step: 1, statements: (t) => [sql`CREATE TABLE ${t} (mark TEXT)`] }],
  }),
);
const NOTE = kind("NOTE", "sequential");

type SetUp = {
  store: Store;
  app: PackageStore;
  record: PackageStore;
  notes: TableDeclaration;
  entries: TableDeclaration;
  bundles: TableDeclaration;
};

// An app in the head with a mutable table, an append-only one, an exempt one and one with no bundle column, and the
// package kept in every scope with rows in two scopes; rows of bundles B1 and B2 in each.
function setUp(state: DurableObjectState): SetUp {
  const store = storeOver(state);
  const notes = notesTable();
  const entries = entriesTable();
  const bundles = notesTable("bundles");
  const app = value(
    bindPackage(store, {
      name: pkg("app-notes"),
      scope: "head",
      tables: [notes, entries, settings, marks],
      idKinds: [NOTE],
      dependsOn: [],
    }),
  );
  const record = value(
    bindEveryScope(store, { name: pkg("kernel-record"), tables: [bundles], idKinds: [], dependsOn: [] }),
  );
  value(
    transact(app, attribution(), (tx) => {
      for (const bundle of ["B1", "B2"]) {
        value(run(tx, sql`INSERT INTO ${notes} (id, bundle) VALUES (${`n-${bundle}`}, ${bundle})`));
        value(append(tx, entries, { bundle, entry: "e1" }));
        value(run(tx, sql`INSERT INTO ${marks} (mark) VALUES (${bundle})`));
      }
      value(allocateId(tx, NOTE, 2026, null));
      return run(tx, sql`INSERT INTO ${settings} (name, value) VALUES (${"identity"}, ${"oakland"})`);
    }),
  );
  for (const scoped of [record.head, record.corpus]) {
    value(
      transact(scoped, attribution(), (tx) =>
        run(tx, sql`INSERT INTO ${bundles} (id, bundle) VALUES (${"b-B1"}, ${"B1"}), (${"b-B2"}, ${"B2"})`),
      ),
    );
  }
  return { store, app, record: record.head, notes, entries, bundles };
}

const count = (store: PackageStore, table: TableDeclaration) =>
  Number(value(read(store, sql`SELECT count(*) AS n FROM ${table}`))[0]?.n);

function asked(answer: boolean | null): { check: HoldCheck; targets: (WholeStore | OneBundle)[] } {
  const targets: (WholeStore | OneBundle)[] = [];
  return {
    targets,
    check: async (target) => {
      targets.push(target);
      return answer;
    },
  };
}

export const Cases = casesObject({
  // canon:a19qth — Purge clears declared tables only, and names the store it clears
  "a purge that names another store reads and writes nothing, and asks no hold": async (state) => {
    const { store, app, notes } = setUp(state);
    const hold = asked(false);
    value(registerHoldCheck(store, hold.check));
    refusedWith(await purge(store, value(parseStoreName("another-team")), { form: "whole" }), "name_mismatch");
    assert.deepEqual(hold.targets, []);
    assert.equal(count(app, notes), 2);
  },

  // canon:6v3f9w — Nothing named in a litigation hold is purged
  "a purge is refused while a hold stands over its target, and the hold is asked about that target": async (state) => {
    const { store, app, notes } = setUp(state);
    const hold = asked(true);
    value(registerHoldCheck(store, hold.check));
    refusedWith(await purge(store, STORE_NAME, { form: "whole" }), "hold_in_place");
    refusedWith(await purge(store, STORE_NAME, { form: "bundle", bundle: "B1" as Id<string> }), "hold_in_place");
    assert.deepEqual(hold.targets, [{ form: "whole" }, { form: "bundle", bundle: "B1" as Id<string> }]);
    assert.equal(count(app, notes), 2);
  },

  // canon:6v3f9w — Nothing named in a litigation hold is purged
  "a hold placed while the check answers is seen by the purge": async (state) => {
    const { store, app, notes } = setUp(state);
    value(
      registerHoldCheck(store, async () => {
        const stands = count(app, notes) > 2;
        if (!stands)
          value(transact(app, attribution(), (tx) => run(tx, sql`INSERT INTO ${notes} (id) VALUES ('hold')`)));
        return stands;
      }),
    );
    refusedWith(await purge(store, STORE_NAME, { form: "whole" }), "hold_in_place");
    assert.equal(count(app, notes), 3);
  },

  // canon:6v3f9w — Nothing named in a litigation hold is purged
  "a purge is refused when the hold cannot be asked: none is registered, it cannot tell, or it fails": async (
    state,
  ) => {
    const { store, app, notes } = setUp(state);
    refusedWith(await purge(store, STORE_NAME, { form: "whole" }), "hold_unknown");
    const unsure = storeOver(state);
    value(registerHoldCheck(unsure, asked(null).check));
    refusedWith(await purge(unsure, STORE_NAME, { form: "whole" }), "hold_unknown");
    const failing = storeOver(state);
    value(
      registerHoldCheck(failing, async () => {
        throw new Error("the holds could not be read");
      }),
    );
    refusedWith(await purge(failing, STORE_NAME, { form: "whole" }), "hold_unknown");
    assert.equal(count(app, notes), 2);
  },

  "there is one hold check": (state) => {
    const store = storeOver(state);
    value(registerHoldCheck(store, asked(false).check));
    refusedWith(registerHoldCheck(store, asked(false).check), "hold_check_registered");
  },

  // canon:0c6kn6 — Purge
  // canon:a19qth — Purge clears declared tables only, and names the store it clears
  // canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
  "a whole-store purge clears every table declared clear, in every scope, never an exempt one, and reports each":
    async (state) => {
      const { store, app, record, notes, entries, bundles } = setUp(state);
      value(registerHoldCheck(store, asked(false).check));
      const report = value(await purge(store, STORE_NAME, { form: "whole" }));
      assert.deepEqual(report, {
        form: "whole",
        counts: [
          { owner: "@civicsmith/app-notes", table: "notes", cleared: 2 },
          { owner: "@civicsmith/app-notes", table: "entries", cleared: 2 },
          { owner: "@civicsmith/app-notes", table: "settings", cleared: 0 },
          { owner: "@civicsmith/app-notes", table: "marks", cleared: 2 },
          { owner: "@civicsmith/kernel-record", table: "bundles", cleared: 4 },
        ],
      });
      assert.deepEqual(
        [count(app, notes), count(app, entries), count(app, settings), count(record, bundles)],
        [0, 0, 1, 0],
      );
      const next = transact(app, attribution(), (tx) => allocateId(tx, NOTE, 2026, null));
      assert.equal(value(next), "NOTE-2026-0002", "the id ledger is not cleared");
    },

  // canon:0c6kn6 — Purge
  // canon:a19qth — Purge clears declared tables only, and names the store it clears
  "a one-bundle purge clears only the rows whose bundle column names it, and none of a table with no bundle column":
    async (state) => {
      const { store, app, record, notes, entries, bundles } = setUp(state);
      value(registerHoldCheck(store, asked(false).check));
      const before = purgesSoFar(app);
      const report = value(await purge(store, STORE_NAME, { form: "bundle", bundle: "B1" as Id<string> }));
      assert.equal(purgesSoFar(app), before + 1);
      assert.deepEqual(report, {
        form: "bundle",
        counts: [
          { owner: "@civicsmith/app-notes", table: "notes", cleared: 1 },
          { owner: "@civicsmith/app-notes", table: "entries", cleared: 1 },
          { owner: "@civicsmith/app-notes", table: "settings", cleared: 0 },
          { owner: "@civicsmith/app-notes", table: "marks", cleared: 0 },
          { owner: "@civicsmith/kernel-record", table: "bundles", cleared: 2 },
        ],
      });
      assert.deepEqual(value(read(app, sql`SELECT bundle FROM ${notes}`)), [{ bundle: "B2" }]);
      assert.deepEqual(value(read(app, sql`SELECT bundle FROM ${entries}`)), [{ bundle: "B2" }]);
      assert.deepEqual(value(read(record, sql`SELECT bundle FROM ${bundles}`)), [{ bundle: "B2" }]);
      assert.equal(count(app, marks), 2);
    },

  // canon:0c6kn6 — Purge
  "each scope answers when a purge of the whole store last cleared it, whatever a purge of one bundle did since":
    async (state) => {
      const clock = testClock(Date.UTC(2026, 11, 22, 8, 0, 0));
      const store = storeOver(state, clock);
      value(registerHoldCheck(store, asked(false).check));
      const { corpus, project } = value(
        bindEveryScope(store, { name: pkg("kernel-record"), tables: [notesTable()], idKinds: [], dependsOn: [] }),
      );
      const one = projectStore(project, "PROJ-2026-0001" as Id<string>);
      const seen = () => [lastWholePurge(corpus), lastWholePurge(one)];
      assert.deepEqual(seen(), [null, null]);
      value(await purge(store, STORE_NAME, { form: "whole" }));
      clock.advance(1000);
      value(await purge(store, STORE_NAME, { form: "bundle", bundle: "B1" as Id<string> }));
      assert.deepEqual(seen(), ["2026-12-22T08:00:00.000Z", "2026-12-22T08:00:00.000Z"]);
      value(await purge(store, STORE_NAME, { form: "whole" }));
      assert.deepEqual(seen(), ["2026-12-22T08:00:01.000Z", "2026-12-22T08:00:01.000Z"]);
    },
});
