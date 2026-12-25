// Import's tables in the meaning scope. The edition itself and its files are `slice/import-keeping`'s. What belongs here
// to one edition has its id in the column `edition`, and goes with it. Every text a member or another team wrote stands in a table of
// texts, by what wrote it, so that it can be removed and what was done stays. A project's rows name it in the column a
// purge of the project clears by.
import { declareTable, type ExportClass, type Statement, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";

type Creating = Parameters<Parameters<typeof declareTable>[0]["migrations"][number]["statements"]>[0];
type More = {
  readonly key?: readonly string[];
  readonly bundle?: string;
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
      bundleColumn: more.bundle ?? null,
      migrations: [{ step: 1, statements: create }],
    }),
    `the table ${name}`,
  );
const OF_EDITION = { key: ["edition"] } as const;
const NEVER = { exportClass: "never" } as const;

/** How often what an act judging an edition must have seen of it changed: by this it is told that it moved since. */
// canon:343836 — A write over a stale base is never silently applied
export const REV = table(
  "rev",
  (t) => [sql`CREATE TABLE ${t} (edition TEXT PRIMARY KEY, rev INTEGER NOT NULL)`],
  OF_EDITION,
);

// ---- members' acts ----

/** Every text written on an edition or a case, by the act that wrote it and what it is there. `home` is the edition's
 *  id. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const WORDS = table(
  "words",
  (t) => [
    sql`CREATE TABLE ${t} (home TEXT NOT NULL, act TEXT NOT NULL, kind TEXT NOT NULL, words TEXT NOT NULL, PRIMARY KEY (home, act, kind))`,
  ],
  { key: ["home", "act"] },
);
/** The acts whose words were expunged. */
export const GONE_WORDS = table(
  "gone_words",
  (t) => [
    sql`CREATE TABLE ${t} (home TEXT NOT NULL, act TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, ground TEXT NOT NULL, PRIMARY KEY (home, act))`,
  ],
  { key: ["home", "act"] },
);
/** The findings accepted, a row for each act that accepted one. `gaps` are the names of those stated for it, `kept` the
 *  acts that kept it, and `settled` the last move of the publisher's that an act on it has taken in. */
// canon:hb48e3 — A team accepts finding by finding or the whole case in one act, and never a finding that did not recreate
export const ACCEPTED = table(
  "accepted",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, edition TEXT NOT NULL, act TEXT NOT NULL, finding TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, credit TEXT NOT NULL, gaps TEXT NOT NULL, kept TEXT NOT NULL, settled INTEGER NOT NULL, stands_since TEXT NOT NULL, suspended TEXT, withdrawn TEXT, withdrawn_by TEXT, withdrawn_at TEXT)`,
    sql`CREATE INDEX ${t}_by_finding ON ${t} (edition, finding, n)`,
    sql`CREATE INDEX ${t}_by_act ON ${t} (act)`,
  ],
  OF_EDITION,
);
/** What an act stated of each gap: which statement of the act's, by its place, and what the gap was. */
export const STATED = table(
  "stated",
  (t) => [
    sql`CREATE TABLE ${t} (edition TEXT NOT NULL, act TEXT NOT NULL, gap TEXT NOT NULL, place INTEGER NOT NULL, said TEXT NOT NULL, PRIMARY KEY (edition, act, gap))`,
  ],
  OF_EDITION,
);
/** The acts by which acceptances were kept. */
export const KEPT = table(
  "kept",
  (t) => [
    sql`CREATE TABLE ${t} (act TEXT PRIMARY KEY, edition TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL)`,
  ],
  OF_EDITION,
);
export const FLAG = table(
  "flag",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, flag TEXT NOT NULL UNIQUE, edition TEXT NOT NULL, finding TEXT, by_actor TEXT NOT NULL, at TEXT NOT NULL, cleared_by TEXT, cleared_at TEXT)`,
    sql`CREATE INDEX ${t}_by_edition ON ${t} (edition, n)`,
  ],
  OF_EDITION,
);
/** What was done to each case, in order. `act` names the words written with it, `flag` the flag it is of, by which it is
 *  seen, and `move` what the publisher did. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export const DONE = table(
  "done",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, imported TEXT NOT NULL, edition TEXT, number INTEGER, did TEXT NOT NULL, by_actor TEXT, at TEXT NOT NULL, said TEXT, act TEXT, flag TEXT, move INTEGER)`,
    sql`CREATE INDEX ${t}_by_imported ON ${t} (imported, n)`,
  ],
  { key: ["imported", "edition"] },
);

/** Statements applied to legs of imported findings, by the team or a project, and who took one off. */
// canon:e0bzrd — A bias statement applied to a leg or conclusion is recorded with it
export const APPLIED = table(
  "applied",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, application TEXT NOT NULL UNIQUE, edition TEXT NOT NULL, project TEXT, finding TEXT NOT NULL, leg INTEGER NOT NULL, of_lens TEXT NOT NULL, statement TEXT NOT NULL, effect TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, off_by TEXT, off_at TEXT, gone TEXT)`,
    sql`CREATE INDEX ${t}_by_edition ON ${t} (edition, project)`,
  ],
  { key: ["edition"], bundle: "project" },
);
/** Why each was applied (`on`), and taken off (`off`), and why those words were expunged (`expunged`). */
export const APPLIED_WORDS = table(
  "applied_words",
  (t) => [
    sql`CREATE TABLE ${t} (application TEXT NOT NULL, kind TEXT NOT NULL, edition TEXT NOT NULL, project TEXT, words TEXT NOT NULL, PRIMARY KEY (application, kind))`,
  ],
  { key: ["application", "edition", "kind"], bundle: "project" },
);
/** The projects declared a redoing of an edition's work, and the questions paired with its findings. */
// canon:qgyxh3 — Rerun
export const RERUN = table(
  "rerun",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, rerun TEXT NOT NULL UNIQUE, project TEXT NOT NULL, imported TEXT NOT NULL, edition TEXT NOT NULL, number INTEGER NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, ended TEXT)`,
    sql`CREATE INDEX ${t}_by_project ON ${t} (project, n)`,
  ],
  { bundle: "project" },
);
export const PAIRED = table(
  "paired",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, rerun TEXT NOT NULL, project TEXT NOT NULL, finding TEXT NOT NULL, question TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, UNIQUE (rerun, finding, question))`,
  ],
  { bundle: "project" },
);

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
    sql`CREATE TABLE ${t} (imported TEXT NOT NULL, entry INTEGER NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, ground TEXT NOT NULL, PRIMARY KEY (imported, entry))`,
  ],
  { key: ["imported", "entry"] },
);
/** The last reading of each docket, since when it goes unread, and when it is next read. */
export const DOCKET = table(
  "docket",
  (t) => [sql`CREATE TABLE ${t} (imported TEXT PRIMARY KEY, last TEXT, unread_since TEXT, due INTEGER)`],
  NEVER,
);

// ---- the feeds ----

/** What happened to an edition that work resting on it must hear of. */
export const CHANGE = table(
  "change",
  (t) => [
    sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY, imported TEXT NOT NULL, edition TEXT NOT NULL, number INTEGER NOT NULL, at TEXT NOT NULL, happened TEXT NOT NULL, findings TEXT, move INTEGER)`,
  ],
  { key: ["imported"] },
);
/** What was expunged while a litigation hold stood or could not be asked. */
export const UNDER_HOLD = table("under_hold", (t) => [
  sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY, imported TEXT NOT NULL, number INTEGER, ground TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, hold TEXT NOT NULL)`,
]);
/** Likewise the entries of a docket, and the applications, whose words went so. */
export const ENTRY_UNDER_HOLD = table("entry_under_hold", (t) => [
  sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY, imported TEXT NOT NULL, entry INTEGER NOT NULL, ground TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, hold TEXT NOT NULL)`,
]);
export const APPLIED_UNDER_HOLD = table(
  "applied_under_hold",
  (t) => [
    sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY, application TEXT NOT NULL, project TEXT, ground TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, hold TEXT NOT NULL)`,
  ],
  { bundle: "project" },
);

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

/** The tables whose rows are one edition's and go with it, each by its column `edition`. */
export const OF_ONE: readonly TableDeclaration[] = Object.freeze([
  REV,
  ACCEPTED,
  STATED,
  KEPT,
  FLAG,
  APPLIED,
  APPLIED_WORDS,
]);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  ...OF_ONE,
  WORDS,
  GONE_WORDS,
  DONE,
  RERUN,
  PAIRED,
  WATCH,
  WATCHER,
  ENTRY,
  ENTRY_SAYS,
  GONE_ENTRY,
  DOCKET,
  CHANGE,
  UNDER_HOLD,
  ENTRY_UNDER_HOLD,
  APPLIED_UNDER_HOLD,
  BRINGING,
  GIVEN,
  GIVEN_PIECE,
  COMING,
  REACHED,
  SECRET,
]);
