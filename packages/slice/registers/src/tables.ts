// Registers' tables, in the corpus. Its rows are held in files, since those of one large register alone would fill the
// team's store (`segment.ts`): the tables hold where each file stands, what a member asked, how each reading goes, and
// of a row only what no file says: that it reads otherwise since, that it is gone, or that it was removed.
import { declareTable, type ExportClass, type Migration, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";

/** A table's migrations: the statements that made it, then each later change to its shape, in the order made. */
// canon:h6t7f0 — Every change to a package's tables ships with its migration
const created = (...steps: readonly Migration["statements"][]): readonly Migration[] =>
  steps.map((statements, at) => ({ step: at + 1, statements }));

const table = (
  name: string,
  mode: "mutable" | "append-only",
  key: readonly string[],
  bundleColumn: string | null,
  exportClass: ExportClass,
  migrations: readonly Migration[],
): TableDeclaration =>
  must(
    declareTable({ name, mode, key, purge: "clear", exportClass, derivedFrom: [], bundleColumn, migrations }),
    `the table ${name}`,
  );

// ---- what registers there are ----

/** Each register a member named, as it now stands: what they say of it, as JSON, and by whom and when. */
export const NAMED = table(
  "named",
  "mutable",
  ["register"],
  "register",
  "exported",
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, register TEXT NOT NULL UNIQUE, stated TEXT NOT NULL, address_key TEXT NOT NULL, limit_key TEXT, by TEXT NOT NULL, at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_address ON ${t} (address_key)`,
  ]),
);

/** What was last read of the size of each register, and of each of its parts, as JSON; how the profiles last described
 *  one the team holds rows of, so that it is told once they list it no longer, from when; and the limit on its use as
 *  it last stood. */
export const KNOWN = table(
  "known",
  "mutable",
  ["register"],
  null,
  "exported",
  created((t) => [
    sql`CREATE TABLE ${t} (register TEXT PRIMARY KEY, measured TEXT, described TEXT, limited TEXT, gone_at TEXT, last_read TEXT)`,
  ]),
);

// ---- imports, plans and readings ----

/** Every import as it stands. `filter_key` is its filter as filters are compared. `watched` is whether a member wants
 *  it watched; `by_name`, whether its filter was found to ask by a person's name as it was last to be read. `last` is
 *  its last reading. */
export const IMPORT = table(
  "import",
  "mutable",
  ["import"],
  "import",
  "exported",
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, import TEXT NOT NULL UNIQUE, register TEXT NOT NULL, parts TEXT, filter TEXT NOT NULL, filter_key TEXT NOT NULL, project TEXT, behind TEXT NOT NULL, behind_at TEXT NOT NULL, from_document INTEGER NOT NULL DEFAULT 0, watched INTEGER NOT NULL, whole_only INTEGER NOT NULL DEFAULT 0, by_name INTEGER NOT NULL DEFAULT 0, ended_day TEXT, ended_by TEXT, ended_at TEXT, ended_ms INTEGER, last INTEGER NOT NULL)`,
    sql`CREATE INDEX ${t}_by_register ON ${t} (register, filter_key)`,
    sql`CREATE INDEX ${t}_by_behind ON ${t} (behind)`,
  ]),
);

/** Each plan of a member's, for a week: what it asks and its figures, as JSON, and the count under way or ended. */
export const PLAN = table(
  "plan",
  "mutable",
  ["plan"],
  "project",
  "never",
  created((t) => [
    sql`CREATE TABLE ${t} (plan TEXT PRIMARY KEY, by TEXT NOT NULL, made_ms INTEGER NOT NULL, project TEXT, asked TEXT NOT NULL, figures TEXT NOT NULL, described TEXT NOT NULL, reading INTEGER)`,
    sql`CREATE INDEX ${t}_by_reading ON ${t} (reading)`,
  ]),
);

/** Each plan whose count was begun, by the digest of its filter as filters are compared: the log of looks names the plan
 *  for good, which is itself kept a week, and an address asked for it can hold what the filter says. */
export const COUNTED = table(
  "counted",
  "mutable",
  ["plan"],
  null,
  "exported",
  created((t) => [
    sql`CREATE TABLE ${t} (plan TEXT PRIMARY KEY, filter_digest TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_filter ON ${t} (filter_digest)`,
  ]),
);

/** The shape of a reading, and of a count. `described` is the register as it was when it began, by which it goes to its
 *  end. `doing` is written last of what each step does. `held_by` is why `intake/fetch` did not ask the source, while a
 *  reading waits for that. */
// canon:18rb1g — The marker that says a piece of work is complete is written last
const readingsMade = () =>
  created((t) => [
    sql`CREATE TABLE ${t} (reading INTEGER PRIMARY KEY, id TEXT NOT NULL UNIQUE, import TEXT, register TEXT NOT NULL, filter TEXT NOT NULL, because TEXT NOT NULL, as_member TEXT NOT NULL, began TEXT NOT NULL, ended TEXT, doing TEXT NOT NULL, cut TEXT, described TEXT NOT NULL, bytes INTEGER NOT NULL DEFAULT 0, rows_read INTEGER NOT NULL DEFAULT 0, counts TEXT NOT NULL, emptied TEXT NOT NULL, told INTEGER NOT NULL DEFAULT 0, due INTEGER, claim INTEGER, tries INTEGER NOT NULL DEFAULT 0, held_by TEXT)`,
    sql`CREATE INDEX ${t}_by_import ON ${t} (import, reading)`,
    sql`CREATE INDEX ${t}_by_due ON ${t} (due)`,
  ]);
/** Each reading of a register for an import. */
export const READING = table("reading", "mutable", ["reading"], "import", "exported", readingsMade());
/** Each plan's count, which reads as an import does and keeps nothing. It says what a member asked before they brought
 *  anything in, so none travels. Its numbers are below 0, by which it is told from a reading. */
export const COUNTING = table("counting", "mutable", ["reading"], null, "never", readingsMade());

/** The shape of each file read: from where, and where that answers to one number, the filter it is asked by; what is
 *  done of it (`todo`, `arriving`, `aside`, `matching`, `keeping`, `done`); where that stands, as JSON; what was counted
 *  as it arrived; and the file as it came, once the whole of it has. */
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
const filesMade = () =>
  created((t) => [
    sql`CREATE TABLE ${t} (reading INTEGER NOT NULL, n INTEGER NOT NULL, part TEXT NOT NULL, address TEXT, inside TEXT, document TEXT, answers INTEGER NOT NULL DEFAULT 0, asks TEXT, doing TEXT NOT NULL, cursor TEXT, tally TEXT, source TEXT, PRIMARY KEY (reading, n))`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
  ]);
export const FILE = table("file", "mutable", ["reading", "n"], null, "exported", filesMade());
export const COUNTING_FILE = table("counting_file", "mutable", ["reading", "n"], null, "never", filesMade());

/** The tables that hold a reading, or a count, of a number. */
export const readingsOf = (reading: number): TableDeclaration => (reading < 0 ? COUNTING : READING);
export const filesOf = (reading: number): TableDeclaration => (reading < 0 ? COUNTING_FILE : FILE);

/** Each file set aside while a reading goes on: the rows as they came, and what was judged of them. Every one is let go
 *  of when the reading ends. `fence` says where in it what is looked for begins. */
export const PIECE = table(
  "piece",
  "mutable",
  ["reading", "n", "kind", "k"],
  null,
  "never",
  created((t) => [
    sql`CREATE TABLE ${t} (reading INTEGER NOT NULL, n INTEGER NOT NULL, kind TEXT NOT NULL, k INTEGER NOT NULL, rows INTEGER NOT NULL, text_digest TEXT, digest TEXT NOT NULL, fence TEXT NOT NULL, PRIMARY KEY (reading, n, kind, k))`,
    sql`CREATE INDEX ${t}_by_digest ON ${t} (digest)`,
    sql`CREATE INDEX ${t}_by_text ON ${t} (text_digest)`,
  ]),
);

/** Files made here that nothing names any longer, to be let go of. */
export const LOOSE_FILE = table(
  "loose_file",
  "mutable",
  ["digest"],
  null,
  "never",
  created((t) => [sql`CREATE TABLE ${t} (digest TEXT PRIMARY KEY, since INTEGER NOT NULL)`]),
);

// ---- rows ----

/** Each kept file: its document; the register and the part it is of; the register as it was described then, its kept
 *  columns and its key; the file its rows came from, with whether anything was left out of it, and the line each stood on there; what its areas were told by; and,
 *  once it is in use, its index and where the parts of that stand. `token` is what the ids of its rows begin with.
 *  `state` is `filed` until its index is made. `changes` is `again` where only its index is to be made again, and `empty`
 *  while a row removed still stands in the file. `bytes` is the size of its records, and `blank` how many blank lines
 *  follow them, which hold no record: two files of the same rows differ by them alone, since the record holds the same
 *  bytes as one document. */
export const SEGMENT = table(
  "segment",
  "mutable",
  ["seg"],
  "document",
  "exported",
  created((t) => [
    sql`CREATE TABLE ${t} (seg INTEGER PRIMARY KEY, token TEXT NOT NULL UNIQUE, document TEXT NOT NULL UNIQUE, capture TEXT NOT NULL, register TEXT NOT NULL, part TEXT NOT NULL, reading INTEGER NOT NULL, state TEXT NOT NULL, rows INTEGER NOT NULL, columns TEXT NOT NULL, keyed TEXT NOT NULL, left_out TEXT NOT NULL, described TEXT NOT NULL, source TEXT NOT NULL, lines TEXT NOT NULL, areas TEXT NOT NULL, at TEXT NOT NULL, from_document TEXT, changes TEXT, bytes INTEGER NOT NULL, blank INTEGER NOT NULL DEFAULT 0)`,
    sql`CREATE INDEX ${t}_by_size ON ${t} (rows, bytes)`,
    sql`CREATE INDEX ${t}_by_register ON ${t} (register, part, seg)`,
    sql`CREATE INDEX ${t}_by_reading ON ${t} (reading)`,
    sql`CREATE INDEX ${t}_by_from ON ${t} (from_document)`,
    sql`CREATE INDEX ${t}_by_state ON ${t} (state)`,
  ]),
);

/** The index of each kept file in use, a file of its own made from it, and where its parts stand, as JSON. */
export const INDEX = table(
  "segment_index",
  "mutable",
  ["seg"],
  null,
  "never",
  created((t) => [
    sql`CREATE TABLE ${t} (seg INTEGER PRIMARY KEY, digest TEXT NOT NULL, parts TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_digest ON ${t} (digest)`,
  ]),
);

/** Each version of a row that has more than one: its place, that of the first, which its id names, its turn, and
 *  whether it is the latest. A row with one version has none here. */
export const VERSION = table(
  "version",
  "mutable",
  ["seg", "n"],
  null,
  "exported",
  created((t) => [
    sql`CREATE TABLE ${t} (seg INTEGER NOT NULL, n INTEGER NOT NULL, home INTEGER NOT NULL, home_n INTEGER NOT NULL, turn INTEGER NOT NULL, latest INTEGER NOT NULL, PRIMARY KEY (seg, n))`,
    sql`CREATE INDEX ${t}_by_home ON ${t} (home, home_n, turn)`,
  ]),
);

/** Each row that is known by its cells where its register has a key, or by its turn among rows alike in all of
 *  them. */
export const LOOSE = table(
  "loose",
  "mutable",
  ["seg", "n"],
  null,
  "exported",
  created((t) => [
    sql`CREATE TABLE ${t} (seg INTEGER NOT NULL, n INTEGER NOT NULL, turn INTEGER NOT NULL, PRIMARY KEY (seg, n))`,
  ]),
);

/** Each row that does not stand in its register as last read: how, since when, and the reading that found it so. */
export const MARK = table(
  "mark",
  "mutable",
  ["home", "home_n"],
  null,
  "exported",
  created((t) => [
    sql`CREATE TABLE ${t} (home INTEGER NOT NULL, home_n INTEGER NOT NULL, standing TEXT NOT NULL, since TEXT NOT NULL, reading INTEGER, PRIMARY KEY (home, home_n))`,
  ]),
);

/** Each row a member removed, by its first place, and each place of it, whose cells are empty now. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const REMOVED = table(
  "removed",
  "append-only",
  ["seg", "n"],
  null,
  "exported",
  created((t) => [
    sql`CREATE TABLE ${t} (seg INTEGER NOT NULL, n INTEGER NOT NULL, home INTEGER NOT NULL, home_n INTEGER NOT NULL, ground TEXT NOT NULL, by TEXT NOT NULL, at TEXT NOT NULL, reason TEXT NOT NULL, PRIMARY KEY (seg, n))`,
    sql`CREATE INDEX ${t}_by_home ON ${t} (home, home_n)`,
  ]),
);

/** Each kept file that was expunged with its document: what the ids of its rows began with, on what ground and when. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const GONE = table(
  "gone",
  "append-only",
  ["seg"],
  null,
  "exported",
  created((t) => [
    sql`CREATE TABLE ${t} (seg INTEGER PRIMARY KEY, token TEXT NOT NULL UNIQUE, register TEXT NOT NULL, ground TEXT NOT NULL, at TEXT NOT NULL)`,
  ]),
);

/** What rows that were removed were known by, as digests alone, sixteen bytes each, so that no reading brings them in
 *  again. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const BARRED = table(
  "barred",
  "append-only",
  ["seq"],
  null,
  "exported",
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, register TEXT NOT NULL, part TEXT NOT NULL, digests TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_register ON ${t} (register, part)`,
  ]),
);

/** Each index of a kept file expunged, until what its rows were known by is kept in `BARRED`: the file goes then. */
export const BARRING = table(
  "barring",
  "mutable",
  ["seg"],
  null,
  "never",
  created((t) => [
    sql`CREATE TABLE ${t} (seg INTEGER PRIMARY KEY, register TEXT NOT NULL, part TEXT NOT NULL, digest TEXT NOT NULL, parts TEXT NOT NULL)`,
  ]),
);

/** What changed of the rows and of the registers they are in, in the order it did: each entry of rows that did the same
 *  at one time, by their first places, as JSON. */
export const MOVED = table(
  "moved",
  "append-only",
  ["entry"],
  null,
  "exported",
  created((t) => [
    sql`CREATE TABLE ${t} (entry INTEGER PRIMARY KEY, register TEXT NOT NULL, at TEXT NOT NULL, did TEXT NOT NULL, reading INTEGER, rows TEXT)`,
    sql`CREATE INDEX ${t}_by_reading ON ${t} (reading, did, entry)`,
  ]),
);

/** Each removal of a row that went on while a litigation hold stood, or could not be asked. */
export const UNDER_HOLD = table(
  "under_hold",
  "append-only",
  ["position"],
  null,
  "exported",
  created((t) => [
    sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY, home INTEGER NOT NULL, home_n INTEGER NOT NULL, ground TEXT NOT NULL, by TEXT NOT NULL, at TEXT NOT NULL, hold TEXT NOT NULL)`,
  ]),
);

// ---- alerts ----

/** Each alert service the team connected: by whom, when, the sealed key, and since when it refuses it or has not
 *  answered. */
export const SERVICE = table(
  "service",
  "mutable",
  ["service"],
  null,
  "never",
  created((t) => [
    sql`CREATE TABLE ${t} (service TEXT PRIMARY KEY, by TEXT NOT NULL, at TEXT NOT NULL, secret TEXT NOT NULL, refused_at TEXT, silent_ms INTEGER)`,
  ]),
);

/** Every alert as it stands; when it is next asked about; and what the service last told of. */
export const ALERT = table(
  "alert",
  "mutable",
  ["alert"],
  "alert",
  "exported",
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, alert TEXT NOT NULL UNIQUE, service TEXT NOT NULL, identifier TEXT NOT NULL, project TEXT, state TEXT NOT NULL, behind TEXT NOT NULL, behind_at TEXT NOT NULL, ended_day TEXT, ended_by TEXT, ended_at TEXT, ended_ms INTEGER, asked TEXT, last_entry INTEGER, told_entries INTEGER, told_newest TEXT, told_at TEXT, due INTEGER)`,
    sql`CREATE INDEX ${t}_by_due ON ${t} (due)`,
    sql`CREATE INDEX ${t}_by_behind ON ${t} (behind)`,
  ]),
);

/** Each time a service told of new entries of one alert. */
export const CAME = table(
  "came",
  "append-only",
  ["came"],
  "alert",
  "exported",
  created((t) => [
    sql`CREATE TABLE ${t} (came INTEGER PRIMARY KEY, alert TEXT NOT NULL, at TEXT NOT NULL, entries INTEGER NOT NULL, newest TEXT)`,
    sql`CREATE INDEX ${t}_by_alert ON ${t} (alert)`,
  ]),
);

// ---- the assisted part ----

/** Each proposal held: its request, what it says as JSON, its project, whose session or run it came from and whom it is
 *  for, and how it was decided. */
export const PROPOSAL = table(
  "proposal",
  "mutable",
  ["proposal"],
  "project",
  "never",
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, proposal TEXT NOT NULL UNIQUE, request TEXT, said TEXT NOT NULL, project TEXT, by TEXT NOT NULL, machine INTEGER NOT NULL, asker TEXT, at TEXT NOT NULL, decided TEXT)`,
  ]),
);

/** Who asked for each piece of assisted work, so that a search proposed for it is seen by them alone. */
export const ASKED = table(
  "asked",
  "append-only",
  ["request"],
  "project",
  "never",
  created((t) => [sql`CREATE TABLE ${t} (request TEXT PRIMARY KEY, by TEXT NOT NULL, project TEXT)`]),
);

/** How far the feeds this package reads were read, and the last numbers it gave. */
export const REACHED = table(
  "reached",
  "mutable",
  ["name"],
  null,
  "exported",
  created((t) => [sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value INTEGER NOT NULL)`]),
);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  NAMED,
  KNOWN,
  IMPORT,
  PLAN,
  COUNTED,
  READING,
  FILE,
  COUNTING,
  COUNTING_FILE,
  PIECE,
  LOOSE_FILE,
  SEGMENT,
  INDEX,
  VERSION,
  LOOSE,
  MARK,
  REMOVED,
  GONE,
  BARRED,
  BARRING,
  MOVED,
  UNDER_HOLD,
  SERVICE,
  ALERT,
  CAME,
  PROPOSAL,
  ASKED,
  REACHED,
]);
