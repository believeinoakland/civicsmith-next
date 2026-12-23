// Acquisition's tables, in the corpus scope. Every row about a document names it, so its purge takes them all; the
// measurements of engines name none. What a reading found, what members stated and the measurements are exported; what
// waits, what a machine proposed, and what a part was interpreted for never are.
import { declareTable, type ExportClass, type Migration, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";

type Kept = {
  readonly key: readonly string[];
  readonly exportClass?: ExportClass;
  /** Of no document, and not cleared by a purge. */
  readonly ofNone?: true;
  readonly derivedFrom?: readonly string[];
};

// canon:h6t7f0 — Every change to a package's tables ships with its migration
const table = (name: string, kept: Kept, statements: Migration["statements"]): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "mutable",
      key: kept.key,
      purge: kept.ofNone === true ? "exempt" : "clear",
      exportClass: kept.exportClass ?? "never",
      derivedFrom: kept.derivedFrom ?? [],
      bundleColumn: kept.ofNone === true ? null : "document",
      migrations: [{ step: 1, statements }],
    }),
    `the table ${name}`,
  );

/** Each document that came into use: its capture; `current`, the reading whose text it has, one that is landing for the
 *  first time and one that was refused whole included; and the next number a unit of it is given. Its name and address
 *  are capture's to tell, asked each time (`named`): an address cut back there is whole nowhere here. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const DOCUMENT = table("document", { key: ["document"], exportClass: "exported" }, (t) => [
  sql`CREATE TABLE ${t} (document TEXT PRIMARY KEY, capture TEXT NOT NULL, bytes INTEGER NOT NULL, media_type TEXT, released TEXT NOT NULL, current TEXT, next_unit INTEGER NOT NULL DEFAULT 1)`,
  sql`CREATE INDEX ${t}_by_capture ON ${t} (capture)`,
]);

/** Work on a document's text that is not finished: its first reading, or what a member asked for, one of each at most.
 *  `since` is when it began to wait, or, of what a member asked for, when it last had its turn. `due` is when it is next
 *  taken up (`NULL` while the document is out of use), and while a run has it, when that run's
 *  claim ends, which `claim` marks; `tries` how often the pending step failed; `gave_up` the workers waited for in
 *  vain. */
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
export const WORK = table("work", { key: ["document", "kind"] }, (t) => [
  sql`CREATE TABLE ${t} (work_no INTEGER PRIMARY KEY AUTOINCREMENT, document TEXT NOT NULL, kind TEXT NOT NULL, since INTEGER NOT NULL, began INTEGER, due INTEGER, claim TEXT, tries INTEGER NOT NULL DEFAULT 0, stalled TEXT, gave_up TEXT NOT NULL DEFAULT '[]', reading TEXT, what TEXT, asked_by TEXT, asked_at TEXT, asked_reason TEXT, progress TEXT, UNIQUE (document, kind))`,
  sql`CREATE INDEX ${t}_by_due ON ${t} (kind, due) WHERE due IS NOT NULL`,
]);

/** Every reading a document has had. `state` is `landing` until its last piece has landed, then `held`; or `refused`,
 *  refused whole; or `failed`, an attempt that took no reading's place. `past` says that another took its place. */
// canon:7kjcr1 — Reading provenance
// canon:s4czbj — A re-read writes a new chain, marks content on the old chain stale without moving it, and records who asked, when and under which engine
export const READING = table("reading", { key: ["reading"], exportClass: "exported" }, (t) => [
  sql`CREATE TABLE ${t} (reading_no INTEGER PRIMARY KEY AUTOINCREMENT, reading TEXT NOT NULL UNIQUE, document TEXT NOT NULL, purpose TEXT NOT NULL, state TEXT NOT NULL, past INTEGER NOT NULL DEFAULT 0, began TEXT NOT NULL, ended TEXT, build TEXT, profile TEXT, title TEXT, pages INTEGER, chain TEXT, tier INTEGER, counts TEXT, words TEXT, encoding TEXT, dialect TEXT, totals TEXT, compared TEXT, provenance TEXT, producers TEXT NOT NULL DEFAULT '[]', facts TEXT, beside TEXT, content TEXT, left_unread TEXT, why TEXT, asked_by TEXT, asked_at TEXT, asked_reason TEXT)`,
  sql`CREATE INDEX ${t}_by_document ON ${t} (document, reading_no)`,
]);

/** The ladder's state between two steps, in parts, since a value of a row is bounded. */
export const LADDER = table("ladder", { key: ["reading", "part"] }, (t) => [
  sql`CREATE TABLE ${t} (reading TEXT NOT NULL, part INTEGER NOT NULL, document TEXT NOT NULL, state TEXT NOT NULL, PRIMARY KEY (reading, part)) WITHOUT ROWID`,
  sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
]);

/** The units of each reading's text. `ord` and `sub` are its place in the document's order, `sub` above 0 for a
 *  picture's words after the unit that shows it. `page` is the page it is of, `picture` the key of the picture. */
// canon:3qg8af — Indexed unit
export const UNIT = table("unit", { key: ["document", "unit"], exportClass: "exported" }, (t) => [
  sql`CREATE TABLE ${t} (document TEXT NOT NULL, unit INTEGER NOT NULL, reading TEXT NOT NULL, ord INTEGER NOT NULL, sub INTEGER NOT NULL DEFAULT 0, kind TEXT NOT NULL, says TEXT NOT NULL, place TEXT NOT NULL, text TEXT NOT NULL, lead TEXT NOT NULL, numbers TEXT, hidden INTEGER NOT NULL, level INTEGER, cell TEXT, anchor TEXT, line_rows TEXT, page INTEGER, picture TEXT, producers TEXT, machine INTEGER NOT NULL, PRIMARY KEY (document, unit))`,
  sql`CREATE INDEX ${t}_in_order ON ${t} (reading, ord, sub)`,
  sql`CREATE INDEX ${t}_by_page ON ${t} (reading, page) WHERE page IS NOT NULL`,
]);

/** Each page's account in each reading that stands or is landing, with the lines an engine read there. */
// canon:yb20jr — A reading records, per page, which tier and worker produced it, and a hash of the exact text it classified
export const PAGE = table("page", { key: ["reading", "page"], exportClass: "exported" }, (t) => [
  sql`CREATE TABLE ${t} (reading TEXT NOT NULL, page INTEGER NOT NULL, document TEXT NOT NULL, record TEXT NOT NULL, digest_checked INTEGER, lines TEXT, PRIMARY KEY (reading, page)) WITHOUT ROWID`,
  sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
]);

/** What a document holds beside its text, and what of it was not read, each kind in the document's order, several
 *  things to a row. */
export const BESIDE = table("beside", { key: ["reading", "what", "n"], exportClass: "exported" }, (t) => [
  sql`CREATE TABLE ${t} (reading TEXT NOT NULL, what TEXT NOT NULL, n INTEGER NOT NULL, document TEXT NOT NULL, items TEXT NOT NULL, PRIMARY KEY (reading, what, n)) WITHOUT ROWID`,
  sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
]);

/** The pictures that stand beside a reading's text, `key` being the place of each. `unit` is the unit of its words, with
 *  who read them, its chain and who asked, `NULL` where none is read; `tried` is the last request that ended, and
 *  gave nothing, since. `not_readable` says that no engine can be given it. */
// canon:a6w5vr — Text read off an image cited as itself is separate content with its own chain
export const PICTURE = table("picture", { key: ["reading", "picture"], exportClass: "exported" }, (t) => [
  sql`CREATE TABLE ${t} (reading TEXT NOT NULL, picture TEXT NOT NULL, document TEXT NOT NULL, ord INTEGER NOT NULL, sub INTEGER NOT NULL, page INTEGER, place TEXT NOT NULL, at TEXT, not_readable INTEGER NOT NULL, unit INTEGER, read TEXT, lines TEXT, tried TEXT, PRIMARY KEY (reading, picture)) WITHOUT ROWID`,
  sql`CREATE INDEX ${t}_in_order ON ${t} (reading, ord, sub)`,
  sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
]);

/** Every request for a picture that ended. */
export const TRY = table("try", { key: ["try_no"], exportClass: "exported" }, (t) => [
  sql`CREATE TABLE ${t} (try_no INTEGER PRIMARY KEY AUTOINCREMENT, document TEXT NOT NULL, picture TEXT NOT NULL, asked TEXT NOT NULL, ended TEXT NOT NULL, producer TEXT, gave TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_picture ON ${t} (document, picture, try_no)`,
]);

/** What the reader of a document's kind found, and what members stated, each a thing named. `source` is the reading or
 *  the stated reading it is of; `words` its label folded for a search. */
// canon:mjz0md — An entity in a reading carries a key stable across fetches, a kind, a label and named facts
export const NAMED = table("named", { key: ["source", "n"], exportClass: "exported" }, (t) => [
  sql`CREATE TABLE ${t} (named_no INTEGER PRIMARY KEY AUTOINCREMENT, source TEXT NOT NULL, n INTEGER NOT NULL, document TEXT NOT NULL, stated INTEGER NOT NULL, kind TEXT NOT NULL, key TEXT, label TEXT, words TEXT, facts TEXT NOT NULL, places TEXT NOT NULL, machine INTEGER NOT NULL, resolved INTEGER NOT NULL DEFAULT 0, UNIQUE (source, n))`,
  sql`CREATE INDEX ${t}_by_key ON ${t} (key, named_no) WHERE key IS NOT NULL`,
  sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
]);

/** Each word of each name, by which a name is found. */
export const TERM = table("term", { key: ["term", "named_no"], derivedFrom: ["named"] }, (t) => [
  sql`CREATE TABLE ${t} (term TEXT NOT NULL, named_no INTEGER NOT NULL, document TEXT NOT NULL, PRIMARY KEY (term, named_no)) WITHOUT ROWID`,
  sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
]);

/** The parts of a document that are interpreted or are to be. `kinds` holds how each kind stands; `dates` whether its
 *  dates are to be drawn; `drawn` what was given of it to the packages that hold names, dates and memberships, so that
 *  what a later reading no longer gives can be told them. */
// canon:2qbz34 — Interpretation of structured data is selective, and what is interpreted is stated on the document page
export const PART = table("part", { key: ["document", "part"] }, (t) => [
  sql`CREATE TABLE ${t} (part_no INTEGER PRIMARY KEY AUTOINCREMENT, document TEXT NOT NULL, part TEXT NOT NULL, place TEXT NOT NULL, ord INTEGER NOT NULL, kinds TEXT NOT NULL, dates INTEGER NOT NULL, drawn TEXT NOT NULL DEFAULT '{}', since INTEGER NOT NULL, due INTEGER, claim TEXT, tries INTEGER NOT NULL DEFAULT 0, UNIQUE (document, part))`,
  sql`CREATE INDEX ${t}_by_due ON ${t} (due) WHERE due IS NOT NULL`,
]);

/** Why a part is interpreted: a member's request, or a finding that cites it. Nothing is kept of an opening. */
// canon:dzsrsj — No record is kept of who opened, downloaded or asked about which file
export const REASON = table("reason", { key: ["reason"] }, (t) => [
  sql`CREATE TABLE ${t} (reason_no INTEGER PRIMARY KEY AUTOINCREMENT, reason TEXT NOT NULL, document TEXT NOT NULL, part TEXT NOT NULL, how TEXT NOT NULL, member TEXT, at TEXT, question TEXT, project TEXT, proposal TEXT, uptake TEXT, UNIQUE (reason, part))`,
  sql`CREATE INDEX ${t}_by_part ON ${t} (document, part)`,
]);

/** What was proposed of a document, and how each was decided: `decided` is `NULL` while it is open. */
// canon:hptb16 — A machine-proposed reading is labeled as machine work and never counted as extraction coverage
export const PROPOSAL = table("proposal", { key: ["proposal"] }, (t) => [
  sql`CREATE TABLE ${t} (proposal_no INTEGER PRIMARY KEY AUTOINCREMENT, proposal TEXT NOT NULL UNIQUE, document TEXT NOT NULL, request TEXT, member TEXT, machine INTEGER NOT NULL, content TEXT NOT NULL, question TEXT, project TEXT, grades TEXT NOT NULL, cap TEXT, at TEXT NOT NULL, decided TEXT, decided_by TEXT, decided_at TEXT, decided_reason TEXT)`,
  sql`CREATE INDEX ${t}_open ON ${t} (decided, proposal_no)`,
  sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
]);

/** Who asked for work, by its request, so that the request a proposal answers is told to them alone. */
export const ASKER = table("asker", { key: ["request"] }, (t) => [
  sql`CREATE TABLE ${t} (request TEXT PRIMARY KEY, document TEXT NOT NULL, member TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
]);

/** The readings members put their name to. */
// canon:62xrte — A reading a caller carries in is the caller's assertion, with the caller's standing
export const STATED = table("stated", { key: ["stated"], exportClass: "exported" }, (t) => [
  sql`CREATE TABLE ${t} (stated_no INTEGER PRIMARY KEY AUTOINCREMENT, stated TEXT NOT NULL UNIQUE, document TEXT NOT NULL, member TEXT NOT NULL, at TEXT NOT NULL, holds TEXT NOT NULL, taken_from TEXT, justification TEXT, withdrawn_at TEXT, withdrawn_reason TEXT, due INTEGER)`,
  sql`CREATE INDEX ${t}_by_document ON ${t} (document, stated_no)`,
  sql`CREATE INDEX ${t}_by_due ON ${t} (due) WHERE due IS NOT NULL`,
]);

/** Each reading that ended, and each request for pictures, for those who follow. */
export const CHANGE = table("change", { key: ["position"], exportClass: "exported" }, (t) => [
  sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY AUTOINCREMENT, document TEXT NOT NULL, reading TEXT, before TEXT, at TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
]);

/** What a member is to be told of a reading that ended: at most one of each document for each member. */
// canon:gfggbf — A reading promises no finishing time: it shows its progress, an estimate marked "about", and a notice when it finishes or stops
export const TOLD = table("told", { key: ["document", "member"] }, (t) => [
  sql`CREATE TABLE ${t} (told_no INTEGER PRIMARY KEY AUTOINCREMENT, document TEXT NOT NULL, member TEXT NOT NULL, why TEXT NOT NULL, says TEXT NOT NULL, pictures INTEGER NOT NULL, at TEXT NOT NULL, UNIQUE (document, member))`,
  sql`CREATE INDEX ${t}_by_member ON ${t} (member, told_no)`,
]);

/** The measurements of engines. */
// canon:8yraw6 — Calibration
export const CALIBRATION = table(
  "calibration",
  { key: ["calibration"], exportClass: "exported", ofNone: true },
  (t) => [
    sql`CREATE TABLE ${t} (calibration_no INTEGER PRIMARY KEY AUTOINCREMENT, calibration TEXT NOT NULL UNIQUE, engine TEXT NOT NULL, version TEXT NOT NULL, at TEXT NOT NULL, letter TEXT, probe TEXT NOT NULL, inputs TEXT NOT NULL, scores TEXT NOT NULL, figures TEXT NOT NULL, decision TEXT NOT NULL, by TEXT NOT NULL, recorded TEXT NOT NULL, supersedes TEXT, drift TEXT, superseded_by TEXT)`,
    sql`CREATE INDEX ${t}_by_engine ON ${t} (engine, calibration_no)`,
  ],
);

/** The engines whose measuring is on. */
// canon:aqe6nw — What a consumer costs a team
export const ENGINE = table("engine", { key: ["engine"], exportClass: "exported", ofNone: true }, (t) => [
  sql`CREATE TABLE ${t} (engine TEXT PRIMARY KEY, version TEXT NOT NULL, probe TEXT NOT NULL, since TEXT NOT NULL, owed TEXT)`,
]);

/** The signals that an engine may have changed. */
// canon:80avd5 — A signal that an engine may have changed can bring the next probe forward, and nothing else
export const SIGNAL = table("signal", { key: ["signal_no"], exportClass: "exported", ofNone: true }, (t) => [
  sql`CREATE TABLE ${t} (signal_no INTEGER PRIMARY KEY AUTOINCREMENT, engine TEXT NOT NULL, source TEXT NOT NULL, at TEXT NOT NULL, probe_by TEXT NOT NULL, answered TEXT)`,
  sql`CREATE INDEX ${t}_by_engine ON ${t} (engine) WHERE answered IS NULL`,
]);

/** Which calibrations each document's current text rests on. */
export const RESTS = table("rests", { key: ["document", "calibration"], exportClass: "exported" }, (t) => [
  sql`CREATE TABLE ${t} (document TEXT NOT NULL, calibration TEXT NOT NULL, PRIMARY KEY (document, calibration)) WITHOUT ROWID`,
  sql`CREATE INDEX ${t}_by_calibration ON ${t} (calibration, document)`,
]);

/** Places kept in other packages' feeds, and the pace measured of each kind of step. */
export const MARK = table("mark", { key: ["name"], ofNone: true }, (t) => [
  sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value INTEGER NOT NULL)`,
]);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  DOCUMENT,
  WORK,
  READING,
  LADDER,
  UNIT,
  PAGE,
  BESIDE,
  PICTURE,
  TRY,
  NAMED,
  TERM,
  PART,
  REASON,
  PROPOSAL,
  ASKER,
  STATED,
  CHANGE,
  TOLD,
  CALIBRATION,
  ENGINE,
  SIGNAL,
  RESTS,
  MARK,
]);
