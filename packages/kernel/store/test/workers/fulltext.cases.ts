// Full-text tables: written and matched as any table, and cleared of every removed word by purge and expunging. A case
// looks for a word in the bytes the engine keeps for the index, not by asking the index, which hides a removed row's
// words long before it lets go of them.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  append,
  askHold,
  bindPackage,
  declareExposure,
  declareTable,
  expunge,
  type Migration,
  type PackageStore,
  purge,
  read,
  registerHoldCheck,
  run,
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
  notesTable,
  pkg,
  raw,
  refusedWith,
  STORE_NAME,
  storeOver,
  value,
} from "./support.ts";

type Statements = Migration["statements"];

const index = (statements: Statements, given: Partial<Parameters<typeof declareTable>[0]> = {}): TableDeclaration =>
  value(
    declareTable({
      name: "words",
      mode: "mutable",
      key: ["id"],
      purge: "clear",
      exportClass: "exported",
      bundleColumn: "bundle",
      migrations: [{ step: 1, statements }],
      ...given,
    }),
  );

const ownText = (): TableDeclaration =>
  index((t) => [sql`CREATE VIRTUAL TABLE ${t} USING fts5(body, id UNINDEXED, bundle UNINDEXED)`]);

const over = (texts: TableDeclaration): TableDeclaration =>
  index((t) => [sql`CREATE VIRTUAL TABLE ${t} USING fts5(body, content='${texts}')`], {
    key: [],
    bundleColumn: null,
    derivedFrom: [texts.name],
  });

const bind = (store: Store, tables: readonly TableDeclaration[]) =>
  bindPackage(store, { name: pkg("app-find"), scope: "corpus", tables, idKinds: [], dependsOn: [] });

const write = (handle: PackageStore, statement: Statement) =>
  value(transact(handle, attribution(), (tx) => run(tx, statement)));

const expungeKey = (handle: PackageStore, table: TableDeclaration, key: Record<string, string>) =>
  askHold(handle, { form: "whole" }, (hold) =>
    transact(handle, attribution(), (tx) =>
      expunge(tx, table, key, { ground: "unlawful_to_hold" }, actor("ana"), hold),
    ),
  );

const matches = (handle: PackageStore, words: TableDeclaration, word: string): number =>
  value(read(handle, sql`SELECT rowid FROM ${words} WHERE ${words} MATCH ${word}`)).length;

/** Which of the index's own tables hold the word, in any column, as the bytes they keep. */
function keptIn(state: DurableObjectState, word: string): readonly string[] {
  const sought = new TextEncoder().encode(word);
  const holds = (value: unknown): boolean => {
    const bytes = value instanceof ArrayBuffer ? new Uint8Array(value) : new TextEncoder().encode(String(value));
    return bytes.some((_, at) => sought.every((byte, i) => bytes[at + i] === byte));
  };
  const own = raw(
    state,
    "SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE 'corpus__app_find__words_%'",
  );
  return own
    .map((table) => String(table.name))
    .filter((name) => raw(state, `SELECT * FROM ${name}`).some((row) => Object.values(row).some(holds)))
    .map((name) => name.slice("corpus__app_find__words_".length));
}

// Forty documents of two hundred words each, every word one document's own, so the index spans many pages and its
// directory holds whole words too.
const DOCUMENTS = 40;
const wordOf = (document: number, i: number): string =>
  `w${(((document * 1000 + i) * 7919) % 1_000_003).toString(36).padStart(4, "0")}x${document}x${i}`;
const documentText = (document: number): string => Array.from({ length: 200 }, (_, i) => wordOf(document, i)).join(" ");

type Told = { readonly document: number; readonly part: string };

/** The documents of which the index's directory holds part of a word that no other document holds, each with that
 *  part, at least three of them. A word's bytes are whole in the directory's rows and in the documents, while a page of
 *  the index writes most words by what tells them from the word before, so a case looks for these. */
function inDirectory(state: DurableObjectState): readonly Told[] {
  const texts = Array.from({ length: DOCUMENTS }, (_, i) => documentText(i + 1));
  const found = new Map<number, string>();
  for (const { term } of raw(state, "SELECT CAST(term AS TEXT) AS term FROM corpus__app_find__words_idx")) {
    const part = String(term).slice(1);
    if (part.length < 4 || texts.join(" ").split(part).length !== 2) continue;
    found.set(texts.findIndex((text) => text.includes(part)) + 1, part);
  }
  assert.ok(found.size >= 3, "the index's directory tells too few documents apart");
  return [...found].map(([document, part]) => ({ document, part }));
}

function setUp(state: DurableObjectState) {
  const store = storeOver(state);
  const words = ownText();
  const handle = value(bind(store, [words]));
  value(
    transact(handle, attribution(), (tx) => {
      for (let document = 1; document <= DOCUMENTS; document++) {
        value(
          run(
            tx,
            sql`INSERT INTO ${words} (body, id, bundle) VALUES (${documentText(document)}, ${`d${document}`}, ${`B${document}`})`,
          ),
        );
      }
      return run(tx, sql`INSERT INTO ${words} (${words}) VALUES ('optimize')`);
    }),
  );
  value(registerHoldCheck(store, async () => false));
  return { store, words, handle };
}

export const Cases = casesObject({
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:sp4px8 — The text index is kept inside the protected store
  "a full-text table is written and matched, and an expunged document's words are gone from the index's own tables":
    async (state) => {
      const { handle, words } = setUp(state);
      const [{ document, part }] = inDirectory(state) as [Told, Told, Told];
      const kept = wordOf(document === 1 ? 2 : 1, 7);
      assert.equal(matches(handle, words, wordOf(document, 0)), 1);
      assert.deepEqual([...keptIn(state, part)].sort(), ["content", "data", "idx"]);
      value(await expungeKey(handle, words, { id: `d${document}` }));
      assert.equal(matches(handle, words, wordOf(document, 0)), 0);
      assert.deepEqual(keptIn(state, part), []);
      assert.equal(matches(handle, words, kept), 1, "the other documents are still found");
      assert.deepEqual(tombstones(handle, 0, 10).tombstones[0]?.key, { id: `d${document}` });
    },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "a word is gone whatever the package set on its index, and an earlier wording goes with the row": async (state) => {
    const { handle, words } = setUp(state);
    write(handle, sql`INSERT INTO ${words} (${words}, rank) VALUES ('secure-delete', 1)`);
    const [{ document, part }] = inDirectory(state) as [Told, Told, Told];
    write(handle, sql`UPDATE ${words} SET body = ${"reworded"} WHERE id = ${`d${document}`}`);
    assert.equal(matches(handle, words, wordOf(document, 0)), 0);
    assert.notDeepEqual(keptIn(state, part), [], "the engine alone leaves the word in the index's tables");
    value(await expungeKey(handle, words, { id: `d${document}` }));
    assert.deepEqual([...keptIn(state, part), ...keptIn(state, "reworded")], []);
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "work that is refused after an expunging leaves the index as it was": async (state) => {
    const { handle, words } = setUp(state);
    const word = wordOf(3, 5);
    const refused = await askHold(handle, { form: "whole" }, (hold) =>
      transact(handle, attribution(), (tx) => {
        value(expunge(tx, words, { id: "d3" }, { ground: "unlawful_to_hold" }, actor("ana"), hold));
        return { ok: false as const, code: "undone" as const };
      }),
    );
    refusedWith(refused, "undone");
    assert.equal(matches(handle, words, word), 1);
  },

  // canon:0c6kn6 — Purge
  "a purge of one bundle, and of the whole store, clears its words from the index's own tables": async (state) => {
    const { store, handle, words } = setUp(state);
    const [{ document, part }] = inDirectory(state) as [Told, Told, Told];
    const bundle = `B${document}` as Id<string>;
    const one = value(await purge(store, STORE_NAME, { form: "bundle", bundle }));
    assert.deepEqual(one.counts, [{ owner: pkg("app-find"), table: "words", cleared: 1 }]);
    assert.deepEqual(keptIn(state, part), []);
    const [deleted, last] = inDirectory(state) as [Told, Told, Told];
    write(handle, sql`DELETE FROM ${words} WHERE id = ${`d${deleted.document}`}`);
    assert.notDeepEqual(keptIn(state, deleted.part), [], "a row deleted by a statement leaves its words");
    const whole = value(await purge(store, STORE_NAME, { form: "whole" }));
    assert.equal(whole.counts[0]?.cleared, DOCUMENTS - 2);
    assert.deepEqual([...keptIn(state, deleted.part), ...keptIn(state, last.part)], []);
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:0c6kn6 — Purge
  "an index over another table's rows follows that table: its rows expunged or purged, their words are gone": async (
    state,
  ) => {
    const store = storeOver(state);
    const texts = entriesTable("texts");
    const words = over(texts);
    // The index is declared before the table whose rows it indexes.
    const handle = value(bind(store, [words, texts]));
    value(registerHoldCheck(store, async () => false));
    value(
      transact(handle, attribution(), (tx) => {
        for (const [bundle, body] of [
          ["B1", "quixotic zoning"],
          ["B2", "zymurgy permit"],
          ["B3", "xylophone audit"],
        ] as const) {
          value(append(tx, texts, { bundle, entry: "e1", body }));
        }
        return run(tx, sql`INSERT INTO ${words} (rowid, body) SELECT rowid, body FROM ${texts}`);
      }),
    );
    assert.equal(matches(handle, words, "quixotic"), 1);
    assert.deepEqual(keptIn(state, "quixotic"), ["data"]);
    refusedWith(await expungeKey(handle, words, { body: "quixotic zoning" }), "row_malformed");
    value(await expungeKey(handle, texts, { bundle: "B1" }));
    assert.deepEqual(keptIn(state, "quixotic"), []);
    const one = value(await purge(store, STORE_NAME, { form: "bundle", bundle: "B2" as Id<string> }));
    assert.deepEqual(
      one.counts.map((count) => [count.table, count.cleared]),
      [
        ["words", 0],
        ["texts", 1],
      ],
    );
    assert.deepEqual(keptIn(state, "zymurgy"), []);
    assert.equal(matches(handle, words, "xylophone"), 1);
    value(await purge(store, STORE_NAME, { form: "whole" }));
    assert.deepEqual(keptIn(state, "xylophone"), []);
    assert.equal(matches(handle, words, "xylophone"), 0);
  },

  "an expunging names the rows of the table indexed, never an index that holds none of its own": async (state) => {
    const texts = notesTable("texts");
    const words = index((t) => [sql`CREATE VIRTUAL TABLE ${t} USING fts5(id, body, content='${texts}')`], {
      derivedFrom: ["texts"],
      bundleColumn: null,
    });
    const handle = value(bind(storeOver(state), [texts, words]));
    write(handle, sql`INSERT INTO ${texts} (id, body) VALUES ('n1', 'zoning')`);
    write(handle, sql`INSERT INTO ${words} (rowid, id, body) SELECT rowid, id, body FROM ${texts}`);
    refusedWith(await expungeKey(handle, words, { id: "n1" }), "nothing_to_expunge");
    value(await expungeKey(handle, texts, { id: "n1" }));
    assert.equal(matches(handle, words, "zoning"), 0);
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "a virtual table the store could not clear of a removed word fails its binding": (state) => {
    const texts = notesTable("texts");
    const others = notesTable("others");
    const owner = pkg("app-owner");
    const owned = notesTable("owned");
    const exposure = value(declareExposure(owner, "corpus", owned, ["id", "body"], "find reads the text"));
    const store = storeOver(state);
    value(bindPackage(store, { name: owner, scope: "corpus", tables: [owned], idKinds: [], dependsOn: [] }));
    const refused: readonly TableDeclaration[] = [
      index((t) => [sql`CREATE VIRTUAL TABLE ${t} USING fts5(body, id)`], { mode: "append-only" }),
      index((t) => [sql`CREATE VIRTUAL TABLE ${t} USING fts5(body, content='')`]),
      index((t) => [sql`CREATE VIRTUAL TABLE ${t} USING fts5(body, content='', contentless_delete=1)`]),
      index((t) => [sql`CREATE VIRTUAL TABLE ${t} USING fts5(body, id UNINDEXED, c='', contentless_unindexed=1)`]),
      index((t) => [sql`CREATE VIRTUAL TABLE ${t} USING fts5(body, content='${texts}')`]),
      index((t) => [sql`CREATE VIRTUAL TABLE ${t} USING fts5(body, content='${texts}')`], { derivedFrom: ["others"] }),
      index((t) => [sql`CREATE VIRTUAL TABLE ${t} USING fts5(body, content='${exposure}')`], {
        derivedFrom: [owner],
      }),
      index((t) => [sql`CREATE VIRTUAL TABLE ${t} USING fts5(title, content='${texts}')`], { derivedFrom: ["texts"] }),
      index((t) => [sql`CREATE VIRTUAL TABLE ${t} USING fts5(body, content='${texts}', content_rowid='number')`], {
        derivedFrom: ["texts"],
      }),
    ];
    for (const [i, words] of refused.entries()) {
      const bound = bindPackage(store, {
        name: pkg("app-find"),
        scope: "corpus",
        tables: [texts, others, words],
        idKinds: [],
        dependsOn: [owner],
      });
      refusedWith(bound, "migration_failed", `declaration ${i}`);
    }
    assert.ok(bind(store, [texts, others, over(texts)]).ok, "nothing of a refused binding is kept");
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:0c6kn6 — Purge
  "a later change to the table indexed that leaves its index unreadable fails the binding, and the index stands":
    async (state) => {
      const texts = notesTable("texts");
      const words = over(texts);
      const handle = value(bind(storeOver(state), [texts, words]));
      write(handle, sql`INSERT INTO ${texts} (id, body) VALUES ('n1', 'zoning')`);
      write(handle, sql`INSERT INTO ${words} (rowid, body) SELECT rowid, body FROM ${texts}`);
      const changed = (statements: Statements) =>
        value(declareTable({ ...texts, migrations: [...texts.migrations, { step: 2, statements }] }));
      const renamed = changed((t) => [sql`ALTER TABLE ${t} RENAME COLUMN body TO wording`]);
      refusedWith(bind(storeOver(state), [renamed, over(renamed)]), "migration_failed");
      const widened = changed((t) => [sql`ALTER TABLE ${t} ADD COLUMN title TEXT`]);
      const again = over(widened);
      const after = value(bind(storeOver(state), [widened, again]));
      value(await expungeKey(after, widened, { id: "n1" }));
      assert.equal(matches(after, again, "zoning"), 0);
    },
});
