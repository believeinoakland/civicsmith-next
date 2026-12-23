// Following's tables, in the corpus. A follow's bundle holds what a member asked, in every version; the row here holds
// where it stands now, so that whatever is due is found without reading a document. No table keeps a word of a captured
// document: a reading keeps documents, addresses, the source's own identifiers, digests, codes and counts.
import { declareTable, type ExportClass, type Migration, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";

/** A table's migrations: the statements that made it, then each later change to its shape, in the order made. */
// canon:h6t7f0 — Every change to a package's tables ships with its migration
const created = (...steps: readonly Migration["statements"][]): readonly Migration[] =>
  steps.map((statements, at) => ({ step: at + 1, statements }));

const table = (
  name: string,
  mode: "mutable" | "append-only",
  key: readonly string[],
  bundleColumn: string | null,
  exportClass: ExportClass,
  migrations: readonly Migration[],
): TableDeclaration =>
  must(
    declareTable({ name, mode, key, purge: "clear", exportClass, derivedFrom: [], bundleColumn, migrations }),
    `the table ${name}`,
  );

/** Every follow and every policy's watch as it stands. `kind` is the kind of its subject, `policy` for a watch;
 *  `subject_key` what tells one subject from another; `about` the entry of the registry or the norms core it is over.
 *  `text` is the document a policy's text rests on. `ended_ms` is the end of its last day, and `ended_noted` whether its end is in its history. `set_ms` is when
 *  it was last set going; `read_ms`, from when its next turn is counted; `hold_ms`, until when that turn waits; `due`,
 *  its next turn. `blocked` is since when its member's browser is known to be unread, and `barred` a reason, found by a
 *  run, that no reading can begin. `idle` gathers why turns pass with no reading. */
export const FOLLOWED = table(
  "followed",
  "mutable",
  ["followed"],
  "followed",
  "exported",
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, followed TEXT NOT NULL UNIQUE, kind TEXT NOT NULL, project TEXT, state TEXT NOT NULL, version TEXT, subject TEXT NOT NULL, settings TEXT NOT NULL, subject_key TEXT NOT NULL, about TEXT, began TEXT, behind TEXT NOT NULL, behind_at TEXT NOT NULL, text TEXT, ended_day TEXT, ended_by TEXT, ended_at TEXT, ended_ms INTEGER, ended_noted INTEGER NOT NULL DEFAULT 0, set_ms INTEGER NOT NULL, read_ms INTEGER, hold_ms INTEGER, due INTEGER, every_ms INTEGER NOT NULL, blocked INTEGER, barred TEXT, idle TEXT)`,
    sql`CREATE INDEX ${t}_by_due ON ${t} (due)`,
    sql`CREATE INDEX ${t}_by_subject ON ${t} (kind, subject_key)`,
    sql`CREATE INDEX ${t}_by_behind ON ${t} (behind)`,
    sql`CREATE INDEX ${t}_by_about ON ${t} (about)`,
  ]),
);

/** Each reading of what is followed, in the order begun. `cut` says that it was ended before it was whole. `settled` is
 *  written last. */
// canon:18rb1g — The marker that says a piece of work is complete is written last
export const READING = table(
  "reading",
  "mutable",
  ["reading"],
  "followed",
  "exported",
  created((t) => [
    sql`CREATE TABLE ${t} (reading INTEGER PRIMARY KEY, id TEXT NOT NULL UNIQUE, followed TEXT NOT NULL, began TEXT NOT NULL, began_ms INTEGER NOT NULL, as_member TEXT NOT NULL, because TEXT NOT NULL, whole INTEGER NOT NULL DEFAULT 0, cut INTEGER NOT NULL DEFAULT 0, settled TEXT, hand_ms INTEGER)`,
    sql`CREATE INDEX ${t}_by_followed ON ${t} (followed, reading)`,
    sql`CREATE INDEX ${t}_unsettled ON ${t} (settled, hand_ms)`,
  ]),
);

/** Each address of a reading, in the order asked: `what` it holds, with the source's own identifiers it was found by in
 *  `ref`; and `state`, `todo`, `open` while its capture goes on by itself, `met` once a look at it was made, `read` once
 *  that look gave a document and is settled, `failed` where it gave none. */
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
export const STEP = table(
  "step",
  "mutable",
  ["reading", "place"],
  "followed",
  "exported",
  created((t) => [
    sql`CREATE TABLE ${t} (reading INTEGER NOT NULL, place INTEGER NOT NULL, followed TEXT NOT NULL, what TEXT NOT NULL, ref TEXT, address TEXT NOT NULL, address_key TEXT NOT NULL, state TEXT NOT NULL, PRIMARY KEY (reading, place), UNIQUE (reading, address_key))`,
    sql`CREATE INDEX ${t}_by_state ON ${t} (reading, state)`,
    sql`CREATE INDEX ${t}_by_followed ON ${t} (followed)`,
  ]),
);

/** Every look at one address, made in a reading: `found` is what it found, as JSON, and `word` that finding's name;
 *  `before` the version served just before; `wrote` what it wrote on the document; `counted` the counts of its rows or
 *  why there are none; `told` whether it found a change or a confirmed removal. `settled` is written last. A look that
 *  waits is asked about again from `check_ms`. */
// canon:sygewt — Every look is recorded, including one that found nothing
export const LOOK = table(
  "look",
  "mutable",
  ["look"],
  "followed",
  "exported",
  created((t) => [
    sql`CREATE TABLE ${t} (look INTEGER PRIMARY KEY, followed TEXT NOT NULL, reading INTEGER NOT NULL, place INTEGER NOT NULL, at TEXT NOT NULL, at_ms INTEGER NOT NULL, as_member TEXT NOT NULL, because TEXT NOT NULL, address TEXT NOT NULL, address_key TEXT NOT NULL, moved_to TEXT, route TEXT, word TEXT NOT NULL, found TEXT NOT NULL, before TEXT, document TEXT, is_new INTEGER NOT NULL DEFAULT 0, wrote TEXT, counted TEXT, told INTEGER NOT NULL DEFAULT 0, settled INTEGER NOT NULL, check_ms INTEGER)`,
    sql`CREATE INDEX ${t}_by_followed ON ${t} (followed, look)`,
    sql`CREATE INDEX ${t}_by_address ON ${t} (followed, address_key, look)`,
    sql`CREATE INDEX ${t}_by_reading ON ${t} (reading, place)`,
    sql`CREATE INDEX ${t}_unsettled ON ${t} (settled, check_ms)`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
    sql`CREATE INDEX ${t}_by_before ON ${t} (before)`,
    sql`CREATE INDEX ${t}_told ON ${t} (told, look)`,
  ]),
);

/** What was done to each follow or watch, `n` counting those of the one. `detail` is what goes with it, as JSON. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export const ENTRY = table(
  "entry",
  "append-only",
  ["followed", "n"],
  "followed",
  "exported",
  created((t) => [
    sql`CREATE TABLE ${t} (followed TEXT NOT NULL, n INTEGER NOT NULL, at TEXT NOT NULL, by TEXT, did TEXT NOT NULL, detail TEXT NOT NULL)`,
  ]),
);

/** The captures begun and not done, each for the look or the address it was asked for. */
export const OPEN = table(
  "open",
  "mutable",
  ["request"],
  "followed",
  "never",
  created((t) => [
    sql`CREATE TABLE ${t} (request TEXT PRIMARY KEY, followed TEXT NOT NULL, reading INTEGER NOT NULL, place INTEGER NOT NULL, address TEXT NOT NULL, look INTEGER, by TEXT NOT NULL, because TEXT NOT NULL, asked_ms INTEGER NOT NULL, until_ms INTEGER, check_ms INTEGER NOT NULL, state TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_reading ON ${t} (reading, place)`,
    sql`CREATE INDEX ${t}_by_check ON ${t} (check_ms)`,
  ]),
);

/** What a body's lists last said of each of its records, as a digest, and when what hangs on the record was last asked
 *  for: so that a meeting's items are asked for again only where they may have moved. */
export const SEEN = table(
  "seen",
  "mutable",
  ["followed", "record"],
  "followed",
  "exported",
  created((t) => [
    sql`CREATE TABLE ${t} (followed TEXT NOT NULL, record TEXT NOT NULL, digest TEXT NOT NULL, asked_ms INTEGER NOT NULL, PRIMARY KEY (followed, record))`,
  ]),
);

/** What each document of a reading handed on, and how many of its rows were left out. */
export const HANDED = table(
  "handed",
  "mutable",
  ["reading", "document"],
  "followed",
  "exported",
  created((t) => [
    sql`CREATE TABLE ${t} (reading INTEGER NOT NULL, document TEXT NOT NULL, followed TEXT NOT NULL, written INTEGER NOT NULL, moved INTEGER NOT NULL, lines INTEGER NOT NULL, left_out INTEGER NOT NULL, PRIMARY KEY (reading, document))`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
  ]),
);

/** The rows of each follow that stand left out, with the reading that last tried them and the look whose document each
 *  stands in. */
export const LEFT_OUT = table(
  "left_out",
  "mutable",
  ["n"],
  "followed",
  "exported",
  created((t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, followed TEXT NOT NULL, reading INTEGER NOT NULL, look INTEGER NOT NULL, document TEXT NOT NULL, row TEXT, names TEXT, why TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_followed ON ${t} (followed, n)`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
  ]),
);

/** Each address a followed portal ever listed, on each of its listing pages: the document last read there that lists it;
 *  since when that page has listed it, and by which reading that was seen; whether it does now, and else by which
 *  reading it was seen to do so no longer, or the last one before its page was taken out of the portal. */
// canon:b3kt11 — A member may follow a whole policy portal, within each site's terms
export const LISTED = table(
  "listed",
  "mutable",
  ["n"],
  "followed",
  "exported",
  created((t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, followed TEXT NOT NULL, address TEXT NOT NULL, address_key TEXT NOT NULL, page_key TEXT NOT NULL, document TEXT NOT NULL, since TEXT NOT NULL, reading INTEGER NOT NULL, listed INTEGER NOT NULL DEFAULT 1, gone INTEGER, UNIQUE (followed, address_key, page_key))`,
    sql`CREATE INDEX ${t}_by_reading ON ${t} (reading)`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
  ]),
);

/** Whose meetings each document is about, as members said, `body` and `notice` being `null` where one said nothing any
 *  longer; the last word holds. */
// canon:v4vvtc — What is followed, and how each is read
export const NAMED = table(
  "named",
  "append-only",
  ["document", "n"],
  "document",
  "exported",
  created((t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, n INTEGER NOT NULL, body TEXT, notice TEXT, by TEXT NOT NULL, at TEXT NOT NULL)`,
  ]),
);

/** The coming meetings of each document whose body was named, with when a look before each is due, for whoever asks with
 *  no time to wait. Worked out anew each day. */
export const MEETING = table(
  "meeting",
  "mutable",
  ["document", "place"],
  "document",
  "never",
  created((t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, place INTEGER NOT NULL, meeting_ms INTEGER NOT NULL, source TEXT NOT NULL, due_ms INTEGER NOT NULL, PRIMARY KEY (document, place))`,
  ]),
);

/** Each link of a watch to the plan that set it running, with the answer to its question. */
// canon:d3dtqn — Only a member links a watch to the plan that set it running
export const LINK = table(
  "link",
  "mutable",
  ["n"],
  "project",
  "exported",
  created((t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, id TEXT NOT NULL UNIQUE, project TEXT, plan TEXT NOT NULL, matters TEXT, kind TEXT NOT NULL, watch TEXT NOT NULL, by TEXT NOT NULL, at TEXT NOT NULL, taken_back TEXT, answer TEXT, answered_by TEXT, answered_at TEXT, answered_n INTEGER)`,
    sql`CREATE INDEX ${t}_by_plan ON ${t} (plan, n)`,
    sql`CREATE INDEX ${t}_by_watch ON ${t} (kind, watch)`,
  ]),
);

/** Each member's own watch marks. */
// canon:25nyjs — A watch mark is read back only to the member who set it
export const MARK = table(
  "mark",
  "mutable",
  ["n"],
  null,
  "never",
  created((t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, member TEXT NOT NULL, kind TEXT NOT NULL, item TEXT NOT NULL, since TEXT NOT NULL, UNIQUE (member, kind, item))`,
  ]),
);

/** Every flag for a second look; the one of an item with no `cleared_at` is open. */
// canon:2aj7dr — A flag for a second look is seen by everyone who may see the item, and any of them who contributes clears it
export const FLAG = table(
  "flag",
  "mutable",
  ["n"],
  "item",
  "exported",
  created((t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, kind TEXT NOT NULL, item TEXT NOT NULL, by TEXT NOT NULL, at TEXT NOT NULL, note TEXT NOT NULL, cleared_by TEXT, cleared_at TEXT)`,
    sql`CREATE INDEX ${t}_by_item ON ${t} (item, kind)`,
  ]),
);

/** Each proposal, apart from the follows: by whom, in which run, and how it was decided. */
// canon:3c03sk — Proposal
export const PROPOSAL = table(
  "proposal",
  "mutable",
  ["id"],
  "project",
  "never",
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, id TEXT NOT NULL UNIQUE, request TEXT, proposer TEXT NOT NULL, machine INTEGER NOT NULL, run TEXT, project TEXT, body TEXT NOT NULL, made_at TEXT NOT NULL, uptake TEXT, taken_by TEXT, taken_at TEXT, followed TEXT, aside_by TEXT, aside_at TEXT, aside_reason TEXT)`,
  ]),
);

/** The numbers of the comparisons of large files that are under way: of each row of one version its place, its key and
 *  what it says, as numbers alone. */
export const SHELF = table(
  "shelf",
  "mutable",
  ["comparison", "side", "part", "chunk"],
  null,
  "never",
  created((t) => [
    sql`CREATE TABLE ${t} (comparison TEXT NOT NULL, side TEXT NOT NULL, part INTEGER NOT NULL, chunk INTEGER NOT NULL, at_ms INTEGER NOT NULL, numbers BLOB NOT NULL, PRIMARY KEY (comparison, side, part, chunk))`,
    sql`CREATE INDEX ${t}_by_age ON ${t} (at_ms)`,
  ]),
);

/** How far following has read the feeds of the packages below, and when it last did what it does once a day. */
export const REACHED = table(
  "reached",
  "mutable",
  ["name"],
  null,
  "never",
  created((t) => [sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value INTEGER NOT NULL)`]),
);

/** The turns of the imports that a project's stated interest has watched: from when each's next is counted, and until
 *  when that waits. */
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
export const INTEREST = table(
  "interest",
  "mutable",
  ["interest"],
  null,
  "exported",
  created((t) => [
    sql`CREATE TABLE ${t} (interest TEXT PRIMARY KEY, project TEXT NOT NULL, read_ms INTEGER NOT NULL, hold_ms INTEGER)`,
  ]),
);

/** Each reading of one of those that found a change, with how many rows. */
export const INTEREST_READ = table(
  "interest_read",
  "append-only",
  ["interest", "reading"],
  null,
  "exported",
  created((t) => [
    sql`CREATE TABLE ${t} (interest TEXT NOT NULL, reading TEXT NOT NULL, project TEXT NOT NULL, at TEXT NOT NULL, added INTEGER NOT NULL, changed INTEGER NOT NULL, gone INTEGER NOT NULL, not_found INTEGER NOT NULL, PRIMARY KEY (interest, reading))`,
  ]),
);

/** Each expunging that went on while a litigation hold stood, or could not be asked. It names nothing it was of but the
 *  project. */
export const UNDER_HOLD = table(
  "under_hold",
  "mutable",
  ["position"],
  "project",
  "never",
  created((t) => [
    sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY AUTOINCREMENT, project TEXT, ground TEXT NOT NULL, by TEXT NOT NULL, at TEXT NOT NULL, hold TEXT NOT NULL)`,
  ]),
);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  FOLLOWED,
  READING,
  STEP,
  LOOK,
  ENTRY,
  OPEN,
  SEEN,
  HANDED,
  LEFT_OUT,
  LISTED,
  NAMED,
  MEETING,
  LINK,
  MARK,
  FLAG,
  PROPOSAL,
  INTEREST,
  INTEREST_READ,
  SHELF,
  REACHED,
  UNDER_HOLD,
]);
