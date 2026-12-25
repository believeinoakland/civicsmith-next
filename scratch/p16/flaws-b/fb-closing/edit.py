import re
p='src/state.ts'; s=open(p).read()
s=s.replace("""held INTEGER NOT NULL, disturbed INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (owner, table_name))""","""held INTEGER NOT NULL, added INTEGER NOT NULL DEFAULT 0, mark TEXT, disturbed INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (owner, table_name))""")
s=s.replace("""  for (const scope of SCOPES) {
    store.exec(
      `CREATE TABLE IF NOT EXISTS ${leasesOf""","""  store.exec(
    `CREATE TABLE IF NOT EXISTS ${CLOSING} (physical TEXT PRIMARY KEY, after TEXT, whole INTEGER NOT NULL, mark TEXT)`,
  );
  for (const scope of SCOPES) {
    store.exec(
      `CREATE TABLE IF NOT EXISTS ${leasesOf""")
s=s.replace(""" *  table, the id ledger and its counters in the head, and in each scope""",""" *  table, how far the full-text indexes of a copy being put back are made, the id ledger and its counters in the head,
 *  and in each scope""")
s=s.replace("""export const IDS = "store__head__ids";""","""export const CLOSING = "store__closing";
export const IDS = "store__head__ids";""")
open(p,'w').write(s)

p='src/bind.ts'; s=open(p).read()
s=s.replace("""/** Throws `MigrationRefused` unless every full-text index of the package in a scope is one the store can make again. */
export function judge""","""// Throws `MigrationRefused` unless every full-text index of the package in a scope is one the store can make again.
function judge""")
open(p,'w').write(s)

p='src/fulltext.ts'; s=open(p).read()
s=s.replace("""import { type PackageEntry, physicalName, type StoreState } from "./state.ts";""","""import { columnsOf, type PackageEntry, physicalName, type StoreState } from "./state.ts";""")
s=s.replace("""/** Whether a virtual table is one""","""/** What tells whether a full-text table was written in since: the two records its index keeps of all it holds, its totals
 *  and its list of segments with a count of all ever written, which every write to it changes. The engine writes them
 *  as the innermost transaction open ends, so this is read after that one. */
export function markOf(store: StoreState, physical: string): string {
  const rows = store.exec(`SELECT hex(block) AS block FROM ${physical}_data WHERE id IN (1, 10) ORDER BY id`);
  return rows.map((row) => String(row.block)).join(" ");
}

// How many bytes of text cost as much to index as one more row does.
const ROW_BYTES = 200;

/** Goes on making an index over another table's rows again, from the row after the one given, by its number, or from the
 *  start (`null`), where the index is emptied first; the end is what the engine's `rebuild` comes to. It takes rows
 *  until they come to the work given, a row counting once more for every `ROW_BYTES` of its text, and one row at the
 *  least. Returns the last row taken, the work done and whether the index is whole. */
export function makeOn(
  store: StoreState,
  physical: string,
  after: string | null,
  work: number,
): { readonly after: string | null; readonly did: number; readonly isWhole: boolean } {
  if (after === null) store.exec(`INSERT INTO ${physical} (${physical}) VALUES ('delete-all')`);
  // The index gives the rows it is over, whatever it holds of them. A row's number is read and bound as text, since one
  // past the safe integers would come back as another.
  const columns = columnsOf(store, physical).map((column) => `"${column.replaceAll('"', '""')}"`);
  const bytes = columns.map((column) => `coalesce(length(CAST(${column} AS BLOB)), 0)`).join(" + ");
  const later = after === null ? [] : ["rowid > CAST(? AS INTEGER)"];
  const from = after === null ? [] : [after];
  const where = (conditions: readonly string[]) => (conditions.length === 0 ? "" : ` WHERE ${conditions.join(" AND ")}`);
  let last = after;
  let did = 0;
  let isWhole = true;
  for (const row of store.engine.sql.exec(
    `SELECT CAST(rowid AS TEXT) AS number, ${bytes} AS bytes FROM ${physical}${where(later)} ORDER BY rowid`,
    ...from,
  )) {
    if (did >= work) {
      isWhole = false;
      break;
    }
    last = String(row.number);
    did += 1 + Math.floor(Number(row.bytes) / ROW_BYTES);
  }
  if (last !== null && last !== after)
    store.exec(
      `INSERT INTO ${physical} (rowid, ${columns.join(", ")}) SELECT rowid, ${columns.join(", ")} FROM ${physical}${where([...later, "rowid <= CAST(? AS INTEGER)"])} ORDER BY rowid`,
      ...from,
      last,
    );
  return { after: last, did, isWhole };
}

/** Whether a virtual table is one""",1)
open(p,'w').write(s)

p='src/restore.ts'; s=open(p).read()
s=s.replace("""import { judgeFullText, MigrationRefused,""","""import { MigrationRefused,""")
s=s.replace("""import { fullTextOf, holdsOwnRows, isVirtual, makeAgain } from""","""import { canBeMadeAgain, holdsOwnRows, isVirtual, makeOn, markOf } from""")
s=s.replace("""import {
  IDS,""","""import {
  CLOSING,
  IDS,""").replace("  PERMIT,\n","")
s=s.replace("""const countIn = (state: StoreState, physical: string): number =>
  tableExists(state, physical) ? Number(state.exec(`SELECT count(*) AS n FROM ${physical}`)[0]?.n) : 0;

""","")
a=s.index("// ---- what else writes ----"); b=s.index("// canon:r1vgyv",a)
s=s[:a]+'''// ---- what else writes ----

// Nothing is counted at the end: the engine keeps, beside how many rows were put back, how many were added by any hand,
// and notes in the row of the scope's tombstones a change or a removal, or a row added where none is put back. So what
// anybody wrote is found at once, at any time and whatever the size of the copy. The engine watches no virtual table: a
// full-text one that takes rows is told by its index's own mark, and one that takes none by holding none.

const EVENTS = ["insert", "update", "delete"] as const;
const WATCHER = "__restoring_";

// What the scope's tables and the watchers on them are, read at once, since the schema's rows have no index.
type Standing = {
  readonly tables: ReadonlySet<string>;
  readonly virtual: ReadonlySet<string>;
  readonly watchers: ReadonlySet<string>;
};
function standingIn(state: StoreState): Standing {
  const rows = state.exec(
    "SELECT type, name, sql LIKE 'CREATE VIRTUAL TABLE%' AS virtual FROM sqlite_master WHERE type = 'table' OR (type = 'trigger' AND instr(name, ?) > 0)",
    WATCHER,
  );
  const named = (is: (row: Record<string, unknown>) => boolean) =>
    new Set(rows.filter(is).map((row) => String(row.name)));
  return {
    tables: named((row) => row.type === "table"),
    virtual: named((row) => row.type === "table" && Number(row.virtual) === 1),
    watchers: named((row) => row.type === "trigger"),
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
      event === "insert" && takesRows ? countAdded(scope, { owner: entry.name, table: table.name }) : noteDisturbed(scope);
    state.exec(
      `CREATE TRIGGER IF NOT EXISTS ${physical}${WATCHER}${event} AFTER ${event} ON ${physical} BEGIN ${told}; END`,
    );
  }
}

function watchTombstones(state: StoreState): void {
  for (const scope of SCOPES)
    state.exec(
      `CREATE TRIGGER IF NOT EXISTS ${tombstonesOf(scope)}${WATCHER}insert AFTER INSERT ON ${tombstonesOf(scope)} BEGIN ${countAdded(scope, TOMBSTONES)}; END`,
    );
}

function unwatch(state: StoreState, physical: string): void {
  for (const event of EVENTS) state.exec(`DROP TRIGGER IF EXISTS ${physical}${WATCHER}${event}`);
}

const markKept = (state: StoreState, { entry, scope, table }: Kept): unknown =>
  state.exec(
    `SELECT mark FROM ${restoredOf(scope)} WHERE owner = ? AND table_name = ?`,
    entry.name,
    table.name,
  )[0]?.mark;

function keepMark(state: StoreState, { entry, scope, table, physical }: Kept): void {
  state.exec(
    `UPDATE ${restoredOf(scope)} SET mark = ? WHERE owner = ? AND table_name = ?`,
    markOf(state, physical),
    entry.name,
    table.name,
  );
}

type Taking = readonly Omit<RestoredTable, "step">[];
const takes = (tables: Taking, kept: Kept): boolean => tables.some((one) => sameTable(kept, one));

// Whether another hand than the restorer's wrote in a table held to what is put back, or among a scope's tombstones. A
// table that came to be since the restoration opened, or was made again, as by a release put in its place meanwhile, has
// no watcher: it must hold no row, and is watched from now on.
function isDisturbed(state: StoreState, tables: Taking): boolean {
  if (
    SCOPES.some(
      (scope) =>
        state.exec(`SELECT 1 FROM ${restoredOf(scope)} WHERE disturbed = 1 OR added <> held LIMIT 1`).length > 0,
    )
  )
    return true;
  const standing = standingIn(state);
  for (const kept of keptTables(state)) {
    const { physical } = kept;
    if (!isHeld(kept, tables) || !standing.tables.has(physical)) continue;
    if (standing.virtual.has(physical)) {
      // An index over another table's rows gives those as its own.
      if (isIndex(state, physical)) continue;
      if (takes(tables, kept) ? markOf(state, physical) !== markKept(state, kept) : holdsRow(state, physical))
        return true;
    } else if (!EVENTS.every((event) => standing.watchers.has(`${physical}${WATCHER}${event}`))) {
      if (holdsRow(state, physical)) return true;
      watch(state, kept, takes(tables, kept));
    }
  }
  return false;
}

'''+s[b:]
s=s.replace("""    watch(state, tables);
""","""    watchTombstones(state);
    const { tables: standing, virtual } = standingIn(state);
    for (const one of kept) {
      if (!isHeld(one, tables) || !standing.has(one.physical)) continue;
      if (!virtual.has(one.physical)) watch(state, one, takes(tables, one));
      else if (takes(tables, one)) keepMark(state, one);
    }
""")
s=s.replace("""  if (page < Number(at.pages)) return accept("already_held");
""","""  if (page < Number(at.pages)) return accept("already_held");
  if (isClosing(state)) return refuse("restoration_closed");
""")
s=s.replace("""// Thrown inside a page's""","""// Whether closing the restoration has begun, after which its tables may be past the shape its pages are in.
const isClosing = (state: StoreState): boolean => state.exec(`SELECT 1 FROM ${CLOSING} LIMIT 1`).length > 0;

// Thrown inside a page's""",1)
s=s.replace("""      withPermit(state, kept.physical, "insert", () => {
        for (const row of rows) insertRow(state, kept.physical, columns, row);
      });
""","""      const insert = (): void =>
        withPermit(state, kept.physical, "insert", () => {
          for (const row of rows) insertRow(state, kept.physical, columns, row);
        });
      if (isVirtual(state, kept.physical)) putInFullText(state, kept, rows.length, insert);
      else insert();
""")
s=s.replace("""// canon:p3qz7g — Exported rows travel in pages, each fingerprinted, fetched, checked and resumed alone
// canon:5sa174""","""// Puts rows in a full-text table, which has no watcher: whether it is as the last page left it is judged first, before
// its mark is taken again.
function putInFullText(state: StoreState, kept: Kept, count: number, insert: () => void): void {
  if (markOf(state, kept.physical) !== markKept(state, kept)) state.exec(noteDisturbed(kept.scope));
  state.engine.transactionSync(insert);
  keepMark(state, kept);
  state.exec(
    `UPDATE ${restoredOf(kept.scope)} SET added = added + ? WHERE owner = ? AND table_name = ?`,
    count,
    kept.entry.name,
    kept.table.name,
  );
}

// canon:p3qz7g — Exported rows travel in pages, each fingerprinted, fetched, checked and resumed alone
// canon:5sa174""",1)
a=s.index("// ---- closing ----")
s=s[:a]+'''// ---- closing ----
//
// The states a restoration goes through as it is closed. Each line is its own commits, so a call broken off, or a
// restart, begins again at the state the last one left.
//
// | State            | How it is told                                    | What moves it on                              |
// | ---------------- | ------------------------------------------------- | --------------------------------------------- |
// | open             | a scope's tables have their rows, `CLOSING` none  | a call that finds nothing else wrote          |
// | brought forward  | a table's steps run are fewer than its migrations | each step, run and recorded                   |
// | indexed          | an index has no row in `CLOSING` that says whole  | a stretch of its rows; an index another hand  |
// |                  | and bears its mark                                | wrote in, or a step run since, begins it anew |
// | closed           | no table has a row of how far it came             | nothing                                       |
//
// Through all of them but the last every call first finds whether anything else wrote, and refuses for good if so; a
// step that fails leaves the state as it was before that step, and is what the next call tries.

// As much as one call does, in rows: the steps of so many rows, or an index of them, or 4 MB of its text. One stretch
// of storage work holds every other request, and may take some 30 seconds.
// canon:9pdsr5 — A storage object lands about 1 MB of rows in tens of milliseconds, and every write holds its other requests until it ends
const CLOSING_WORK = 20_000;

// What is left of a call's work.
class Stretch {
  readonly #whole: number;
  #left: number;

  constructor(work: number) {
    this.#whole = work;
    this.#left = work;
  }

  get left(): number {
    return Math.max(this.#left, 0);
  }

  spend(work: number): void {
    this.#left -= work;
  }

  /** Whether work that can't be divided still goes in this call: where it fits, or where it is the call's first. */
  fits(work: number): boolean {
    return work <= this.#left || this.#left === this.#whole;
  }
}

// Runs the outstanding steps of every table, in the order declared, as binding would: each step over rows put back in a
// commit of its own, and those of a table that took none in one. Returns whether none is left.
// canon:h6t7f0 — Every change to a package's tables ships with its migration
function bringForward(state: StoreState, so: RestoredSoFar, stretch: Stretch): boolean {
  for (const kept of keptTables(state)) {
    const { entry, scope, table } = kept;
    const last = table.migrations.length;
    const rows = so.tables.find((one) => sameTable(kept, one))?.rows ?? 0;
    for (let done = stepsRun(state, entry, scope, table.name); done !== last; ) {
      const work = Math.max(rows, 1);
      if (!stretch.fits(work)) return false;
      const to = rows === 0 ? last : done + 1;
      state.engine.transactionSync(() => runSteps(state, kept, to, so.tables));
      stretch.spend(work);
      done = to;
    }
  }
  return true;
}

function runSteps(state: StoreState, kept: Kept, to: number, tables: Taking): void {
  const { entry, scope, table, physical } = kept;
  unwatch(state, physical);
  state.engine.transactionSync(() => migrateTable(state, entry, scope, table, to));
  const { virtual } = standingIn(state);
  if (isHeld(kept, tables) && !virtual.has(physical)) watch(state, kept, takes(tables, kept));
  // What the steps wrote themselves, by a trigger of the table's too, is no other hand's.
  state.exec(`UPDATE ${restoredOf(scope)} SET disturbed = 0, added = held`);
  for (const one of keptTables(state))
    if (one.scope === scope && virtual.has(one.physical) && takes(tables, one)) keepMark(state, one);
  state.exec(`DELETE FROM ${CLOSING} WHERE physical <> ''`);
}

// Makes every full-text index of another table's rows again, so many rows in a commit; one that holds its own text was
// indexed as its rows were put back. Returns whether all are whole.
function makeIndexes(state: StoreState, stretch: Stretch): boolean {
  const { virtual } = standingIn(state);
  const indexes = keptTables(state).filter((kept) => virtual.has(kept.physical));
  for (const { entry, scope, table } of indexes)
    if (!canBeMadeAgain(state, entry, scope, table)) throw new MigrationRefused();
  for (const { physical } of indexes) {
    if (holdsOwnRows(state, physical)) continue;
    const [kept] = state.exec(`SELECT after, whole, mark FROM ${CLOSING} WHERE physical = ?`, physical);
    const at = kept !== undefined && kept.mark === markOf(state, physical) ? kept : null;
    if (at?.whole === 1) continue;
    if (stretch.left === 0) return false;
    const after = typeof at?.after === "string" ? at.after : null;
    const { did, isWhole } = state.engine.transactionSync(() => {
      const made = state.engine.transactionSync(() => makeOn(state, physical, after, stretch.left));
      state.exec(
        `INSERT OR REPLACE INTO ${CLOSING} (physical, after, whole, mark) VALUES (?, ?, ?, ?)`,
        physical,
        made.after,
        made.isWhole ? 1 : 0,
        markOf(state, physical),
      );
      return made;
    });
    stretch.spend(did);
    if (!isWhole) return false;
  }
  return true;
}

// canon:h6t7f0 — Every change to a package's tables ships with its migration
export function closeRestoration(
  given: Restorer,
  work: number = CLOSING_WORK,
): Outcome<boolean, RestorationClosed | CopyDisturbed | MigrationFailed> {
  const { store: state } = RestorerState.of(given);
  if (!Number.isSafeInteger(work) || work < 1) throw new TypeError("the work of a call is a whole number from 1");
  const so = restoredSoFar(given);
  if (so === null) return refuse("restoration_closed");
  if (isDisturbed(state, so.tables)) return refuse("copy_disturbed");
  state.exec(`INSERT OR IGNORE INTO ${CLOSING} (physical, whole) VALUES ('', 0)`);
  const stretch = new Stretch(work);
  try {
    if (!bringForward(state, so, stretch) || !makeIndexes(state, stretch)) return accept(false);
  } catch (error) {
    if (error instanceof MigrationRefused) return refuse("migration_failed");
    throw error;
  }
  state.engine.transactionSync(() => {
    for (const watcher of standingIn(state).watchers) state.exec(`DROP TRIGGER ${watcher}`);
    for (const scope of SCOPES) state.exec(`DELETE FROM ${restoredOf(scope)}`);
    state.exec(`DELETE FROM ${CLOSING}`);
  });
  return accept(true);
}
'''
open(p,'w').write(s)
