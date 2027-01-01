// Sources' tables, in the corpus scope. No other package reads one, and a purge clears none. What is held of a source,
// and the words that show a document genuine, leave locked; paid marks, that a document was shown genuine, what each document was made from and since when it is held
// here travel in every copy; nothing else leaves. What is known of a person stands in tables of its own (`detail`, `consent_evidence`), so
// that it is removed for good while the row that says something was there stays.
//
// A row that a part of a team's copy brought says when its part was opened (`opened`), and one written here says `null`.
// The tables whose row one part can say more of than another are mutable, so that the rows of two parts are put
// together; nothing but that, an address cut back and an expunging ever changes a row of theirs.
import { declareTable, type ExportClass, type Migration, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";

/** A table with its migrations: the statements that made it, then each later change to its shape, in the order made. */
// canon:h6t7f0 — Every change to a package's tables ships with its migration
// canon:xvmk0h — A source's records are exempt from purge and never leak
const table = (
  name: string,
  mode: "mutable" | "append-only",
  exportClass: ExportClass,
  key: readonly string[],
  ...steps: readonly Migration["statements"][]
): TableDeclaration =>
  must(
    declareTable({
      name,
      mode,
      key,
      purge: "exempt",
      exportClass,
      bundleColumn: null,
      migrations: steps.map((statements, at) => ({ step: at + 1, statements })),
    }),
    `the table ${name}`,
  );

/** The class of what is held of a source: each member's part of a copy holds what of it they may see. */
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
const LOCKED = "leaves_locked";

// ---- sources ----

/** Each entry of a source's history, without what only its readers are told. `confirmed` and `judged` are of one from a
 *  part alone: whether it counted as the team's where the part was made, and when that was, since a part doesn't say
 *  that an entry confirms a claim its member doesn't see. */
// canon:gd690k — A source is held as a dated, attributed history of disclosures
export const ENTRY = table("entry", "mutable", LOCKED, ["entry"], (t) => [
  sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY AUTOINCREMENT, entry TEXT NOT NULL UNIQUE, source TEXT NOT NULL, at TEXT NOT NULL, by_member TEXT NOT NULL, kind TEXT NOT NULL, attribute TEXT, how TEXT NOT NULL, known_to TEXT NOT NULL, stored INTEGER NOT NULL, supersedes TEXT, confirms TEXT, confirmed INTEGER, judged TEXT)`,
  sql`CREATE INDEX ${t}_by_source ON ${t} (source)`,
]);

/** What only an entry's readers are told: the detail, or the other source of a link; the evidence; who made a hostile
 *  claim, and when. And where the public can already read it, which is told to everyone the entry is; and, for one from a
 *  part, the audiences that this opened the detail to where the part was made, and when that was (`stood` and `judged`,
 *  as in `CONSENT`). */
export const DETAIL = table("detail", "mutable", LOCKED, ["entry"], (t) => [
  sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY AUTOINCREMENT, entry TEXT NOT NULL UNIQUE, value TEXT, link_to TEXT, evidence TEXT, claimed_by TEXT, claimed_on TEXT, public_at TEXT, public_document TEXT, stood TEXT, judged TEXT)`,
  sql`CREATE INDEX ${t}_by_link ON ${t} (link_to)`,
  sql`CREATE INDEX ${t}_by_public ON ${t} (public_document)`,
]);

// canon:zy2aav — A stored detail names who may read it, and every read is logged
export const READER = table("reader", "append-only", LOCKED, ["entry", "member"], (t) => [
  sql`CREATE TABLE ${t} (entry TEXT NOT NULL, member TEXT NOT NULL, UNIQUE (entry, member))`,
  sql`CREATE INDEX ${t}_by_member ON ${t} (member)`,
]);

/** What a source had given that an entry's recorder could see as they recorded it, each an item or a document: whoever
 *  sees all of it now sees the entry. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const LEARNED_FROM = table("learned_from", "append-only", LOCKED, ["entry", "given"], (t) => [
  sql`CREATE TABLE ${t} (entry TEXT NOT NULL, given TEXT NOT NULL, UNIQUE (entry, given))`,
]);

/** Every statement of who gave one arrival, by the arrival's name; the one made last governs. Its document, its
 *  instant, who brought it and whether it came through the inbox (`pulled`) stand beside the name, which alone doesn't
 *  tell them once the document is expunged. `office` is the name of an office or a public body that gave it, which is no
 *  source: `source` is then `null`, as where nobody did. One of a document that was expunged says in a part neither who made it nor
 *  why, which nobody is told any more. */
export const GIVER = table(
  "giver",
  "mutable",
  LOCKED,
  ["statement"],
  (t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY AUTOINCREMENT, statement TEXT NOT NULL UNIQUE, document TEXT NOT NULL, arrival TEXT NOT NULL, arrived TEXT NOT NULL, brought_by TEXT, pulled INTEGER NOT NULL, source TEXT, by_member TEXT, at TEXT NOT NULL, reason TEXT, opened TEXT)`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
    sql`CREATE INDEX ${t}_by_arrival ON ${t} (arrival)`,
    sql`CREATE INDEX ${t}_by_source ON ${t} (source)`,
  ],
  (t) => [sql`ALTER TABLE ${t} ADD COLUMN office TEXT`],
);

/** Each member's word on whether they know who a source is; their latest governs. */
// canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
export const KNOWING = table("knowing", "append-only", LOCKED, ["statement"], (t) => [
  sql`CREATE TABLE ${t} (statement TEXT NOT NULL UNIQUE, source TEXT NOT NULL, by_member TEXT NOT NULL, knows INTEGER NOT NULL, at TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_source ON ${t} (source)`,
]);

/** Every statement of what shows a document genuine, the latest governing: by what kind of thing (`shown_by`, `null`
 *  where nothing does), whose it is and when. */
// canon:qbvmsv — A withheld source's document counts one letter lower in a published case, unless it is shown independently to be genuine
export const GENUINE = table("genuine", "mutable", "exported", ["statement"], (t) => [
  sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY AUTOINCREMENT, statement TEXT NOT NULL UNIQUE, document TEXT NOT NULL, shown_by TEXT, by_member TEXT NOT NULL, at TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
]);

/** The words of each such statement: `who` and `how` are `null` where nothing shows the document genuine. Whoever sees
 *  the document reads them, but they may name who gave it, so they leave as what is held of a source does. They tell of
 *  what the document holds, so they go when it does. */
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
export const GENUINE_WORDS = table("genuine_words", "mutable", LOCKED, ["statement"], (t) => [
  sql`CREATE TABLE ${t} (statement TEXT PRIMARY KEY, who TEXT, how TEXT, reason TEXT NOT NULL)`,
]);

/** Each question made for a source to answer by their secret. In a part `by_member` is told to nobody but whoever
 *  asked. */
export const ASKED = table("asked", "mutable", LOCKED, ["ask"], (t) => [
  sql`CREATE TABLE ${t} (ask TEXT NOT NULL UNIQUE, source TEXT NOT NULL, asked_to TEXT NOT NULL, entry TEXT, by_member TEXT, at TEXT NOT NULL)`,
]);

/** Each consent and withdrawal: of what (`given_of`, a `ConsentTo` or everything, and `entry`, the entry it is about,
 *  `null` for none); when it was given, and first where it was sent more than once, apart from when it was recorded.
 *  `opened` says of a withdrawal that waited in a part too when that part was opened. `stood` is, for a consent from a
 *  part alone, what it opened where the part was made, a list of audiences and, for a claim, `"confirm"`; and `judged`,
 *  of a withdrawal too, when that was, by which a later part governs over an earlier one. */
// canon:f5684r — A consent covers one entry for one audience
export const CONSENT = table("consent", "mutable", LOCKED, ["consent"], (t) => [
  sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY AUTOINCREMENT, consent TEXT NOT NULL UNIQUE, source TEXT NOT NULL, given_of TEXT NOT NULL, entry TEXT, gives TEXT NOT NULL, given TEXT NOT NULL, given_ms INTEGER NOT NULL, first TEXT NOT NULL, recorded TEXT NOT NULL, by_member TEXT NOT NULL, by_secret INTEGER NOT NULL, opened TEXT, stood TEXT, judged TEXT)`,
  sql`CREATE INDEX ${t}_by_source ON ${t} (source)`,
]);

/** What a consent rests on, which only those who may read it are told. */
export const CONSENT_EVIDENCE = table("consent_evidence", "mutable", LOCKED, ["consent"], (t) => [
  sql`CREATE TABLE ${t} (consent TEXT PRIMARY KEY, evidence TEXT NOT NULL)`,
]);

/** Each doubt of a consent against a withdrawal that came to light: the day that was given, which is told though the
 *  withdrawal itself is in a part still closed; since when; and which a member said holds, `null` until one has. */
// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
export const DOUBT = table("doubt", "mutable", LOCKED, ["consent", "withdrawal"], (t) => [
  sql`CREATE TABLE ${t} (consent TEXT NOT NULL, withdrawal TEXT NOT NULL, given TEXT NOT NULL, since TEXT NOT NULL, holds TEXT, by_member TEXT, at TEXT, reason TEXT, PRIMARY KEY (consent, withdrawal))`,
]);

/** Each reading of a detail or of a consent's evidence. */
// canon:zy2aav — A stored detail names who may read it, and every read is logged
export const READING = table("reading", "append-only", LOCKED, ["reading"], (t) => [
  sql`CREATE TABLE ${t} (reading TEXT NOT NULL UNIQUE, source TEXT NOT NULL, entry TEXT, consent TEXT, by_member TEXT NOT NULL, at TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_source ON ${t} (source)`,
]);

/** Every mark on an arrival, the latest governing; `service` is `null` where a mark was taken back, and `whole` whether
 *  the longer address was found to stand elsewhere as it was cut. It keeps no address: only capture does, and cuts it. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const PAID = table("paid", "append-only", "exported", ["mark"], (t) => [
  sql`CREATE TABLE ${t} (mark TEXT NOT NULL UNIQUE, document TEXT NOT NULL, arrived TEXT NOT NULL, by_member TEXT NOT NULL, service TEXT, whole INTEGER NOT NULL, at TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
]);

// ---- what was removed, and what follows ----

/** Each removal of a detail, in the order made. One put back from a part says only as much as that part's member could
 *  be told: `hold` and `reason` may be missing. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const REMOVED = table("removed", "mutable", LOCKED, ["removal"], (t) => [
  sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY AUTOINCREMENT, removal TEXT NOT NULL UNIQUE, entry TEXT NOT NULL, ground TEXT NOT NULL, by_member TEXT NOT NULL, at TEXT NOT NULL, hold TEXT, reason TEXT)`,
  sql`CREATE INDEX ${t}_by_entry ON ${t} (entry)`,
]);

/** Each detail expunged that some who are not its readers could see, by a digest of its entry's id alone: every part
 *  holds these, so that an earlier copy's part brings none of it, though its member sees the entry no longer. `own` says
 *  that it was expunged here. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:m3nb22 — A count is a disclosure
export const GONE = table("gone", "mutable", LOCKED, ["mark"], (t) => [
  sql`CREATE TABLE ${t} (mark TEXT PRIMARY KEY, own INTEGER NOT NULL)`,
]);

/** Each address a longer one was cut back to here, and how many places were rewritten by it. The longer is kept
 *  nowhere. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const CUT = table("cut", "mutable", "never", ["kept"], (t) => [
  sql`CREATE TABLE ${t} (kept TEXT PRIMARY KEY, times INTEGER NOT NULL)`,
]);

/** Since when each Civicsmith that has held this record has had it, one after another as the team's copy was put back:
 *  by that a part is known to have come along, still closed, with a later copy than its own. */
// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
export const BEGUN = table("begun", "mutable", "exported", ["at"], (t) => [
  sql`CREATE TABLE ${t} (at TEXT PRIMARY KEY)`,
]);

/** The documents of which it is still to be told that what stands behind them changed, to what is made from them and,
 *  where `flags`, to what cites them. */
export const TELLING = table("telling", "mutable", "never", ["seq"], (t) => [
  sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY AUTOINCREMENT, document TEXT NOT NULL, flags INTEGER NOT NULL)`,
]);

/** The feed of documents for which what may be told of who gave them may have changed. */
export const CHANGED = table("changed", "mutable", "never", ["position"], (t) => [
  sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY AUTOINCREMENT, document TEXT NOT NULL)`,
]);

/** What each document was made from, read from capture's feed of files: capture answers it of one document that is held,
 *  and here it is asked the other way, and of one that is gone. `redacted` says that it was made from that one only as
 *  a redacted copy. */
export const MADE_FROM = table("made_from", "mutable", "exported", ["document", "origin"], (t) => [
  sql`CREATE TABLE ${t} (document TEXT NOT NULL, origin TEXT NOT NULL, redacted INTEGER NOT NULL, PRIMARY KEY (document, origin))`,
  sql`CREATE INDEX ${t}_by_origin ON ${t} (origin)`,
]);

/** How far each feed was read, and how many statements of what shows a document genuine were removed with theirs. */
export const PLACE = table("place", "mutable", "never", ["name"], (t) => [
  sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value INTEGER NOT NULL)`,
]);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  ENTRY,
  DETAIL,
  READER,
  LEARNED_FROM,
  GIVER,
  KNOWING,
  GENUINE,
  GENUINE_WORDS,
  ASKED,
  CONSENT,
  CONSENT_EVIDENCE,
  DOUBT,
  READING,
  PAID,
  REMOVED,
  GONE,
  CUT,
  BEGUN,
  TELLING,
  CHANGED,
  MADE_FROM,
  PLACE,
]);
