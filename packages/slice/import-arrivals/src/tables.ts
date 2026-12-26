// This package's tables in the meaning scope: who watches which docket, and each entry read of one; and what is being
// brought in. What an entry says stands in a table of its own, so that it can be removed and that it came stays.
import { declareTable, type ExportClass, type Statement, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";

type Creating = Parameters<Parameters<typeof declareTable>[0]["migrations"][number]["statements"]>[0];
type More = {
  readonly key?: readonly string[];
  readonly exportClass?: ExportClass;
};

const table = (name: string, create: (table: Creating) => readonly Statement[], more: More = {}): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "mutable",
      key: more.key ?? [],
      purge: "clear",
      exportClass: more.exportClass ?? "exported",
      derivedFrom: [],
      bundleColumn: null,
      migrations: [{ step: 1, statements: create }],
    }),
    `the table ${name}`,
  );
const NEVER = { exportClass: "never" } as const;

// ---- the publisher's docket ----

export const WATCH = table(
  "watch",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, imported TEXT NOT NULL UNIQUE, watch TEXT NOT NULL UNIQUE, address TEXT NOT NULL, given_by TEXT NOT NULL)`,
  ],
  { key: ["imported"] },
);
export const WATCHER = table(
  "watcher",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, imported TEXT NOT NULL, member TEXT NOT NULL, at TEXT NOT NULL, UNIQUE (imported, member))`,
  ],
  { key: ["imported"] },
);
/** Every entry read of a docket, by its number and its text's digest: two texts given for one number are both kept.
 *  `at_first` says that the first reading found it there. */
export const ENTRY = table(
  "entry",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, imported TEXT NOT NULL, entry INTEGER NOT NULL, sha TEXT NOT NULL, day TEXT NOT NULL, kind TEXT NOT NULL, seen_at TEXT NOT NULL, at_first INTEGER NOT NULL, taken_back INTEGER, signed_by TEXT NOT NULL, state TEXT NOT NULL, why TEXT, UNIQUE (imported, entry, sha))`,
  ],
  { key: ["imported", "entry"] },
);
/** What each verified entry says, cut to what a row holds. */
export const ENTRY_SAYS = table(
  "entry_says",
  (t) => [
    sql`CREATE TABLE ${t} (imported TEXT NOT NULL, entry INTEGER NOT NULL, place INTEGER NOT NULL, words TEXT NOT NULL, PRIMARY KEY (imported, entry, place))`,
  ],
  { key: ["imported", "entry"] },
);
/** The entries whose words were expunged, by which one read only after that is kept as expunged. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const GONE_ENTRY = table(
  "gone_entry",
  (t) => [
    sql`CREATE TABLE ${t} (imported TEXT NOT NULL, entry INTEGER NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, ground TEXT NOT NULL, reason TEXT NOT NULL, PRIMARY KEY (imported, entry))`,
  ],
  { key: ["imported", "entry"] },
);
/** The cases of which what the publisher says of itself was expunged, since when nothing a page says of it is kept with
 *  what is being brought in. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const GONE_SAID = table("gone_said", (t) => [sql`CREATE TABLE ${t} (imported TEXT PRIMARY KEY)`], {
  key: ["imported"],
});
/** The last reading of each docket, since when it goes unread, and when it is next read. */
export const DOCKET = table(
  "docket",
  (t) => [sql`CREATE TABLE ${t} (imported TEXT PRIMARY KEY, last TEXT, unread_since TEXT, due INTEGER)`],
  NEVER,
);

/** The entries whose words went while a litigation hold stood or could not be asked: a feed. */
export const ENTRY_UNDER_HOLD = table("entry_under_hold", (t) => [
  sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY, imported TEXT NOT NULL, entry INTEGER NOT NULL, ground TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, hold TEXT NOT NULL)`,
]);

// ---- what is under way, which never leaves ----

/** Each bringing in: the member it is done for (`member`), beside whose act it was; what for; the case and edition once
 *  told; the `step` it stands at; when that is next tried (`due`, `null` while it waits for a member), how often it was,
 *  and when anything last came. `listed` is 0 for the reading of a publisher's keys that a new check asked for. `turn` is the check
 *  it was handed to, by which it is told to be done. */
export const BRINGING = table(
  "bringing",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, bringing TEXT NOT NULL UNIQUE, by_actor TEXT NOT NULL, member TEXT NOT NULL, at TEXT NOT NULL, listed INTEGER NOT NULL, what TEXT NOT NULL, for_into TEXT, again INTEGER NOT NULL, for_edition TEXT, address TEXT, asked_case TEXT, asked_edition INTEGER, publisher TEXT, given_by TEXT, state TEXT NOT NULL, step TEXT NOT NULL, waits TEXT, due INTEGER, tries INTEGER NOT NULL, touched INTEGER NOT NULL, team TEXT, case_id TEXT, number INTEGER, manifest TEXT, page TEXT, keys TEXT, of_bytes INTEGER, edition TEXT, turn INTEGER, held TEXT, why TEXT, opening TEXT, held_sha TEXT, given_sha TEXT, fits TEXT)`,
    sql`CREATE INDEX ${t}_by_state ON ${t} (state, due)`,
  ],
  NEVER,
);
/** The files a bringing in has beside those of the case: what a member sent, and the archives fetched (`part` numbers
 *  one, whose `sha` is known before it comes and whose `upload` says how far it has, and `by_actor` is the member it was
 *  fetched for). `state` is `coming`, `whole` or `never`; `looked` says that the store was told what the file carries. */
export const GIVEN = table(
  "given",
  (t) => [
    sql`CREATE TABLE ${t} (bringing TEXT NOT NULL, file INTEGER NOT NULL, name TEXT, bytes INTEGER NOT NULL, pieces INTEGER NOT NULL, part INTEGER, state TEXT NOT NULL, sha TEXT, looked INTEGER NOT NULL, got TEXT, by_actor TEXT, upload TEXT, etag TEXT, PRIMARY KEY (bringing, file))`,
  ],
  NEVER,
);
export const GIVEN_PIECE = table(
  "given_piece",
  (t) => [
    sql`CREATE TABLE ${t} (bringing TEXT NOT NULL, file INTEGER NOT NULL, place INTEGER NOT NULL, sha TEXT NOT NULL, PRIMARY KEY (bringing, file, place))`,
  ],
  NEVER,
);
/** The case's own files as they come, by path; `held` is the digest of the bytes that came, and `by_actor` the member
 *  the bringing in was done for when they did. */
export const COMING = table(
  "coming",
  (t) => [
    sql`CREATE TABLE ${t} (bringing TEXT NOT NULL, n INTEGER NOT NULL, path TEXT NOT NULL, sha TEXT NOT NULL, bytes INTEGER NOT NULL, part INTEGER NOT NULL, listed INTEGER NOT NULL, held TEXT, held_bytes INTEGER, got TEXT, by_actor TEXT, cause TEXT, PRIMARY KEY (bringing, n), UNIQUE (bringing, path))`,
  ],
  NEVER,
);
/** How far each feed was read, and the last position each feed of this package's gave. */
export const REACHED = table(
  "reached",
  (t) => [sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value INTEGER NOT NULL)`],
  NEVER,
);
/** The secret positions are sealed under, which no answer tells. */
export const SECRET = table(
  "secret",
  (t) => [sql`CREATE TABLE ${t} (one INTEGER PRIMARY KEY, secret TEXT NOT NULL)`],
  NEVER,
);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  WATCH,
  WATCHER,
  ENTRY,
  ENTRY_SAYS,
  GONE_ENTRY,
  GONE_SAID,
  DOCKET,
  ENTRY_UNDER_HOLD,
  BRINGING,
  GIVEN,
  GIVEN_PIECE,
  COMING,
  REACHED,
  SECRET,
]);
