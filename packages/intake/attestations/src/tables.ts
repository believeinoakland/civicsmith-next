// This package's tables, in the corpus scope: the team's setting for archive saves, what is owed, asked and held over a
// capture, and what the team signed and with which key. None holds a byte of a document.
import { declareTable, type ExportClass, type Migration, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";

/** A table's migrations: the statements that made it. */
// canon:h6t7f0 — Every change to a package's tables ships with its migration
const created = (statements: Migration["statements"]): readonly Migration[] => [{ step: 1, statements }];

type Kept = {
  readonly key: readonly string[];
  readonly exportClass: ExportClass;
  readonly purge?: "clear" | "exempt";
  readonly mode?: "mutable" | "append-only";
  readonly bundleColumn?: string;
};

const table = (name: string, kept: Kept, migrations: readonly Migration[]): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: kept.mode ?? "mutable",
      key: kept.key,
      purge: kept.purge ?? "clear",
      exportClass: kept.exportClass,
      derivedFrom: [],
      bundleColumn: kept.bundleColumn ?? null,
      migrations,
    }),
    `the table ${name}`,
  );

/** Every setting of the team's for archive saves, in order. */
// canon:2vvmf0 — Wherever the source permits, the system requests two co-attestations at capture
export const SAVING = table(
  "saving",
  { key: ["turn"], exportClass: "exported", purge: "exempt", mode: "append-only" },
  created((t) => [
    sql`CREATE TABLE ${t} (turn INTEGER NOT NULL, saves INTEGER NOT NULL, set_by TEXT NOT NULL, at TEXT NOT NULL)`,
  ]),
);

/** What is wanted of each capture, for each document it came at, and how it stands: `owed`, `held`, `left` once the
 *  last try failed or while only a member's own act asks for it, or `ended` by the team's setting. `kind` tells three
 *  timestamps apart: `given_timestamp` for the coming in of material a person gave, `day_end_timestamp` for the end of
 *  that day, and `timestamp` for every other arrival and for a member's own later act. `because` is `always` for a
 *  timestamp, `asked` where a member asked for the save, `setting` where the setting alone did. `since` orders what
 *  waits, and `due` says when it may next be asked for. */
// canon:jar177 — The register is keyed by the bytes, and a capture has one home for each circle of readers
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
export const WANTED = table(
  "wanted",
  { key: ["capture", "kind", "document"], exportClass: "exported", bundleColumn: "document" },
  created((t) => [
    sql`CREATE TABLE ${t} (capture TEXT NOT NULL, kind TEXT NOT NULL, document TEXT NOT NULL, because TEXT NOT NULL, asked TEXT NOT NULL, state TEXT NOT NULL, since INTEGER NOT NULL, due INTEGER NOT NULL, tries INTEGER NOT NULL, ended TEXT, PRIMARY KEY (capture, kind, document))`,
    sql`CREATE INDEX ${t}_by_due ON ${t} (state, due)`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
  ]),
);

/** Why no save was asked at the acts that captured something one could have been asked of: a member declined at one, or
 *  one that left it to the team's setting found it off. `at` tells the arrival, by its receipt, so that its address is
 *  asked for neither on another arrival's behalf. */
export const UNSAVED = table(
  "unsaved",
  { key: ["capture", "document", "at"], exportClass: "exported", bundleColumn: "document" },
  created((t) => [
    sql`CREATE TABLE ${t} (capture TEXT NOT NULL, document TEXT NOT NULL, at TEXT NOT NULL, setting_off INTEGER NOT NULL, PRIMARY KEY (capture, document, at))`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
  ]),
);

/** Every asking and how it came out. `token` is the timestamp's own bytes, and `arrival` whose coming in it was for. */
// canon:cx8aw6 — The gap to Grade A is recorded, and a failed capture is recorded as attempted and unavailable
export const ATTESTATION = table(
  "attestation",
  { key: ["attestation"], exportClass: "exported", bundleColumn: "document" },
  created((t) => [
    sql`CREATE TABLE ${t} (attestation INTEGER PRIMARY KEY AUTOINCREMENT, capture TEXT NOT NULL, document TEXT NOT NULL, kind TEXT NOT NULL, service TEXT NOT NULL, why TEXT, states TEXT, token_digest TEXT, token BLOB, copy TEXT, asked TEXT NOT NULL, arrival TEXT, at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_capture ON ${t} (capture)`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
  ]),
);

/** Each copy an archive served, and the team's receipt of it once signed: what was fetched, when and from where, by
 *  what the capture's own receipt says. */
// canon:9s2frx — The team signs its own receipt for an archive-sourced capture
export const TEAM_RECEIPT = table(
  "team_receipt",
  {
    key: ["capture", "document", "fetched_at", "fetched_from"],
    exportClass: "exported",
    bundleColumn: "document",
  },
  created((t) => [
    sql`CREATE TABLE ${t} (capture TEXT NOT NULL, document TEXT NOT NULL, fetched_at TEXT NOT NULL, fetched_from TEXT NOT NULL, statement TEXT, signature TEXT, public_key TEXT, PRIMARY KEY (capture, document, fetched_at, fetched_from))`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
  ]),
);

/** Every public key the team has signed with, and when it first did. */
export const TEAM_KEY = table(
  "team_key",
  { key: ["public_key"], exportClass: "exported", purge: "exempt" },
  created((t) => [sql`CREATE TABLE ${t} (public_key TEXT PRIMARY KEY, first_used TEXT NOT NULL)`]),
);

/** The last number given to a row of `ATTESTATION`. It outlives a purge, and an export carries it for administrators
 *  only: the rows alone would not tell a copy put back of a newest one that a purge cleared. */
export const LAST_NUMBER = table(
  "last_number",
  { key: ["numbered"], exportClass: "administrators_only", purge: "exempt" },
  created((t) => [sql`CREATE TABLE ${t} (numbered TEXT PRIMARY KEY, last INTEGER NOT NULL)`]),
);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  SAVING,
  WANTED,
  UNSAVED,
  ATTESTATION,
  TEAM_RECEIPT,
  TEAM_KEY,
  LAST_NUMBER,
]);
