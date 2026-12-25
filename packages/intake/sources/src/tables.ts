// Sources' tables, in the corpus scope. No other package reads one, a purge clears none, and none is ever exported.
// What a person said of themselves, and what is known of them, stands in tables of its own (`content`, `detail`,
// `consent_evidence`), so that it is removed for good while the row that says something was there stays.
import { declareTable, type Migration, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";

/** A table with its migrations: the statements that made it, then each later change to its shape, in the order made. */
// canon:h6t7f0 — Every change to a package's tables ships with its migration
// canon:xvmk0h — A source's records are exempt from purge and never leak
// canon:m99y27 — A source's disclosures, details, read log and marks are never exported
const table = (
  name: string,
  mode: "mutable" | "append-only",
  key: readonly string[],
  ...steps: readonly Migration["statements"][]
): TableDeclaration =>
  must(
    declareTable({
      name,
      mode,
      key,
      purge: "exempt",
      exportClass: "never",
      bundleColumn: null,
      migrations: steps.map((statements, at) => ({ step: at + 1, statements })),
    }),
    `the table ${name}`,
  );

// ---- the inbox ----

/** Each item of the inbox: its kind; when it came; where it stands (`state`: new, pulled, recorded or discarded); who
 *  sent it; what a source answered; what an item of another package's kind is about; the last thing done with it; and
 *  the document its file became, with the name of the arrival by which it came (`arrival`) and its instant.
 *  `links_only`, `spared` and `judged` are the gatekeeper's. */
// canon:zs2kg2 — Inbox
// canon:kdt899 — What arrives at the doorbell is material, never an act
export const ITEM = table("item", "mutable", ["item"], (t) => [
  sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY AUTOINCREMENT, item TEXT NOT NULL UNIQUE, kind TEXT NOT NULL, received TEXT NOT NULL, received_ms INTEGER NOT NULL, state TEXT NOT NULL, source TEXT, secret INTEGER NOT NULL DEFAULT 0, fingerprint TEXT, about TEXT, answer TEXT, answer_to TEXT, answer_entry TEXT, answered_at TEXT, links_only INTEGER NOT NULL DEFAULT 0, spared INTEGER NOT NULL DEFAULT 0, judged INTEGER NOT NULL DEFAULT 0, act TEXT, act_by TEXT, act_gatekeeper TEXT, act_at TEXT, act_reason TEXT, clears_ms INTEGER, document TEXT, arrived TEXT, arrival TEXT, filed_by TEXT, held_already INTEGER, project TEXT, expunged TEXT)`,
  sql`CREATE INDEX ${t}_by_source ON ${t} (source)`,
  sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
  sql`CREATE UNIQUE INDEX ${t}_by_arrival ON ${t} (arrival) WHERE arrival IS NOT NULL`,
  sql`CREATE INDEX ${t}_by_clearing ON ${t} (clears_ms) WHERE clears_ms IS NOT NULL`,
]);

/** What an item's sender gave: the file, with the name and type they gave it, their words, and their contact, which
 *  stands nowhere else. `waits` is whether the file is still held for this item outside the record. */
// canon:jgsbj4 — The knocker's note travels with the capture as their words; their contact detail never leaves the inbox
export const CONTENT = table("content", "mutable", ["item"], (t) => [
  sql`CREATE TABLE ${t} (item TEXT PRIMARY KEY, capture TEXT, bytes INTEGER, name TEXT, media_type TEXT, words TEXT, contact TEXT, waits INTEGER NOT NULL)`,
  sql`CREATE INDEX ${t}_by_capture ON ${t} (capture)`,
]);

/** The files put outside the record, and when each is next to be dropped, `null` while something holds it. */
export const FILE = table("file", "mutable", ["capture"], (t) => [
  sql`CREATE TABLE ${t} (capture TEXT PRIMARY KEY, drop_due INTEGER)`,
]);

/** The files a call is putting now for an item it has not written yet, each until the call can no longer be running. */
export const PUTTING = table("putting", "mutable", ["putting"], (t) => [
  sql`CREATE TABLE ${t} (putting TEXT PRIMARY KEY, capture TEXT NOT NULL, until_ms INTEGER NOT NULL)`,
  sql`CREATE INDEX ${t}_by_capture ON ${t} (capture)`,
]);

/** How many arrivals of a kind came in each stretch, from one sender or in all, until no bound reaches the stretch. */
// canon:by3gze — At most 5 knocks from one source and 10 in total in any 10 minutes
export const COUNTED = table("counted", "mutable", ["kind", "whose", "stretch"], (t) => [
  sql`CREATE TABLE ${t} (kind TEXT NOT NULL, whose TEXT NOT NULL, stretch INTEGER NOT NULL, count INTEGER NOT NULL, ends_ms INTEGER NOT NULL, PRIMARY KEY (kind, whose, stretch))`,
  sql`CREATE INDEX ${t}_by_end ON ${t} (ends_ms)`,
]);

// canon:54cr6t — Knocks turned away are counted as totals only
export const TURNED_AWAY = table("turned_away", "mutable", ["day"], (t) => [
  sql`CREATE TABLE ${t} (day TEXT PRIMARY KEY, count INTEGER NOT NULL, while_full INTEGER NOT NULL)`,
]);

/** Whether the gatekeeper is on, in one row. */
export const GATEKEEPER = table("gatekeeper", "mutable", ["one"], (t) => [
  sql`CREATE TABLE ${t} (one INTEGER PRIMARY KEY, is_on INTEGER NOT NULL, by_member TEXT NOT NULL, at TEXT NOT NULL)`,
]);

// ---- sources ----

/** Each source. `digest` is their secret's, under the team's key; `gave_openly` that something of theirs every member
 *  could see was cleared and more is held of them than who says they know them, so that they are still seen by all. */
// canon:8wv430 — A knocker's secret shows several knocks are one source's, and proves possession, never identity
export const SOURCE = table("source", "mutable", ["source"], (t) => [
  sql`CREATE TABLE ${t} (source TEXT PRIMARY KEY, digest TEXT UNIQUE, pseudonym TEXT, at TEXT NOT NULL, gave_openly INTEGER NOT NULL DEFAULT 0)`,
]);

/** Each entry of a source's history, without what only its readers are told. */
// canon:gd690k — A source is held as a dated, attributed history of disclosures
export const ENTRY = table("entry", "append-only", ["entry"], (t) => [
  sql`CREATE TABLE ${t} (entry TEXT NOT NULL UNIQUE, source TEXT NOT NULL, at TEXT NOT NULL, by_member TEXT NOT NULL, kind TEXT NOT NULL, attribute TEXT, how TEXT NOT NULL, known_to TEXT NOT NULL, stored INTEGER NOT NULL, supersedes TEXT, confirms TEXT)`,
  sql`CREATE INDEX ${t}_by_source ON ${t} (source)`,
]);

/** What only an entry's readers are told: the detail, or the other source of a link; the evidence; who made a hostile
 *  claim, and when. And where the public can already read it, which is told to everyone the entry is. */
export const DETAIL = table("detail", "append-only", ["entry"], (t) => [
  sql`CREATE TABLE ${t} (entry TEXT NOT NULL UNIQUE, value TEXT, link_to TEXT, evidence TEXT NOT NULL, claimed_by TEXT, claimed_on TEXT, public_at TEXT, public_document TEXT)`,
  sql`CREATE INDEX ${t}_by_link ON ${t} (link_to)`,
  sql`CREATE INDEX ${t}_by_public ON ${t} (public_document)`,
]);

// canon:zy2aav — A stored detail names who may read it, and every read is logged
export const READER = table("reader", "append-only", ["entry", "member"], (t) => [
  sql`CREATE TABLE ${t} (entry TEXT NOT NULL, member TEXT NOT NULL, UNIQUE (entry, member))`,
  sql`CREATE INDEX ${t}_by_member ON ${t} (member)`,
]);

/** What a source had given that an entry's recorder could see as they recorded it, each an item or a document: whoever
 *  sees all of it now sees the entry. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const LEARNED_FROM = table("learned_from", "append-only", ["entry", "given"], (t) => [
  sql`CREATE TABLE ${t} (entry TEXT NOT NULL, given TEXT NOT NULL, UNIQUE (entry, given))`,
]);

/** Every statement of who gave one arrival, by the arrival's name; the latest of an arrival governs. Its document, its
 *  instant and who brought it stand beside the name, which alone doesn't tell them once the document is expunged. */
export const GIVER = table("giver", "append-only", ["statement"], (t) => [
  sql`CREATE TABLE ${t} (statement TEXT NOT NULL UNIQUE, document TEXT NOT NULL, arrival TEXT NOT NULL, arrived TEXT NOT NULL, brought_by TEXT, source TEXT, by_member TEXT NOT NULL, at TEXT NOT NULL, reason TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
  sql`CREATE INDEX ${t}_by_arrival ON ${t} (arrival)`,
  sql`CREATE INDEX ${t}_by_source ON ${t} (source)`,
]);

/** Each member's word on whether they know who a source is; their latest governs. */
// canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
export const KNOWING = table("knowing", "append-only", ["statement"], (t) => [
  sql`CREATE TABLE ${t} (statement TEXT NOT NULL UNIQUE, source TEXT NOT NULL, by_member TEXT NOT NULL, knows INTEGER NOT NULL, at TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_source ON ${t} (source)`,
]);

/** Every statement of what shows a document genuine, the latest governing; `shown_by`, `who` and `how` are `null` where
 *  nothing does. Its words tell of what the document holds, so they go when it does. */
// canon:qbvmsv — A withheld source's document counts one letter lower in a published case, unless it is shown independently to be genuine
export const GENUINE = table("genuine", "mutable", ["statement"], (t) => [
  sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY AUTOINCREMENT, statement TEXT NOT NULL UNIQUE, document TEXT NOT NULL, shown_by TEXT, who TEXT, how TEXT, by_member TEXT NOT NULL, at TEXT NOT NULL, reason TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
]);

/** Each question made for a source to answer by their secret. */
export const ASKED = table("asked", "append-only", ["ask"], (t) => [
  sql`CREATE TABLE ${t} (ask TEXT NOT NULL UNIQUE, source TEXT NOT NULL, asked_to TEXT NOT NULL, entry TEXT, by_member TEXT NOT NULL, at TEXT NOT NULL)`,
]);

/** Each consent and withdrawal: of what (`given_of`, a `ConsentTo` or everything, and `entry`, the entry it is about,
 *  `null` for none); and when it was given, apart from when it was recorded. */
// canon:f5684r — A consent covers one entry for one audience
export const CONSENT = table("consent", "append-only", ["consent"], (t) => [
  sql`CREATE TABLE ${t} (consent TEXT NOT NULL UNIQUE, source TEXT NOT NULL, given_of TEXT NOT NULL, entry TEXT, gives TEXT NOT NULL, given TEXT NOT NULL, given_ms INTEGER NOT NULL, recorded TEXT NOT NULL, by_member TEXT NOT NULL, by_secret INTEGER NOT NULL)`,
  sql`CREATE INDEX ${t}_by_source ON ${t} (source)`,
]);

export const CONSENT_EVIDENCE = table("consent_evidence", "append-only", ["consent"], (t) => [
  sql`CREATE TABLE ${t} (consent TEXT NOT NULL UNIQUE, evidence TEXT NOT NULL)`,
]);

/** Each reading of a detail or of a consent's evidence. */
// canon:zy2aav — A stored detail names who may read it, and every read is logged
export const READING = table("reading", "append-only", ["reading"], (t) => [
  sql`CREATE TABLE ${t} (reading TEXT NOT NULL UNIQUE, source TEXT NOT NULL, entry TEXT, consent TEXT, by_member TEXT NOT NULL, at TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_source ON ${t} (source)`,
]);

/** Every mark on an arrival, the latest governing; `service` is `null` where a mark was taken back, and `whole` whether
 *  the longer address was found to stand elsewhere as it was cut. It keeps no address: only capture does, and cuts it. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const PAID = table("paid", "append-only", ["mark"], (t) => [
  sql`CREATE TABLE ${t} (mark TEXT NOT NULL UNIQUE, document TEXT NOT NULL, arrived TEXT NOT NULL, by_member TEXT NOT NULL, service TEXT, whole INTEGER NOT NULL, at TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
]);

// ---- what was removed, and what follows ----

/** Each removal: of an item or a detail here (`was`), or of a document elsewhere whose bytes an item still holds. The
 *  digest is kept only while something still holds the bytes, by which those who may act on them are told. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const REMOVED = table("removed", "mutable", ["position"], (t) => [
  sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY AUTOINCREMENT, removal TEXT NOT NULL UNIQUE, was TEXT NOT NULL, item TEXT, entry TEXT, document TEXT, ground TEXT NOT NULL, by_member TEXT NOT NULL, at TEXT NOT NULL, hold TEXT NOT NULL, reason TEXT, capture TEXT)`,
  sql`CREATE INDEX ${t}_by_entry ON ${t} (entry)`,
  sql`CREATE INDEX ${t}_by_capture ON ${t} (capture) WHERE capture IS NOT NULL`,
]);

/** The documents of which it is still to be told that what stands behind them changed, to what is made from them and,
 *  where `flags`, to what cites them. */
export const TELLING = table("telling", "mutable", ["seq"], (t) => [
  sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY AUTOINCREMENT, document TEXT NOT NULL, flags INTEGER NOT NULL)`,
]);

/** The feed of documents for which what may be told of who gave them may have changed. */
export const CHANGED = table("changed", "mutable", ["position"], (t) => [
  sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY AUTOINCREMENT, document TEXT NOT NULL)`,
]);

/** What each document was made from, read from capture's feed of files: capture answers it of one document that is held,
 *  and here it is asked the other way, and of one that is gone. `redacted` says that it was made from that one only as
 *  a redacted copy. */
export const MADE_FROM = table("made_from", "mutable", ["document", "origin"], (t) => [
  sql`CREATE TABLE ${t} (document TEXT NOT NULL, origin TEXT NOT NULL, redacted INTEGER NOT NULL, PRIMARY KEY (document, origin))`,
  sql`CREATE INDEX ${t}_by_origin ON ${t} (origin)`,
]);

/** How far each feed was read, and when clearing is next tried after a litigation hold stopped it. */
export const PLACE = table("place", "mutable", ["name"], (t) => [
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
  ENTRY,
  DETAIL,
  READER,
  LEARNED_FROM,
  GIVER,
  KNOWING,
  GENUINE,
  ASKED,
  CONSENT,
  CONSENT_EVIDENCE,
  READING,
  PAID,
  REMOVED,
  TELLING,
  CHANGED,
  MADE_FROM,
  PLACE,
]);
