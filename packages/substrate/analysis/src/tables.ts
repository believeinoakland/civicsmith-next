// Analysis's tables in the meaning scope, under no project. Every row is team data a whole-store purge clears. A record
// keeps the document whose sight it follows, or the records it rests on, so each read applies the call's sight; a
// record is never changed in place but by what is written beside it (a staling, an acceptance, a withdrawal), and a
// note or a check is never changed at all. What may be too long for one row is in `HELD_JSON`.
import { declareExpungedTables } from "@civicsmith/kernel-passages";
import { declareTable, type Migration, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";

const table = (
  name: string,
  mode: "mutable" | "append-only",
  key: readonly string[],
  ...steps: readonly Migration["statements"][]
) => tableOf(name, mode, key, null, ...steps);

/** A table whose rows are each of one document, in the column named. */
const tableOf = (
  name: string,
  mode: "mutable" | "append-only",
  key: readonly string[],
  bundleColumn: string | null,
  ...steps: readonly Migration["statements"][]
) =>
  must(
    declareTable({
      name,
      mode,
      key,
      purge: "clear",
      exportClass: "exported",
      bundleColumn,
      migrations: steps.map((statements, nth) => ({ step: nth + 1, statements })),
    }),
    `the table ${name}`,
  );

/** Every calculation: its id, numbered in the order made; its engine, kind, question, terms, period, workbook,
 *  threshold, method and method note; its result key, target reading (as JSON) and when its results were computed; its
 *  status as last recomputed, whether it is stale being its stalings' to say; its acceptance, with, for a workbook, the
 *  number of the recompute kept with it; its focus; who made it and when; and, once a document it rests on is expunged,
 *  or the file of one that it was read in gave way, by which staling that was told (`gone`, empty where it was told to
 *  nobody), from when it is seen by nobody. Its inputs, recipe, results, grade facts, the passages it cites that could
 *  not be placed, and what its evaluation read besides its inputs are in `HELD_JSON`. */
// canon:9kdg28 — Calculation
// canon:37329b — A calculation is evaluated when it is created, and its results are stored under the result key
export const CALCULATION = table(
  "calculation",
  "mutable",
  [],
  (t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, id TEXT NOT NULL UNIQUE, engine TEXT NOT NULL, kind TEXT, question TEXT NOT NULL, terms TEXT NOT NULL, period TEXT NOT NULL, workbook TEXT, threshold TEXT, method TEXT NOT NULL, method_note TEXT, result_key TEXT NOT NULL, target TEXT, computed_at TEXT NOT NULL, status TEXT NOT NULL, accepted_by TEXT, accepted_at TEXT, accepted_reason TEXT, accepted_recompute INTEGER, focus TEXT, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_focus ON ${t} (focus, seq)`,
  ],
  (t) => [sql`ALTER TABLE ${t} ADD COLUMN gone TEXT`],
);

/** The rows a calculation was computed over, for each input whose rows may change afterward (money facts, and a draw as
 *  its visits stood), a run of them (as JSON) to a row here, in order; their fields stand in the calculation's `read`.
 *  Every other input reads always as it did, being named by its own bytes or never changed. */
// canon:fp4kz9 — What the case file holds
export const COMPUTED_ROW = table("computed_row", "append-only", ["calculation", "input", "seq"], (t) => [
  sql`CREATE TABLE ${t} (calculation TEXT NOT NULL, input TEXT NOT NULL, seq INTEGER NOT NULL, rows TEXT NOT NULL)`,
]);

/** What each calculation's inputs refer to, one row per reference (a table, by its stand-in, a money fact, a passage's document, a
 *  calculation, a set or a draw), so calculations are found by an input. */
export const CALC_INPUT = table("calc_input", "append-only", ["calculation", "ref"], (t) => [
  sql`CREATE TABLE ${t} (calculation TEXT NOT NULL, ref TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_ref ON ${t} (ref, calculation)`,
]);

/** By name, what stands behind a calculation, a proposal, what a member took up in one's place (`${id} uptake`) and an
 *  obligation named as measured, kept as each is written, since what it rests on can't be asked once a document is
 *  deleted: the documents of its facts, events, duties and norms; and each table by its stand-in, and each set, draw and calculation by its key or
 *  id, whose own documents are read as they stand. An empty name says that it was looked for. A document that is deleted
 *  names itself, with whom it was limited to (as JSON), by which what went with it is told to nobody more; and an id that
 *  is answered to nobody any more names the documents that were deleted, or whose file gave way, as it went. The staling
 *  that tells that a calculation went names each file it went with, by the letter's id and when that gave way. */
// canon:tnxf4b — The removal of cited material is never silent
export const BEHIND = table("behind", "mutable", [], (t) => [
  sql`CREATE TABLE ${t} (holder TEXT NOT NULL, ref TEXT NOT NULL, limited_to TEXT, PRIMARY KEY (holder, ref))`,
]);

/** What each calculation names as measured evidence: an obligation and an occurrence, with what set that running, by
 *  which it is named to a call, `null` where nothing says whom it may be shown to. An occurrence's key may be a digest of
 *  a day read in a document of the obligation, and goes with it: `gone` and a number stand in its place. */
// canon:kqg8pf — A measured occurrence may cite a calculation as its evidence
export const CALC_EVIDENCE = table("calc_evidence", "append-only", ["calculation", "obligation", "occurrence"], (t) => [
  sql`CREATE TABLE ${t} (calculation TEXT NOT NULL, obligation TEXT NOT NULL, occurrence TEXT NOT NULL, started TEXT)`,
  sql`CREATE INDEX ${t}_by_occurrence ON ${t} (occurrence, obligation)`,
]);

/** Every staling, numbered in the order marked: its id, which is a feed's position; the calculation, the input whose
 *  fingerprint changed, and when; and, where a table superseded what it was computed over, that supersession, as
 *  `substrate/datasets` names it, or a mark that its figures would now be judged otherwise, which holds as a
 *  supersession does only for a call that reads them so; `null` for any other change. A calculation is marked once for each such cause, and is
 *  stale to a call only by a cause that holds for it. A staling by a supersession that stands no more is `lapsed`,
 *  which is the number of the last staling marked by then, and one that comes to stand again is marked anew: so the
 *  rows say of any place in the feed what a calculation was stale by there. */
// canon:m3nb22 — A count is a disclosure
// canon:r2pxqg — When an input changes, the calculation is marked stale and those registered are told once; nothing recomputes by itself
export const STALED = table(
  "staled",
  "mutable",
  [],
  (t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, id TEXT NOT NULL UNIQUE, calculation TEXT NOT NULL, input TEXT NOT NULL, supersession TEXT, made_at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_calculation ON ${t} (calculation, seq)`,
  ],
  (t) => [sql`ALTER TABLE ${t} ADD COLUMN lapsed INTEGER`],
);

/** Where the staleness consumer's last pass stopped: the last calculation it read, and when the pass began. */
export const STALENESS_CURSOR = table("staleness_cursor", "mutable", [], (t) => [
  sql`CREATE TABLE ${t} (one INTEGER PRIMARY KEY CHECK (one = 1), after INTEGER NOT NULL, began TEXT NOT NULL)`,
]);

/** Every workbook: its calculation, its capture, the document whose sight it follows, its capture's grade (as JSON).
 *  What `found/formats` read of it, and its lint findings, are in `HELD_JSON`. */
// canon:wsb20m — Workbook
export const WORKBOOK = tableOf("workbook", "append-only", ["calculation"], "document", (t) => [
  sql`CREATE TABLE ${t} (calculation TEXT NOT NULL, capture TEXT NOT NULL, document TEXT NOT NULL, grade TEXT NOT NULL)`,
]);

/** Every binding of a workbook's input cells: its id, workbook, sheet, range and source (as JSON), who made it and
 *  when, and its withdrawal (as JSON), which keeps it. */
// canon:ttgdfy — Binding, of a workbook
export const WORKBOOK_BINDING = table("workbook_binding", "mutable", [], (t) => [
  sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, id TEXT NOT NULL UNIQUE, calculation TEXT NOT NULL, sheet TEXT NOT NULL, range TEXT NOT NULL, source TEXT NOT NULL, passages_undetermined TEXT NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL, withdrawn TEXT)`,
  sql`CREATE INDEX ${t}_by_workbook ON ${t} (calculation, seq)`,
]);

/** Every recompute of a workbook, latest last, by its outcome; the whole of it is in `HELD_JSON`. */
export const RECOMPUTE = table("recompute", "append-only", ["calculation", "seq"], (t) => [
  sql`CREATE TABLE ${t} (calculation TEXT NOT NULL, seq INTEGER NOT NULL, outcome TEXT NOT NULL)`,
]);

/** Every note a member recorded against a lint finding, a method note or a second check of a workbook: what it is, its
 *  content (as JSON), who and when, in the order recorded. Each is kept. */
// canon:zwwx4j — A method note states purpose, sources, steps and limitations, each required, and every note is kept
export const WORKBOOK_NOTE = table("workbook_note", "append-only", ["calculation", "seq"], (t) => [
  sql`CREATE TABLE ${t} (calculation TEXT NOT NULL, seq INTEGER NOT NULL, what TEXT NOT NULL, content TEXT NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
]);

/** Every proposal received from the work route, held apart under its own id until a member decides it: the request it
 *  answers (`null` for none), the capture it names (`null` where it is of no table's structure), who proposed it,
 *  whether as machine work, and for whom (`null` where the call names no member), when; and by whom it was taken up,
 *  when, why and what it made, a table by its stand-in; or its setting aside (as JSON: by whom, when and why). At most one of the two decides
 *  it. The proposal, and how it was taken up, are in `HELD_JSON`. */
// canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
export const PROPOSAL = table("proposal", "mutable", [], (t) => [
  sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, id TEXT NOT NULL UNIQUE, request TEXT, capture TEXT, proposer TEXT NOT NULL, machine INTEGER NOT NULL, member TEXT, made_at TEXT NOT NULL, taken_by TEXT, taken_at TEXT, taken_reason TEXT, made TEXT, set_aside TEXT)`,
]);

/** What may be too long for one value of a row, which the store refuses past about 2 MB, each a JSON text in runs:
 *  whose part of what it is (`held.ts` says), the run's place in the text, and the run. */
export const HELD_JSON = table("held_json", "mutable", [], (t) => [
  sql`CREATE TABLE ${t} (holder TEXT NOT NULL, seq INTEGER NOT NULL, run TEXT NOT NULL, PRIMARY KEY (holder, seq))`,
]);

/** How far analysis has read the record's feed of what is expunged, and each expunged document, and each file of one
 *  that gave way, that it holds something of. */
export const EXPUNGED = declareExpungedTables();

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  CALCULATION,
  COMPUTED_ROW,
  CALC_INPUT,
  BEHIND,
  CALC_EVIDENCE,
  STALED,
  STALENESS_CURSOR,
  WORKBOOK,
  WORKBOOK_BINDING,
  RECOMPUTE,
  WORKBOOK_NOTE,
  PROPOSAL,
  HELD_JSON,
  EXPUNGED.read,
  EXPUNGED.gone,
  EXPUNGED.gaveWay,
  EXPUNGED.notes,
]);
