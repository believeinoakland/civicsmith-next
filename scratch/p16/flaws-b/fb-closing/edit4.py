import re
B='/home/user/fb-closing/packages/kernel/store/src/'
r=open(B+'restore.ts').read()
def cut(s,a,b):
    i=s.index(a); j=s.index(b,i); return s[:i]+s[j:]
def sub(s,a,b,n=1):
    assert s.count(a)==n,(s.count(a),a); return s.replace(a,b)
r=cut(r,"// ---- which tables ----","/** Whether a table is a full-text index of another")
r=sub(r,"/** Whether a table is a full-text index of another","// ---- how far it has come ----\n\n/** Whether a table is a full-text index of another")
r=sub(r,"""// ---- how far it has come ----

// A scope's tombstones are kept beside its tables under no owner and no name, which no declared table has; their row
// stands in every scope for as long as the restoration is open.
const TOMBSTONES = { owner: "", table: "" } as const;

const progressIn = (state: StoreState, scope: Scope): readonly Record<string, unknown>[] =>
  state.exec(`SELECT owner, table_name, pages, held FROM ${restoredOf(scope)} ORDER BY rowid`);

const isOpen = (state: StoreState): boolean => progressIn(state, "head").length > 0;
""","""const progressIn = (state: StoreState, scope: Scope): readonly Record<string, unknown>[] =>
  state.exec(`SELECT owner, table_name, pages, held, weight FROM ${restoredOf(scope)} ORDER BY rowid`);
""")
r=cut(r,"/** Whether a table's rows are held to what is put back","// canon:r1vgyv — A level 1 team's placement cannot be changed once its record is created; a team that must move makes a new copy by export and import\nexport function isNewCopy")
r=cut(r,"// ---- what else writes ----","// canon:r1vgyv — A level 1 team's placement cannot be changed once its record is created; a team that must move makes a new copy by export and import\n// canon:bj5zn3 — An id is unique within one instance and never reissued\nexport function openRestoration")
r=sub(r,"""    watchTombstones(state);
    const { tables: standing, virtual } = standingIn(state);
    for (const one of kept) {
      if (!isHeld(one, tables) || !standing.has(one.physical)) continue;
      if (!virtual.has(one.physical)) watch(state, one, takes(tables, one));
      else if (takes(tables, one)) keepMark(state, one);
    }
""","""    watchAll(state, tables);
""")
r=sub(r,"""  page: number,
  held: number,
  work: () => void,
)""","""  page: number,
  held: number,
  // Writes the page, and returns what its rows weigh.
  work: () => number,
)""")
r=sub(r,"""    work();
    state.exec(
      `UPDATE ${restoredOf(scope)} SET pages = pages + 1, held = held + ? WHERE owner = ? AND table_name = ?`,
      held,
""","""    const weight = work();
    state.exec(
      `UPDATE ${restoredOf(scope)} SET pages = pages + 1, held = held + ?, weight = weight + ? WHERE owner = ? AND table_name = ?`,
      held,
      weight,
""")
r=sub(r,"function insertRow(state: StoreState, physical: string, { own, made }: Columns, row: Row): void {","// Puts one row in its table, and returns what it weighs.\nfunction insertRow(state: StoreState, physical: string, { own, made }: Columns, row: Row): number {")
r=sub(r,"""  if (!fits || !values.every(isWritable) || !withinValueLimit(values)) throw new RowRefused();
""","""  if (!fits || !values.every(isWritable)) throw new RowRefused();
  const bytes = bytesOfAll(values);
  if (bytes > VALUE_LIMIT) throw new RowRefused();
""")
r=sub(r,"""      ...values.map(engineValue),
    );
  } catch {
    throw new RowRefused();
  }
}
""","""      ...values.map(engineValue),
    );
  } catch {
    throw new RowRefused();
  }
  return weightOf(bytes);
}
""")
r=cut(r,"// Puts rows in a full-text table, which has no watcher","// canon:p3qz7g — Exported rows travel in pages")
i=r.index("      if (rows.length === 0) return;\n"); j=r.index("      for (const row of rows)\n        recordIds",i)
r=r[:i]+"""      if (rows.length === 0) return 0;
      const columns = columnsFor(state, kept);
      let weight = 0;
      withPermit(state, kept.physical, "insert", () => {
        for (const row of rows) weight += insertRow(state, kept.physical, columns, row);
      });
      notePut(state, kept, rows.length);
"""+r[j:]
r=sub(r,"""          columns.ids.map((column) => row[column]),
        );
""","""          columns.ids.map((column) => row[column]),
        );
      return weight;
""")
r=sub(r,"""      recordIds(state, Object.values(tombstone.key));
    }
""","""      recordIds(state, Object.values(tombstone.key));
    }
    return tombstones.length;
""")
i=r.index("// The states a restoration goes through"); j=r.index("// What is left of a call's work.")
r=r[:i]+"""// The states a restoration goes through as it is closed. Each line is its own transactions, so what fails undoes itself
// alone; the platform keeps all of one call together, so a call broken off is lost whole, and a restart begins again at
// the state the last call that returned left.
//
// | State            | How it is told                                    | What moves it on                              |
// | ---------------- | ------------------------------------------------- | --------------------------------------------- |
// | open             | tables have a row of how far they came, `CLOSING` | a call that finds nothing else wrote          |
// |                  | has none                                          |                                               |
// | brought forward  | `CLOSING` has its row of no table, and every      | each step, run and recorded, until none is    |
// |                  | table has run every step                          | left                                          |
// | indexed          | every index has a row in `CLOSING` that says      | a stretch of its rows; an index another hand  |
// |                  | whole and bears its mark                          | wrote in, or a step run since, begins it anew |
// | closed           | no table has a row of how far it came             | nothing                                       |
//
// Through all of them but the last every call first finds whether anything else wrote, and what it finds is noted, so
// every later call refuses too. A step that fails leaves the state as it was before it, and is what the next call tries.

// As much as one call does, in rows' weight: at most so many rows, and 4 MB of what they hold. One stretch of storage
// work holds every other request, and may take some 30 seconds.
// canon:9pdsr5 — A storage object lands about 1 MB of rows in tens of milliseconds, and every write holds its other requests until it ends
const CLOSING_WORK = 20_000;

"""+r[j:]
r=sub(r,"""commit of its own, and those of a table that took none in one.""","""transaction of its own, and those of a table that took none in one.""")
r=sub(r,"""function bringForward(state: StoreState, so: RestoredSoFar, stretch: Stretch): boolean {""","""function bringForward(state: StoreState, tables: Taking, stretch: Stretch): boolean {""")
r=sub(r,"""    const rows = so.tables.find((one) => sameTable(kept, one))?.rows ?? 0;
""","""    const put = progressIn(state, scope).find((row) => row.owner === entry.name && row.table_name === table.name);
    const weight = Number(put?.weight ?? 0);
""")
r=sub(r,"""      const work = Math.max(rows, 1);
""","""      const work = Math.max(weight, 1);
""")
r=sub(r,"rows === 0 ? last : done + 1","weight === 0 ? last : done + 1")
r=sub(r,"runSteps(state, kept, to, so.tables)","runSteps(state, kept, to, tables)")
i=r.index("  const { virtual } = standingIn(state);\n  if (isHeld(kept"); j=r.index("  state.exec(`DELETE FROM ${CLOSING} WHERE physical <> ''`);")
r=r[:i]+"  rewatch(state, kept, tables);\n"+r[j:]
r=sub(r,"index of another table's rows again, so many rows in a commit;","index of another table's rows again, so many rows in a transaction;")
r=sub(r,"""  const { virtual } = standingIn(state);
  const indexes = keptTables(state).filter((kept) => virtual.has(kept.physical));
""","""  const indexes = keptTables(state).filter(({ physical }) => isVirtual(state, physical));
""")
r=sub(r,"bringForward(state, so, stretch)","bringForward(state, so.tables, stretch)")
r=sub(r,"    for (const watcher of standingIn(state).watchers) state.exec(`DROP TRIGGER ${watcher}`);\n","    unwatchAll(state);\n")
r=sub(r,'import { engineValue, isSqlValue, withinValueLimit } from "./engine.ts";','import { bytesOfAll, engineValue, isSqlValue, VALUE_LIMIT } from "./engine.ts";')
r=sub(r,'import { canBeMadeAgain, holdsOwnRows, isVirtual, makeOn, markOf } from "./fulltext.ts";','import { canBeMadeAgain, holdsOwnRows, isVirtual, makeOn, markOf, weightOf } from "./fulltext.ts";')
r=sub(r,'import { mustAttribute, recordCommit } from "./transactions.ts";\n','''import { mustAttribute, recordCommit } from "./transactions.ts";
import {
  holdsRow,
  isDisturbed,
  isHeld,
  isOpen,
  type Kept,
  keptTables,
  notePut,
  rewatch,
  sameTable,
  type Taking,
  TOMBSTONES,
  unwatch,
  unwatchAll,
  watchAll,
} from "./watch.ts";
''')
r=sub(r,'  type PackageEntry,\n  physicalName,','  physicalName,')
r=sub(r,'  tableExists,\n','')
r=sub(r,'import { TableDecl } from "./tables.ts";\n','')
r=r.replace('readonly Omit<RestoredTable, "step">[]','Taking')
open(B+'restore.ts','w').write(r)

w='''// While a copy is being put back, what tells that another hand than the restorer's wrote in it: in a table held to what
// is put back, or among a scope's tombstones.
//
// Nothing is counted at the end. The engine keeps, beside how many rows were put back, how many were added by any hand,
// and notes in the row of the scope's tombstones a change or a removal, or a row added where none is put back; so what
// anybody wrote is found at once, at any time and whatever the size of the copy.
//
// The engine watches no virtual table, nor the tables it keeps beneath one, and not every change to a full-text table
// shows in its index: a column it leaves unindexed, or a text without a word, does not. But a package writes only
// through the store, so the store itself notes a write that may reach one.
import type { PackageName, RestoredTable, Scope } from "../contract.ts";
import { holdsOwnRows, isVirtual } from "./fulltext.ts";
import {
  type PackageEntry,
  physicalName,
  restoredOf,
  SCOPES,
  type StoreState,
  tableExists,
  tombstonesOf,
} from "./state.ts";
import { TableDecl } from "./tables.ts";

// ---- which tables ----

/** A declared table in one scope it is kept in. */
export type Kept = {
  readonly entry: PackageEntry;
  readonly scope: Scope;
  readonly table: TableDecl;
  readonly physical: string;
};

/** The tables that take rows. */
export type Taking = readonly Omit<RestoredTable, "step">[];

/** Every table every scope keeps, in the order declared. */
export const keptTables = (state: StoreState): readonly Kept[] =>
  state.bound.flatMap((entry) =>
    (entry.scope === "every" ? SCOPES : [entry.scope]).flatMap((scope) =>
      entry.tables.map((declared) => {
        const table = TableDecl.of(declared);
        return { entry, scope, table, physical: physicalName(scope, entry.name, table.name) };
      }),
    ),
  );

export const sameTable = (kept: Kept, at: Omit<RestoredTable, "step">): boolean =>
  kept.scope === at.scope && kept.entry.name === at.owner && kept.table.name === at.table;

const takes = (tables: Taking, kept: Kept): boolean => tables.some((one) => sameTable(kept, one));

/** Whether a table's rows are held to what is put back: every table that travels, and one that takes rows. The rows
 *  of one that leaves locked come later, by its owner, beside what is there. */
export const isHeld = (kept: Kept, tables: Taking): boolean =>
  (kept.table.exportClass !== "never" && kept.table.exportClass !== "leaves_locked") || takes(tables, kept);

export const holdsRow = (state: StoreState, physical: string): boolean =>
  tableExists(state, physical) && state.exec(`SELECT 1 AS held FROM ${physical} LIMIT 1`).length > 0;

/** A scope's tombstones are kept beside its tables under no owner and no name, which no declared table has; their row
 *  stands in every scope for as long as the restoration is open. */
export const TOMBSTONES = { owner: "", table: "" } as const;

/** Whether a restoration is open. */
export const isOpen = (state: StoreState): boolean =>
  state.exec(`SELECT 1 FROM ${restoredOf("head")} LIMIT 1`).length > 0;

const takingIn = (state: StoreState): Taking =>
  SCOPES.flatMap((scope) =>
    state
      .exec(`SELECT owner, table_name FROM ${restoredOf(scope)} WHERE owner <> ?`, TOMBSTONES.owner)
      .map((row) => ({ scope, owner: String(row.owner) as PackageName, table: String(row.table_name) })),
  );

// ---- what the engine watches ----

const EVENTS = ["insert", "update", "delete"] as const;
const watcherOf = (table: string, event: string): string => `${table}__restoring_${event}`;

// The object's tables, and the watchers on them, read at once, since the schema's rows have no index. A watcher is told
// by its whole name: a table's own name may hold a part of it.
type Standing = {
  readonly tables: ReadonlySet<string>;
  readonly virtual: ReadonlySet<string>;
  readonly watchers: ReadonlySet<string>;
};
function standingIn(state: StoreState): Standing {
  const rows = state.exec(
    "SELECT type, name, tbl_name, sql LIKE 'CREATE VIRTUAL TABLE%' AS virtual FROM sqlite_master WHERE type IN ('table', 'trigger')",
  );
  const named = (is: (row: Record<string, unknown>) => boolean) =>
    new Set(rows.filter(is).map((row) => String(row.name)));
  return {
    tables: named((row) => row.type === "table"),
    virtual: named((row) => row.type === "table" && Number(row.virtual) === 1),
    watchers: named(
      (row) => row.type === "trigger" && EVENTS.some((event) => row.name === watcherOf(String(row.tbl_name), event)),
    ),
  };
}

const countAdded = (scope: Scope, { owner, table }: { readonly owner: string; readonly table: string }): string =>
  `UPDATE ${restoredOf(scope)} SET added = added + 1 WHERE owner = '${owner}' AND table_name = '${table}'`;

const noteDisturbed = (scope: Scope): string =>
  `UPDATE ${restoredOf(scope)} SET disturbed = 1 WHERE owner = '${TOMBSTONES.owner}'`;

// Has the engine watch a table that is held to what is put back.
function watch(state: StoreState, { entry, scope, table, physical }: Kept, takesRows: boolean): void {
  for (const event of EVENTS) {
    const told =
      event === "insert" && takesRows
        ? countAdded(scope, { owner: entry.name, table: table.name })
        : noteDisturbed(scope);
    state.exec(
      `CREATE TRIGGER IF NOT EXISTS ${watcherOf(physical, event)} AFTER ${event} ON ${physical} BEGIN ${told}; END`,
    );
  }
}

/** Has the engine watch every table held to what is put back, and every scope's tombstones. */
export function watchAll(state: StoreState, tables: Taking): void {
  for (const scope of SCOPES)
    state.exec(
      `CREATE TRIGGER IF NOT EXISTS ${watcherOf(tombstonesOf(scope), "insert")} AFTER INSERT ON ${tombstonesOf(scope)} BEGIN ${countAdded(scope, TOMBSTONES)}; END`,
    );
  const standing = standingIn(state);
  for (const kept of keptTables(state))
    if (isHeld(kept, tables) && standing.tables.has(kept.physical) && !standing.virtual.has(kept.physical))
      watch(state, kept, takes(tables, kept));
}

/** Lets go of a table a migration's step is about to change. */
export function unwatch(state: StoreState, physical: string): void {
  for (const event of EVENTS) state.exec(`DROP TRIGGER IF EXISTS ${watcherOf(physical, event)}`);
}

/** Watches a table again once a step has run, unless the step dropped it, and forgets what the step wrote itself, by a
 *  trigger of the table's too, which is no other hand's. What another hand wrote before was found before the step. */
export function rewatch(state: StoreState, kept: Kept, tables: Taking): void {
  const { tables: standing, virtual } = standingIn(state);
  if (isHeld(kept, tables) && standing.has(kept.physical) && !virtual.has(kept.physical))
    watch(state, kept, takes(tables, kept));
  state.exec(`UPDATE ${restoredOf(kept.scope)} SET disturbed = 0, added = held`);
}

/** Lets go of every table. */
export function unwatchAll(state: StoreState): void {
  for (const watcher of standingIn(state).watchers) state.exec(`DROP TRIGGER ${watcher}`);
}

/** Whether another hand than the restorer's wrote in a table held to what is put back, or among a scope's tombstones. A
 *  table that came to be since the restoration opened, or was made again, as by a release put in its place meanwhile,
 *  has no watcher: it must hold no row, and is watched from now on. */
export function isDisturbed(state: StoreState, tables: Taking): boolean {
  const isNoted = SCOPES.some(
    (scope) => state.exec(`SELECT 1 FROM ${restoredOf(scope)} WHERE disturbed = 1 OR added <> held LIMIT 1`).length > 0,
  );
  if (isNoted) return true;
  const { tables: standing, virtual, watchers } = standingIn(state);
  for (const kept of keptTables(state)) {
    const { physical, scope } = kept;
    if (!isHeld(kept, tables) || !standing.has(physical) || virtual.has(physical)) continue;
    if (EVENTS.every((event) => watchers.has(watcherOf(physical, event)))) continue;
    if (holdsRow(state, physical)) {
      state.exec(noteDisturbed(scope));
      return true;
    }
    watch(state, kept, takes(tables, kept));
  }
  return false;
}

// ---- what the store notes ----

// The tables a text names: every name the store makes, and no other, holds two underscores together.
const namedIn = (text: string): readonly string[] => text.match(/\\w+__\\w+/g) ?? [];

// Every table a write that names those given may reach: by a trigger, which reaches what its text names, and by a
// foreign key, which reaches the table that has it.
function reachedFrom(state: StoreState, names: readonly string[]): ReadonlySet<string> {
  const ways = state
    .exec(
      "SELECT type, name, tbl_name, sql FROM sqlite_master WHERE type = 'trigger' OR (type = 'table' AND sql LIKE '%REFERENCES%')",
    )
    .map((row) => {
      const inText = namedIn(String(row.sql));
      return row.type === "trigger"
        ? { from: [String(row.tbl_name)], to: inText }
        : { from: inText, to: [String(row.name)] };
    });
  const reached = new Set(names);
  for (let before = -1; before !== reached.size; ) {
    before = reached.size;
    for (const { from, to } of ways) if (from.some((name) => reached.has(name))) for (const name of to) reached.add(name);
  }
  return reached;
}

/** Notes, where a restoration is open, a write that may reach a full-text table that holds its own text and is held to
 *  what is put back; `text` names the tables written in. `but` is one the restorer itself put rows in. */
export function noteWrite(state: StoreState, text: string, but?: string): void {
  if (!isOpen(state)) return;
  const reached = reachedFrom(state, namedIn(text));
  const tables = takingIn(state);
  for (const kept of keptTables(state)) {
    const { physical, scope } = kept;
    if (physical === but || !reached.has(physical) || !isHeld(kept, tables)) continue;
    if (isVirtual(state, physical) && holdsOwnRows(state, physical)) state.exec(noteDisturbed(scope));
  }
}

/** Notes so many rows the restorer put in a table: counted where the engine cannot, in a full-text one; and what the
 *  table's own triggers may have written in another. */
export function notePut(state: StoreState, { entry, scope, table, physical }: Kept, rows: number): void {
  if (isVirtual(state, physical))
    state.exec(
      `UPDATE ${restoredOf(scope)} SET added = added + ? WHERE owner = ? AND table_name = ?`,
      rows,
      entry.name,
      table.name,
    );
  noteWrite(state, physical, physical);
}
'''
open(B+'watch.ts','w').write(w)

f=open(B+'fulltext.ts').read()
i=f.index("/** What tells whether a full-text table was written in since"); j=f.index("export function markOf")
f=f[:i]+"""/** What tells whether an index over another table's rows was written in since: the two records it keeps of all it holds,
 *  its totals and its list of segments with a count of all ever written. A change of what it holds of any word, or of
 *  how many rows it is over, changes them; it keeps nothing else. The engine writes them as the innermost transaction
 *  open ends, so this is read after that one. */
"""+f[j:]
f=sub(f,"""// How many bytes of text cost as much to index as one more row does.
const ROW_BYTES = 200;
""","""// How many bytes cost as much to write or index as one more row does.
const ROW_BYTES = 200;

/** What a row of so many bytes weighs as work: one, and one more for every `ROW_BYTES`. */
export const weightOf = (bytes: number): number => 1 + Math.floor(bytes / ROW_BYTES);
""")
f=sub(f,"did += 1 + Math.floor(Number(row.bytes) / ROW_BYTES);","did += weightOf(Number(row.bytes));")
f=sub(f,"""until they come to the work given, a row counting once more for every `ROW_BYTES` of its text, and one row at the
 *  least.""","""until they come to the work given, by what each weighs (`weightOf`), and one row at the least.""")
open(B+'fulltext.ts','w').write(f)

e=open(B+'engine.ts').read()
i=e.index("export function withinValueLimit"); j=e.index("/** Bytes written as lower-case")
e=e[:i]+"""export const withinValueLimit = (values: readonly SqlValue[]): boolean => bytesOfAll(values) <= VALUE_LIMIT;

"""+e[j:]
e=sub(e,"""/** Whether the values fit the platform's limit:""","""/** The bytes the values hold together. */
export const bytesOfAll = (values: readonly SqlValue[]): number =>
  values.reduce<number>((total, value) => total + bytesOf(value), 0);

/** Whether the values fit the platform's limit:""")
open(B+'engine.ts','w').write(e)

s=open(B+'state.ts').read()
s=sub(s,"held INTEGER NOT NULL, added INTEGER NOT NULL DEFAULT 0, mark TEXT, disturbed","held INTEGER NOT NULL, weight INTEGER NOT NULL DEFAULT 0, added INTEGER NOT NULL DEFAULT 0, disturbed")
open(B+'state.ts','w').write(s)

t=open(B+'statements.ts').read()
t=sub(t,"""    const rows = rowsOf(cursor.toArray());
    return accept<Ran>({ rows, rowsWritten: cursor.rowsWritten });
""","""    const rows = rowsOf(cursor.toArray());
    const { rowsWritten } = cursor;
    // A statement of the schema puts no row in a table that stands, and a start runs hundreds.
    if (rowsWritten > 0 && !/^\\s*(?:CREATE|ALTER|DROP)\\s/i.test(written.text)) noteWrite(store, written.text);
    return accept<Ran>({ rows, rowsWritten });
""")
t=sub(t,'import { judgeText, type StatementUse } from "./text.ts";\n','import { judgeText, type StatementUse } from "./text.ts";\nimport { noteWrite } from "./watch.ts";\n')
open(B+'statements.ts','w').write(t)
p=open(B+'purge.ts').read()
p=sub(p,"""state.exec(`DELETE FROM ${physical}${where}`, ...bindings));
""","""state.exec(`DELETE FROM ${physical}${where}`, ...bindings));
            noteWrite(state, physical);
""")
p=sub(p,'import { TableDecl } from "./tables.ts";\n','import { TableDecl } from "./tables.ts";\nimport { noteWrite } from "./watch.ts";\n')
open(B+'purge.ts','w').write(p)
