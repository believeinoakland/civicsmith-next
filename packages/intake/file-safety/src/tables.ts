// File safety's tables, in the corpus scope: the files taken in and when each is next scanned, whether their stored
// bytes are still theirs, their verdict notes and holds, the views and copies made, the deeper checks, the team's tools and their use, and the hourly counts. No table
// holds a member beside a file, but for those whose words released a hold.
import { declareTable, type ExportClass, type Migration, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";

type Kept = {
  readonly key: readonly string[];
  readonly exportClass?: ExportClass;
  /** Not cleared by a purge. */
  readonly stays?: true;
  /** Each row is of one document, whose purge takes it. */
  readonly ofDocument?: true;
};

// canon:h6t7f0 — Every change to a package's tables ships with its migration
const table = (name: string, kept: Kept, statements: Migration["statements"]): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "mutable",
      key: kept.key,
      purge: kept.stays === true ? "exempt" : "clear",
      exportClass: kept.exportClass ?? "never",
      derivedFrom: [],
      bundleColumn: kept.ofDocument === true ? "document" : null,
      migrations: [{ step: 1, statements }],
    }),
    `the table ${name}`,
  );

/** Each file of each document, as it arrived; `is_a` as capture says what it is. `due` is when it is
 *  next scanned, and while a run has it, when that run's claim ends; `claim` marks it. One whose bytes are altered
 *  (`BYTES`) waits with no scan until they are found whole; where `due` is `NULL`, capture gave it as not sound, and it
 *  waits to be given again. `altered_at` is written and read no more: `BYTES` took over what stood in it. `owed` is
 *  when its weekly scan fell due, which no claim and no scan that failed moves, and `null` until it was first scanned:
 *  where that gave no answer, when it was first to be tried again.
 *  `look_due` is the same for its web addresses, and `tools_due` for the tools that work on every file. `listed_at` is when every address of it came to be listed. */
// canon:xxbrrr — Every capture is queued for scanning from its receipt, each file cut from an archive as its own
export const FILE = table("file", { key: ["document", "file"], ofDocument: true }, (t) => [
  sql`CREATE TABLE ${t} (file_no INTEGER PRIMARY KEY AUTOINCREMENT, document TEXT NOT NULL, file TEXT NOT NULL, is_a TEXT NOT NULL, bytes INTEGER NOT NULL, name TEXT, media_type TEXT, fetched INTEGER NOT NULL, arrived TEXT NOT NULL, altered_at TEXT, scanned INTEGER NOT NULL DEFAULT 0, due INTEGER, owed INTEGER, claim TEXT, tries INTEGER NOT NULL DEFAULT 0, look_due INTEGER, tools_due INTEGER NOT NULL DEFAULT 0, listed_at TEXT, UNIQUE (document, file))`,
  sql`CREATE INDEX ${t}_by_file ON ${t} (file)`,
  sql`CREATE INDEX ${t}_by_due ON ${t} (scanned, due) WHERE due IS NOT NULL`,
  sql`CREATE INDEX ${t}_by_owed ON ${t} (owed) WHERE owed IS NOT NULL`,
  sql`CREATE INDEX ${t}_by_look ON ${t} (look_due) WHERE look_due IS NOT NULL`,
]);

/** Of each file whose stored bytes were ever found to be others than those captured: since when they are, `NULL` once
 *  they were found whole again, and when that was last (`altered.ts`). It leaves with a team's copy, since what was read
 *  before then may be of other bytes there too. */
// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
export const BYTES = table("bytes", { key: ["document", "file"], exportClass: "exported", ofDocument: true }, (t) => [
  sql`CREATE TABLE ${t} (document TEXT NOT NULL, file TEXT NOT NULL, altered_at TEXT, sound_at TEXT, PRIMARY KEY (document, file))`,
  sql`INSERT INTO ${t} (document, file, altered_at) SELECT document, file, altered_at FROM ${FILE} WHERE altered_at IS NOT NULL`,
]);

/** The readings of stored files whole that are owed, under way or last made. `wanted` is the latest instant at which one
 *  asked for must have begun, `NULL` where nobody waits; `due` when it is next taken up, or while a call has it, when that
 *  call's `claim` ends, and `NULL` where none is owed. `begun`, `at_byte` and `so_far` are how far one under way has
 *  come; `whole` is when the last that found the file whole was begun, and `ended` when the last ended. None travels: a
 *  reading half made says nothing of another storage. */
export const READING = table("reading", { key: ["document", "file"], ofDocument: true }, (t) => [
  sql`CREATE TABLE ${t} (document TEXT NOT NULL, file TEXT NOT NULL, wanted INTEGER, due INTEGER, claim TEXT, tries INTEGER NOT NULL DEFAULT 0, begun INTEGER, at_byte INTEGER, so_far TEXT, whole INTEGER, ended INTEGER, PRIMARY KEY (document, file))`,
  sql`CREATE INDEX ${t}_by_due ON ${t} (due) WHERE due IS NOT NULL`,
  sql`INSERT INTO ${t} (document, file, due) SELECT document, file, due FROM ${FILE} WHERE altered_at IS NOT NULL AND due IS NOT NULL`,
]);

/** The verdict notes. A row is only ever added, and leaves with its document: it is no append-only table, since a
 *  document is forgotten in its owner's transaction, which has no answer of the litigation hold's check to give.
 *  `asked` is when the look was begun, in milliseconds; `family` every name of the engine; `structure` what the check
 *  of the file's structure came to. */
// canon:k5rbvw — Verdict notes are append-only, and a re-scan adds a note
export const NOTE = table("note", { key: ["note"], exportClass: "exported", ofDocument: true }, (t) => [
  sql`CREATE TABLE ${t} (note_no INTEGER PRIMARY KEY AUTOINCREMENT, note TEXT NOT NULL UNIQUE, document TEXT NOT NULL, file TEXT NOT NULL, looked TEXT NOT NULL, tool TEXT NOT NULL, engine TEXT NOT NULL, family TEXT NOT NULL, version TEXT, signatures_at TEXT, asked INTEGER NOT NULL, at TEXT NOT NULL, result TEXT NOT NULL, findings TEXT NOT NULL, why TEXT, limit_reached TEXT, active TEXT NOT NULL, structure TEXT, deeper TEXT, carried_from TEXT)`,
  sql`CREATE INDEX ${t}_by_file ON ${t} (document, file, looked, note_no)`,
  sql`CREATE INDEX ${t}_unsigned ON ${t} (note_no) WHERE why = 'signatures_absent'`,
]);

/** The scan holds. `since` is when it last began to stand, in milliseconds; `word_*` the one word given for its
 *  release; `words` how many first words were ever given; `taken_back` every release taken back and `words_taken`
 *  every first word taken back, each with who did and why; `carried` whether it came from another document. */
// canon:hk24kp — Scan hold
export const HOLD = table("hold", { key: ["hold"], exportClass: "exported", ofDocument: true }, (t) => [
  sql`CREATE TABLE ${t} (hold_no INTEGER PRIMARY KEY AUTOINCREMENT, hold TEXT NOT NULL UNIQUE, document TEXT NOT NULL, file TEXT NOT NULL, note TEXT NOT NULL, findings TEXT NOT NULL, warning INTEGER NOT NULL, placed TEXT NOT NULL, since INTEGER NOT NULL, state TEXT NOT NULL, word_by TEXT, word_at TEXT, word_reason TEXT, words INTEGER NOT NULL DEFAULT 0, released TEXT, ended TEXT, taken_back TEXT NOT NULL DEFAULT '[]', words_taken TEXT NOT NULL DEFAULT '[]', carried INTEGER NOT NULL)`,
  sql`CREATE INDEX ${t}_by_document ON ${t} (document, file)`,
  sql`CREATE INDEX ${t}_by_file ON ${t} (file)`,
]);

/** Each time a file came into use or went out of it, for those who follow. Whether it is in use is never read here. */
export const CHANGE = table("change", { key: ["position"], ofDocument: true }, (t) => [
  sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY AUTOINCREMENT, document TEXT NOT NULL, file TEXT NOT NULL, own INTEGER NOT NULL, at TEXT NOT NULL, now_use TEXT NOT NULL, why TEXT)`,
  sql`CREATE INDEX ${t}_by_file ON ${t} (document, file, position)`,
]);

/** The documents capture is still to be told of, as judged anew. */
export const TELL = table("tell", { key: ["document"], ofDocument: true }, (t) => [
  sql`CREATE TABLE ${t} (document TEXT PRIMARY KEY)`,
]);

/** What each tool of web reputation last said of each address a file was fetched from. The address is kept as a digest:
 *  one that is cut back elsewhere is whole nowhere here. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const ADDRESS = table("address", { key: ["document", "address", "tool"], ofDocument: true }, (t) => [
  sql`CREATE TABLE ${t} (document TEXT NOT NULL, address TEXT NOT NULL, tool TEXT NOT NULL, says TEXT NOT NULL, PRIMARY KEY (document, address, tool))`,
]);

/** The view asked for of a file of a document, or of one that waits with an inbox item. It says neither who asked nor
 *  when. */
// canon:dzsrsj — No record is kept of who opened, downloaded or asked about which file
export const VIEW = table("view", { key: ["subject"], ofDocument: true }, (t) => [
  sql`CREATE TABLE ${t} (view_no INTEGER PRIMARY KEY AUTOINCREMENT, subject TEXT NOT NULL UNIQUE, document TEXT, item TEXT, file TEXT NOT NULL, bytes INTEGER NOT NULL, media_type TEXT, state TEXT NOT NULL, due INTEGER, claim TEXT, tries INTEGER NOT NULL DEFAULT 0, failed TEXT, why TEXT, cause TEXT, shown TEXT, digest TEXT, size INTEGER)`,
  sql`CREATE INDEX ${t}_by_due ON ${t} (due) WHERE due IS NOT NULL`,
  sql`CREATE INDEX ${t}_by_digest ON ${t} (digest)`,
]);

/** The deeper checks: the tools given by whoever asked, each with whether it is an outside company's; what each part
 *  said so far; the tools passed over. */
// canon:dzsrsj — No record is kept of who opened, downloaded or asked about which file
export const DEEPER = table("deeper", { key: ["deeper"], ofDocument: true }, (t) => [
  sql`CREATE TABLE ${t} (deeper_no INTEGER PRIMARY KEY AUTOINCREMENT, deeper TEXT NOT NULL UNIQUE, document TEXT NOT NULL, file TEXT NOT NULL, asked_at TEXT NOT NULL, was_open INTEGER NOT NULL, state TEXT NOT NULL, tools TEXT NOT NULL, parts TEXT NOT NULL, passed_over TEXT NOT NULL, due INTEGER, claim TEXT, ended_at TEXT, result TEXT)`,
  sql`CREATE INDEX ${t}_by_file ON ${t} (document, file, deeper_no)`,
  sql`CREATE INDEX ${t}_by_due ON ${t} (due) WHERE due IS NOT NULL`,
]);

/** What is with a sandbox: the tool, its reference and when it is next asked; and the deeper check it is for, or none
 *  where the tool works on every file. */
export const SUBMITTED = table("submitted", { key: ["submitted_no"], ofDocument: true }, (t) => [
  sql`CREATE TABLE ${t} (submitted_no INTEGER PRIMARY KEY AUTOINCREMENT, document TEXT NOT NULL, file TEXT NOT NULL, tool TEXT NOT NULL, offered TEXT NOT NULL, reference TEXT NOT NULL, submitted_at TEXT NOT NULL, due INTEGER NOT NULL, tries INTEGER NOT NULL DEFAULT 0, deeper TEXT)`,
  sql`CREATE INDEX ${t}_by_due ON ${t} (due)`,
]);

/** The safe copy asked for of each file: the tools given; and once made, what it is and when it was last found clean. */
export const COPY = table("copy", { key: ["document", "file"], ofDocument: true }, (t) => [
  sql`CREATE TABLE ${t} (copy_no INTEGER PRIMARY KEY AUTOINCREMENT, document TEXT NOT NULL, file TEXT NOT NULL, state TEXT NOT NULL, since TEXT NOT NULL, was_open INTEGER NOT NULL, tools TEXT NOT NULL, due INTEGER, claim TEXT, tries INTEGER NOT NULL DEFAULT 0, tool TEXT, digest TEXT, size INTEGER, media_type TEXT, removed TEXT, removed_in_all INTEGER, made TEXT, clean_at INTEGER, note TEXT, why TEXT, UNIQUE (document, file))`,
  sql`CREATE INDEX ${t}_by_due ON ${t} (due) WHERE due IS NOT NULL`,
  sql`CREATE INDEX ${t}_by_digest ON ${t} (digest)`,
]);

/** Every derived file put and not yet removed, and from when one that nothing names may be removed. A purge leaves it,
 *  so that the bytes a purge orphans are still found. */
export const DERIVED = table("derived_file", { key: ["digest"], stays: true }, (t) => [
  sql`CREATE TABLE ${t} (digest TEXT PRIMARY KEY, loose_from INTEGER NOT NULL)`,
]);

/** The team's outside tools, never with a secret: `secrets` names those kept sealed. `seen` is the digest of the
 *  handling statement its administrator was shown; `troubles` how often it came to be in trouble. */
// canon:mnm1vy — AI providers and file safety tools have two catalogs, sharing only the sealed keeping of a secret
export const TOOL = table("tool", { key: ["tool"], stays: true }, (t) => [
  sql`CREATE TABLE ${t} (tool_no INTEGER PRIMARY KEY AUTOINCREMENT, tool TEXT NOT NULL UNIQUE, offered TEXT NOT NULL, kinds TEXT NOT NULL, region TEXT, host TEXT, settings TEXT NOT NULL, secrets TEXT NOT NULL, handling TEXT NOT NULL, seen TEXT NOT NULL, max_bytes INTEGER, keeping INTEGER NOT NULL, every_file INTEGER NOT NULL, budget INTEGER NOT NULL, added_by TEXT NOT NULL, added TEXT NOT NULL, tested TEXT, state TEXT NOT NULL, state_since TEXT NOT NULL, troubles INTEGER NOT NULL DEFAULT 0, list_due INTEGER, sent_to INTEGER, sent_tries INTEGER NOT NULL DEFAULT 0, sent_due INTEGER)`,
]);

/** How many calls each tool was used for in a calendar month, for the budget. */
export const SPENT = table("spent", { key: ["tool", "month"], stays: true }, (t) => [
  sql`CREATE TABLE ${t} (tool TEXT NOT NULL, month TEXT NOT NULL, calls INTEGER NOT NULL, spent_at TEXT, PRIMARY KEY (tool, month))`,
]);

/** The same by document, so that a count of them is taken through a reader's sight. */
// canon:m3nb22 — A count is a disclosure
export const USED = table("used", { key: ["tool", "month", "document"], ofDocument: true }, (t) => [
  sql`CREATE TABLE ${t} (tool TEXT NOT NULL, month TEXT NOT NULL, document TEXT NOT NULL, calls INTEGER NOT NULL, PRIMARY KEY (tool, month, document))`,
]);

/** The copies the scanner left in the organization's own storage, by their random names. */
export const LEFT = table("left_copy", { key: ["name"], stays: true }, (t) => [
  sql`CREATE TABLE ${t} (left_no INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL UNIQUE, offered TEXT NOT NULL, at TEXT NOT NULL)`,
]);

/** This package's own figures of each hour, for log tools alone. */
// canon:a13q0z — Security figures forwarded to a team's log tool are counts only, and an unread figure is sent as absent
export const COUNT = table("count", { key: ["hour", "kind"], stays: true }, (t) => [
  sql`CREATE TABLE ${t} (hour INTEGER NOT NULL, kind TEXT NOT NULL, figure INTEGER NOT NULL, PRIMARY KEY (hour, kind))`,
]);

/** Where this package has read to and what it last asked, by name. */
export const MARK = table("mark", { key: ["name"] }, (t) => [
  sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value INTEGER NOT NULL)`,
]);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  FILE,
  BYTES,
  READING,
  NOTE,
  HOLD,
  CHANGE,
  TELL,
  ADDRESS,
  VIEW,
  DEEPER,
  SUBMITTED,
  COPY,
  DERIVED,
  TOOL,
  SPENT,
  USED,
  LEFT,
  COUNT,
  MARK,
]);
