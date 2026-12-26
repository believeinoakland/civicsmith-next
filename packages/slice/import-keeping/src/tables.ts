// What is held of imported cases, in the meaning scope. What belongs to one edition has its id in the column `edition`,
// and goes with it. The words of a publisher stand apart from what it did, so that they can be removed and what was done
// stays.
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
 *  a member gave for it, and `act` the act it came by, begun at `known_at`, when it was published already; `asked` is
 *  the turn of the last asking for a check of it, which outlives each check; `filing` is where the filing of its
 *  documents stands: `held_back`, `waits` or `done`, in the name of `filed_by`; and `filed_act` is 1 once a member's own
 *  act has its documents filed, whether or not it is shown to be its team's. */
export const EDITION = table(
  "edition",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, edition TEXT NOT NULL UNIQUE, imported TEXT NOT NULL, number INTEGER NOT NULL, document TEXT NOT NULL, manifest TEXT NOT NULL, title TEXT NOT NULL, display_name TEXT, address TEXT NOT NULL, bar TEXT, previous TEXT, signer TEXT, by_actor TEXT NOT NULL, at TEXT NOT NULL, came_from TEXT, act TEXT NOT NULL, known_at TEXT NOT NULL, asked INTEGER NOT NULL, filing TEXT NOT NULL, filed_by TEXT NOT NULL, filed_act INTEGER NOT NULL DEFAULT 0, UNIQUE (imported, number))`,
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
 *  they were served from, `null` for one a member gave; `act` the act each came by, and `by_actor` the member it
 *  was done for when it came. `document` is the team's own document whose bytes a member gave for it. */
// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
export const HELD = table(
  "held",
  (t) => [
    sql`CREATE TABLE ${t} (edition TEXT NOT NULL, path TEXT NOT NULL, sha TEXT NOT NULL, bytes INTEGER NOT NULL, crc INTEGER NOT NULL, got TEXT, listed INTEGER NOT NULL, act TEXT NOT NULL, by_actor TEXT NOT NULL, document TEXT, PRIMARY KEY (edition, path))`,
    sql`CREATE INDEX ${t}_by_sha ON ${t} (sha)`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
  ],
  { key: ["edition", "path"] },
);
/** The findings of the chain, in the case's order: how many legs each has; the findings its legs rest on, by key; its
 *  legs on editions this team published; and what it and those beneath it rest on, by the places of `MATERIAL`. */
export const FINDING = table(
  "finding",
  (t) => [
    sql`CREATE TABLE ${t} (edition TEXT NOT NULL, n INTEGER NOT NULL, finding TEXT NOT NULL, key TEXT NOT NULL, role TEXT NOT NULL, claim TEXT NOT NULL, published TEXT, legs INTEGER NOT NULL, beneath TEXT NOT NULL, ours TEXT NOT NULL, rests TEXT NOT NULL, PRIMARY KEY (edition, n), UNIQUE (edition, finding))`,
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
 *  it as; and `removed`, once the edition lost a file of it to an expunging, or was brought in without: when, on what
 *  ground and, where that was here, by whom. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const MATERIAL = table(
  "material",
  (t) => [
    sql`CREATE TABLE ${t} (edition TEXT NOT NULL, n INTEGER NOT NULL, sha TEXT NOT NULL, title TEXT, letter TEXT, path TEXT, text_path TEXT, document TEXT, removed TEXT, PRIMARY KEY (edition, n))`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
    sql`CREATE INDEX ${t}_by_sha ON ${t} (sha)`,
  ],
  OF_EDITION,
);
/** The digests by which the files of each document filed from a case are known: the document itself (`own` is 1), and
 *  whatever else holds a copy or a text of it. They outlast the edition, so that what is expunged where it is filed is
 *  known here still. */
export const FILED = table(
  "filed",
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, sha TEXT NOT NULL, own INTEGER NOT NULL, PRIMARY KEY (document, sha))`,
    sql`CREATE INDEX ${t}_by_sha ON ${t} (sha)`,
  ],
  { key: ["document"] },
);
/** The digests of what was expunged, here (`here` is 1) or where it was filed, by which no edition brings it in again. One
 *  leaves when a member gives the file all the same. `n` orders them, a later one the greater, and is not given again. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const GONE_FILE = table(
  "gone_file",
  (t) => [
    sql`CREATE TABLE ${t} (sha TEXT PRIMARY KEY, n INTEGER NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, ground TEXT NOT NULL, here INTEGER NOT NULL)`,
    sql`CREATE UNIQUE INDEX ${t}_by_n ON ${t} (n)`,
  ],
  { key: ["sha"] },
);

// ---- what checking it came to ----

/** The last check of each edition that ended. `run` counts them, and `turn` is the last asking it answers. */
export const CHECKED = table(
  "checked",
  (t) => [
    sql`CREATE TABLE ${t} (edition TEXT PRIMARY KEY, run INTEGER NOT NULL, turn INTEGER NOT NULL, at TEXT NOT NULL, checker TEXT NOT NULL, not_judged TEXT NOT NULL, keys TEXT NOT NULL, shown TEXT NOT NULL)`,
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

// ---- what a publisher's pages said ----

/** The publisher's keys as read for a case: the last page that was the named team's own (`own` is 1), and, where the page
 *  read last was not, that one beside it. `team` is whose page it said it was, `null` where it did not say. */
export const KEYS = table(
  "keys",
  (t) => [
    sql`CREATE TABLE ${t} (imported TEXT NOT NULL, own INTEGER NOT NULL, address TEXT NOT NULL, given_by TEXT NOT NULL, read_at TEXT NOT NULL, team TEXT, keys TEXT NOT NULL, PRIMARY KEY (imported, own))`,
  ],
  { key: ["imported"] },
);
/** What the publisher says of itself and its stake in the case's matter, each as it said it, or who expunged that and
 *  when. `stake_at` is when a page that gives the stake was read, `null` where none was. */
export const SAYS = table(
  "says",
  (t) => [
    sql`CREATE TABLE ${t} (imported TEXT PRIMARY KEY, identity TEXT NOT NULL, stake TEXT NOT NULL, address TEXT NOT NULL, read_at TEXT NOT NULL, stake_at TEXT)`,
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
/** What a publisher did that reaches editions: a new one, a withdrawal, or the deletion of one document (`material`), of
 *  the editions from `first` to `number`, by an entry or a text that `signed_by` signed. `gone` says who expunged its
 *  words, on what ground and when. */
// canon:4k6wt1 — If the source withdraws or revises, the acceptance is raised for re-evaluation
export const MOVE = table(
  "move",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, imported TEXT NOT NULL, happened TEXT NOT NULL, first INTEGER NOT NULL, number INTEGER NOT NULL, through INTEGER NOT NULL, entry INTEGER, signed_by TEXT NOT NULL, seen_at TEXT NOT NULL, taken_back INTEGER, verified_by TEXT NOT NULL, material TEXT, ground TEXT, gone TEXT)`,
    sql`CREATE INDEX ${t}_by_imported ON ${t} (imported, n)`,
  ],
  { key: ["imported"] },
);
/** What each move says: what changed in a new edition, or why; and the entry that says it, `null` for a signed text. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const MOVE_WORDS = table(
  "move_words",
  (t) => [
    sql`CREATE TABLE ${t} (move INTEGER PRIMARY KEY, imported TEXT NOT NULL, entry INTEGER, words TEXT NOT NULL)`,
  ],
  { key: ["move", "imported"] },
);
/** The entries whose words were expunged, whether or not the entry was read here, so that none of them is kept again. */
export const UNSAID_ENTRY = table(
  "unsaid_entry",
  (t) => [
    sql`CREATE TABLE ${t} (imported TEXT NOT NULL, entry INTEGER NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, ground TEXT NOT NULL, PRIMARY KEY (imported, entry))`,
  ],
  { key: ["imported", "entry"] },
);
/** Of which cases the publisher's pages were read, which nobody signed: when the last was that gave the list of its
 *  editions, and the last page of a docket read whole; and what of the case they last said may be missing at the
 *  publisher's, and when. */
export const PAGES = table(
  "pages",
  (t) => [
    sql`CREATE TABLE ${t} (imported TEXT PRIMARY KEY, listed_at TEXT, last_whole TEXT, later_missing TEXT, missing_at TEXT)`,
  ],
  NEVER,
);
/** The editions those pages last listed, each by the digest of its signed text. */
export const LISTED = table(
  "listed",
  (t) => [
    sql`CREATE TABLE ${t} (imported TEXT NOT NULL, edition INTEGER NOT NULL, document TEXT NOT NULL, PRIMARY KEY (imported, edition))`,
  ],
  NEVER,
);
/** What each is stamped with there: its withdrawal (`material` is empty), or the deletion of a document, by an entry. */
export const LISTED_STAMP = table(
  "listed_stamp",
  (t) => [
    sql`CREATE TABLE ${t} (imported TEXT NOT NULL, edition INTEGER NOT NULL, entry INTEGER NOT NULL, material TEXT NOT NULL, ground TEXT, PRIMARY KEY (imported, edition, entry, material))`,
  ],
  NEVER,
);
/** The reason those pages give of an entry they stamp an edition with. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const LISTED_REASON = table(
  "listed_reason",
  (t) => [
    sql`CREATE TABLE ${t} (imported TEXT NOT NULL, entry INTEGER NOT NULL, words TEXT NOT NULL, PRIMARY KEY (imported, entry))`,
  ],
  { key: ["imported", "entry"], ...NEVER },
);

// ---- what serves this copy alone, which never leaves ----

/** The editions a check is due of, first or again. One that was asked for a check since its last ended is due, though
 *  nothing here says so. */
export const CHECKING = table(
  "checking",
  (t) => [
    sql`CREATE TABLE ${t} (edition TEXT PRIMARY KEY, since INTEGER NOT NULL, tries INTEGER NOT NULL, due INTEGER NOT NULL)`,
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
/** The marks of acts on files put. `after` is the last digest expunged (`GONE_FILE`) when the file was begun to be put;
 *  `held` is 1 once it is whole, and `bytes` and `crc` are of what was put so far, `crc` being `null`
 *  where its start is not known. Until it is kept, `until` says how
 *  long nothing removes it; then it is `null`. `holds` names what the file is known to carry (`CARRIED`), `null` while
 *  nobody looked. `gone` is 1 once a document it holds was expunged: it keeps the file no more, and stands to tell the
 *  act so. */
export const MARK = table(
  "mark",
  (t) => [
    sql`CREATE TABLE ${t} (act TEXT NOT NULL, sha TEXT NOT NULL, after INTEGER NOT NULL, until INTEGER, held INTEGER NOT NULL, bytes INTEGER NOT NULL, crc INTEGER, holds TEXT, gone INTEGER NOT NULL, PRIMARY KEY (act, sha))`,
    sql`CREATE INDEX ${t}_by_sha ON ${t} (sha)`,
    sql`CREATE INDEX ${t}_by_holds ON ${t} (holds)`,
    sql`CREATE INDEX ${t}_by_until ON ${t} (until)`,
  ],
  NEVER,
);
/** The digests by which documents that a file carries are known. The pieces of one archive all carry the same, which
 *  stands once, under a name made from the digests. */
export const CARRIED = table(
  "carried",
  (t) => [
    sql`CREATE TABLE ${t} (holds TEXT NOT NULL, digest TEXT NOT NULL, PRIMARY KEY (holds, digest))`,
    sql`CREATE INDEX ${t}_by_digest ON ${t} (digest)`,
  ],
  NEVER,
);
/** Files that may be named by nothing any longer. `going` is when their removal began. */
export const DROP = table(
  "drop_file",
  (t) => [sql`CREATE TABLE ${t} (sha TEXT PRIMARY KEY, going INTEGER, due INTEGER NOT NULL)`],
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
    sql`CREATE TABLE ${t} (document TEXT PRIMARY KEY, ground TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, due INTEGER NOT NULL)`,
  ],
  NEVER,
);
/** How far withholding's feed was read, and the order last given to a digest expunged. */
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
  MOVE,
  MOVE_WORDS,
  UNSAID_ENTRY,
  PAGES,
  LISTED,
  LISTED_STAMP,
  LISTED_REASON,
  CHECKING,
  PROGRESS,
  MARK,
  CARRIED,
  DROP,
  FILING,
  GONE,
  REACHED,
  SECRET,
]);
