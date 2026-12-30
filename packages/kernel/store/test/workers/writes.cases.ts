// The number by which it is known whether anything was written since: it grows with every way a row changes or goes, and
// with whatever undoes one, and stays with everything that only looks.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acquireClaim,
  acquireLease,
  allocateId,
  append,
  askHold,
  bindPackage,
  declareExposure,
  expunge,
  purge,
  read,
  registerHoldCheck,
  releaseClaim,
  releaseLease,
  run,
  type Store,
  sql,
  type Transaction,
  transact,
  writesSoFar,
} from "../../contract.ts";
import { actor, attribution, entriesTable, kind, notesTable, pkg, STORE_NAME, storeOver, value } from "./support.ts";

const TERM = 60_000;

function bound(store: Store) {
  const notes = notesTable();
  const entries = entriesTable();
  const ids = kind("NOTE", "sequential");
  const own = value(
    bindPackage(store, { name: pkg("app-a"), scope: "head", tables: [notes, entries], idKinds: [ids], dependsOn: [] }),
  );
  const writing = (work: (tx: Transaction) => unknown) =>
    value(
      transact(own, attribution(), (tx) => {
        work(tx);
        return { ok: true as const, value: true };
      }),
    );
  const insert = (id: string) => sql`INSERT INTO ${notes} (id, body, bundle) VALUES (${id}, 'words', 'B-1')`;
  return { own, notes, entries, ids, writing, insert };
}

export const Cases = casesObject({
  "every way of writing is counted": async (state) => {
    const store = storeOver(state);
    value(registerHoldCheck(store, async () => false));
    const { own, notes, entries, ids, writing, insert } = bound(store);
    const bundle = value(transact(own, attribution(), (tx) => allocateId(tx, ids, 2026, null)));
    const grows = async (what: string, act: () => unknown) => {
      const before = writesSoFar(store);
      await act();
      assert.ok(writesSoFar(store) > before, what);
    };
    await grows("a row added", () => writing((tx) => value(run(tx, insert("n1")))));
    await grows("a row changed", () => writing((tx) => value(run(tx, sql`UPDATE ${notes} SET body = 'other'`))));
    await grows("a row appended", () =>
      writing((tx) => value(append(tx, entries, { bundle: "B-1", entry: "e1", body: "words" }))),
    );
    await grows("an id minted", () => writing((tx) => value(allocateId(tx, ids, 2026, null))));
    await grows("a lease", () => value(acquireLease(own, bundle, actor("ann"), TERM)));
    await grows("a lease ended", () => assert.ok(releaseLease(own, bundle, actor("ann"))));
    const claim = value(acquireClaim(own, "a key", actor("ann"), TERM));
    await grows("a claim ended", () => assert.ok(releaseClaim(own, claim)));
    await grows("an expunging", () =>
      askHold(own, { form: "whole" }, (hold) =>
        writing((tx) => value(expunge(tx, notes, { id: "n1" }, { ground: "confidential" }, actor("ann"), hold))),
      ),
    );
    writing((tx) => value(run(tx, insert("n2"))));
    await grows("every row deleted at once", () => writing((tx) => value(run(tx, sql`DELETE FROM ${notes}`))));
    writing((tx) => value(run(tx, insert("n3"))));
    await grows("a purge", async () => value(await purge(store, STORE_NAME, { form: "whole" })));
    await grows("a package bound, whose tables are made", () =>
      bindPackage(store, { name: pkg("app-b"), scope: "head", tables: [notesTable()], idKinds: [], dependsOn: [] }),
    );
  },

  "a write counts at once, and again when it is undone": (state) => {
    const store = storeOver(state);
    const { own, writing, insert } = bound(store);
    const before = writesSoFar(store);
    let within = before;
    const refused = transact(own, attribution(), (tx) => {
      value(run(tx, insert("n1")));
      within = writesSoFar(store);
      return { ok: false as const, code: "work_refused" as const };
    });
    assert.equal(refused.ok, false);
    assert.ok(within > before, "within the open transaction");
    assert.ok(writesSoFar(store) > within, "undone by a refusal");
    const later = writesSoFar(store);
    assert.throws(() =>
      writing((tx) => {
        value(run(tx, insert("n1")));
        within = writesSoFar(store);
        throw new Error("defect");
      }),
    );
    assert.ok(within > later);
    assert.ok(writesSoFar(store) > within, "undone by a throw");
  },

  "a statement that fails half done is counted": (state) => {
    const store = storeOver(state);
    const { own, notes, writing, insert } = bound(store);
    writing((tx) => value(run(tx, insert("n2"))));
    let before = 0;
    let after = 0;
    writing((tx) => {
      before = writesSoFar(store);
      assert.equal(run(tx, sql`INSERT OR FAIL INTO ${notes} (id) VALUES ('n1'), ('n2')`).ok, false);
      after = writesSoFar(store);
    });
    assert.deepEqual(value(read(own, sql`SELECT count(*) AS n FROM ${notes}`)), [{ n: 2 }], "its first row stayed");
    assert.ok(after > before);
  },

  "looking counts nothing, through an exposure either, nor does an act that changes nothing": (state) => {
    const store = storeOver(state);
    const { own, notes, writing, insert } = bound(store);
    writing((tx) => value(run(tx, insert("n1"))));
    const shown = value(declareExposure(pkg("app-a"), "head", notes, ["id"], "a test"));
    const other = value(
      bindPackage(store, { name: pkg("app-b"), scope: "head", tables: [], idKinds: [], dependsOn: [pkg("app-a")] }),
    );
    const before = writesSoFar(store);
    assert.equal(value(read(own, sql`SELECT * FROM ${notes}`)).length, 1);
    assert.equal(value(read(other, sql`SELECT id FROM ${shown}`)).length, 1);
    assert.equal(read(own, sql`SELECT absent FROM ${notes}`).ok, false);
    writing((tx) => value(run(tx, sql`SELECT * FROM ${notes}`)));
    writing((tx) => value(run(tx, sql`UPDATE ${notes} SET body = 'x' WHERE id = 'absent'`)));
    assert.equal(transact(own, attribution(), () => ({ ok: false as const, code: "refused" as const })).ok, false);
    assert.equal(writesSoFar(store), before);
  },
});
