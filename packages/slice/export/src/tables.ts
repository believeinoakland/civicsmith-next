// Export's tables in the head. The log is five append-only tables, what administrators signed and withdrew among them,
// exempt from purge, whose rows travel for administrators alone; a running tally of what has left, and which signings
// were made here, stand beside them, exempt too. The rest are what an export is
// worked from while it is open: they hold keys, positions, digests and counts, and are cleared when it ends or by a
// purge.
import {
  declareTable,
  type ExportClass,
  type Migration,
  type OwnerReadings,
  parsePackageName,
  SAYS_NOTHING,
  sql,
  type TableDeclaration,
} from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";

export const PACKAGE_NAME = must(parsePackageName("@civicsmith/slice-export"), "the package name");

type Kept = { readonly purge: "clear" | "exempt"; readonly exportClass: ExportClass };

const LOGGED: Kept = { purge: "exempt", exportClass: "administrators_only" };
const WORKING: Kept = { purge: "clear", exportClass: "never" };

const table = (
  name: string,
  { purge, exportClass }: Kept,
  key: readonly string[],
  statements: Migration["statements"],
  later: readonly Migration[] = [],
): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: key.length > 0 ? "append-only" : "mutable",
      key,
      purge,
      exportClass,
      bundleColumn: null,
      migrations: [{ step: 1, statements }, ...later],
    }),
    `the table ${name}`,
  );

/** Every export as it began, with its kind, and for a complete copy the number of the asking it was signed for by. */
// canon:pg8wrt — Every full export is recorded and every administrator is told
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
export const LOG = table(
  "log",
  LOGGED,
  ["export"],
  (t) => [
    sql`CREATE TABLE ${t} (export TEXT NOT NULL, began TEXT NOT NULL, ends TEXT NOT NULL, by_actor TEXT NOT NULL, reason TEXT NOT NULL)`,
  ],
  [
    { step: 2, statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN kind TEXT NOT NULL DEFAULT 'reduced'`] },
    { step: 3, statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN asking INTEGER`] },
  ],
);

/** What administrators signed for complete copies, an asking a row, with the session that delivered each. */
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
// canon:2dg6xp — The record states both the signer and the session that delivered an attested act
export const ASKINGS = table("asking", LOGGED, ["asking"], (t) => [
  sql`CREATE TABLE ${t} (asking INTEGER NOT NULL, signer TEXT NOT NULL, at TEXT NOT NULL, day TEXT NOT NULL, until TEXT NOT NULL, reason TEXT NOT NULL, signing_key TEXT NOT NULL, signature TEXT NOT NULL, session TEXT NOT NULL)`,
]);

/** Every complete copy withdrawn, by its asking. */
// canon:pg8wrt — Every full export is recorded and every administrator is told
export const WITHDRAWALS = table("withdrawal", LOGGED, ["asking"], (t) => [
  sql`CREATE TABLE ${t} (asking INTEGER NOT NULL, at TEXT NOT NULL, by_actor TEXT NOT NULL, reason TEXT NOT NULL)`,
]);

/** Which askings were signed for in this Civicsmith. It does not travel, so that one signed before a copy was put back
 *  serves for none here, and the parts of a copy put back are never let go of. */
export const ASKED_HERE = table("asking_here", { purge: "exempt", exportClass: "never" }, ["asking"], (t) => [
  sql`CREATE TABLE ${t} (asking INTEGER NOT NULL)`,
]);

/** Every export completed: when, with its manifest's fingerprint and counts (as JSON). */
// canon:pg8wrt — Every full export is recorded and every administrator is told
export const COMPLETIONS = table("completion", LOGGED, ["export"], (t) => [
  sql`CREATE TABLE ${t} (export TEXT NOT NULL, at TEXT NOT NULL, fingerprint TEXT NOT NULL, counts TEXT NOT NULL)`,
]);

/** Each format an export was rendered in, and when it first was. */
// canon:pg8wrt — Every full export is recorded and every administrator is told
export const RENDERINGS = table("rendering", LOGGED, ["export", "format"], (t) => [
  sql`CREATE TABLE ${t} (export TEXT NOT NULL, format TEXT NOT NULL, at TEXT NOT NULL)`,
]);

/** What has left with each export so far, and when anything last did. It changes with every page taken, so it does not
 *  travel: no copy of it could be asked for again. */
export const TALLY = table(
  "tally",
  { purge: "exempt", exportClass: "never" },
  [],
  (t) => [
    sql`CREATE TABLE ${t} (export TEXT PRIMARY KEY, rows INTEGER NOT NULL, markers INTEGER NOT NULL, files INTEGER NOT NULL, last_at TEXT)`,
  ],
  [{ step: 2, statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN source_pages INTEGER NOT NULL DEFAULT 0`] }],
);

/** What each export taken here leaves out of what members wrote, by its owner and code, and when what it carries of
 *  that was settled: the instant the last page of the table that settles it was last read, `null` before. It does not
 *  travel, so a copy put back tells its members of no export it was not itself taken in. */
// canon:awqq55 — A full export takes the leads shared with a project, and leaves out private ones
export const LEFT_OUT = table("left_out", { purge: "exempt", exportClass: "never" }, [], (t) => [
  sql`CREATE TABLE ${t} (export TEXT NOT NULL, owner TEXT NOT NULL, what TEXT NOT NULL, settled TEXT, PRIMARY KEY (export, owner, what))`,
]);

/** Each export that can still be asked of, with when it ends, and the manifest that stands and its fingerprint, or
 *  `null` for both; and, of a complete copy, the making of its parts that was taken up (`PartsMade`, as JSON), `NULL`
 *  before any was. */
export const RUNS = table(
  "run",
  WORKING,
  [],
  (t) => [sql`CREATE TABLE ${t} (export TEXT PRIMARY KEY, ends TEXT NOT NULL, manifest TEXT, fingerprint TEXT)`],
  [{ step: 2, statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN sources TEXT`] }],
);

/** Each page taken of the making of a complete copy's parts that was taken up, as its entry says. */
export const SOURCE_PAGES = table("source_page", WORKING, [], (t) => [
  sql`CREATE TABLE ${t} (export TEXT NOT NULL, part INTEGER NOT NULL, page INTEGER NOT NULL, size INTEGER NOT NULL, fingerprint TEXT NOT NULL, PRIMARY KEY (export, part, page))`,
]);

/** How far each scope's removals have been read: its markers, by the position of a page and how many it has passed over
 *  since, and its purges, by position. */
export const READ_TO = table("read_to", WORKING, [], (t) => [
  sql`CREATE TABLE ${t} (export TEXT NOT NULL, scope TEXT NOT NULL, marker_after INTEGER NOT NULL, marker_passed INTEGER NOT NULL, purge_after INTEGER NOT NULL, PRIMARY KEY (export, scope))`,
]);

/** How far each part (a table in a scope, or a scope's markers) has been taken: its class and key as they were, how
 *  many pages, whether to the last, and whether something was removed, or left, since. `moved` says that rows of it
 *  moved while it was read, so that it is to be taken again; and `again`, how often that was asked. `rewrote` is how often
 *  a table taken whole was begun again since it was written in, and `rewriting`, that it is under way. */
export const PARTS = table(
  "part",
  WORKING,
  [],
  (t) => [
    sql`CREATE TABLE ${t} (export TEXT NOT NULL, part TEXT NOT NULL, shape TEXT NOT NULL, pages INTEGER NOT NULL, done INTEGER NOT NULL, stale INTEGER NOT NULL, PRIMARY KEY (export, part))`,
  ],
  [
    {
      step: 2,
      statements: (t) => [
        sql`ALTER TABLE ${t} ADD COLUMN moved INTEGER NOT NULL DEFAULT 0`,
        sql`ALTER TABLE ${t} ADD COLUMN again INTEGER NOT NULL DEFAULT 0`,
      ],
    },
    {
      step: 3,
      statements: (t) => [
        sql`ALTER TABLE ${t} ADD COLUMN rewrote INTEGER NOT NULL DEFAULT 0`,
        sql`ALTER TABLE ${t} ADD COLUMN rewriting INTEGER NOT NULL DEFAULT 0`,
      ],
    },
  ],
);

/** Each page taken: the position the page after it is read from (`null` for the last), and what its entry says; and the
 *  store's counts of the table's moves at each reading of the page that found it the same, as JSON, `NULL` where it has
 *  none; and `writes`, its count of what was written in the table, at the last reading, `NULL` where it has none. */
export const PAGES = table(
  "page",
  WORKING,
  [],
  (t) => [
    sql`CREATE TABLE ${t} (export TEXT NOT NULL, part TEXT NOT NULL, page INTEGER NOT NULL, next TEXT, held INTEGER NOT NULL, unread INTEGER NOT NULL, size INTEGER NOT NULL, fingerprint TEXT NOT NULL, PRIMARY KEY (export, part, page))`,
  ],
  [
    {
      step: 2,
      statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN moves TEXT`],
    },
    {
      step: 3,
      statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN writes INTEGER`],
    },
  ],
);

/** Which page named which file; one of a page since replaced stays, marked `old`, until its table is taken again to
 *  its last page. */
export const NAMES = table("name", WORKING, [], (t) => [
  sql`CREATE TABLE ${t} (export TEXT NOT NULL, part TEXT NOT NULL, page INTEGER NOT NULL, old INTEGER NOT NULL, files TEXT NOT NULL, sha256 TEXT NOT NULL, PRIMARY KEY (export, part, page, old, files, sha256))`,
  sql`CREATE INDEX ${t}_by_file ON ${t} (export, files, sha256)`,
]);

/** Which page listed how many parts of which whole, kept as `NAMES` keeps a file. */
export const WHOLES = table("whole", WORKING, [], (t) => [
  sql`CREATE TABLE ${t} (export TEXT NOT NULL, part TEXT NOT NULL, page INTEGER NOT NULL, old INTEGER NOT NULL, sha256 TEXT NOT NULL, listing INTEGER NOT NULL, parts INTEGER NOT NULL, PRIMARY KEY (export, part, page, old, sha256, listing))`,
  sql`CREATE INDEX ${t}_by_file ON ${t} (export, sha256, listing)`,
]);

/** Each file named, or handed over and named no more: whether bytes of it were handed over, where it is to be asked
 *  next, whether it has been taken to its end, and its size, `null` where it is not held whole. */
export const FILES = table("file", WORKING, [], (t) => [
  sql`CREATE TABLE ${t} (export TEXT NOT NULL, files TEXT NOT NULL, sha256 TEXT NOT NULL, named INTEGER NOT NULL, handed INTEGER NOT NULL, next INTEGER NOT NULL, done INTEGER NOT NULL, size INTEGER, PRIMARY KEY (export, files, sha256))`,
]);

/** Each format an export was rendered in, and whether a row was removed since its first part was last taken. */
export const RENDERED = table("rendered", WORKING, [], (t) => [
  sql`CREATE TABLE ${t} (export TEXT NOT NULL, format TEXT NOT NULL, stale INTEGER NOT NULL, PRIMARY KEY (export, format))`,
]);

/** The bodies of the parts of the manifest that stands. */
export const MANIFEST_PARTS = table("manifest_part", WORKING, [], (t) => [
  sql`CREATE TABLE ${t} (export TEXT NOT NULL, part INTEGER NOT NULL, body TEXT NOT NULL, PRIMARY KEY (export, part))`,
]);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  LOG,
  COMPLETIONS,
  RENDERINGS,
  ASKINGS,
  WITHDRAWALS,
  ASKED_HERE,
  TALLY,
  LEFT_OUT,
  RUNS,
  READ_TO,
  PARTS,
  PAGES,
  NAMES,
  WHOLES,
  FILES,
  RENDERED,
  MANIFEST_PARTS,
  SOURCE_PAGES,
]);

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const EXPORT_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze({
    [LOG.name]: SAYS_NOTHING,
    [COMPLETIONS.name]: SAYS_NOTHING,
    [RENDERINGS.name]: SAYS_NOTHING,
    [ASKINGS.name]: SAYS_NOTHING,
    [WITHDRAWALS.name]: SAYS_NOTHING,
  }),
  accounts: () => ({ items: [], texts: [] }),
});
