// The tables, and what their states mean. A file's bytes are held outside the store, so the row that says bytes may be
// there is written before they are put and removed after they are gone: whatever is cut off leaves a row to go by.
import { declareTable, type Statement, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./values.ts";

type Creating = Parameters<Parameters<typeof declareTable>[0]["migrations"][number]["statements"]>[0];
const table = (
  name: string,
  create: (table: Creating) => readonly Statement[],
  more: Partial<Parameters<typeof declareTable>[0]> = {},
): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "mutable",
      key: [],
      purge: "clear",
      exportClass: "never",
      bundleColumn: null,
      migrations: [{ step: 1, statements: create }],
      ...more,
    }),
    `the table ${name}`,
  );

/** Every file held or being put, by its digest.
 *
 *  | State     | What it is                              | Moves on                                                 | Counts as |
 *  |-----------|-----------------------------------------|----------------------------------------------------------|-----------|
 *  | `coming`  | its bytes are being put whole           | `held` once they are; `making` where parts come of it    | not held  |
 *  | `making`  | its bytes are being made of parts       | `unread` once they are; `held` where it is put whole     | not held  |
 *  | `unread`  | made of parts and not read back         | `held` as read back, or put whole; `altered`             | held; not given to be judged |
 *  | `held`    | its bytes are its digest's              | `going`                                                  | held, and given |
 *  | `altered` | its bytes are not, nor are its parts    | `held` or `unread` as the same bytes come again; `going` | held; given as not sound |
 *  | `going`   | being cleared                           | no row once its bytes are gone; `coming`, `making` or `held` as it is kept again | not held |
 *
 *  Whether it is named is what `named` and `needed` say, and when it is cleared is `clear_at`, in any state:
 *
 *  | It is                                   | `kept_from`       | `clear_at`          |
 *  |-----------------------------------------|-------------------|---------------------|
 *  | kept, and named by nothing yet          | when last kept    | a day after that    |
 *  | named                                   | `null`            | `null`              |
 *  | named, and kept again since             | when last kept    | `null`              |
 *  | let go by the last that named it        | `null`            | then                |
 *  | the same, kept again since it was named | when last kept    | a day after that    |
 *
 *  A purge takes names away without a word to this package, so each run of `capture-clear` looks for files that nothing
 *  names and that have no `clear_at`. A purge of the whole store leaves this table, and the parts', so that the bytes it
 *  leaves named by nothing are found and cleared. */
export const FILE = table(
  "file",
  (t) => [
    sql`CREATE TABLE ${t} (capture TEXT PRIMARY KEY, bytes INTEGER NOT NULL, kind TEXT NOT NULL, format TEXT, state TEXT NOT NULL, since TEXT NOT NULL, kept_from TEXT, clear_at TEXT, read_to INTEGER NOT NULL DEFAULT 0, read_hash TEXT)`,
    sql`CREATE INDEX ${t}_by_clear ON ${t} (clear_at) WHERE clear_at IS NOT NULL`,
    sql`CREATE INDEX ${t}_by_unread ON ${t} (since) WHERE state = 'unread'`,
  ],
  { purge: "exempt" },
);
/** Every file that comes in parts.
 *
 *  | State     | What it is                                     | Moves on                                           | `clear_at` |
 *  |-----------|------------------------------------------------|----------------------------------------------------|------------|
 *  | `coming`  | its parts are coming, or its whole being made  | `made`; `done` where its whole is held; `dropped`  | eight days after its last part |
 *  | `made`    | its whole is `unread`, and may need the parts  | `done` once that is `held`, `altered` or cleared   | `null` |
 *  | `done`    | its whole needs the parts no more              | its parts go at once, and this row in its time     | then; once the parts are gone, eight days on |
 *  | `dropped` | over its limit, not its digest's, or given up  | gone, with its parts                               | then; later while a put may still land |
 *
 *  `whole` is the digest its parts made; `upload` how far that whole is put, as the store takes it up again. */
export const BEGUN = table(
  "begun",
  (t) => [
    sql`CREATE TABLE ${t} (begun TEXT PRIMARY KEY, digest TEXT, stated INTEGER, kind TEXT, parts INTEGER NOT NULL, bytes INTEGER NOT NULL, hash TEXT NOT NULL, state TEXT NOT NULL, whole TEXT, upload TEXT, last_at TEXT NOT NULL, clear_at TEXT)`,
    sql`CREATE INDEX ${t}_by_clear ON ${t} (clear_at) WHERE clear_at IS NOT NULL`,
    sql`CREATE INDEX ${t}_by_whole ON ${t} (whole) WHERE whole IS NOT NULL`,
  ],
  { purge: "exempt" },
);
/** The parts of a file begun, each kept as a file of its own under its own digest. `held` is 0 while one is being put. */
export const PART = table(
  "part",
  (t) => [
    sql`CREATE TABLE ${t} (begun TEXT NOT NULL, place INTEGER NOT NULL, capture TEXT NOT NULL, bytes INTEGER NOT NULL, held INTEGER NOT NULL, PRIMARY KEY (begun, place, capture))`,
    sql`CREATE INDEX ${t}_by_capture ON ${t} (capture)`,
  ],
  { purge: "exempt" },
);
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
/** Which document names which file, and as what; `copy` is empty for all but a waiting copy. What a copy put back must
 *  know of the file itself goes with it: its size, kind and format, and whether it was read back (`checked`: `held`,
 *  `unread` or `altered`, as its state). */
export const NAMED = table(
  "named",
  (t) => [
    sql`CREATE TABLE ${t} (capture TEXT NOT NULL, document TEXT NOT NULL, named_as TEXT NOT NULL, copy TEXT NOT NULL, name TEXT, media_type TEXT, fetched INTEGER NOT NULL, at TEXT NOT NULL, bytes INTEGER NOT NULL, kind TEXT NOT NULL, format TEXT, checked TEXT NOT NULL, PRIMARY KEY (capture, document, named_as, copy))`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
    sql`CREATE INDEX ${t}_by_time ON ${t} (at, capture, document, named_as, copy)`,
  ],
  { exportClass: "exported", bundleColumn: "document" },
);
/** What else needs a file: a piece of work by its own id, or, with none, the inbox outside the record. */
export const NEEDED = table("needed", (t) => [
  sql`CREATE TABLE ${t} (capture TEXT NOT NULL, needed_as TEXT NOT NULL, work TEXT NOT NULL, PRIMARY KEY (capture, needed_as, work))`,
  sql`CREATE INDEX ${t}_by_work ON ${t} (needed_as, work)`,
]);
/** The files given to be judged, by position. */
export const GIVEN = table(
  "given",
  (t) => [
    sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY, capture TEXT NOT NULL, document TEXT NOT NULL, named_as TEXT NOT NULL, UNIQUE (capture, document, named_as))`,
  ],
  { bundleColumn: "document" },
);
/** The last position given. No purge clears it, and it goes with a copy, so that none is ever given twice. */
export const LAST = table(
  "last_position",
  (t) => [sql`CREATE TABLE ${t} (feed TEXT PRIMARY KEY, position INTEGER NOT NULL)`],
  { exportClass: "administrators_only", purge: "exempt" },
);
/** The last number given to a file begun, the position at the last firing, when files that nothing names were last
 *  looked for, and until when a consumer rests. */
export const KEPT = table("kept", (t) => [sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value TEXT NOT NULL)`], {
  purge: "exempt",
});

export const TABLES: readonly TableDeclaration[] = Object.freeze([FILE, BEGUN, PART, NAMED, NEEDED, GIVEN, LAST, KEPT]);
