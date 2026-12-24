// Looks' tables, in the corpus scope. A row of the log is never changed and holds no words: those a described subject
// was looked for in, a reference's own, and those a looker or a lead's author wrote stand in tables of their own, so
// that expunging them removes no row of the log. So does an address taken from a document or a register's import. Any
// other address is in the row itself: cut back, its row gives way to one with the shorter address, of the same id. Only
// the three tables of what is taken name a bundle, its source, so that a purge of that one clears what was taken from it;
// no other purge but that of the whole store clears a row here.
import { declareTable, type ExportClass, type Migration, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";

/** A table's migrations: the statements that made it, then each later change to its shape, in the order made. */
// canon:h6t7f0 — Every change to a package's tables ships with its migration
const created = (...steps: readonly Migration["statements"][]): readonly Migration[] =>
  steps.map((statements, at) => ({ step: at + 1, statements }));

type Kept = {
  readonly key: readonly string[];
  readonly exportClass?: ExportClass;
  readonly purge?: "clear" | "exempt";
  readonly bundleColumn?: string | null;
};

const table = (
  name: string,
  mode: "mutable" | "append-only",
  { key, exportClass = "exported", purge = "clear", bundleColumn = null }: Kept,
  migrations: readonly Migration[],
): TableDeclaration =>
  must(
    declareTable({ name, mode, key, purge, exportClass, derivedFrom: [], bundleColumn, migrations }),
    `the table ${name}`,
  );

/** The one shape of a row of the log. `ms` is `at` in milliseconds; `authority` and `subject` are JSON, and
 *  `authority_key` and `subject_key` the texts two equal ones share (a subject whose words stand apart has a key of its
 *  own); `homes` holds, for each capture the row names, the documents that were its homes when the row was
 *  recorded, none where the bytes had none; `recorded_at` is the system's instant. */
// canon:cxrek2 — One log, one shape for every level, and one place where a row is appended
// canon:5hfczm — What a row of the log carries
const LOG_SHAPE: Migration["statements"] = (t) => [
  sql`CREATE TABLE ${t} (id TEXT NOT NULL, at TEXT NOT NULL, ms INTEGER NOT NULL, made_by TEXT NOT NULL, class TEXT NOT NULL, level TEXT NOT NULL, authority TEXT NOT NULL, authority_key TEXT NOT NULL, subject TEXT NOT NULL, subject_key TEXT NOT NULL, state TEXT NOT NULL, governed INTEGER NOT NULL, condition TEXT, bound TEXT, ends_run INTEGER NOT NULL, result TEXT, change TEXT, detail TEXT, homes TEXT NOT NULL, recorded_at TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_subject ON ${t} (subject_key, level, ms)`,
  sql`CREATE INDEX ${t}_by_authority ON ${t} (authority_key, ms)`,
  sql`CREATE INDEX ${t}_by_time ON ${t} (ms)`,
];

/** Beside that shape, `first_order`: the place in the order rows were written that a row took when the look was
 *  recorded, for one written again since with an address cut back; `null` for any other, whose `write_order` it is. Looks
 *  are ordered by the one or the other, so a cut moves none. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
const KEEPS_PLACE: Migration["statements"] = (t) => [sql`ALTER TABLE ${t} ADD COLUMN first_order INTEGER`];

/** Every look but those made on leads, and the rows that sum runs up. */
// canon:5d3t3q — A log row is never updated, and only purging the whole store deletes from the log
export const LOOK = table("look", "append-only", { key: ["id"] }, created(LOG_SHAPE, KEEPS_PLACE));

/** The looks made on leads, in the log's one shape, apart so that the log can leave without them. */
// canon:cntv9f — A lead is readable by its author and those it was shared with
export const LEAD_LOOK = table(
  "lead_look",
  "append-only",
  { key: ["id"], exportClass: "never" },
  created(LOG_SHAPE, KEEPS_PLACE),
);

/** Beside each look at a subject: how many routine revisits repeated it and when the latest was made, and where it
 *  stands among its level's looks: the instant it was last made (`latest_ms`); the order in which rows and revisits were
 *  recorded (`place`), which a revisit moves; and the row's own place in that order (`written`), which nothing moves,
 *  so that a position in a page read by it stays where it was. A row that sums a run up has none. */
// canon:5j76j9 — First looks and transitions are logged; a routine revisit that finds nothing changed writes no row
export const SEEN = table(
  "seen",
  "mutable",
  { key: ["look"] },
  created((t) => [
    sql`CREATE TABLE ${t} (look TEXT PRIMARY KEY, level TEXT NOT NULL, revisits INTEGER NOT NULL, last_seen TEXT, latest_ms INTEGER NOT NULL, place INTEGER NOT NULL UNIQUE, written INTEGER NOT NULL UNIQUE)`,
    sql`CREATE INDEX ${t}_by_level ON ${t} (level, latest_ms, place)`,
    sql`CREATE INDEX ${t}_by_written ON ${t} (level, latest_ms, written)`,
  ]),
);

/** What a look's subject says apart from its row, by the look: the words a described one was looked for in, a
 *  reference's own, or an address taken from a source, one cut back as `apartOf` writes it; none once they are gone, and
 *  never those a run searched with (`run_words`). `subject` is the subject as its row holds it, without them, so two
 *  looks are at one subject when both columns agree. `source` is the document or the act they were taken from, `null` for
 *  a described one's, which are the looker's own, and for a reference recorded before the column was there, since a row once
 *  added is never changed. */
// canon:arfayn — Purging one record item leaves its observations, withheld from every member
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const LOOK_WORDS = table(
  "look_words",
  "append-only",
  { key: ["look"], bundleColumn: "source" },
  created(
    (t) => [
      sql`CREATE TABLE ${t} (look TEXT NOT NULL, subject TEXT NOT NULL, words TEXT NOT NULL)`,
      sql`CREATE INDEX ${t}_by_words ON ${t} (words, subject)`,
    ],
    (t) => [sql`ALTER TABLE ${t} ADD COLUMN source TEXT`, sql`CREATE INDEX ${t}_by_source ON ${t} (source)`],
  ),
);

/** The address a look found its subject at, where it was taken from a source, by the look; none once it is gone.
 *  `address` is as `apartOf` writes it. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const LOOK_FOUND = table(
  "look_found",
  "append-only",
  { key: ["look"], bundleColumn: "source" },
  created((t) => [
    sql`CREATE TABLE ${t} (look TEXT NOT NULL, address TEXT NOT NULL, source TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_source ON ${t} (source)`,
  ]),
);

/** Each document and import whose words were expunged here, so that a look handed over later is recorded without them. It
 *  leaves with an export, or a look handed over in a copy put back would bring them in again. */
export const FORGOTTEN = table(
  "forgotten",
  "append-only",
  { key: ["source"] },
  created((t) => [sql`CREATE TABLE ${t} (source TEXT NOT NULL)`]),
);

/** What the looker wrote of a look on a lead, by the look; none once expunged. */
export const LEAD_LOOK_WORDS = table(
  "lead_look_words",
  "append-only",
  { key: ["look"], exportClass: "never" },
  created((t) => [sql`CREATE TABLE ${t} (look TEXT NOT NULL, words TEXT NOT NULL)`]),
);

/** Each message a package handed a look over under: the digest of who looked and of the look without its words (none once
 *  an address of the look was cut back), the row
 *  it was recorded as or counted on, the answer given, and the address a look counted on a row that says another found
 *  its subject at, by which that digest is found when the address is cut back (`null` for any other). */
// canon:2frjyx — The log keeps one append site, beside the captures; a look made in another scope joins it a moment later
export const MESSAGE = table(
  "message",
  "append-only",
  { key: ["sender", "message"] },
  created(
    (t) => [
      sql`CREATE TABLE ${t} (sender TEXT NOT NULL, message TEXT NOT NULL, digest TEXT NOT NULL, look TEXT NOT NULL, answer TEXT NOT NULL, recorded_at TEXT NOT NULL)`,
    ],
    (t) => [sql`ALTER TABLE ${t} ADD COLUMN found_at TEXT`],
  ),
);

/** The address a look handed over found its subject at, by its message, where it was taken from a source and the look was
 *  counted on a row that says another: what the message is told by, since its digest leaves out what was taken. None once
 *  the source is gone or the address was cut back. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const MESSAGE_FOUND = table(
  "message_found",
  "append-only",
  { key: ["sender", "message"], bundleColumn: "source" },
  created((t) => [
    sql`CREATE TABLE ${t} (sender TEXT NOT NULL, message TEXT NOT NULL, address TEXT NOT NULL, source TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_source ON ${t} (source)`,
  ]),
);

/** Each run that was summed up, with the answer given. */
export const RUN_END = table(
  "run_end",
  "append-only",
  { key: ["run"] },
  created((t) => [sql`CREATE TABLE ${t} (run TEXT NOT NULL, answer TEXT NOT NULL, recorded_at TEXT NOT NULL)`]),
);

/** The one instant the log was first opened, which no purge clears, written with the first row that leaves with an
 *  export; the instant itself is `STARTED`'s. A copy is put back only where every table that travels is empty, so that
 *  starting looks must write none. */
// canon:kj10z9 — A hidden project's run never moves the earliest-look date
// canon:v0y95w — A team's copy is put back only into a new and empty Civicsmith, once, after the whole of it is checked there
export const OPENING = table(
  "opening",
  "append-only",
  { key: ["first"], purge: "exempt" },
  created((t) => [sql`CREATE TABLE ${t} (first TEXT NOT NULL)`]),
);

/** The one instant looks was first started here: when the log was opened, until `OPENING` holds it or a copy put back
 *  brings another. No purge clears it. */
export const STARTED = table(
  "started",
  "append-only",
  { key: ["first"], purge: "exempt", exportClass: "never" },
  created((t) => [sql`CREATE TABLE ${t} (first TEXT NOT NULL)`]),
);

/** The one shape of the feed of answered looks: the earlier look, the find, when it was made, and its place in the
 *  feed. It can't be made again from the log: a find's instant is its row's last revisit, which the next one moves, and
 *  the order is that in which the looks were recorded. */
const ANSWERED_SHAPE: Migration["statements"] = (t) => [
  sql`CREATE TABLE ${t} (earlier TEXT NOT NULL, found TEXT NOT NULL, found_at TEXT NOT NULL, position INTEGER NOT NULL)`,
  sql`CREATE INDEX ${t}_by_position ON ${t} (position)`,
];

/** Each look of the log, with each later one that answered it. */
// canon:txwjk4 — Data a step looked for and found later is brought to the step and its questions, and the earlier look stays
export const ANSWERED = table("answered", "append-only", { key: ["earlier", "found"] }, created(ANSWERED_SHAPE));

/** Each look on a lead a later one answered, apart as the looks on leads are. */
// canon:cntv9f — A lead is readable by its author and those it was shared with
export const LEAD_ANSWERED = table(
  "lead_answered",
  "append-only",
  { key: ["earlier"], exportClass: "never" },
  created(ANSWERED_SHAPE),
);

/** The last position the feed of answered looks gave, over both tables; none in a copy just put back, where the rebuild
 *  sets it again from the rows. A position is no count, since it follows the clock (`answer`), and this row never leaves,
 *  so that no export tells that a look on a private lead was answered. No purge clears it. */
// canon:awqq55 — A full export takes the leads shared with a project, and leaves out private ones
export const FEED_PLACE = table(
  "feed_place",
  "mutable",
  { key: ["feed"], purge: "exempt", exportClass: "never" },
  created((t) => [sql`CREATE TABLE ${t} (feed TEXT PRIMARY KEY, position INTEGER NOT NULL)`]),
);

/** Each lead: who wrote it and when. */
// canon:na9nn6 — Lead, as somewhere to look
// canon:cntv9f — A lead is readable by its author and those it was shared with
export const LEAD = table(
  "lead",
  "append-only",
  { key: ["id"], exportClass: "never" },
  created((t) => [
    sql`CREATE TABLE ${t} (id TEXT NOT NULL, author TEXT NOT NULL, at TEXT NOT NULL, ms INTEGER NOT NULL)`,
    sql`CREATE INDEX ${t}_by_time ON ${t} (ms)`,
  ]),
);

/** A lead's words and locator; none once expunged. */
export const LEAD_WORDS = table(
  "lead_words",
  "append-only",
  { key: ["lead"], exportClass: "never" },
  created((t) => [sql`CREATE TABLE ${t} (lead TEXT NOT NULL, words TEXT NOT NULL, locator TEXT)`]),
);

/** Each act that expunged words while a litigation hold stood or could not be asked, for the feed that tells of it. Its
 *  position follows the clock, as the feed of answered looks' does, so that it goes on in a copy put back; it never
 *  leaves, so that no export tells that words of a private lead were removed. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const REMOVED = table(
  "removed_under_hold",
  "append-only",
  { key: ["position"], exportClass: "never" },
  created((t) => [
    sql`CREATE TABLE ${t} (position INTEGER NOT NULL, ground TEXT NOT NULL, removed_by TEXT NOT NULL, at TEXT NOT NULL, hold TEXT NOT NULL)`,
  ]),
);

/** Each project a lead was shared with, and when. */
export const LEAD_SHARE = table(
  "lead_share",
  "append-only",
  { key: ["lead", "project"], exportClass: "never" },
  created((t) => [
    sql`CREATE TABLE ${t} (lead TEXT NOT NULL, project TEXT NOT NULL, at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_project ON ${t} (project)`,
  ]),
);

/** The reason a project was told of a lead; none once expunged. */
export const SHARE_REASON = table(
  "share_reason",
  "append-only",
  { key: ["lead", "project"], exportClass: "never" },
  created((t) => [sql`CREATE TABLE ${t} (lead TEXT NOT NULL, project TEXT NOT NULL, reason TEXT NOT NULL)`]),
);

/** Everything held of each lead shared with a project, once more, for an export to take: each row of the tables above
 *  that is of the lead, as JSON (`row`, by its columns), with which of them it is of (`part`), the lead, and what tells
 *  it from the others of that part and lead (`id`). One table, so that what an export carries of a lead is settled at
 *  one instant: a lead shared after that is in no page of the copy, by its words or its looks either. A later change to
 *  the shape of one of those tables changes the rows held here too. */
// canon:awqq55 — A full export takes the leads shared with a project, and leaves out private ones
export const SHARED_LEAD = table(
  "shared_lead",
  "append-only",
  { key: ["part", "id", "lead"] },
  created((t) => [
    sql`CREATE TABLE ${t} (part TEXT NOT NULL, id TEXT NOT NULL, lead TEXT NOT NULL, row TEXT NOT NULL)`,
  ]),
);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  LOOK,
  LEAD_LOOK,
  SEEN,
  LOOK_WORDS,
  LOOK_FOUND,
  FORGOTTEN,
  LEAD_LOOK_WORDS,
  MESSAGE,
  MESSAGE_FOUND,
  RUN_END,
  OPENING,
  STARTED,
  ANSWERED,
  LEAD_ANSWERED,
  FEED_PLACE,
  LEAD,
  LEAD_WORDS,
  LEAD_SHARE,
  SHARE_REASON,
  REMOVED,
  SHARED_LEAD,
]);
