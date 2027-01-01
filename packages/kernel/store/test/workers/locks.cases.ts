// What is locked while a litigation hold stands that doesn't refuse it (rule: locked copies).
import assert from "node:assert/strict";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  append,
  askHold,
  askHoldOf,
  bindPackage,
  declareTable,
  destroyLocked,
  type ExpungeGround,
  expunge,
  fileGoes,
  type HoldAnswer,
  type HoldAsking,
  isLocked,
  joinTransaction,
  type LockAsked,
  type LockJudged,
  lockedRemovals,
  lockedRows,
  nameLockedReader,
  type PackageStore,
  projectStore,
  type Row,
  registerHoldCheck,
  registerLocks,
  releaseLocked,
  removedWhileHeld,
  run,
  sql,
  type TableDeclaration,
  type Transaction,
  tombstones,
  transact,
} from "../../contract.ts";
import { actor, attribution, entriesTable, notesTable, pkg, raw, storeOver, value } from "./support.ts";

const ana = actor("ana");
const CONFIDENTIAL: ExpungeGround = { ground: "confidential" };
const UNLAWFUL: ExpungeGround = { ground: "unlawful_to_hold" };
const WHOLE = { form: "whole" } as const;
const DONE = { ok: true, value: true } as const;
const over = (bundle: string) => ({ form: "bundle", bundle: bundle as Id<string> }) as const;

/** The rows copied, in the order they were, each with its table and its values. */
function copies(state: DurableObjectState): readonly (readonly [string, Row])[] {
  const rows = raw(state, "SELECT n, table_name FROM store__locked_rows ORDER BY n");
  return rows.map(({ n, table_name }) => {
    const values = raw(state, "SELECT column_name, value FROM store__locked_values WHERE copied = ?", Number(n));
    return [String(table_name).split("__")[2] ?? "", Object.fromEntries(values.map((v) => [v.column_name, v.value]))];
  });
}
const left = (state: DurableObjectState, like: string): number =>
  raw(state, "SELECT name FROM sqlite_master WHERE instr(name, ?) > 0", like).length;

/** A store with a judge that answers what the case sets, and two packages of one scope, one of them with a table whose
 *  two columns are each unique. */
function setUp(state: DurableObjectState) {
  const store = storeOver(state);
  const notes = notesTable();
  const entries = entriesTable();
  const files = value(
    declareTable({
      name: "files",
      mode: "mutable",
      key: ["id"],
      purge: "clear",
      exportClass: "exported",
      bundleColumn: null,
      migrations: [
        {
          step: 1,
          statements: (t) => [sql`CREATE TABLE ${t} (id INTEGER PRIMARY KEY, name TEXT UNIQUE, bytes BLOB)`],
        },
      ],
    }),
  );
  const own = value(
    bindPackage(store, { name: pkg("app-a"), scope: "corpus", tables: [notes, entries], idKinds: [], dependsOn: [] }),
  );
  const other = value(
    bindPackage(store, { name: pkg("app-b"), scope: "corpus", tables: [files], idKinds: [], dependsOn: [] }),
  );
  const note = (id: string, bundle: string, body = "secret") =>
    value(
      transact(own, attribution(), (tx) => {
        value(run(tx, sql`INSERT INTO ${notes} (id, body, bundle) VALUES (${id}, ${body}, ${bundle})`));
        return DONE;
      }),
    );
  const judge: { says: LockJudged; stands: boolean; readonly asked: LockAsked[] } = {
    says: "locked",
    stands: true,
    asked: [],
  };
  value(registerHoldCheck(store, async () => judge.stands));
  value(
    registerLocks(store, async (asked) => {
      judge.asked.push(asked);
      return judge.says;
    }),
  );
  return { store, own, other, notes, entries, files, note, judge };
}
/** One commit of an asking's work. */
const removing = (handle: PackageStore, asking: HoldAsking, work: (tx: Transaction, hold: HoldAnswer) => void) =>
  askHoldOf(handle, asking, (hold) =>
    value(
      transact(handle, attribution(), (tx) => {
        work(tx, hold);
        return DONE;
      }),
    ),
  );
const expunged = (tx: Transaction, table: TableDeclaration, key: Row, ground: ExpungeGround, hold: HoldAnswer) =>
  value(expunge(tx, table, key, ground, ana, hold));

export const Cases = casesObject({
  "each row that a commit changes, replaces or removes is copied as it was, whatever the way; and nothing with no hold":
    async (state) => {
      const { own, other, notes, entries, files, note, judge } = setUp(state);
      const long = "é".repeat(200_000);
      note("n1", "B1", long);
      note("n2", "B1");
      value(
        transact(own, attribution(), (tx) => {
          value(append(tx, entries, { bundle: "B1", entry: "e1", body: "history" }));
          const joined = joinTransaction(tx, other);
          for (const [id, name] of [
            [1, "one"],
            [2, "two"],
          ] as const)
            value(
              run(
                joined,
                sql`INSERT INTO ${files} (id, name, bytes) VALUES (${id}, ${name}, ${new Uint8Array([id, 0, 255])})`,
              ),
            );
          return DONE;
        }),
      );
      const change = (tx: Transaction, hold: HoldAnswer) => {
        assert.equal(hold.stands, false);
        value(run(tx, sql`UPDATE ${notes} SET body = NULL WHERE id = 'n1'`));
        value(run(tx, sql`DELETE FROM ${notes} WHERE id = 'n2'`));
        // It takes the key of one row and the name of the other.
        value(run(joinTransaction(tx, other), sql`INSERT OR REPLACE INTO ${files} (id, name) VALUES (1, 'two')`));
        expunged(tx, entries, { bundle: "B1" }, CONFIDENTIAL, hold);
      };
      judge.says = "no_hold";
      await askHold(own, WHOLE, (hold) =>
        transact(own, attribution(), (tx) => {
          change(tx, hold);
          return { ok: false, code: "undone" } as const;
        }),
      );
      assert.equal(left(state, "store__locked"), 0, "with no hold nothing is made");

      judge.says = "locked";
      await removing(own, { over: over("B1") }, change);
      const named = ([table, { id = null }]: readonly [string, Row]) => `${table} ${String(id)}`;
      // Which of two rows that one statement replaces goes first is the engine's.
      const found = copies(state).toSorted((a, b) => (named(a) < named(b) ? -1 : 1));
      assert.deepEqual(
        found.map(([table, { id = null, body = null, name = null }]) => [
          table,
          id,
          body === long ? "long" : body,
          name,
        ]),
        [
          ["entries", null, "history", null],
          ["files", 1, null, "one"],
          ["files", 2, null, "two"],
          ["notes", "n1", "long", null],
          ["notes", "n2", "secret", null],
        ],
      );
      const bytes = found[2]?.[1].bytes as unknown as ArrayBuffer;
      assert.deepEqual([...new Uint8Array(bytes)], [2, 0, 255]);
      assert.equal(left(state, "__locking_"), 0, "no trigger is left");
    },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "a ground told only after rows went by a plain statement leaves no copy where it destroys, and one where it doesn't":
    async (state) => {
      const { own, notes, note } = setUp(state);
      note("n1", "B1");
      note("n2", "B1");
      note("n3", "B2");
      note("n4", "B3");
      note("n5", "B3");
      note("n6", "B3");
      await removing(own, { over: over("B1") }, (tx, hold) => {
        value(run(tx, sql`DELETE FROM ${notes} WHERE id = 'n1'`));
        expunged(tx, notes, { id: "n2" }, UNLAWFUL, hold);
      });
      assert.deepEqual(copies(state), []);
      assert.equal(isLocked(own, null), false);
      await removing(own, { over: WHOLE }, (tx) => {
        value(run(tx, sql`DELETE FROM ${notes} WHERE id = 'n3'`));
      });
      // Of two grounds in one commit each has its own way, and what goes by a plain statement is kept, whichever came first.
      await removing(own, { over: WHOLE }, (tx, hold) => {
        expunged(tx, notes, { id: "n4" }, UNLAWFUL, hold);
        value(run(tx, sql`DELETE FROM ${notes} WHERE id = 'n6'`));
        expunged(tx, notes, { id: "n5" }, CONFIDENTIAL, hold);
      });
      assert.deepEqual(copies(state), [
        ["notes", { id: "n3", body: "secret", bundle: "B2" }],
        ["notes", { id: "n6", body: "secret", bundle: "B3" }],
        ["notes", { id: "n5", body: "secret", bundle: "B3" }],
      ]);
      // The one that was unlawful to hold is told; what was only cleared is not.
      assert.deepEqual(
        removedWhileHeld(own, 0, 10).removed.map(({ about, ground, by, isLocked: was }) => [about, ground, by, was]),
        [
          [["B1"], "unlawful_to_hold", ana, false],
          [[], "unlawful_to_hold", ana, false],
          [[], "confidential", ana, true],
        ],
      );
    },

  "a file destroyed as unlawful takes in the same commit what was locked with it, and not what only shares a part":
    async (state) => {
      const { own, notes, note } = setUp(state);
      const [letter, head, archive, reply] = ["letter", "head", "archive", "reply"].map((one) => sha256(one));
      assert.ok(letter && head && archive && reply);
      for (const [id, bundle] of [
        ["n1", "ARCHIVE"],
        ["n2", "REPLY"],
        ["n3", "LETTER"],
        ["n4", "LETTER"],
      ] as const)
        note(id, bundle);
      const go = (id: string, of: string, ground: ExpungeGround, held: readonly [typeof letter, boolean][]) =>
        removing(own, { over: over(of) }, (tx, hold) => {
          for (const [digest, isWhole] of held) fileGoes(tx, { digest, of, isWhole });
          expunged(tx, notes, { id }, ground, hold);
        });
      await go("n1", "ARCHIVE", CONFIDENTIAL, [
        [archive, true],
        [letter, false],
      ]);
      await go("n2", "REPLY", CONFIDENTIAL, [
        [reply, true],
        [head, false],
      ]);
      // Of a thing that may stay, as a letter of which one passage goes, what was locked before stays too.
      await go("n4", "LETTER", CONFIDENTIAL, []);
      await go("n3", "LETTER", UNLAWFUL, [
        [letter, true],
        [head, false],
      ]);
      assert.deepEqual(
        copies(state).map(([, { id = null }]) => id),
        ["n2", "n4"],
      );
      assert.deepEqual(
        [letter, archive, reply, head].map((one) => isLocked(own, one)),
        [false, false, true, true],
      );
      value(
        transact(own, attribution(), (tx) => {
          for (const one of ["REPLY", "LETTER"]) destroyLocked(tx, one, UNLAWFUL, ana);
          return DONE;
        }),
      );
      assert.equal(isLocked(own, null), false);
    },

  "a project's store is asked as its project, what follows does as the first did, and a tombstone doesn't tell": async (
    state,
  ) => {
    const { store, own, notes, note, judge } = setUp(state);
    const scopes = value(
      bindPackage(store, { name: pkg("app-c"), scope: "project", tables: [], idKinds: [], dependsOn: [] }),
    );
    const inProject = projectStore(scopes, "P1" as Id<string>);
    await askHold(inProject, WHOLE, () => {});
    assert.deepEqual(judge.asked.at(-1), { over: over("P1"), about: [], own: null, ground: null });
    // Of what whoever removes it doesn't see, nothing says to the judge what it is.
    for (const [handle, target] of [
      [inProject, WHOLE],
      [own, over("B1")],
    ] as const)
      await askHoldOf(handle, { over: target, about: ["B2" as Id<string>], unseen: true }, () => {});
    assert.deepEqual(
      judge.asked.slice(-2),
      [WHOLE, WHOLE].map((each) => ({ over: each, about: [], own: null, ground: null })),
    );

    for (const [id, bundle] of [
      ["n1", "D1"],
      ["n2", "D2"],
      ["f1", "F1"],
      ["f2", "F2"],
      ["f3", "F3"],
    ] as const)
      note(id, bundle);
    const go = (id: string, asking: HoldAsking) =>
      removing(own, asking, (tx, hold) => void expunged(tx, notes, { id }, CONFIDENTIAL, hold));
    judge.says = "free";
    await go("n1", { over: over("D1"), own: { member: ana, thing: "D1" } });
    judge.says = "locked";
    await go("n2", { over: over("D2") });
    // What follows can't be told of any more, and is never refused.
    judge.says = "unknown";
    for (const [id, document] of [
      ["f1", "D1"],
      ["f2", "D2"],
      ["f3", "D3"],
    ] as const)
      await go(id, { over: WHOLE, follows: document as Id<string> });
    assert.deepEqual(
      copies(state).map(([, { id = null }]) => id),
      ["n2", "f2", "f3"],
    );
    judge.says = "no_hold";
    note("n4", "D4");
    await go("n4", { over: over("D4") });
    assert.ok(tombstones(own, 0, 10).tombstones.every(({ hold }) => hold.stands === false));
    assert.deepEqual(
      raw(state, "SELECT DISTINCT hold_stands FROM store__corpus__tombstones").map((row) => row.hold_stands),
      [2],
      "the store's own row is the same with a hold and without one",
    );

    assert.equal(await releaseLocked(own, 10), null, "nothing goes while a hold stands");
    judge.stands = false;
    assert.equal(await releaseLocked(own, 2), true);
    assert.equal(await releaseLocked(own, 2), false);
    assert.deepEqual([copies(state), isLocked(own, null)], [[], false]);
  },

  // canon:5q5z28 — A package's tables are private by default; exposing one widens its interface and must be justified
  "the one reader named is given what is locked from an instant on, but no value of a table that never leaves": async (
    state,
  ) => {
    const { store, own, notes, note } = setUp(state);
    const secrets = value(
      declareTable({
        name: "secrets",
        mode: "mutable",
        key: ["id"],
        purge: "clear",
        exportClass: "never",
        bundleColumn: null,
        migrations: [{ step: 1, statements: (t) => [sql`CREATE TABLE ${t} (id TEXT PRIMARY KEY, secret TEXT)`] }],
      }),
    );
    const keeper = value(
      bindPackage(store, { name: pkg("app-c"), scope: "corpus", tables: [secrets], idKinds: [], dependsOn: [] }),
    );
    note("n1", "B1");
    value(
      transact(keeper, attribution(), (tx) => {
        value(run(tx, sql`INSERT INTO ${secrets} (id, secret) VALUES ('s1', 'hush')`));
        return DONE;
      }),
    );
    const reader = value(nameLockedReader(store, pkg("app-a"), []));
    assert.deepEqual(nameLockedReader(store, pkg("app-b"), []), {
      ok: false,
      code: "locked_reader_named",
      heldBy: pkg("app-a"),
    });
    assert.throws(() => lockedRows({} as typeof reader, 1, 0, 10), TypeError);
    const start = "1970-01-01T00:00:00Z" as Parameters<typeof lockedRemovals>[1];
    assert.deepEqual(lockedRemovals(reader, start, 0, 10), { removals: [], next: 0 });

    await removing(own, { over: over("B1") }, (tx, hold) => {
      value(run(joinTransaction(tx, keeper), sql`DELETE FROM ${secrets} WHERE id = 's1'`));
      expunged(tx, notes, { id: "n1" }, CONFIDENTIAL, hold);
    });
    const { removals } = lockedRemovals(reader, start, 0, 10);
    const [one] = removals;
    assert.ok(one);
    assert.deepEqual(
      [removals.length, one.by, one.ground, one.ids, one.files, one.rows],
      [1, ana, "confidential", ["B1"], [], 2],
    );
    assert.deepEqual(lockedRemovals(reader, "9999-01-01T00:00:00Z" as typeof start, 0, 10).removals, []);
    assert.deepEqual(
      lockedRows(reader, one.removal, 0, 10).rows.map(({ from, key, values }) => [
        from?.table,
        from?.exportClass,
        key,
        values,
      ]),
      [
        ["secrets", "never", ["id"], null],
        ["notes", notes.exportClass, ["id", "bundle"], { id: "n1", body: "secret", bundle: "B1" }],
      ],
    );
  },
});
