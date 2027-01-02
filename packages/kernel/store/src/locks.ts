// Locked copies: what goes while a litigation hold stands that doesn't refuse it is kept, as it was, where no handle
// reaches it (rule: locked copies, in the contract).
//
// Nothing a package says is trusted to tell which rows go. While a commit of an asking that locks is open, a table that a
// statement deletes from or updates has two triggers, made before the statement and dropped before the commit ends, that
// copy each row as it was. A failed commit takes the triggers and the copies with it, as the engine undoes both.
//
// The tables are made at the first lock, so that a team that never had one has none of them.
import { type Id, instantAt } from "@civicsmith/kernel-grammar";
import type * as C from "../contract.ts";
import type {
  Actor,
  ExpungeGround,
  HeldRemoval,
  HoldAsking,
  LockAsked,
  LockJudged,
  OneBundle,
  PackageStore,
  RemovalSaid,
  Row,
  Tombstone,
  Transaction,
  WholeStore,
} from "../contract.ts";
import { type EngineValue, engineValue } from "./engine.ts";
import { isVirtual } from "./fulltext.ts";
import { onAnswer } from "./holds.ts";
import { columnsOf, Handle, type RootTransaction, type StoreState, Tx, tableExists } from "./state.ts";
import { type Kept, keptTables } from "./watch.ts";

/** The commits in which something was locked. `told` is 0 where a member answered that what went can't tell who a source
 *  is, and -1 where they did and something went by the same id since, with no copy and no such answer: then what follows
 *  has none. Where one answered else, or nothing, it is the number of the act's first such commit; and it is empty where
 *  nobody was asked, as in a line of before answers were kept. So only these two let a copy go to a lawyer, and what is
 *  missing holds it back. Who removed something, and on what ground, its tombstone says, and is kept here no second time. */
export const LOCKED = "store__locked";
/** The ids a commit's removal was of as a whole: what it was asked over, a member's own thing, or what it follows. */
export const IDS = "store__locked_ids";
/** One row for each row copied. */
export const ROWS = "store__locked_rows";
/** Its values, each in a row of its own, as it was. No key is unique in it: the conflict word of a statement governs what
 *  its triggers add too, so that one would silently drop or replace a copy. */
export const VALUES = "store__locked_values";
/** The files it let go of, and whose each was. */
export const FILES = "store__locked_files";
/** What went for good while a hold stood, so that what follows it does too. */
const WENT = "store__locked_went";
/** What `removedWhileHeld` tells. */
const TOLD = "store__locked_told";

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS ${LOCKED} (n INTEGER PRIMARY KEY AUTOINCREMENT, project TEXT, at TEXT, told INTEGER)`,
  `CREATE TABLE IF NOT EXISTS ${IDS} (removal INTEGER NOT NULL, id TEXT NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS ${IDS}__by_id ON ${IDS} (id)`,
  `CREATE TABLE IF NOT EXISTS ${ROWS} (n INTEGER PRIMARY KEY AUTOINCREMENT, removal INTEGER, table_name TEXT)`,
  `CREATE INDEX IF NOT EXISTS ${ROWS}__by_removal ON ${ROWS} (removal)`,
  `CREATE TABLE IF NOT EXISTS ${VALUES} (copied INTEGER, column_name TEXT, value, is_key INTEGER)`,
  `CREATE INDEX IF NOT EXISTS ${VALUES}__by_row ON ${VALUES} (copied)`,
  `CREATE INDEX IF NOT EXISTS ${VALUES}__by_key ON ${VALUES} (value) WHERE is_key = 1`,
  `CREATE TABLE IF NOT EXISTS ${FILES} (removal INTEGER NOT NULL, digest TEXT NOT NULL, whose TEXT NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS ${FILES}__by_digest ON ${FILES} (digest)`,
  `CREATE INDEX IF NOT EXISTS ${FILES}__by_whose ON ${FILES} (whose)`,
  `CREATE TABLE IF NOT EXISTS ${WENT} (id TEXT PRIMARY KEY)`,
  `CREATE TABLE IF NOT EXISTS ${TOLD} (position INTEGER PRIMARY KEY AUTOINCREMENT, project TEXT, over TEXT NOT NULL, ground TEXT, by_actor TEXT NOT NULL, at TEXT NOT NULL, locked INTEGER NOT NULL)`,
];
function makeTables(state: StoreState): void {
  if (!areMade(state)) for (const statement of SCHEMA) state.exec(statement);
}
// The last made tells of all, since all are made in one commit. Nothing takes them away again, so they are looked for
// until they are found, but for a commit that is still open and may be undone.
export function areMade(state: StoreState): boolean {
  if (state.hasLockTables) return true;
  const are = tableExists(state, TOLD);
  if (state.open === null) state.hasLockTables = are;
  return are;
}

// ---- what an asking says ----

type Ground = ExpungeGround["ground"];
/** An asking and what was answered of it, as the commits of its work need them. */
export type Asked = {
  /** Whether what goes is copied, unless its ground is one that destroys. */
  readonly isLocking: boolean;
  /** Whether it goes for good though a hold stands. */
  readonly isFree: boolean;
  /** Whether a hold stood, or may have. */
  readonly isHeld: boolean;
  readonly ground: Ground | null;
  /** What the removal is of as a whole. */
  readonly ids: readonly string[];
  /** What is told of it: these and the bundles it was asked about. */
  readonly about: readonly string[];
  /** The id of what its removal follows, or `null`. */
  readonly follows: string | null;
  /** What a member answered of the act, `null` in no member's call. */
  readonly said: RemovalSaid | null;
};

/** What an asking is over: one of all that a project's store holds is of that project, whose hold it is then judged by. */
export const overOf = (target: WholeStore | OneBundle, project: string | null): WholeStore | OneBundle =>
  target.form === "whole" && project !== null ? { form: "bundle", bundle: project as Id<string> } : target;
// Of what whoever removes it doesn't see the judge is told nothing, so that it can neither say that a hold covers it nor
// whose alone it is.
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const lockAskedOf = (
  { about, own, ground, unseen }: HoldAsking,
  target: WholeStore | OneBundle,
  project: string | null,
): LockAsked =>
  Object.freeze({
    over: unseen === true ? ({ form: "whole" } as const) : overOf(target, project),
    about: Object.freeze(unseen === true ? [] : [...(about ?? [])]),
    own: own ?? null,
    ground: ground ?? null,
  });

export function askedOf(
  state: StoreState,
  { about = [], own, ground, follows }: HoldAsking,
  over: WholeStore | OneBundle,
  judged: LockJudged,
  said: RemovalSaid | null,
): Asked {
  const bundle = over.form === "bundle" ? [over.bundle] : [];
  // A member's own thing may hang on a document that stays, which it then says nothing of.
  // What follows a document's removal is of that document alone: the bundle its rows stand under stays.
  const ids = new Set<string>(follows !== undefined ? [follows] : own === undefined ? bundle : [own.thing]);
  const isHeld = judged !== "no_hold";
  const isFree = isHeld && (follows === undefined ? judged === "free" : wentForGood(state, follows));
  // Whoever is answered that a hold covers it, or that this can't be told, removes nothing as given in confidence.
  const isLocking = follows === undefined ? judged === "locked" : isHeld && !isFree;
  return {
    isLocking,
    isFree,
    isHeld,
    ground: ground ?? null,
    ids: [...ids],
    about: [...new Set([...ids, ...bundle, ...about])],
    follows: follows ?? null,
    said,
  };
}
// What follows a removal does as that did: the copy is looked for first, since an earlier part of the same thing may
// have gone for good; of one that left neither word it can't be told, and the copy is kept.
function wentForGood(state: StoreState, id: string): boolean {
  return areMade(state) && !isNamed(state, IDS, id) && isNamed(state, WENT, id);
}
const isNamed = (state: StoreState, table: typeof IDS | typeof WENT, id: string): boolean =>
  state.exec(`SELECT 1 FROM ${table} WHERE id = ? LIMIT 1`, id).length > 0;

// ---- what goes in a commit ----

type FileGone = { readonly digest: string; readonly whose: string; readonly isWhole: boolean };

/** What goes in one commit of an asking's work. */
export class Going {
  readonly asked: Asked;
  /** The grounds told so far: the asking's, and each expunging's. */
  readonly grounds: Set<Ground>;
  by: Actor | null = null;
  /** The commit's own number among those that locked something, once it has one. */
  removal: number | null = null;
  /** Whether it is held back by the answer of its own act, under whose number it then counts. */
  isHeldBack = false;
  /** The tables whose rows are copied, and every one that was looked at for it. */
  readonly guarded = new Set<string>();
  readonly looked = new Set<string>();
  readonly files: FileGone[] = [];
  /** The keys expunged on a ground that destroys, by which every copy of those rows is found. */
  readonly keys: { readonly physical: string; readonly key: Row }[] = [];

  constructor(asked: Asked) {
    this.asked = asked;
    this.grounds = new Set(asked.ground === null ? [] : [asked.ground]);
  }

  /** Whether all that goes in it goes on grounds that destroy. */
  get destroys(): boolean {
    return this.grounds.size > 0 && !this.grounds.has("confidential");
  }
  /** Whether a row that goes now is copied. Where the asking didn't say that its ground destroys, it is, whatever was
   *  told since: another ground may follow, and what was copied for nothing goes as the commit ends. */
  get copies(): boolean {
    const { isLocking, ground } = this.asked;
    return isLocking && (ground === null || this.grounds.has("confidential"));
  }
}

const EVENTS = ["update", "delete"] as const;
const guardOf = (physical: string, event: string): string => `${physical}__locking_${event}`;
const quoted = (column: string): string => `"${column.replaceAll('"', '""')}"`;
const inText = (text: string): string => `'${text.replaceAll("'", "''")}'`;

// Has the engine copy each row of a table as it was before it is changed or goes. What can be made again from other rows
// is left out, and a full-text table, which can have no trigger, is such a one.
function guard(root: RootTransaction, { physical, table }: Kept): void {
  const { store: state, going } = root;
  if (going === null || going.looked.has(physical)) return;
  going.looked.add(physical);
  if (table.derivedFrom.length > 0 || !tableExists(state, physical) || isVirtual(state, physical)) return;
  if (going.removal === null) going.removal = begin(state);
  const keys: ReadonlySet<string> = new Set([
    ...table.key,
    ...(table.bundleColumn === null ? [] : [table.bundleColumn]),
  ]);
  const copied = [
    `INSERT INTO ${ROWS} (removal, table_name) VALUES (${going.removal}, ${inText(physical)})`,
    ...columnsOf(state, physical).map(
      (column) =>
        `INSERT INTO ${VALUES} (copied, column_name, value, is_key) VALUES ((SELECT max(n) FROM ${ROWS}), ${inText(column)}, OLD.${quoted(column)}, ${keys.has(column) ? 1 : 0})`,
    ),
  ].join("; ");
  for (const event of EVENTS)
    state.exec(`CREATE TRIGGER ${guardOf(physical, event)} BEFORE ${event} ON ${physical} BEGIN ${copied}; END`);
  going.guarded.add(physical);
}
/** Whether the table of what was locked has a place for what was answered, as one made before answers were kept hasn't. */
export const keepsAnswers = (state: StoreState): boolean => columnsOf(state, LOCKED).includes("told");
function begin(state: StoreState): number {
  makeTables(state);
  // Tables made before answers were kept have no such column. It is looked for each time, since a commit that added it
  // may have been undone.
  if (!keepsAnswers(state)) state.exec(`ALTER TABLE ${LOCKED} ADD COLUMN told INTEGER`);
  return Number(state.exec(`INSERT INTO ${LOCKED} DEFAULT VALUES RETURNING n`)[0]?.n);
}

const CHANGES = /\b(?:UPDATE|DELETE|REPLACE)\b/i;
// The table a statement writes in. Only the store names one, with two underscores together.
const WRITTEN = /\b(?:UPDATE\s+(?:OR\s+\w+\s+)?|DELETE\s+FROM\s+|INTO\s+)(\w+__\w+)/gi;
const REPLACES = /\bOR\s+REPLACE\b|\bREPLACE\s+INTO\b/i;

/** Runs a statement of a transaction, given as it is written out, with the rows it changes or removes copied first where
 *  the commit locks. */
export function runGuarded<T>(root: RootTransaction, text: string, work: () => T): T {
  const { store: state, going } = root;
  if (going === null || !going.copies || !CHANGES.test(text)) return work();
  const written = [...text.matchAll(WRITTEN)].map(([, name]) => name);
  // One written in a way not known here has every table it names guarded.
  const named = new Set<string | undefined>(written.length > 0 ? written : text.match(/\w+__\w+/g));
  if ([...named].some((name) => name !== undefined && !going.looked.has(name)))
    for (const kept of keptTables(state)) if (named.has(kept.physical)) guard(root, kept);
  if (!REPLACES.test(text)) return work();
  // A row whose key another takes goes with no trigger set off, but where triggers may set off others.
  state.exec("PRAGMA recursive_triggers = ON");
  try {
    return work();
  } finally {
    state.exec("PRAGMA recursive_triggers = OFF");
  }
}

/** Has the rows an expunging is about to remove copied where the commit locks, and notes its ground. What goes on one
 *  that destroys is copied only where the table is guarded already, and those copies go as the commit ends. */
export function guardExpunging(root: RootTransaction, physical: string, key: Row, { ground, by }: Tombstone): void {
  const { store: state, going } = root;
  if (going === null) return;
  going.grounds.add(ground.ground);
  going.by ??= by;
  if (ground.ground !== "confidential") return void going.keys.push({ physical, key });
  if (!going.copies) return;
  const kept = keptTables(state).find((one) => one.physical === physical);
  if (kept !== undefined) guard(root, kept);
}

export function fileGoes(
  tx: Transaction,
  { digest, of, isWhole }: { readonly digest: string; readonly of: string; readonly isWhole: boolean },
): void {
  Tx.of(tx).root.going?.files.push({ digest, whose: of, isWhole });
}

/** Ends what goes in a commit, before it ends: the triggers go; the copies stay, unless the ground destroys, which
 *  reaches earlier copies too. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export function settleGoing({ store: state, going, attribution, handle, wrote }: RootTransaction): void {
  if (going === null) return;
  for (const physical of going.guarded)
    for (const event of EVENTS) state.exec(`DROP TRIGGER ${guardOf(physical, event)}`);
  const { asked, grounds, by } = going;
  const isDestroying = [...grounds].some((one) => one !== "confidential");
  // A file that one of two grounds destroys is destroyed.
  const files = isDestroying ? [] : going.files;
  const at = instantAt(state.clock.now(), "millisecond");
  const tell = (ground: Ground | null, isLocked: boolean): void => {
    makeTables(state);
    state.exec(
      `INSERT INTO ${TOLD} (project, over, ground, by_actor, at, locked) VALUES (?, ?, ?, ?, ?, ?)`,
      handle.project,
      JSON.stringify(asked.about),
      ground,
      by ?? attribution.actor,
      at,
      Number(isLocked),
    );
  };
  if (isDestroying) {
    destroyEarlier(state, going);
    if (asked.isHeld && grounds.has("unlawful_to_hold") && by !== null) tell("unlawful_to_hold", false);
  }
  if (going.destroys) return;
  if (asked.isFree) {
    if (!wrote || asked.ids.length === 0) return;
    noteUnanswered(state, asked);
    makeTables(state);
    for (const id of asked.ids) noteWent(state, id);
    return;
  }
  if (!asked.isLocking) {
    if (wrote && !asked.isHeld) noteUnanswered(state, asked);
    return;
  }
  if (going.removal === null && files.length > 0) going.removal = begin(state);
  const { removal } = going;
  if (removal === null) return;
  const hasRows = state.exec(`SELECT 1 FROM ${ROWS} WHERE removal = ? LIMIT 1`, removal).length > 0;
  if (!hasRows && files.length === 0) {
    state.exec(`DELETE FROM ${LOCKED} WHERE n = ?`, removal);
    return;
  }
  const told = toldOf(state, going, removal);
  // Written anew, since what was destroyed in the same commit may have taken the line, which had no copy yet.
  state.exec(
    `INSERT OR REPLACE INTO ${LOCKED} (n, project, at, told) VALUES (?, ?, ?, ?)`,
    removal,
    handle.project,
    at,
    told,
  );
  for (const id of asked.ids) state.exec(`INSERT INTO ${IDS} (removal, id) VALUES (?, ?)`, removal, id);
  for (const { digest, whose } of files)
    state.exec(`INSERT INTO ${FILES} (removal, digest, whose) VALUES (?, ?, ?)`, removal, digest, whose);
  // What is only cleared is told to nobody.
  if (by !== null) tell("confidential", true);
}
const BY_ID = `n IN (SELECT removal FROM ${IDS} WHERE id = ?)`;
// What is noted of whether it may tell who a source is. What follows a removal has that one's answer: held back if any
// locked by its id is, by the number of the first that is; else let go, unless the call it goes in says that it may tell;
// and where none is locked by that id, nothing tells what was answered of it, and a call's "No" may be of something else.
function toldOf(state: StoreState, going: Going, removal: number): number | null {
  const { follows, said } = going.asked;
  const isNo = said !== null && said.mayTell === false;
  if (follows !== null) {
    const [first] = state.exec(`SELECT n, told FROM ${LOCKED} WHERE ${BY_ID} AND told IS NOT 0 ORDER BY n`, follows);
    if (first !== undefined) return Number(first.told) > 0 ? Number(first.told) : Number(first.n);
    if (said === null || isNo) return isNamed(state, IDS, follows) ? 0 : null;
  }
  if (said === null) return null;
  if (isNo) return 0;
  going.isHeldBack = true;
  return state.heldBackAs.get(said) ?? removal;
}
// Something goes and leaves no copy, by which what follows it could tell that nobody answered "No" of it; an earlier copy
// by the same id, as of a passage, would answer in its place.
function noteUnanswered(state: StoreState, { follows, ids, said }: Asked): void {
  if (follows !== null || said?.mayTell === false || !areMade(state) || !keepsAnswers(state)) return;
  for (const id of ids) state.exec(`UPDATE ${LOCKED} SET told = -1 WHERE ${BY_ID} AND told = 0`, id);
}
/** Keeps the number that an act's locked copies count under, once a commit of it stands: one that is undone gives its
 *  number back, and the next act would get the same. */
export function noteStood({ heldBackAs }: StoreState, { asked: { said }, isHeldBack, removal }: Going): void {
  if (isHeldBack && said !== null && removal !== null && !heldBackAs.has(said)) heldBackAs.set(said, removal);
}
const noteWent = (state: StoreState, id: string): void =>
  void state.exec(`INSERT INTO ${WENT} (id) VALUES (?) ON CONFLICT DO NOTHING`, id);

// ---- what ends a copy ----

// A file that goes whole takes each copy that names it, whether as a file of its own or as a part; what two files have in
// common takes neither. Nor does it take what else is locked of the thing it was of, which may stay: a letter's file gives
// way where only a passage of it goes. Beside it goes every copy of the rows now expunged, and, where nothing else is removed, all that
// this commit copied before its ground was told.
function destroyEarlier(state: StoreState, { files, keys, asked, removal, destroys }: Going): void {
  if (!areMade(state)) return;
  if (destroys && removal !== null) dropRows(state, `SELECT n FROM ${ROWS} WHERE removal = ?`, removal);
  const things = new Set<string>();
  for (const { digest } of files.filter(({ isWhole }) => isWhole))
    for (const { whose } of state.exec(`SELECT DISTINCT whose FROM ${FILES} WHERE digest = ?`, digest))
      things.add(String(whose));
  for (const thing of things) destroyThing(state, thing);
  for (const { physical, key } of keys) {
    const held = Object.entries(key);
    const where = held.map(
      () => `EXISTS (SELECT 1 FROM ${VALUES} v WHERE v.copied = r.n AND v.column_name = ? AND v.value IS ?)`,
    );
    const bound = held.flatMap(([column, value]): EngineValue[] => [column, engineValue(value)]);
    dropRows(state, `SELECT r.n FROM ${ROWS} r WHERE r.table_name = ? AND ${where.join(" AND ")}`, physical, ...bound);
  }
  for (const id of things) noteWent(state, id);
  if (asked.isHeld) for (const id of asked.ids) noteWent(state, id);
  dropEmpty(state);
}

/** Destroys each removal that was of the thing as a whole, each row copied that names it in its key, and its files. */
function destroyThing(state: StoreState, id: string): void {
  const whole = `SELECT removal FROM ${IDS} WHERE id = ?`;
  dropRows(state, `SELECT n FROM ${ROWS} WHERE removal IN (${whole})`, id);
  dropRows(state, `SELECT copied FROM ${VALUES} WHERE is_key = 1 AND value = ?`, id);
  state.exec(`DELETE FROM ${FILES} WHERE whose = ? OR removal IN (${whole})`, id, id);
  state.exec(`DELETE FROM ${IDS} WHERE removal IN (${whole})`, id);
}
/** How many rows one statement names, well within what one value may hold. */
const AT_ONCE = 10_000;
function dropRows(state: StoreState, which: string, ...bound: EngineValue[]): void {
  const rows = state.exec(which, ...bound).map((row) => Number(Object.values(row)[0]));
  for (let from = 0; from < rows.length; from += AT_ONCE) {
    const some = JSON.stringify(rows.slice(from, from + AT_ONCE));
    state.exec(`DELETE FROM ${VALUES} WHERE copied IN (SELECT value FROM json_each(?))`, some);
    state.exec(`DELETE FROM ${ROWS} WHERE n IN (SELECT value FROM json_each(?))`, some);
  }
}
/** Forgets each removal of which no row is left, and no file where `files` says so. */
function dropEmpty(state: StoreState, files: "stay" | "go" = "stay"): void {
  const hasRows = `SELECT 1 FROM ${ROWS} r WHERE r.removal = ${LOCKED}.n`;
  const hasFiles = files === "go" ? "" : ` AND NOT EXISTS (SELECT 1 FROM ${FILES} f WHERE f.removal = ${LOCKED}.n)`;
  state.exec(`DELETE FROM ${LOCKED} WHERE NOT EXISTS (${hasRows})${hasFiles}`);
  for (const table of [IDS, FILES]) state.exec(`DELETE FROM ${table} WHERE removal NOT IN (SELECT n FROM ${LOCKED})`);
}

// A line of what was destroyed by its own id says so: any other names an id of which only a part may have gone.
const destroyedAs = (id: string): string => JSON.stringify({ destroyed: id });
const aboutIn = (over: string): readonly string[] => {
  const said = JSON.parse(over) as readonly string[] | { readonly destroyed: string };
  return "destroyed" in said ? [said.destroyed] : said;
};

export function destroyLocked(tx: Transaction, id: string, ground: ExpungeGround, by: Actor): void {
  const { root, handle } = Tx.of(tx);
  const { store: state } = root;
  if (ground.ground === "confidential")
    throw new TypeError("a locked copy is destroyed on a ground that no hold stops");
  // What follows a removal told of already may be still to come, and goes for good then.
  makeTables(state);
  const changed = () => Number(state.exec("SELECT total_changes() AS n")[0]?.n);
  const before = changed();
  destroyThing(state, id);
  dropEmpty(state);
  const wasThere = changed() > before;
  noteWent(state, id);
  if (wasThere && ground.ground === "unlawful_to_hold")
    state.exec(
      `INSERT INTO ${TOLD} (project, over, ground, by_actor, at, locked) VALUES (?, ?, ?, ?, ?, 0)`,
      handle.project,
      destroyedAs(id),
      ground.ground,
      by,
      instantAt(state.clock.now(), "millisecond"),
    );
  root.wrote = true;
}

/** Drops every copy, in the commit of a purge of the whole store. */
export function clearLocked(state: StoreState): void {
  if (areMade(state)) for (const table of [LOCKED, IDS, ROWS, VALUES, FILES, WENT]) state.exec(`DELETE FROM ${table}`);
}

export const releaseLocked = (store: PackageStore, most: number): Promise<boolean | null> => {
  const { store: state } = Handle.of(store);
  return onAnswer(state, { form: "whole" }, (stands) => {
    if (stands !== false) return null;
    if (!areMade(state)) return false;
    return state.engine.transactionSync(() => {
      const limit = Number.isSafeInteger(most) && most > 0 ? most : 0;
      dropRows(state, `SELECT n FROM ${ROWS} ORDER BY n LIMIT ?`, limit);
      dropEmpty(state, "go");
      if (isLocked(store, null)) return true;
      state.exec(`DELETE FROM ${WENT}`);
      return false;
    });
  });
};

// ---- what is read ----

export function isLocked(store: PackageStore, digest: string | null): boolean {
  const { store: state } = Handle.of(store);
  if (!areMade(state)) return false;
  const held =
    digest === null
      ? state.exec(`SELECT 1 FROM ${LOCKED} LIMIT 1`)
      : state.exec(`SELECT 1 FROM ${FILES} WHERE digest = ? LIMIT 1`, digest);
  return held.length > 0;
}

// The most lines one page holds, whatever limit is asked.
const PAGE_LIMIT = 1000;

export function removedWhileHeld(
  store: PackageStore,
  after: number,
  limit: number,
): { readonly removed: readonly HeldRemoval[]; readonly next: number } {
  const { store: state } = Handle.of(store);
  const from = Number.isSafeInteger(after) && after > 0 ? after : 0;
  if (!Number.isSafeInteger(limit) || limit <= 0 || !areMade(state)) return { removed: [], next: from };
  const rows = state.exec(
    `SELECT * FROM ${TOLD} WHERE position > ? ORDER BY position LIMIT ?`,
    from,
    Math.min(limit, PAGE_LIMIT),
  );
  const removed = rows.map(
    (row): HeldRemoval => ({
      project: row.project as Id<string> | null,
      about: aboutIn(String(row.over)),
      ground: row.ground as Ground | null,
      by: String(row.by_actor) as Actor,
      at: String(row.at) as HeldRemoval["at"],
      isLocked: Number(row.locked) === 1,
    }),
  );
  return { removed, next: Number(rows.at(-1)?.position ?? from) };
}

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:8ghvb1 — Undetermined is a first-class answer
export const wentWhileHeld: typeof C.wentWhileHeld = (store, id) => {
  const { store: state } = Handle.of(store);
  if (!areMade(state)) return { isLocked: null, unlawful: null };
  const [last] = state.exec(
    `SELECT by_actor, at FROM ${TOLD} WHERE over = ? ORDER BY position DESC LIMIT 1`,
    destroyedAs(id),
  );
  return {
    isLocked: isNamed(state, IDS, id) || (isNamed(state, WENT, id) ? false : null),
    unlawful:
      last === undefined ? null : { by: String(last.by_actor) as Actor, at: String(last.at) as HeldRemoval["at"] },
  };
};
