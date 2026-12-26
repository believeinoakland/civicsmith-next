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
 *  | `unread`  | made of parts and not read back, or `held` before and in doubt | `held` as read back, or put whole; `altered` | held; given only where it was already |
 *  | `held`    | its bytes were its digest's when put or read back | `going`; `unread` where they are found not to be so, or may not be as the same bytes come in parts | held, and given |
 *  | `altered` | its bytes are not, nor are its parts    | `held` or `unread` as the same bytes come again; `going` | held; given as not sound |
 *  | `going`   | being cleared                           | no row once its bytes are gone; `coming` or `making` as it is kept again | not held |
 *
 *  Bytes held may be altered in the bucket, and whether they are is for whoever judges files to say: no state here does.
 *  It is asked as the same bytes come again to a file that is `held`:
 *
 *  | The judge says of it                       | The same bytes come whole                   | They come in parts                          |
 *  |--------------------------------------------|---------------------------------------------|---------------------------------------------|
 *  | altered, of any document that names it so  | read; put again where wrong; given again    | `unread`, the parts kept; given again once it is `held` or `altered` |
 *  | nothing that can be told, or more documents name it than are asked about | read; put again, and given again, where wrong | `unread`, the parts kept; given again only where found wrong. In one part: kept once, as it was read when that came |
 *  | anything else                              | kept once                                   | kept once                                   |
 *
 *  It is not asked of a file found sound and given again since the last firing, which is kept once: whoever judges
 *  files has not been woken for it yet, and would say what it said before (`sound_from`, the first position the file
 *  had when it was last made `held`). So many documents are asked about that to read the file would cost no more
 *  (`naming.ts`): one that more name is read whole at every arrival. One part is the whole itself, so it can't make the
 *  file again: where that is altered by the end, the file is given as not sound until its bytes come again.
 *
 *  Bytes found wrong are removed only once their like stands in parts, the file being `unread` by then: so what is cut
 *  off leaves them as they were, or a file that `capture-read-back` makes of those parts. A file of one byte or none
 *  has no parts: it is `unread` meanwhile too, and what is cut off leaves it `altered`, with no bytes, until they come
 *  again.
 *
 *  Whether it is named is what `named`, `work` and `outside` say, and when it is cleared is `clear_at`, in any state:
 *
 *  | It is                                   | `kept_from`       | `clear_at`          |
 *  |-----------------------------------------|-------------------|---------------------|
 *  | kept, and named by nothing yet          | when last kept    | a day after that    |
 *  | named                                   | `null`            | `null`              |
 *  | named, and kept again since             | when last kept    | `null`              |
 *  | let go by the last that named it        | `null`            | then; `LONG_AGO` where a purge took that name |
 *  | the same, kept again since it was named | when last kept    | a day after that    |
 *
 *  An arrival that is refused keeps nothing: a file held has the day it had, and one that was `coming` is due at once.
 *
 *  A purge takes names away without a word to this package, so the tables of names set `clear_at` themselves as their
 *  rows go (`lettingGo`). A purge of the whole store leaves this table, and the parts', so that the bytes it leaves
 *  named by nothing are cleared.
 *
 *  `turn` is another number each time the row is written anew or kept again while `going`: whoever finds the one it left
 *  before a wait knows that the bytes were wanted all along, and that nobody removed them. */
export const FILE = table(
  "file",
  (t) => [
    sql`CREATE TABLE ${t} (capture TEXT PRIMARY KEY, bytes INTEGER NOT NULL, kind TEXT NOT NULL, format TEXT, state TEXT NOT NULL, since TEXT NOT NULL, kept_from TEXT, clear_at TEXT, read_to INTEGER NOT NULL DEFAULT 0, read_hash TEXT, turn INTEGER NOT NULL DEFAULT 0, sound_from INTEGER)`,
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
 *  | `done`    | its whole needs the parts no more              | its parts go at once, and this row in its time     | then; eight days on once it has no parts |
 *  | `dropped` | over its limit, not its digest's, or given up  | gone, with its parts                               | then; later while a put may still land |
 *
 *  `hash` is the running digest of its parts, kept while they are coming and no longer (`NO_HASH` of `begun.ts`).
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
/** The digests whose bytes were removed, each until `clear_at`, a claim's term later, when they are removed once more
 *  unless a row wants them then: a put begun before the removal may have landed after it, by a call cut off since. */
export const REMOVED = table(
  "removed",
  (t) => [
    sql`CREATE TABLE ${t} (capture TEXT PRIMARY KEY, clear_at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_clear ON ${t} (clear_at)`,
  ],
  { purge: "exempt" },
);
/** When a file is cleared whose last name a purge took: at once, and first. */
export const LONG_AGO = "1970-01-01T00:00:00.000Z";
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
/** The trigger by which a table of names, as a row of it goes, says when a file is cleared that nothing names now.
 *  A trigger binds no value, so `LONG_AGO` and the day (`DAY`) stand in it as text. */
const lettingGo = (t: Creating): Statement =>
  sql`CREATE TRIGGER ${t}_gone AFTER DELETE ON ${t} BEGIN UPDATE ${FILE} SET clear_at = CASE WHEN kept_from IS NULL THEN '1970-01-01T00:00:00.000Z' ELSE strftime('%Y-%m-%dT%H:%M:%fZ', kept_from, '+1 day') END WHERE capture = OLD.capture AND NOT EXISTS (SELECT 1 FROM ${NAMED} AS n WHERE n.capture = OLD.capture) AND NOT EXISTS (SELECT 1 FROM ${WORK} AS n WHERE n.capture = OLD.capture) AND NOT EXISTS (SELECT 1 FROM ${OUTSIDE} AS n WHERE n.capture = OLD.capture); END`;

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
    lettingGo(t),
  ],
  { exportClass: "exported", bundleColumn: "document" },
);
/** Which piece of work, by its own id, still needs which file. */
export const WORK = table("work", (t) => [
  sql`CREATE TABLE ${t} (capture TEXT NOT NULL, work TEXT NOT NULL, PRIMARY KEY (capture, work))`,
  sql`CREATE INDEX ${t}_by_work ON ${t} (work)`,
  lettingGo(t),
]);
/** The files that wait outside the record. No purge clears it, as none clears what waits in the inbox. */
export const OUTSIDE = table("outside", (t) => [sql`CREATE TABLE ${t} (capture TEXT PRIMARY KEY)`, lettingGo(t)], {
  purge: "exempt",
});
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
/** The last number given to a file begun or as a file's `turn`, the position at the last firing, and until when a
 *  consumer rests. */
export const KEPT = table("kept", (t) => [sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value TEXT NOT NULL)`], {
  purge: "exempt",
});

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  FILE,
  BEGUN,
  PART,
  REMOVED,
  NAMED,
  WORK,
  OUTSIDE,
  GIVEN,
  LAST,
  KEPT,
]);
