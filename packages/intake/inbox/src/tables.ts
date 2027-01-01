// The inbox's tables, in the corpus scope. No other package reads one, and a purge clears none. What a sender gave, who
// sent it, and what became of it leave locked; whether the gatekeeper is on travels in every copy; nothing else leaves.
// What a person said stands in a table of its own (`content`), so that it is removed for good while the row that says
// that something came stays.
import { declareTable, type ExportClass, type Migration, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";

/** A table with its migrations: the statements that made it, then each later change to its shape, in the order made. */
// canon:h6t7f0 — Every change to a package's tables ships with its migration
// canon:xvmk0h — A source's records are exempt from purge and never leak
const table = (
  name: string,
  exportClass: ExportClass,
  key: readonly string[],
  ...steps: readonly Migration["statements"][]
): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "mutable",
      key,
      purge: "exempt",
      exportClass,
      bundleColumn: null,
      migrations: steps.map((statements, at) => ({ step: at + 1, statements })),
    }),
    `the table ${name}`,
  );

/** The class of what is held of a source: `locked.ts` answers what of it goes into each member's part. */
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
const LOCKED = "leaves_locked";

/** Each item: its kind; when it came; where it stands (`state`: new, pulled, recorded or discarded); who sent it; what a
 *  source answered, `answer_to` in one spelling, and when last; what an item of another package's kind is about; the
 *  last thing done with it; the document its file became, with the name of the arrival by which it came (`arrival`) and
 *  its instant; and, for one put back from a team's copy, when the part it was in was opened. `links_only` and `judged`
 *  are the gatekeeper's. */
// canon:zs2kg2 — Inbox
// canon:kdt899 — What arrives at the doorbell is material, never an act
export const ITEM = table(
  "item",
  LOCKED,
  ["item"],
  (t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY AUTOINCREMENT, item TEXT NOT NULL UNIQUE, kind TEXT NOT NULL, received TEXT NOT NULL, received_ms INTEGER NOT NULL, state TEXT NOT NULL, source TEXT, secret INTEGER NOT NULL DEFAULT 0, fingerprint TEXT, about TEXT, answer TEXT, answer_to TEXT, answered_at TEXT, links_only INTEGER NOT NULL DEFAULT 0, judged INTEGER NOT NULL DEFAULT 0, act TEXT, act_by TEXT, act_gatekeeper TEXT, act_at TEXT, act_reason TEXT, clears_ms INTEGER, document TEXT, arrived TEXT, arrival TEXT, filed_by TEXT, held_already INTEGER, project TEXT, expunged TEXT, opened TEXT)`,
    sql`CREATE INDEX ${t}_by_source ON ${t} (source)`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
    sql`CREATE UNIQUE INDEX ${t}_by_arrival ON ${t} (arrival) WHERE arrival IS NOT NULL`,
    sql`CREATE INDEX ${t}_by_clearing ON ${t} (clears_ms) WHERE clears_ms IS NOT NULL`,
    sql`CREATE INDEX ${t}_by_withdrawal ON ${t} (state) WHERE answer = 'withdraw'`,
  ],
  (t) => [
    sql`CREATE INDEX ${t}_by_waiting ON ${t} (kind, about, received_ms, item) WHERE state = 'new' AND expunged IS NULL AND about IS NOT NULL`,
  ],
);

/** What an item's sender gave: the file, with the name and type they gave it, their words, and their contact, which
 *  stands nowhere else. `waits` is whether the file is still held for this item outside the record, and `stayed` that it
 *  was so where a copy was made, which carries no file that waits. `names`, one after another, are the ids of other items
 *  that its sender's words or plain text name, the first 200, `null` for none. */
// canon:jgsbj4 — The knocker's note travels with the capture as their words; their contact detail never leaves the inbox
export const CONTENT = table(
  "content",
  LOCKED,
  ["item"],
  (t) => [
    sql`CREATE TABLE ${t} (item TEXT PRIMARY KEY, capture TEXT, bytes INTEGER, name TEXT, media_type TEXT, words TEXT, contact TEXT, waits INTEGER NOT NULL, stayed INTEGER NOT NULL DEFAULT 0)`,
    sql`CREATE INDEX ${t}_by_capture ON ${t} (capture)`,
  ],
  (t) => [
    sql`ALTER TABLE ${t} ADD COLUMN names TEXT`,
    sql`CREATE INDEX ${t}_by_names ON ${t} (names) WHERE names IS NOT NULL`,
  ],
);

/** The files put outside the record, and when each is next to be dropped, `null` while something holds it. */
export const FILE = table("file", "never", ["capture"], (t) => [
  sql`CREATE TABLE ${t} (capture TEXT PRIMARY KEY, drop_due INTEGER)`,
]);

/** The files a call is putting now for an item it has not written yet, each until the call can no longer be running. */
export const PUTTING = table("putting", "never", ["putting"], (t) => [
  sql`CREATE TABLE ${t} (putting TEXT PRIMARY KEY, capture TEXT NOT NULL, until_ms INTEGER NOT NULL)`,
  sql`CREATE INDEX ${t}_by_capture ON ${t} (capture)`,
]);

/** How many arrivals of a kind came in each stretch, from one sender or in all, until no bound reaches the stretch. */
// canon:by3gze — At most 5 knocks from one source and 10 in total in any 10 minutes
export const COUNTED = table("counted", "never", ["kind", "whose", "stretch"], (t) => [
  sql`CREATE TABLE ${t} (kind TEXT NOT NULL, whose TEXT NOT NULL, stretch INTEGER NOT NULL, count INTEGER NOT NULL, ends_ms INTEGER NOT NULL, PRIMARY KEY (kind, whose, stretch))`,
  sql`CREATE INDEX ${t}_by_end ON ${t} (ends_ms)`,
]);

// canon:54cr6t — Knocks turned away are counted as totals only
export const TURNED_AWAY = table("turned_away", "never", ["day"], (t) => [
  sql`CREATE TABLE ${t} (day TEXT PRIMARY KEY, count INTEGER NOT NULL, while_full INTEGER NOT NULL)`,
]);

/** Whether the gatekeeper is on, in one row. */
export const GATEKEEPER = table("gatekeeper", "exported", ["one"], (t) => [
  sql`CREATE TABLE ${t} (one INTEGER PRIMARY KEY, is_on INTEGER NOT NULL, by_member TEXT NOT NULL, at TEXT NOT NULL)`,
]);

/** Each sender, in the order they came to be held here. `digest` is their secret's, and `key_mark` says under which key
 *  it was made, the team's own or that of a Civicsmith a copy came from (`EARLIER_KEY`); whoever has
 *  the same is one sender. Of several digests of one secret the one that stands for it is here (`OTHER_DIGEST`). `gave_openly` says that something of
 *  theirs every member could see was cleared, so that they are still seen by all. */
// canon:8wv430 — A knocker's secret shows several knocks are one source's, and proves possession, never identity
export const SOURCE = table("source", LOCKED, ["source"], (t) => [
  sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY AUTOINCREMENT, source TEXT NOT NULL UNIQUE, digest TEXT, key_mark TEXT, pseudonym TEXT, gave_openly INTEGER NOT NULL DEFAULT 0)`,
  sql`CREATE INDEX ${t}_by_digest ON ${t} (digest) WHERE digest IS NOT NULL`,
]);

/** The key of each Civicsmith that this record came from, as a member's part of a copy brought it: `mark` tells which it
 *  is and nothing of it, and `sealed` is the key under this team's own (`keys.ts`). */
// canon:t0cxsk — No secret is ever written into the record
// canon:e7sb3z — A source with no account consents by presenting their secret
export const EARLIER_KEY = table("earlier_key", LOCKED, ["mark"], (t) => [
  sql`CREATE TABLE ${t} (mark TEXT PRIMARY KEY, sealed BLOB NOT NULL)`,
]);

/** Each other digest that a sender's secret was known by, under which key it was made, and the one that stands for it in
 *  `SOURCE`, which no row here has as its own `digest`: so that a part opened later finds whoever it brings by the
 *  digest they had, and a key that was lost leaves the others. */
// canon:8wv430 — A knocker's secret shows several knocks are one source's, and proves possession, never identity
// canon:e7sb3z — A source with no account consents by presenting their secret
export const OTHER_DIGEST = table("other_digest", LOCKED, ["digest"], (t) => [
  sql`CREATE TABLE ${t} (digest TEXT PRIMARY KEY, key_mark TEXT NOT NULL, stands TEXT NOT NULL, stands_mark TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_stands ON ${t} (stands)`,
]);

/** Each removal: of an item here (`was`), or of a document elsewhere whose bytes an item still holds. The digest is kept
 *  only while something still holds the bytes, by which those who may act on them are told. One put back from a part
 *  says only as much as that part's member could be told: `item`, `by_member`, `hold` and `reason` may be missing, and
 *  `at` be a day. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const REMOVED = table("removed", LOCKED, ["removal"], (t) => [
  sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY AUTOINCREMENT, removal TEXT NOT NULL UNIQUE, was TEXT NOT NULL, item TEXT, document TEXT, ground TEXT NOT NULL, by_member TEXT, at TEXT NOT NULL, hold TEXT, reason TEXT, capture TEXT)`,
  sql`CREATE INDEX ${t}_by_item ON ${t} (item)`,
  sql`CREATE INDEX ${t}_by_capture ON ${t} (capture) WHERE capture IS NOT NULL`,
]);

/** The items put back from a team's copy and cleared since, so that a part opened later brings none of them again: who
 *  could see each, and nothing of what it held. */
// canon:84qp3v — Discarded knocks go to an archive cleared on a short schedule, and while a litigation hold stands a locked copy of them stays
export const CLEARED = table("cleared", LOCKED, ["item"], (t) => [
  sql`CREATE TABLE ${t} (item TEXT PRIMARY KEY, kind TEXT NOT NULL, about TEXT, source TEXT, answer_to TEXT, at TEXT NOT NULL)`,
]);

/** Each item expunged by itself, by a digest of its id alone: every part holds these, so that an earlier copy's part
 *  brings none of it, though its member may see the item no longer. `own` says that it was expunged here. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:m3nb22 — A count is a disclosure
export const GONE = table("gone", LOCKED, ["mark"], (t) => [
  sql`CREATE TABLE ${t} (mark TEXT PRIMARY KEY, own INTEGER NOT NULL)`,
]);

/** Each address a longer one was cut back to here, and how many reasons were rewritten by it. The longer is kept
 *  nowhere. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const CUT = table("cut", "never", ["kept"], (t) => [
  sql`CREATE TABLE ${t} (kept TEXT PRIMARY KEY, times INTEGER NOT NULL)`,
]);

/** The feed of items of which something changed that may change what is known or told of a source. */
export const CHANGED = table("changed", "never", ["position"], (t) => [
  sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY AUTOINCREMENT, item TEXT NOT NULL, source TEXT, document TEXT)`,
]);

/** How far the feed of documents that are gone was read, and when clearing is next tried after a litigation hold
 *  stopped it. */
export const PLACE = table("place", "never", ["name"], (t) => [
  sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value INTEGER NOT NULL)`,
]);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  ITEM,
  CONTENT,
  FILE,
  PUTTING,
  COUNTED,
  TURNED_AWAY,
  GATEKEEPER,
  SOURCE,
  EARLIER_KEY,
  OTHER_DIGEST,
  REMOVED,
  CLEARED,
  GONE,
  CUT,
  CHANGED,
  PLACE,
]);
