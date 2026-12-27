// The package's tables. What they mean together, and which one answers what, is in the head of `state.ts`. No statement
// applies a call's sight, so every read does. Each names the document its rows go with in a purge and an expunging.
import { declareTable, type Statement, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./values.ts";

type Creating = Parameters<Parameters<typeof declareTable>[0]["migrations"][number]["statements"]>[0];
const table = (
  name: string,
  create: (table: Creating) => readonly Statement[],
  more: Partial<Parameters<typeof declareTable>[0]> = {},
  ...later: readonly ((table: Creating) => readonly Statement[])[]
): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "mutable",
      key: [],
      purge: "clear",
      exportClass: "exported",
      bundleColumn: "document",
      migrations: [create, ...later].map((statements, at) => ({ step: at + 1, statements })),
      ...more,
    }),
    `the table ${name}`,
  );

/** Every document: its file and size, `null` for a source cited, with why it couldn't be captured; who brought it in,
 *  as the register of its homes has it; since when it has been out of use, as last told here, `null` while it is in use;
 *  how its source stands; its content's hash; whether a part of its page came over an unprotected connection; and whether
 *  it was ever limited here, by which the limited ones are found without asking the record of every document: whether
 *  one is limited now is the record's to say.
 *
 *  Of its source, `source_at` is the last call that told how it stands and `source_since` the first. `source_served` is
 *  the version that the last call named by which it stands as modified: a digest of the version's id and never the id,
 *  since that version may be limited where this document is not, or be expunged. */
export const DOCUMENT = table(
  "document",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, document TEXT NOT NULL UNIQUE, capture TEXT, bytes INTEGER, uncaptured TEXT, brought_by TEXT, out_since TEXT, source_status TEXT, source_at TEXT, content_of TEXT, content_digest TEXT, part_unprotected INTEGER NOT NULL DEFAULT 0, ever_limited INTEGER NOT NULL)`,
    sql`CREATE INDEX ${t}_by_limited ON ${t} (n) WHERE ever_limited = 1`,
    sql`CREATE INDEX ${t}_by_capture ON ${t} (capture) WHERE capture IS NOT NULL`,
  ],
  {},
  (t) => [
    sql`ALTER TABLE ${t} ADD COLUMN source_since TEXT`,
    sql`ALTER TABLE ${t} ADD COLUMN source_served TEXT`,
    sql`UPDATE ${t} SET source_since = source_at`,
  ],
);

/** Which changes and removals of a document's source were told, and by which packages, so that one that two of them find
 *  flags once. `told` is `removed`, or the digest of the version served instead, as `source_served` has it. `teller` is
 *  the name that a package gives itself, empty for one that gave none, and `found_at` when the source showed it.
 *  The versions go once the source is told to stand unchanged or to be gone, and the removal once it is told to serve
 *  anything: the same is then a change anew. `is_over` marks one told when it was over already, which says nothing of
 *  the same found later. */
// canon:j2vacr — A detected change or removal sets the source's status and flags everything that cites the document
export const SOURCE_TOLD = table("source_told", (t) => [
  sql`CREATE TABLE ${t} (document TEXT NOT NULL, told TEXT NOT NULL, teller TEXT NOT NULL, is_over INTEGER NOT NULL, found_at TEXT NOT NULL, PRIMARY KEY (document, told, teller, is_over))`,
]);

/** Every arrival of a document that is held, in the order they came. An arrival that is cut back is written anew under
 *  its own `n`, so that no longer address stays in the row.
 *
 *  - `at` is its instant, no two of one document's the same, and `receipt_at` that of the receipt that states it: its
 *    own (`own_receipt`), or the one that stated the same before. They are one instant but where two came in one
 *    millisecond. It is `null` for the team's own copy of a letter, brought in again, which no receipt states.
 *  - `caller` made the call; `by_actor` is the member behind it (`Arrived.by`).
 *  - `address` is as it was captured, and `normal` the form it is compared in, `null` for one that is no version of what
 *    the address serves. `served_at` is when the source served it, or an archive took it: `null` where the
 *    archive didn't say, and where no source served it here.
 *  - `letter` and `letter_by` are what a member or another team's edition put on it, or the letter that the document it
 *    was made from had then. Of a file cut from an archive, and of a page's part, `kept` has every way in on which its
 *    letter may rest (`Way`), as they were at the filing, as a change to that document made them, or as it was removed;
 *    they are read once that one is held no more. So it is with `from_copy`.
 *  - `depth` is in how many archives, one in another, the file lies by the chain of its own receipt, `null` without one.
 *    That chain stays as it was built, whatever becomes of an archive.
 *  - `page_at` is which arrival of its page a part came with. `said` is a digest of all that is
 *    stated of it, but any digest of the document it was made from; empty where it was cut back, and of one made from
 *    another before the second step, which joins no later arrival to it.
 *  - `public` says that it was fetched, or is said to have been published; `given` that a person gave it. Of one made
 *    from a document that one says the first while it is held, and it is kept here as `letter` is.
 *  - `root_arrival` and the three after it are of a file cut from an archive: which arrival, of that archive or of one it
 *    lies in, its own receipt says it came by; where that has an address, the address, the member behind it, and whether
 *    it came signed in. They stay when the archives are gone, since the receipt does. */
export const ARRIVAL = table(
  "arrival",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, arrival TEXT NOT NULL UNIQUE, document TEXT NOT NULL, at TEXT NOT NULL, own_receipt INTEGER NOT NULL, receipt_at TEXT, came TEXT NOT NULL, route TEXT NOT NULL, confirmed TEXT NOT NULL, caller TEXT NOT NULL, by_actor TEXT, asked TEXT, name TEXT, media_type TEXT, address TEXT, normal TEXT, address_cut INTEGER NOT NULL DEFAULT 0, served_by TEXT, served_at TEXT, directed TEXT, signed_in INTEGER, from_document TEXT, from_copy INTEGER, depth INTEGER, page_at TEXT, letter TEXT, letter_by TEXT, kept TEXT, unprotected INTEGER NOT NULL, fetched INTEGER NOT NULL, public INTEGER NOT NULL, given INTEGER NOT NULL, said TEXT NOT NULL, transport TEXT, copy_said TEXT, root_arrival TEXT, root_address TEXT, root_by TEXT, root_signed_in INTEGER, UNIQUE (document, at))`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document, n)`,
    sql`CREATE INDEX ${t}_by_address ON ${t} (normal) WHERE normal IS NOT NULL`,
    sql`CREATE INDEX ${t}_by_source ON ${t} (from_document) WHERE from_document IS NOT NULL`,
    sql`CREATE INDEX ${t}_by_root ON ${t} (root_address) WHERE root_address IS NOT NULL`,
  ],
  { key: ["arrival"] },
  // canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
  (t) => [sql`UPDATE ${t} SET said = '' WHERE from_document IS NOT NULL`],
);
/** The file a document came as, whose place a copy took, since a passage of a document expunged stood in it: its digest and
 *  its size, and when it went. It has one row for a document, whatever copy took a copy's place since, and nothing tells
 *  of those; the letters that the team sent alone have any. Where it turned out that nothing was sent, `covered` is 1:
 *  `capture` is a mark of that digest under the secret of `MARK_KEY`, and `bytes` is 0. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export const GAVE_WAY = table("gave_way", (t) => [
  sql`CREATE TABLE ${t} (document TEXT PRIMARY KEY, capture TEXT NOT NULL, bytes INTEGER NOT NULL, at TEXT NOT NULL, covered INTEGER NOT NULL DEFAULT 0)`,
  sql`CREATE INDEX ${t}_by_capture ON ${t} (capture)`,
]);
/** The secret that marks of files are made with, drawn at the first. It goes where the marks go, or they would tell nothing
 *  there; no answer, refusal or log gives it. */
// canon:5871np — A team can take a copy of its whole record at any time, in an open documented form
export const MARK_KEY = table(
  "mark_key",
  (t) => [sql`CREATE TABLE ${t} (one INTEGER PRIMARY KEY CHECK (one = 1), secret TEXT NOT NULL)`],
  { exportClass: "administrators_only", purge: "exempt", bundleColumn: null },
);
/** The names that arrivals of a document removed had. */
export const GONE = table(
  "gone_arrival",
  (t) => [sql`CREATE TABLE ${t} (arrival TEXT PRIMARY KEY, document TEXT NOT NULL)`],
  { exportClass: "administrators_only" },
);

/** The words a stranger sent with a file, and nothing else, since any of them may name somebody. In a copy put back a
 *  note has no row here until a part that holds it is opened. */
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
export const NOTE = table(
  "note",
  (t) => [sql`CREATE TABLE ${t} (arrival TEXT PRIMARY KEY, document TEXT NOT NULL, words TEXT NOT NULL)`],
  { exportClass: "leaves_locked" },
);
/** The arrivals a stranger sent a note with, each of `NOTE` among them, whose words may not be here. It is made after
 *  that table, from which it is first filled. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const NOTED = table("noted", (t) => [
  sql`CREATE TABLE ${t} (arrival TEXT PRIMARY KEY, document TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
  sql`INSERT INTO ${t} (arrival, document) SELECT arrival, document FROM ${NOTE}`,
]);
// canon:fycvfs — A project's interest in material is a property of the project
/** What captures were made for, and who asked. */
export const PURPOSE = table(
  "purpose",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, document TEXT NOT NULL, question TEXT, project TEXT, asker TEXT, at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
    sql`CREATE INDEX ${t}_by_question ON ${t} (question) WHERE question IS NOT NULL`,
    sql`CREATE INDEX ${t}_by_project ON ${t} (project) WHERE project IS NOT NULL`,
  ],
  { exportClass: "never" },
);

/** What was done to a document's standing, in order. `did` is `captured`, with its first letter and the weighing it came
 *  with, whose `by_actor` is whoever gave that; `weighed`; `graded`, with the letter it then had, `because`
 *  and, of a second sighting, whose `arrival` it was, the document's own or one of an archive it was cut from;
 *  `released`; or `retired`. When and by whom it was captured is its first arrival's to say. */
export const COURSE = table("course", (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, document TEXT NOT NULL, did TEXT NOT NULL, at TEXT NOT NULL, by_actor TEXT, reason TEXT, letter TEXT, because TEXT, arrival TEXT, classification TEXT, criticality TEXT)`,
  sql`CREATE INDEX ${t}_by_document ON ${t} (document, n)`,
]);
/** Who holds a document, in order: the last row is who does now. The first, with no reason, is as it was filed. */
export const HOLDING = table("holding", (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, document TEXT NOT NULL, holder TEXT, by_actor TEXT NOT NULL, at TEXT NOT NULL, reason TEXT)`,
  sql`CREATE INDEX ${t}_by_document ON ${t} (document, n)`,
  sql`CREATE INDEX ${t}_by_holder ON ${t} (holder) WHERE holder IS NOT NULL`,
]);
/** The documents from which a document's bytes came, at any depth and still held or not: each archive it was cut from,
 *  and those one of these came from. `untold` says that no arrival tells of it, and `came` then by which way the bytes
 *  came from that very one, `null` where another stood between. An arrival names only the nearest, and goes with its own
 *  document, so what lies above that is kept here. */
export const ABOVE = table(
  "above",
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, above TEXT NOT NULL, untold INTEGER NOT NULL, PRIMARY KEY (document, above))`,
    sql`CREATE INDEX ${t}_by_above ON ${t} (above)`,
  ],
  {},
  // Of rows written before, nothing says by which way: most are of archives, at whatever depth.
  (t) => [sql`ALTER TABLE ${t} ADD COLUMN came TEXT`, sql`UPDATE ${t} SET came = 'unpacked' WHERE untold = 1`],
);

/** The projects whose confidential material a document was captured from, by the document it was cut, copied or served
 *  from, as that one's focus stood then: that one may have been opened by then, or be removed later. Written once, as the
 *  document is filed, and left as it is removed, since a litigation hold is asked of it then too. Its own limits are the
 *  record's. */
// canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
export const MATERIAL = table("material", (t) => [
  sql`CREATE TABLE ${t} (document TEXT NOT NULL, project TEXT NOT NULL, PRIMARY KEY (document, project))`,
]);

/** The two feeds, each with a document once, at its last change. */
export const CHANGED = table("changed", (t) => [
  sql`CREATE TABLE ${t} (document TEXT PRIMARY KEY, position INTEGER NOT NULL UNIQUE)`,
]);
export const DUE = table("due", (t) => [
  sql`CREATE TABLE ${t} (document TEXT PRIMARY KEY, position INTEGER NOT NULL UNIQUE)`,
]);
/** The last number given to the rows of each table that numbers them. No purge clears it, so that none is given twice
 *  and a feed's reader misses nothing. */
export const LAST = table(
  "last_number",
  (t) => [sql`CREATE TABLE ${t} (list TEXT PRIMARY KEY, last INTEGER NOT NULL)`],
  { exportClass: "administrators_only", purge: "exempt", bundleColumn: null },
);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  DOCUMENT,
  SOURCE_TOLD,
  ARRIVAL,
  GAVE_WAY,
  MARK_KEY,
  GONE,
  NOTE,
  NOTED,
  PURPOSE,
  COURSE,
  HOLDING,
  ABOVE,
  MATERIAL,
  CHANGED,
  DUE,
  LAST,
]);
