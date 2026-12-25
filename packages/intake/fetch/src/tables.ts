// Fetch's tables, in the corpus scope: what it learned of hosts and addresses, how each member's browser presents, and
// the pages open for a short time. None holds a byte of a document.
import { declareTable, type ExportClass, type Migration, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";

/** A table's migrations: the statements that made it, then each later change to its shape, in the order made. */
// canon:h6t7f0 — Every change to a package's tables ships with its migration
const created = (...steps: readonly Migration["statements"][]): readonly Migration[] =>
  steps.map((statements, at) => ({ step: at + 1, statements }));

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

// ---- hosts ----

/** Each host met: the figure the founder or the operator set for it, and by which of the two; until when it is left
 *  alone and after which refusal; and how many times in a row it has refused. */
// canon:pn1b6y — A cool-off survives a purge of the record
// canon:fta7mj — There is one allowance and one cool-off per host for the whole instance, and admissions are serialized
export const HOST = table(
  "host",
  { key: ["host"], exportClass: "administrators_only", purge: "exempt" },
  created((t) => [
    sql`CREATE TABLE ${t} (host TEXT PRIMARY KEY, appetite REAL, set_by TEXT, held_until INTEGER NOT NULL DEFAULT 0, held_after TEXT, refusals INTEGER NOT NULL DEFAULT 0)`,
    sql`CREATE INDEX ${t}_by_hold ON ${t} (held_until)`,
  ]),
);

/** Each host's allowance: how many requests it still holds and when that was counted, when the last admitted request
 *  goes out, and the jitter drawn for the gap after it. `spent_on` is `documents`, what this package asks for by its
 *  own pace, or `all`, which counts the requests of a service declared on the same host too. */
// canon:y0zxhv — How a fetch is admitted
export const ALLOWANCE = table(
  "allowance",
  { key: ["host", "spent_on"], exportClass: "administrators_only", purge: "exempt" },
  created((t) => [
    sql`CREATE TABLE ${t} (host TEXT NOT NULL, spent_on TEXT NOT NULL, tokens REAL NOT NULL, counted INTEGER NOT NULL, last_out INTEGER NOT NULL, jitter REAL NOT NULL, PRIMARY KEY (host, spent_on))`,
  ]),
);

// ---- members ----

/** Each member's own browser identification as last read, `null` for a browser that presents none, and the hints it
 *  sent beside it, as JSON. */
// canon:m3nvka — The member's browser identification is read from the member's own browser, never composed
export const BROWSER = table(
  "browser",
  { key: ["member"], exportClass: "never" },
  created(
    (t) => [sql`CREATE TABLE ${t} (member TEXT PRIMARY KEY, identification TEXT, read_at TEXT NOT NULL)`],
    (t) => [sql`ALTER TABLE ${t} ADD COLUMN hints TEXT NOT NULL DEFAULT '[]'`],
  ),
);

// ---- pages ----

/** Each visit: the page's address, the member, until when, the address it was served from, which tells whether over a
 *  protected connection, the addresses on the way to it, itself among them, that came over http, as JSON, and, where an
 *  archive served the page, the instant of its copy and the address it is a copy of. */
// canon:y0zxhv — How a fetch is admitted
export const VISIT = table(
  "visit",
  { key: ["visit"], exportClass: "never" },
  created(
    (t) => [
      sql`CREATE TABLE ${t} (visit TEXT PRIMARY KEY, address TEXT NOT NULL, member TEXT NOT NULL, until_ms INTEGER NOT NULL, copied TEXT, original TEXT)`,
      sql`CREATE INDEX ${t}_by_end ON ${t} (until_ms)`,
    ],
    (t) => [
      sql`ALTER TABLE ${t} ADD COLUMN served_from TEXT NOT NULL DEFAULT ''`,
      sql`UPDATE ${t} SET served_from = address`,
    ],
    (t) => [sql`ALTER TABLE ${t} ADD COLUMN open_hosts TEXT NOT NULL DEFAULT '[]'`],
    // A visit's hosts of before become the address its page came from, where that is one over http.
    (t) => [
      sql`ALTER TABLE ${t} RENAME COLUMN open_hosts TO open_at`,
      sql`UPDATE ${t} SET open_at = CASE WHEN served_from LIKE 'http:%' THEN json_array(served_from) ELSE '[]' END`,
    ],
  ),
);

// ---- what asking came to ----

/** Each route asked for a document, in order. `key` is the form two addresses are compared in. */
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
export const ATTEMPT = table(
  "attempt",
  { key: ["position"], exportClass: "never" },
  created((t) => [
    sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY AUTOINCREMENT, key TEXT NOT NULL, address TEXT NOT NULL, route TEXT NOT NULL, outcome TEXT NOT NULL, reason TEXT, moved_to TEXT, at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_address ON ${t} (key)`,
  ]),
);

/** What asking each address' publisher has come to since it last served. */
// canon:g578c6 — The archive fallback fires only after sustained failure of the direct fetch
export const REACH = table(
  "reach",
  { key: ["key"], exportClass: "never" },
  created((t) => [
    sql`CREATE TABLE ${t} (key TEXT PRIMARY KEY, failures INTEGER NOT NULL, first_failure TEXT, held INTEGER NOT NULL, last_served TEXT)`,
  ]),
);

// ---- what archives hold ----

/** Each row read of an archive's index, for an address or a folder, and when it was first read. */
// canon:d06ah1 — An archive's index record is an immutable historical fact, never fetched again for an answer the record holds
export const INDEX_ROW = table(
  "index_row",
  { key: ["archive", "key", "archived_at", "original", "digest"], exportClass: "never" },
  created((t) => [
    sql`CREATE TABLE ${t} (archive TEXT NOT NULL, key TEXT NOT NULL, original TEXT NOT NULL, archived_at TEXT NOT NULL, status INTEGER, media_type TEXT, digest TEXT NOT NULL, revisit INTEGER NOT NULL, read_at TEXT NOT NULL, PRIMARY KEY (archive, key, archived_at, original, digest))`,
  ]),
);

/** The same rows of each address a document is held from, by the document: of the index only these leave, and none says
 *  when it was read. */
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
export const HELD_INDEX_ROW = table(
  "held_index_row",
  {
    key: ["document", "archive", "archived_at", "original", "digest"],
    exportClass: "exported",
    bundleColumn: "document",
  },
  created((t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, archive TEXT NOT NULL, original TEXT NOT NULL, archived_at TEXT NOT NULL, status INTEGER, media_type TEXT, digest TEXT NOT NULL, revisit INTEGER NOT NULL, PRIMARY KEY (document, archive, archived_at, original, digest))`,
  ]),
);

/** The times an archive's index has been read for: after `since` (empty for the beginning) up to `until_at`. `whole` is
 *  0 where the archive listed more than was taken. */
export const INDEX_READ = table(
  "index_read",
  { key: ["archive", "key", "until_at", "since"], exportClass: "never" },
  created((t) => [
    sql`CREATE TABLE ${t} (archive TEXT NOT NULL, key TEXT NOT NULL, since TEXT NOT NULL, until_at TEXT NOT NULL, whole INTEGER NOT NULL, PRIMARY KEY (archive, key, until_at, since))`,
  ]),
);

/** The addresses a document is held from, by which an index row may leave. They leave as those rows do, so that a copy
 *  put back goes on keeping what is read of them, and may ask for the folder they lie in. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const HELD_ADDRESS = table(
  "held_address",
  { key: ["key", "document"], exportClass: "exported", bundleColumn: "document" },
  created((t) => [
    sql`CREATE TABLE ${t} (key TEXT NOT NULL, document TEXT NOT NULL, PRIMARY KEY (key, document))`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
  ]),
);

/** The last number given to a row of `ATTEMPT`. It outlives a purge, and an export carries it for administrators only:
 *  the rows alone would not tell a copy put back of a newest one that a purge cleared. */
export const LAST_NUMBER = table(
  "last_number",
  { key: ["numbered"], exportClass: "administrators_only", purge: "exempt" },
  created((t) => [sql`CREATE TABLE ${t} (numbered TEXT PRIMARY KEY, last INTEGER NOT NULL)`]),
);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  HOST,
  ALLOWANCE,
  BROWSER,
  VISIT,
  ATTEMPT,
  REACH,
  INDEX_ROW,
  HELD_INDEX_ROW,
  INDEX_READ,
  HELD_ADDRESS,
  LAST_NUMBER,
]);
