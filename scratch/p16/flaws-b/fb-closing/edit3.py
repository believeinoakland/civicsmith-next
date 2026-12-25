import re
p='contract.ts'; s=open(p).read()
a="Nothing of that package's migrations is kept. */"
assert s.count(a)==1
s=s.replace(a,"At a binding nothing of that package's migrations is kept. */"); open(p,'w').write(s)
p='test/workers/restore.cases.ts'; s=open(p).read()
s=re.sub(r"value\(closeRestoration\((\w+)\)\)",r"close(\1)",s)
s=s.replace("""const steps = (name: string,""","""/** Closes the restoration, in as many calls as it takes. */
function close(restorer: Restorer): void {
  while (!value(closeRestoration(restorer)));
}

const steps = (name: string,""",1)
old=s[s.index('  // canon:h6t7f0 — Every change to a package\'s tables ships with its migration\n  "rows a later migration cannot take leave'):s.index('  "a copy something else wrote in is not closed"')]
new='''  // canon:h6t7f0 — Every change to a package's tables ships with its migration
  "a closing goes on over calls and restarts, a step or a few rows of an index at a time, and closes once": async (
    state,
  ) => {
    const tables = CLOSING_TABLES;
    const { log, notes, index, words } = tables;
    const start = () => {
      const made = bound(state, Object.values(tables));
      return { ...made, restorer: value(nameRestorer(made.store, RESTORE)) };
    };
    putClosing(start().restorer);
    const columns = () => raw(state, "SELECT name FROM pragma_table_info('corpus__app_log__log')").map((row) => row.name);
    const indexed = (handle: PackageStore) =>
      value(read(handle, sql`SELECT rowid FROM ${index} WHERE ${index} MATCH 'harbor'`)).length;
    const seen: unknown[] = [];
    for (let calls = 0; ; calls += 1) {
      assert.ok(calls < 20, "the closing does not end");
      // Each call is made after a restart.
      const { handle, restorer } = start();
      const isClosed = value(closeRestoration(restorer, 2));
      seen.push([columns().length, indexed(handle), isClosed]);
      if (isClosed) break;
      assert.equal(restoredSoFar(restorer)?.tables.length, 3, "it stays open");
      assert.equal(value(restoreRows(restorer, BY, NOTE, 0, [])), "already_held");
      refusedWith(restoreRows(restorer, BY, NOTE, 1, []), "restoration_closed", "no page follows");
      if (seen.length === 4) write(handle, sql`INSERT INTO ${index} (rowid, body) VALUES (99, 'harbor')`);
    }
    assert.deepEqual(seen, [
      [3, 0, false],
      [4, 0, false],
      [4, 2, false],
      [4, 4, false],
      // What another hand wrote in the index meanwhile is gone with a new beginning.
      [4, 2, false],
      [4, 4, false],
      [4, 5, true],
    ]);
    const { handle, restorer } = start();
    refusedWith(closeRestoration(restorer), "restoration_closed");
    assert.deepEqual(
      rowsIn(handle, log).map(({ id, size, more }) => [id, size, more]),
      ["a", "b", "c"].map((id) => [id, 0, 1]),
    );
    assert.equal(rowsIn(handle, notes).length, 5);
    assert.equal(value(read(handle, sql`SELECT rowid FROM ${words} WHERE ${words} MATCH 'quay'`)).length, 1);
  },

  "what another hand writes between two calls of a closing is found, and the copy never closed": async (state) => {
    const { log, notes, words, never } = CLOSING_TABLES;
    const ways: Record<string, (handle: PackageStore) => unknown> = {
      "a row appended to a table brought forward": (handle) =>
        add(handle, log, { id: "z", words: null, size: 0, more: 1 }),
      "a row of a table changed": (handle) => write(handle, sql`UPDATE ${notes} SET body = 'forged' WHERE id = 'n1'`),
      "a row of a full-text table changed": (handle) => write(handle, sql`UPDATE ${words} SET body = 'forged'`),
      "a tombstone of a row that never travels": (handle) => expunged(handle, never, { id: "its own" }),
    };
    // One call has brought a table a step forward; four have begun an index.
    for (const calls of [1, 4])
      for (const [label, disturb] of Object.entries(ways)) {
        await emptied(state);
        const { store, handle } = bound(state, Object.values(CLOSING_TABLES));
        value(registerHoldCheck(store, async () => false));
        write(handle, sql`INSERT INTO ${never} (id) VALUES ('its own')`);
        const restorer = value(nameRestorer(store, RESTORE));
        putClosing(restorer);
        for (let i = 0; i < calls; i += 1) assert.equal(value(closeRestoration(restorer, 2)), false);
        if (calls === 1 && label.startsWith("a row appended")) write(handle, sql`INSERT INTO ${notes} (id) VALUES ('z')`);
        else await disturb(handle);
        for (const asked of ["found", "found again"])
          refusedWith(closeRestoration(restorer, 2), "copy_disturbed", `${label}, after ${calls}: ${asked}`);
        assert.notEqual(restoredSoFar(restorer), null);
      }
  },

  // canon:h6t7f0 — Every change to a package's tables ships with its migration
  "rows a later migration cannot take leave the restoration open, and the tables before it brought forward": (state) => {
    const one: Migration["statements"] = (t) => [sql`CREATE TABLE ${t} (id TEXT NOT NULL)`];
    const wider: Migration["statements"] = (t) => [sql`ALTER TABLE ${t} ADD COLUMN size INTEGER`];
    const two: Migration["statements"] = (t) => [sql`CREATE UNIQUE INDEX ${t}_once ON ${t} (length(id))`];
    const tables = ["first", "log"].map((table) => ({ scope: "corpus" as const, owner: APP, table, step: 1 }));
    const first = steps("first", one, wider);
    const { store, handle } = bound(state, [first, steps("log", one, wider, two)]);
    const restorer = value(nameRestorer(store, RESTORE));
    value(openRestoration(restorer, tables, []));
    for (const table of tables)
      value(
        restoreRows(restorer, BY, table, 0, [
          { id: "a", write_order: 1 },
          { id: "b", write_order: 2 },
        ]),
      );
    assert.equal(value(closeRestoration(restorer, 2)), false);
    assert.equal(value(closeRestoration(restorer, 2)), false);
    for (const _ of ["once", "again"]) refusedWith(closeRestoration(restorer, 2), "migration_failed");
    assert.deepEqual(rowsIn(handle, first), [
      { id: "a", size: null, write_order: 1 },
      { id: "b", size: null, write_order: 2 },
    ]);
    assert.deepEqual(
      restoredSoFar(restorer)?.tables.map(({ rows }) => rows),
      [2, 2],
    );
  },

'''
s=s.replace(old,new)
s=s.replace('''export const Cases = casesObject({''','''/** Tables whose restoration has each kind of work to do as it is closed: rows of an earlier step and an index over
 *  another table's rows; with a full-text table of its own text, and one whose rows never leave. */
const CLOSING_TABLES = {
  log: steps(
    "log",
    (t) => [sql`CREATE TABLE ${t} (id TEXT NOT NULL, words TEXT)`],
    (t) => [sql`ALTER TABLE ${t} ADD COLUMN size INTEGER NOT NULL DEFAULT 0`],
    (t) => [sql`ALTER TABLE ${t} ADD COLUMN more INTEGER NOT NULL DEFAULT 1`],
  ),
  notes: notesTable(),
  index: plain(
    "index",
    (t) => [
      sql`CREATE VIRTUAL TABLE ${t} USING fts5(body, content='${notesTable()}', content_rowid='rowid')`,
    ],
    { derivedFrom: ["notes"] },
  ),
  words: plain("words", (t) => [sql`CREATE VIRTUAL TABLE ${t} USING fts5(body)`]),
  never: value(declareTable({ ...notesTable("never"), exportClass: "never" })),
};

/** Puts back three rows of `log` in the shape of its first step, five of `notes` and one of `words`. */
function putClosing(restorer: Restorer): void {
  const rows: Record<string, readonly Row[]> = {
    log: ["a", "b", "c"].map((id, i) => ({ id, words: null, write_order: i + 1 })),
    notes: [1, 2, 3, 4, 5].map((n) => ({ id: `n${n}`, body: `the harbor lease ${n}`, bundle: null })),
    words: [{ body: "the quay" }],
  };
  const tables = Object.keys(rows).map((table) => ({ ...NOTE, table, step: 1 }));
  value(openRestoration(restorer, tables, []));
  for (const table of tables) value(restoreRows(restorer, BY, table, 0, rows[table.table] ?? []));
}

export const Cases = casesObject({''',1)
open(p,'w').write(s)
