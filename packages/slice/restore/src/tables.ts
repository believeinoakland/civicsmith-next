// Restore's tables in the head: a log, which travels for administrators alone, and what a restoration is worked from.
// The working tables hold digests, keys, positions and counts, and the manifest; no page of the copy is kept in them.
// They are never exported, so a copy is still empty while they fill, and they are cleared when it is completed.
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

export const PACKAGE_NAME = must(parsePackageName("@civicsmith/slice-restore"), "the package name");

type Kept = {
  readonly mode: "mutable" | "append-only";
  readonly key: readonly string[];
  readonly purge: "clear" | "exempt";
  readonly exportClass: ExportClass;
};
const WORKING: Kept = { mode: "mutable", key: [], purge: "clear", exportClass: "never" };

const table = (
  name: string,
  kept: Kept,
  statements: Migration["statements"],
  later: readonly Migration[] = [],
): TableDeclaration =>
  must(
    declareTable({ name, ...kept, bundleColumn: null, migrations: [{ step: 1, statements }, ...later] }),
    `the table ${name}`,
  );

/** Each restoration completed, with the kind of the copy; `counts` and `empty` are JSON. */
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
export const LOG = table(
  "log",
  { mode: "append-only", key: ["export", "at"], purge: "exempt", exportClass: "administrators_only" },
  (t) => [
    sql`CREATE TABLE ${t} (export TEXT NOT NULL, at TEXT NOT NULL, by_actor TEXT NOT NULL, reason TEXT NOT NULL, fingerprint TEXT NOT NULL, known INTEGER NOT NULL, counts TEXT NOT NULL, remarks INTEGER NOT NULL, empty TEXT NOT NULL)`,
  ],
  [{ step: 2, statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN kind TEXT NOT NULL DEFAULT 'reduced'`] }],
);

/** Each naming of an administrator let in by whoever holds the hosting account, `n` counting those of one export put back,
 *  or, under an empty `export`, those of a team that came from none; with whoever named them and why. Whether they got in
 *  is read from who keeps the link. */
// canon:9w0rm1 — After a team's copy is put back, one of its present administrators gets in first
export const LET_IN = table(
  "let_in",
  { mode: "append-only", key: ["export", "n"], purge: "exempt", exportClass: "administrators_only" },
  (t) => [
    sql`CREATE TABLE ${t} (export TEXT NOT NULL, n INTEGER NOT NULL, member TEXT NOT NULL, at TEXT NOT NULL, by_actor TEXT NOT NULL, reason TEXT NOT NULL)`,
  ],
);

/** The one restoration of this copy: its manifest's text, whether that states every table as this Civicsmith declares
 *  it, how many parts of it are had, the step it is at and how far that has come (JSON, or `NULL`); what the parts had count (JSON); whether some row was not read, so that what it
 *  names is not known; the verdict (JSON) once there is one; and how many pages of a complete copy's parts are
 *  checked and kept, which are given in one order, so that nothing more is noted of them. */
export const RUN = table(
  "run",
  WORKING,
  (t) => [
    sql`CREATE TABLE ${t} (only INTEGER PRIMARY KEY CHECK (only = 1), manifest TEXT NOT NULL, fingerprint TEXT NOT NULL, known INTEGER NOT NULL, alike INTEGER NOT NULL, reason TEXT NOT NULL, by_actor TEXT NOT NULL, step TEXT NOT NULL, had INTEGER NOT NULL, at TEXT, counted TEXT NOT NULL, blind INTEGER NOT NULL, verdict TEXT, completed TEXT)`,
  ],
  [
    {
      step: 2,
      statements: (t) => [
        sql`ALTER TABLE ${t} ADD COLUMN sources_checked INTEGER NOT NULL DEFAULT 0`,
        sql`ALTER TABLE ${t} ADD COLUMN sources_written INTEGER NOT NULL DEFAULT 0`,
      ],
    },
  ],
);

/** Each table whose rows the copy carries, and each scope's markers (`owner` and `name` empty): how many pages it has,
 *  how many were checked and written, the mark of the last row checked, and whether it is put back here at all. */
export const PARTS = table("part", WORKING, (t) => [
  sql`CREATE TABLE ${t} (scope TEXT NOT NULL, owner TEXT NOT NULL, name TEXT NOT NULL, n INTEGER NOT NULL, pages INTEGER NOT NULL, checked INTEGER NOT NULL, written INTEGER NOT NULL, last TEXT, passed INTEGER NOT NULL, PRIMARY KEY (scope, owner, name))`,
]);

/** Each page the manifest lists, by its place, with its entry as JSON */
export const PAGES = table("page", WORKING, (t) => [
  sql`CREATE TABLE ${t} (scope TEXT NOT NULL, owner TEXT NOT NULL, name TEXT NOT NULL, page INTEGER NOT NULL, entry TEXT NOT NULL, PRIMARY KEY (scope, owner, name, page))`,
]);

/** Each page of a complete copy's parts that the manifest lists, by its place, with its size and fingerprint; and whether
 *  it was found to stand where it shouldn't. */
export const SOURCES = table("source_page", WORKING, (t) => [
  sql`CREATE TABLE ${t} (part INTEGER NOT NULL, page INTEGER NOT NULL, size INTEGER NOT NULL, fingerprint TEXT NOT NULL, faulted INTEGER NOT NULL, PRIMARY KEY (part, page))`,
  sql`CREATE INDEX ${t}_sound ON ${t} (part, page) WHERE faulted = 0`,
]);

/** Each file the manifest lists, or a row names: how it was held and its size; where it is to be given next, and the
 *  upload open for it (JSON); whether any of it was given, and whether it is held here; whether a row names it, the first place one does (JSON), and the
 *  smallest and largest size a row states. */
export const FILES = table("file", WORKING, (t) => [
  sql`CREATE TABLE ${t} (files TEXT NOT NULL, sha256 TEXT NOT NULL, holding TEXT, size INTEGER, next INTEGER NOT NULL DEFAULT 0, upload TEXT, given INTEGER NOT NULL DEFAULT 0, held INTEGER NOT NULL DEFAULT 0, named INTEGER NOT NULL DEFAULT 0, place TEXT, least INTEGER, most INTEGER, PRIMARY KEY (files, sha256))`,
  sql`CREATE INDEX ${t}_by_held ON ${t} (holding, held, files, sha256)`,
]);

const left = (name: string) => table(name, WORKING, (t) => [sql`CREATE TABLE ${t} (sha256 TEXT PRIMARY KEY)`]);

/** The files given for the copies this restoration was begun with before, which may lie in their store, by each store:
 *  those the copy at last put back does not hold are removed before a row of it is written. */
export const LEFT = [
  ["captured", left("left")],
  ["published", left("left_published")],
  ["imported", left("left_imported")],
] as const;

/** Each text a row names, holds, or a marker accounts for, and the first place one is named from (JSON). */
export const TEXTS = table("text", WORKING, (t) => [
  sql`CREATE TABLE ${t} (sha256 TEXT PRIMARY KEY, named INTEGER NOT NULL DEFAULT 0, held INTEGER NOT NULL DEFAULT 0, gone INTEGER NOT NULL DEFAULT 0, place TEXT)`,
]);

/** The parts of each whole file held in parts, by its latest listing (JSON). */
export const WHOLES = table("whole", WORKING, (t) => [
  sql`CREATE TABLE ${t} (sha256 TEXT PRIMARY KEY, listing INTEGER NOT NULL, parts TEXT NOT NULL)`,
]);

/** Each entry of each item's history, or, with no `position`, an entry the item is said to stand at; and the table that
 *  tells of it (JSON). */
export const HISTORY = table("history", WORKING, (t) => [
  sql`CREATE TABLE ${t} (scope TEXT NOT NULL, item TEXT NOT NULL, entry TEXT NOT NULL, position INTEGER, base TEXT, place TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_item ON ${t} (scope, item)`,
]);

/** The items some of whose history a marker accounts for. */
export const GONE = table("gone", WORKING, (t) => [
  sql`CREATE TABLE ${t} (scope TEXT NOT NULL, item TEXT NOT NULL, PRIMARY KEY (scope, item))`,
]);

/** What the check has found so far, in the order found: a fault of the copy or a remark, by its code and place; and how
 *  many it stands for, itself among them, where too many are alike to be noted each. */
export const FOUND = table(
  "found",
  WORKING,
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, fault INTEGER NOT NULL, code TEXT NOT NULL, place TEXT NOT NULL)`,
  ],
  [{ step: 2, statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN times INTEGER NOT NULL DEFAULT 1`] }],
);

/** The tables a restoration's check is noted in. */
export const NOTES: readonly TableDeclaration[] = Object.freeze([
  PAGES,
  SOURCES,
  FILES,
  TEXTS,
  WHOLES,
  HISTORY,
  GONE,
  FOUND,
]);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  LOG,
  LET_IN,
  RUN,
  PARTS,
  ...LEFT.map(([, table]) => table),
  ...NOTES,
]);

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const RESTORE_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze({ [LOG.name]: SAYS_NOTHING, [LET_IN.name]: SAYS_NOTHING }),
  accounts: () => ({ items: [], texts: [] }),
});
