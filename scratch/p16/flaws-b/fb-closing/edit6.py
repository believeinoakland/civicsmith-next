B='/home/user/fb-closing/packages/kernel/store/'
def sub(s,a,b,n=1):
    assert s.count(a)==n,(s.count(a),a); return s.replace(a,b)
c=open(B+'contract.ts').read()
c=sub(c,""" In a full-text
 *  table that keeps its own text, whose rows the engine watches for nobody, every write of rows by a package's statement
 *  that names the table, or that may set off a trigger that does, counts as one of these. The restoration stays open:
 *  the copy is to be discarded, and another made. */""",""" Of a full-text
 *  table that keeps its own text, whose rows the engine lets no trigger watch, this is told by the writes: a purge or a
 *  package's statement that wrote and names the table, or a table with a trigger that names it, counts as one that did.
 *  The restoration stays open: the copy is to be discarded, and another made. */""")
open(B+'contract.ts','w').write(c)
r=open(B+'src/restore.ts').read()
r=sub(r,"""// Makes every full-text index of another table's rows again, so many rows in a transaction; one that holds its own text was
// indexed as its rows were put back. Returns whether all are whole.
""","""// Makes every full-text index of another table's rows again, so many rows in a transaction; one that holds its own text
// was indexed as its rows were put back. Returns whether all are whole.
""")
open(B+'src/restore.ts','w').write(r)
b=open(B+'src/bind.ts').read()
b=sub(b,"""  if (appendOnly) {
    if (isVirtual(store, physical)) throw new MigrationRefused();
    guardAppendOnly(store, physical, table.key);
  }
  if (rowNumberOf(""","""  // What a table must come to is judged after its last step: one before it may not have made all of its key yet, or may
  // hide a name a later step frees.
  const isLast = to === table.migrations.length;
  if (appendOnly) {
    if (isVirtual(store, physical)) throw new MigrationRefused();
    guardAppendOnly(store, physical, table.key, isLast);
  }
  if (isLast && rowNumberOf(""")
b=sub(b,"function guardAppendOnly(store: StoreState, physical: string, key: readonly string[]): void {","function guardAppendOnly(store: StoreState, physical: string, key: readonly string[], isLast: boolean): void {")
b=sub(b,"  store.exec(`CREATE INDEX IF NOT EXISTS ${physical}__key ON ${physical} (${key.join(\", \")})`);\n","  if (isLast || key.every((column) => columns.includes(column)))\n    store.exec(`CREATE INDEX IF NOT EXISTS ${physical}__key ON ${physical} (${key.join(\", \")})`);\n")
open(B+'src/bind.ts','w').write(b)

t=open(B+'test/workers/restore.cases.ts').read()
t=sub(t,"""const CLOSING_NOTES = notesTable();
""","""const CLOSING_NOTES = notesTable();
const CLOSING_WORDS = plain("words", (t) => [sql`CREATE VIRTUAL TABLE ${t} USING fts5(body, doc UNINDEXED)`]);
""")
t=sub(t,""" *  another table's rows; with a full-text table of its own text, and one whose rows never leave. */""",""" *  another table's rows; with a full-text table of its own text, and one whose rows never leave and whose trigger
 *  writes in that one. */""")
t=sub(t,"""  words: plain("words", (t) => [sql`CREATE VIRTUAL TABLE ${t} USING fts5(body)`]),
  never: value(declareTable({ ...notesTable("never"), exportClass: "never" })),
""","""  words: CLOSING_WORDS,
  never: plain(
    "never",
    (t) => [
      sql`CREATE TABLE ${t} (id TEXT PRIMARY KEY, body TEXT)`,
      sql`CREATE TRIGGER ${t}_words AFTER UPDATE ON ${t} BEGIN INSERT INTO ${CLOSING_WORDS} (body) VALUES (NEW.body); END`,
    ],
    { key: ["id"], exportClass: "never" },
  ),
""")
t=sub(t,"""    words: [{ body: "the quay" }],
""","""    words: [{ body: "the quay", doc: "d1" }],
""")
t=sub(t,"""      "a tombstone of a row that never travels":""","""      "a column of a full-text table that is not indexed changed": (handle) =>
        write(handle, sql`UPDATE ${words} SET doc = 'forged'`),
      "a row of a full-text table added by another table's trigger": (handle) =>
        write(handle, sql`UPDATE ${never} SET body = 'the quay'`),
      "a tombstone of a row that never travels":""")
t=sub(t,"""  // canon:h6t7f0 — Every change to a package's tables ships with its migration
  "rows a later migration cannot take leave""","""  // canon:h6t7f0 — Every change to a package's tables ships with its migration
  "a step may drop its table, set off its trigger or leave it unfinished for the next, and the copy still closes": async (
    state,
  ) => {
    const made: Migration["statements"] = (t) => [sql`CREATE TABLE ${t} (id TEXT NOT NULL)`];
    const dropped: Migration["statements"] = (t) => [sql`DROP TABLE ${t}`];
    const many = (name: string, ...each: readonly Migration["statements"][]) =>
      plain(name, made, { migrations: each.map((statements, at) => ({ step: at + 1, statements })) });
    const words = plain("words", (t) => [sql`CREATE VIRTUAL TABLE ${t} USING fts5(id)`], { derivedFrom: ["old"] });
    const ways: Record<string, readonly TableDeclaration[]> = {
      "dropped for good": [many("old", made, dropped)],
      "dropped and made again": [many("old", made, dropped, made)],
      "a trigger of its own set off, into a full-text table": [
        many(
          "old",
          (t) => [
            ...made(t),
            sql`CREATE TRIGGER ${t}_words AFTER UPDATE ON ${t} BEGIN INSERT INTO ${words} (id) VALUES (NEW.id); END`,
          ],
          (t) => [sql`UPDATE ${t} SET id = id || 'x'`],
          (t) => [sql`ALTER TABLE ${t} ADD COLUMN more TEXT`],
        ),
        words,
      ],
      "every name of the row number hidden for one step": [
        many(
          "old",
          made,
          (t) => ["rowid", "_rowid_", "oid"].map((_, i) => HIDING[i]?.(t) as Statement),
          (t) => [sql`ALTER TABLE ${t} DROP COLUMN oid`],
        ),
      ],
    };
    for (const [label, tables] of Object.entries(ways)) {
      await emptied(state);
      const restorer = value(nameRestorer(bound(state, tables).store, RESTORE));
      const old = { ...NOTE, table: "old", step: 1 };
      value(openRestoration(restorer, [old], []));
      value(restoreRows(restorer, BY, old, 0, [{ id: "a" }]));
      let calls = 1;
      for (; !value(closeRestoration(restorer, 1)); calls += 1) assert.ok(calls < 9, label);
      assert.ok(calls > 1, label);
    }
    // A column of the key may be of a later step than the rows put back.
    await emptied(state);
    const log = value(
      declareTable({
        ...steps("log", made, (t) => [sql`ALTER TABLE ${t} ADD COLUMN part TEXT NOT NULL DEFAULT 'one'`]),
        key: ["id", "part"],
      }),
    );
    const { store, handle } = bound(state, [log]);
    const restorer = value(nameRestorer(store, RESTORE));
    const at = { ...NOTE, table: "log", step: 1 };
    value(openRestoration(restorer, [at], []));
    value(restoreRows(restorer, BY, at, 0, [{ id: "a", write_order: 1 }]));
    close(restorer);
    assert.deepEqual(rowsIn(handle, log), [{ id: "a", part: "one", write_order: 1 }]);
  },

  "a call takes fewer rows the more their text holds": (state) => {
    const made: Migration["statements"] = (t) => [sql`CREATE TABLE ${t} (id TEXT NOT NULL)`];
    const wider: Migration["statements"] = (t) => [sql`ALTER TABLE ${t} ADD COLUMN size INTEGER`];
    const restorer = value(
      nameRestorer(bound(state, [steps("first", made, wider), steps("log", made, wider)]).store, RESTORE),
    );
    const tables = ["first", "log"].map((table) => ({ ...NOTE, table, step: 1 }));
    value(openRestoration(restorer, tables, []));
    for (const table of tables) value(restoreRows(restorer, BY, table, 0, [{ id: "long ".repeat(1000), write_order: 1 }]));
    // Two short rows would be one call's work.
    assert.equal(value(closeRestoration(restorer, 2)), false);
    assert.equal(value(closeRestoration(restorer, 2)), true);
  },

  // canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
  "a table named as the store's own watchers are keeps its guards once the restoration is closed": (state) => {
    const log = steps("restoring_log", (t) => [sql`CREATE TABLE ${t} (id TEXT NOT NULL)`]);
    const { store, handle } = bound(state, [log]);
    const at = { ...NOTE, table: "restoring_log", step: 1 };
    const restorer = value(nameRestorer(store, RESTORE));
    value(openRestoration(restorer, [at], []));
    value(restoreRows(restorer, BY, at, 0, [{ id: "a", write_order: 1 }]));
    close(restorer);
    refusedWith(
      transact(handle, attribution(), (tx) => run(tx, sql`DELETE FROM ${log}`)),
      "table_append_only",
    );
  },

  // canon:h6t7f0 — Every change to a package's tables ships with its migration
  "rows a later migration cannot take leave""")
t=sub(t,"""          (t) => ["rowid", "_rowid_", "oid"].map((_, i) => HIDING[i]?.(t) as Statement),
""","""          (t) => [
            sql`ALTER TABLE ${t} ADD COLUMN rowid TEXT`,
            sql`ALTER TABLE ${t} ADD COLUMN _rowid_ TEXT`,
            sql`ALTER TABLE ${t} ADD COLUMN oid TEXT`,
          ],
""")
open(B+'test/workers/restore.cases.ts','w').write(t)
