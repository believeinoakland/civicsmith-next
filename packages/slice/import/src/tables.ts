// Import's tables in the meaning scope. What belongs to one edition has its id in the column `edition`, and goes with
// it. Every text a member or another team wrote stands in a table of texts, by what wrote it, so that it can be removed
// and what was done stays. A project's rows name it in the column a purge of the project clears by.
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

// ---- the cases and their editions ----

/** Each imported case, in the order first brought in: whose it says it is, and that team's id of it. */
export const IMPORTED = table(
  "imported",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, imported TEXT NOT NULL UNIQUE, team TEXT NOT NULL, case_id TEXT NOT NULL, latest INTEGER NOT NULL)`,
    sql`CREATE INDEX ${t}_by_case ON ${t} (team, case_id)`,
    sql`CREATE UNIQUE INDEX ${t}_by_latest ON ${t} (latest)`,
  ],
  { key: ["imported"] },
);
/** Each edition held. `signer` is the key by which its signature holds, `null` where it doesn't; `came_from` the address
 *  a member gave for it, and `bringing` the act it came by, begun at `known_at`, when it was published already; `rev`
 *  counts what changed on it that an act judging it must have seen; `filing` is where the filing of its documents
 *  stands: `held_back`, `waits` or `done`, in the name of `filed_by`; and `filed_act` is 1 once a member's own act has
 *  its documents filed, whether or not it is shown to be its team's. */
export const EDITION = table(
  "edition",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, edition TEXT NOT NULL UNIQUE, imported TEXT NOT NULL, number INTEGER NOT NULL, document TEXT NOT NULL, manifest TEXT NOT NULL, title TEXT NOT NULL, display_name TEXT, address TEXT NOT NULL, bar TEXT, previous TEXT, signer TEXT, by_actor TEXT NOT NULL, at TEXT NOT NULL, came_from TEXT, bringing TEXT NOT NULL, known_at TEXT NOT NULL, rev INTEGER NOT NULL, filing TEXT NOT NULL, filed_by TEXT NOT NULL, filed_act INTEGER NOT NULL DEFAULT 0, UNIQUE (imported, number))`,
  ],
  { key: ["edition", "imported"] },
);
/** What is left of an edition expunged. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const GONE_EDITION = table(
  "gone_edition",
  (t) => [
    sql`CREATE TABLE ${t} (edition TEXT PRIMARY KEY, imported TEXT NOT NULL, number INTEGER NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, ground TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_imported ON ${t} (imported)`,
  ],
  OF_EDITION,
);
/** The long texts of an edition, cut to what a row holds: its lens; what its calculations state; and what the checker
 *  answered of each finding and calculation. */
export const PIECE = table(
  "piece",
  (t) => [
    sql`CREATE TABLE ${t} (edition TEXT NOT NULL, of_what TEXT NOT NULL, place INTEGER NOT NULL, words TEXT NOT NULL, PRIMARY KEY (edition, of_what, place))`,
  ],
  OF_EDITION,
);
/** The files the case lists, and why one is not here. */
export const FILE = table(
  "file",
  (t) => [
    sql`CREATE TABLE ${t} (edition TEXT NOT NULL, n INTEGER NOT NULL, path TEXT NOT NULL, sha TEXT NOT NULL, bytes INTEGER NOT NULL, part INTEGER NOT NULL, cause TEXT, PRIMARY KEY (edition, n), UNIQUE (edition, path))`,
  ],
  OF_EDITION,
);
/** The files held, by their path in the case, or by their digest for the original of something the case does not carry.
 *  `sha` and `crc` are of the bytes held, which are not the listed ones where they came altered. `got` is the address
 *  they were served from, `null` for one a member gave; `bringing` the act each came by, and `by_actor` the member it
 *  was done for when it came. */
// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
export const HELD = table(
  "held",
  (t) => [
    sql`CREATE TABLE ${t} (edition TEXT NOT NULL, path TEXT NOT NULL, sha TEXT NOT NULL, bytes INTEGER NOT NULL, crc INTEGER NOT NULL, got TEXT, listed INTEGER NOT NULL, bringing TEXT NOT NULL, by_actor TEXT NOT NULL, PRIMARY KEY (edition, path))`,
    sql`CREATE INDEX ${t}_by_sha ON ${t} (sha)`,
  ],
  { key: ["edition", "path"] },
);

/** The findings of the chain, in the case's order: how many legs each has; the findings its legs rest on, by key; and
 *  its legs on editions this team published. */
export const FINDING = table(
  "finding",
  (t) => [
    sql`CREATE TABLE ${t} (edition TEXT NOT NULL, n INTEGER NOT NULL, finding TEXT NOT NULL, key TEXT NOT NULL, role TEXT NOT NULL, claim TEXT NOT NULL, published TEXT, legs INTEGER NOT NULL, beneath TEXT NOT NULL, ours TEXT NOT NULL, PRIMARY KEY (edition, n), UNIQUE (edition, finding))`,
  ],
  OF_EDITION,
);
export const CALCULATION = table(
  "calculation",
  (t) => [
    sql`CREATE TABLE ${t} (edition TEXT NOT NULL, n INTEGER NOT NULL, calculation TEXT NOT NULL, PRIMARY KEY (edition, n))`,
  ],
  OF_EDITION,
);
/** What the case rests on: the path its file is carried at, `null` where it carries none; the document this team keeps
 *  it as; and `removed`, 1 where a member gave the original of what the case only names and it was expunged since. */
export const MATERIAL = table(
  "material",
  (t) => [
    sql`CREATE TABLE ${t} (edition TEXT NOT NULL, n INTEGER NOT NULL, sha TEXT NOT NULL, title TEXT, letter TEXT, path TEXT, text_path TEXT, document TEXT, removed INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (edition, n))`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
    sql`CREATE INDEX ${t}_by_sha ON ${t} (sha)`,
  ],
  OF_EDITION,
);

/** The digests by which the files of each document filed from a case are known: the document itself, the file it was
 *  filed from, and its text. They outlast the edition, so that what is expunged where it is filed is known here still. */
export const FILED = table(
  "filed",
  (t) => [sql`CREATE TABLE ${t} (document TEXT NOT NULL, sha TEXT NOT NULL, PRIMARY KEY (document, sha))`],
  { key: ["document"] },
);
/** The digests of what was expunged where it was filed, by which no other edition brings it in again. One leaves when a
 *  member gives the file all the same. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const GONE_FILE = table(
  "gone_file",
  (t) => [
    sql`CREATE TABLE ${t} (sha TEXT PRIMARY KEY, by_actor TEXT NOT NULL, at TEXT NOT NULL, ground TEXT NOT NULL)`,
  ],
  { key: ["sha"] },
);

// ---- what checking it came to ----

/** The last check of each edition that ended. `run` tells it from the ones before. */
export const CHECKED = table(
  "checked",
  (t) => [
    sql`CREATE TABLE ${t} (edition TEXT PRIMARY KEY, run INTEGER NOT NULL, at TEXT NOT NULL, checker TEXT NOT NULL, not_judged TEXT NOT NULL, keys TEXT NOT NULL, shown TEXT NOT NULL)`,
  ],
  OF_EDITION,
);
export const CHECK_ITEM = table(
  "check_item",
  (t) => [
    sql`CREATE TABLE ${t} (edition TEXT NOT NULL, list TEXT NOT NULL, n INTEGER NOT NULL, item TEXT NOT NULL, PRIMARY KEY (edition, list, n))`,
  ],
  OF_EDITION,
);
export const FINDING_CHECKED = table(
  "finding_checked",
  (t) => [
    sql`CREATE TABLE ${t} (edition TEXT NOT NULL, finding TEXT NOT NULL, result TEXT NOT NULL, PRIMARY KEY (edition, finding))`,
  ],
  OF_EDITION,
);
/** The gaps of an edition, each once, and the findings that have each, `since` the first check in a row that said so. */
// canon:hb48e3 — A team accepts finding by finding or the whole case in one act, and never a finding that did not recreate
export const GAP = table(
  "gap",
  (t) => [
    sql`CREATE TABLE ${t} (edition TEXT NOT NULL, n INTEGER NOT NULL, gap TEXT NOT NULL, said TEXT NOT NULL, PRIMARY KEY (edition, n))`,
  ],
  OF_EDITION,
);
export const FINDING_GAP = table(
  "finding_gap",
  (t) => [
    sql`CREATE TABLE ${t} (edition TEXT NOT NULL, finding TEXT NOT NULL, n INTEGER NOT NULL, since TEXT NOT NULL, PRIMARY KEY (edition, finding, n))`,
  ],
  OF_EDITION,
);

/** The publisher's keys as last read for a case, and whose page it was; `team` is `null` where the page did not say. */
export const KEYS = table(
  "keys",
  (t) => [
    sql`CREATE TABLE ${t} (imported TEXT PRIMARY KEY, address TEXT NOT NULL, given_by TEXT NOT NULL, read_at TEXT NOT NULL, team TEXT, keys TEXT NOT NULL)`,
  ],
  { key: ["imported"] },
);
/** What the publisher says of itself and its stake in the case's matter, each as it said it, or who expunged that and
 *  when. */
export const SAYS = table(
  "says",
  (t) => [
    sql`CREATE TABLE ${t} (imported TEXT PRIMARY KEY, identity TEXT NOT NULL, stake TEXT NOT NULL, address TEXT NOT NULL, read_at TEXT NOT NULL)`,
  ],
  { key: ["imported"] },
);
/** What a publisher said of itself that was expunged: each text by its digest, so that none of them is kept again. */
export const UNSAID = table(
  "unsaid",
  (t) => [
    sql`CREATE TABLE ${t} (imported TEXT NOT NULL, words TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, ground TEXT NOT NULL, PRIMARY KEY (imported, words))`,
  ],
  { key: ["imported"] },
);

// ---- members' acts ----

/** Every text written on an edition or a case, by the act that wrote it and what it is there. `home` is the edition's
 *  id, or the case's for what its publisher said beside its editions. */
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
/** Why each was applied (`on`), and taken off (`off`). */
export const APPLIED_WORDS = table(
  "applied_words",
  (t) => [
    sql`CREATE TABLE ${t} (application TEXT NOT NULL, kind TEXT NOT NULL, edition TEXT NOT NULL, project TEXT, words TEXT NOT NULL, PRIMARY KEY (application, kind))`,
  ],
  { key: ["application", "edition"], bundle: "project" },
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
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, imported TEXT NOT NULL, entry INTEGER NOT NULL, sha TEXT NOT NULL, day TEXT NOT NULL, kind TEXT NOT NULL, seen_at TEXT NOT NULL, at_first INTEGER NOT NULL, taken_back INTEGER, signed_by TEXT NOT NULL, key TEXT NOT NULL, state TEXT NOT NULL, why TEXT, withheld TEXT, gone TEXT, UNIQUE (imported, entry, sha))`,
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
/** What a publisher did that reaches editions: a new one, a withdrawal or a deletion, of the editions from `first` to
 *  `number`, by an entry or a text that `signed_by` signed. Its words stand in `WORDS` under the case, by `move:` and
 *  `n`. */
// canon:4k6wt1 — If the source withdraws or revises, the acceptance is raised for re-evaluation
export const MOVE = table(
  "move",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, imported TEXT NOT NULL, happened TEXT NOT NULL, first INTEGER NOT NULL, number INTEGER NOT NULL, through INTEGER NOT NULL, entry INTEGER, signed_by TEXT NOT NULL, key TEXT NOT NULL, seen_at TEXT NOT NULL, taken_back INTEGER, verified_by TEXT NOT NULL, ground TEXT)`,
    sql`CREATE INDEX ${t}_by_imported ON ${t} (imported, n)`,
  ],
  { key: ["imported"] },
);
/** Where each docket was read to, and what its publisher lists. */
export const DOCKET = table(
  "docket",
  (t) => [
    sql`CREATE TABLE ${t} (imported TEXT PRIMARY KEY, last TEXT, last_whole TEXT, unread_since TEXT, due INTEGER, lists TEXT)`,
  ],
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

// ---- what is under way, which never leaves ----

/** Each bringing in: the member it is done for (`member`), beside whose act it was; what for; the case and edition once
 *  told; the `step` it stands at; when that is next tried (`due`, `null` while it waits for a member), how often it was,
 *  and when anything last came. `listed` is 0 for the reading of a publisher's keys that a new check asked for. */
export const BRINGING = table(
  "bringing",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, bringing TEXT NOT NULL UNIQUE, by_actor TEXT NOT NULL, member TEXT NOT NULL, at TEXT NOT NULL, listed INTEGER NOT NULL, what TEXT NOT NULL, for_into TEXT, again INTEGER NOT NULL, for_edition TEXT, address TEXT, asked_case TEXT, asked_edition INTEGER, publisher TEXT, given_by TEXT, state TEXT NOT NULL, step TEXT NOT NULL, waits TEXT, due INTEGER, tries INTEGER NOT NULL, touched INTEGER NOT NULL, team TEXT, case_id TEXT, number INTEGER, manifest TEXT, page TEXT, keys TEXT, of_bytes INTEGER, edition TEXT, held TEXT, why TEXT, opening TEXT, held_sha TEXT, given_sha TEXT, fits TEXT)`,
    sql`CREATE INDEX ${t}_by_state ON ${t} (state, due)`,
  ],
  NEVER,
);
/** The files a bringing in has beside those of the case: what a member sent, and the archives fetched (`part` numbers
 *  one, whose `sha` is known before it comes and whose `upload` says how far it has, and `by_actor` is the member it was
 *  fetched for). `state` is `coming`, `whole` or `never`. */
export const GIVEN = table(
  "given",
  (t) => [
    sql`CREATE TABLE ${t} (bringing TEXT NOT NULL, file INTEGER NOT NULL, name TEXT, bytes INTEGER NOT NULL, pieces INTEGER NOT NULL, part INTEGER, state TEXT NOT NULL, sha TEXT, got TEXT, by_actor TEXT, upload TEXT, etag TEXT, PRIMARY KEY (bringing, file))`,
  ],
  NEVER,
);
export const GIVEN_PIECE = table(
  "given_piece",
  (t) => [
    sql`CREATE TABLE ${t} (bringing TEXT NOT NULL, file INTEGER NOT NULL, place INTEGER NOT NULL, sha TEXT NOT NULL, PRIMARY KEY (bringing, file, place))`,
    sql`CREATE INDEX ${t}_by_sha ON ${t} (sha)`,
  ],
  NEVER,
);
/** The case's own files as they come, by path; `held` is the digest of the bytes that came, and `by_actor` the member
 *  the bringing in was done for when they did. */
export const COMING = table(
  "coming",
  (t) => [
    sql`CREATE TABLE ${t} (bringing TEXT NOT NULL, n INTEGER NOT NULL, path TEXT NOT NULL, sha TEXT NOT NULL, bytes INTEGER NOT NULL, part INTEGER NOT NULL, listed INTEGER NOT NULL, held TEXT, held_bytes INTEGER, crc INTEGER, got TEXT, by_actor TEXT, cause TEXT, PRIMARY KEY (bringing, n), UNIQUE (bringing, path))`,
    sql`CREATE INDEX ${t}_by_held ON ${t} (held)`,
  ],
  NEVER,
);
/** The editions to be checked, first or again. `asked` counts the askings, so that a check of what stood before one is
 *  not taken for a check of what stands since. */
export const CHECKING = table(
  "checking",
  (t) => [
    sql`CREATE TABLE ${t} (edition TEXT PRIMARY KEY, since INTEGER NOT NULL, asked INTEGER NOT NULL, tries INTEGER NOT NULL, due INTEGER NOT NULL, bringing TEXT)`,
  ],
  NEVER,
);
export const PROGRESS = table(
  "progress",
  (t) => [
    sql`CREATE TABLE ${t} (edition TEXT NOT NULL, place INTEGER NOT NULL, words TEXT NOT NULL, PRIMARY KEY (edition, place))`,
  ],
  NEVER,
);
/** Files that may be named by nothing any longer. `going` is when their removal began. */
export const DROP = table(
  "drop_file",
  (t) => [sql`CREATE TABLE ${t} (sha TEXT PRIMARY KEY, going INTEGER, due INTEGER NOT NULL)`],
  NEVER,
);
/** Files being put, which nothing names yet, and until when that is waited for. */
export const PUTTING = table(
  "putting",
  (t) => [sql`CREATE TABLE ${t} (sha TEXT PRIMARY KEY, until INTEGER NOT NULL)`],
  NEVER,
);
/** How often filing one document was tried, and when it is tried next. */
export const FILING = table(
  "filing",
  (t) => [
    sql`CREATE TABLE ${t} (edition TEXT NOT NULL, n INTEGER NOT NULL, tries INTEGER NOT NULL, due INTEGER NOT NULL, cause TEXT, PRIMARY KEY (edition, n))`,
  ],
  NEVER,
);
/** Documents expunged elsewhere of which something may be left here. */
export const GONE = table(
  "gone",
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT PRIMARY KEY, ground TEXT NOT NULL, by_actor TEXT NOT NULL, due INTEGER NOT NULL)`,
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
  EDITION,
  PIECE,
  FILE,
  HELD,
  FINDING,
  CALCULATION,
  MATERIAL,
  CHECKED,
  CHECK_ITEM,
  FINDING_CHECKED,
  GAP,
  FINDING_GAP,
  ACCEPTED,
  STATED,
  KEPT,
  FLAG,
  APPLIED,
  APPLIED_WORDS,
]);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  IMPORTED,
  GONE_EDITION,
  ...OF_ONE,
  FILED,
  GONE_FILE,
  KEYS,
  SAYS,
  UNSAID,
  WORDS,
  GONE_WORDS,
  DONE,
  RERUN,
  PAIRED,
  WATCH,
  WATCHER,
  ENTRY,
  ENTRY_SAYS,
  MOVE,
  DOCKET,
  CHANGE,
  UNDER_HOLD,
  BRINGING,
  GIVEN,
  GIVEN_PIECE,
  COMING,
  CHECKING,
  PROGRESS,
  DROP,
  PUTTING,
  FILING,
  GONE,
  REACHED,
  SECRET,
]);
