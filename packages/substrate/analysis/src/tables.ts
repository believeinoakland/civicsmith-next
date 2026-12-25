// Analysis's tables in the meaning scope, under no project. Every row is team data a whole-store purge clears. A record
// keeps the document whose sight it follows, or the records it rests on, so each read applies the call's sight; a
// record is never changed in place but by what is written beside it (a supersession, a staling, an acceptance, a
// withdrawal), and a visit, a note or a check is never changed at all.
import { declareTable, type ExportClass, type Migration, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";

const created = (statements: Migration["statements"]): readonly Migration[] => [{ step: 1, statements }];

const table = (
  name: string,
  exportClass: ExportClass,
  mode: "mutable" | "append-only",
  key: readonly string[],
  migrations: readonly Migration[],
) =>
  must(
    declareTable({ name, mode, key, purge: "clear", exportClass, bundleColumn: null, migrations }),
    `the table ${name}`,
  );

/** Every declaration of a table, numbered in the order declared: its key; the capture and extent it was read from,
 *  the document whose sight it follows (`null` for a frozen table of uses, which follows its events) and the capture's
 *  grade (as JSON); its columns, declared header, row and byte counts and undetermined cells (as JSON); its vintage's
 *  key and vintage (as JSON); for a frozen table of uses, the events it rests on, its grades and what
 *  states each thing its rows tell (as JSON); its focus;
 *  who declared it and when. One key may be declared more than once, from captures of the same bytes, so a table is
 *  seen through any declaration the call may see; its rows are held once. Which declaration supersedes which is read
 *  from their vintages under the call's sight, never stored, since one the call may not see supersedes nothing for it. */
// canon:kv0cy9 — Table, in analysis
// canon:w57fr8 — A table is held as canonical bytes with its schema and declared header, identified by their fingerprint
export const DATA_TABLE = table(
  "data_table",
  "exported",
  "mutable",
  [],
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, key TEXT NOT NULL, capture TEXT NOT NULL, extent TEXT NOT NULL, document TEXT, grade TEXT NOT NULL, columns TEXT NOT NULL, header TEXT NOT NULL, rows INTEGER NOT NULL, bytes INTEGER NOT NULL, undetermined_count INTEGER NOT NULL, undetermined TEXT NOT NULL, vintage_key TEXT, vintage TEXT, uses TEXT, focus TEXT, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_vintage ON ${t} (vintage_key, seq)`,
    sql`CREATE INDEX ${t}_by_key ON ${t} (key, seq)`,
  ]),
);

/** Every row of every table in canonical form: its table, its order in the table, the row number its sheet gave it,
 *  and its cells (as JSON, `null` for an empty or undetermined cell). */
// canon:cf3tg4 — An empty cell keeps its column, and each row keeps the row number its sheet gave it
export const TABLE_ROW = table(
  "table_row",
  "exported",
  "append-only",
  ["data_table", "seq"],
  created((t) => [
    sql`CREATE TABLE ${t} (data_table TEXT NOT NULL, seq INTEGER NOT NULL, row INTEGER NOT NULL, cells TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_row ON ${t} (data_table, row)`,
  ]),
);

/** The entities a roster's row names, by its roles (as JSON), as one declaration of the table resolved them on its own
 *  vintage's first day: another declaration of the same bytes holds its own, so neither tells of the other. */
// canon:6sesx5 — A payroll or staff roster stays a captured table, never copied into lines
// canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
export const ROSTER_MATCH = table(
  "roster_match",
  "exported",
  "append-only",
  ["declaration", "seq"],
  created((t) => [sql`CREATE TABLE ${t} (declaration INTEGER NOT NULL, seq INTEGER NOT NULL, resolved TEXT NOT NULL)`]),
);

/** Every adoption of a money binding: the binding's key, the table's declaration it was adopted over, whose sight it
 *  follows, its table, its roles (as JSON), who adopted it and when. One key may be adopted over several declarations
 *  of the same bytes, each answered only to who may see its own. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:883tks — Money facts are written from a table only at a member's request, from adopted column roles, for rows whose payer and payee resolve
export const MONEY_BINDING = table(
  "money_binding",
  "exported",
  "append-only",
  ["key", "declaration"],
  created((t) => [
    sql`CREATE TABLE ${t} (key TEXT NOT NULL, declaration INTEGER NOT NULL, data_table TEXT NOT NULL, roles TEXT NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
  ]).concat({ step: 2, statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN reason TEXT`] }),
);

/** Every member's request to write money facts from a table: its key, binding, the table's declarations the binding was
 *  adopted over (`adopted`) and the facts are written from (`declaration`), both of which a caller must see, the rows
 *  asked (as JSON, `null` for every row) and the reason, who asked and when, how far the consumer has come through the rows (`next`, an index
 *  into them) out of how many, and whether every row has been tried. */
// canon:r4txre — Rows that could not be written are listed with their reasons, and taking every row needs a stated reason
export const INGEST = table(
  "ingest",
  "exported",
  "mutable",
  [],
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, key TEXT NOT NULL UNIQUE, binding TEXT NOT NULL, adopted INTEGER NOT NULL, declaration INTEGER NOT NULL, rows TEXT, reason TEXT, author TEXT NOT NULL, made_at TEXT NOT NULL, next INTEGER NOT NULL, total INTEGER NOT NULL, done INTEGER NOT NULL)`,
    sql`CREATE INDEX ${t}_pending ON ${t} (done, seq)`,
  ]),
);

/** Every row's outcome of an ingest as money answered it (as JSON), in the order tried; every outcome is kept. */
// canon:t9qem8 — Money facts written from a table are attributed to the machine, and no row is written twice
export const INGEST_OUTCOME = table(
  "ingest_outcome",
  "exported",
  "append-only",
  ["ingest", "seq"],
  created((t) => [sql`CREATE TABLE ${t} (ingest TEXT NOT NULL, seq INTEGER NOT NULL, outcome TEXT NOT NULL)`]),
);

/** Every calculation: its id, numbered in the order made; its engine, kind, question, terms, period, inputs, recipe,
 *  workbook, threshold, method and method note; its result key, results, target reading and grade facts (as JSON) and
 *  when they were computed; its status as last recomputed, whether it is stale being its stalings' to say; its
 *  acceptance; its focus; who made it and when; and, for a recipe, what its evaluation read besides its inputs (`read`,
 *  as JSON), `null` in one made before that was kept. */
// canon:9kdg28 — Calculation
// canon:37329b — A calculation is evaluated when it is created, and its results are stored under the result key
export const CALCULATION = table(
  "calculation",
  "exported",
  "mutable",
  [],
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, id TEXT NOT NULL UNIQUE, engine TEXT NOT NULL, kind TEXT, question TEXT NOT NULL, terms TEXT NOT NULL, period TEXT NOT NULL, inputs TEXT NOT NULL, recipe TEXT, workbook TEXT, threshold TEXT, method TEXT NOT NULL, method_note TEXT, result_key TEXT NOT NULL, results TEXT NOT NULL, target TEXT, grade TEXT NOT NULL, passages_undetermined TEXT NOT NULL, computed_at TEXT NOT NULL, status TEXT NOT NULL, accepted_by TEXT, accepted_at TEXT, focus TEXT, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_focus ON ${t} (focus, seq)`,
  ]).concat(
    { step: 2, statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN accepted_reason TEXT`] },
    { step: 3, statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN read TEXT`] },
  ),
);

/** The rows a calculation was computed over, for each input whose rows may change afterward (money facts, and a draw as
 *  its visits stood), a run of them (as JSON) to a row here, in order; their fields stand in the calculation's `read`.
 *  Every other input reads always as it did, being named by its own bytes or never changed. */
// canon:fp4kz9 — What the case file holds
export const COMPUTED_ROW = table(
  "computed_row",
  "exported",
  "append-only",
  ["calculation", "input", "seq"],
  created((t) => [
    sql`CREATE TABLE ${t} (calculation TEXT NOT NULL, input TEXT NOT NULL, seq INTEGER NOT NULL, rows TEXT NOT NULL)`,
  ]),
);

/** What each calculation's inputs refer to, one row per reference (a table, a money fact, a passage's document, a
 *  calculation, a set or a draw), so calculations are found by an input. */
export const CALC_INPUT = table(
  "calc_input",
  "exported",
  "append-only",
  ["calculation", "ref"],
  created((t) => [
    sql`CREATE TABLE ${t} (calculation TEXT NOT NULL, ref TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_ref ON ${t} (ref, calculation)`,
  ]),
);

/** What each calculation names as measured evidence: an obligation and an occurrence, with what set that running, by
 *  which it is named to a call; `null` where nothing says whom it may be shown to, as in a row written before it was
 *  kept. */
// canon:kqg8pf — A measured occurrence may cite a calculation as its evidence
export const CALC_EVIDENCE = table(
  "calc_evidence",
  "exported",
  "append-only",
  ["calculation", "obligation", "occurrence"],
  created((t) => [
    sql`CREATE TABLE ${t} (calculation TEXT NOT NULL, obligation TEXT NOT NULL, occurrence TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_occurrence ON ${t} (occurrence, obligation)`,
  ]).concat({ step: 2, statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN started TEXT`] }),
);

/** Every staling, numbered in the order marked: its id, which is a feed's position; the calculation, the input whose
 *  fingerprint changed, and when; and, where a table superseded what it was computed over, the two declarations, the
 *  one superseded and the one superseding, both `null` for any other change. A calculation is marked once for each such
 *  cause, and is stale to a call only by a cause whose declarations the call may see. */
// canon:m3nb22 — A count is a disclosure
// canon:r2pxqg — When an input changes, the calculation is marked stale and those registered are told once; nothing recomputes by itself
export const STALED = table(
  "staled",
  "exported",
  "mutable",
  [],
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, id TEXT NOT NULL UNIQUE, calculation TEXT NOT NULL, input TEXT NOT NULL, superseded INTEGER, superseding INTEGER, made_at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_calculation ON ${t} (calculation, seq)`,
  ]),
);

/** Where the staleness consumer's last pass stopped: the last calculation it read, and when the pass began. */
export const STALENESS_CURSOR = table(
  "staleness_cursor",
  "exported",
  "mutable",
  [],
  created((t) => [
    sql`CREATE TABLE ${t} (one INTEGER PRIMARY KEY CHECK (one = 1), after INTEGER NOT NULL, began TEXT NOT NULL)`,
  ]),
);

/** Every freezing of a set, numbered in the order made: its key, the saved query in words, its ids (as JSON), how
 *  many, its focus, who froze it and when. The same ids frozen again with other words or another focus are a freezing
 *  of their own under the same key. */
// canon:hrrzmc — Frozen set
export const FROZEN_SET = table(
  "frozen_set",
  "exported",
  "mutable",
  [],
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, key TEXT NOT NULL, query TEXT NOT NULL, ids TEXT NOT NULL, size INTEGER NOT NULL, focus TEXT, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_key ON ${t} (key, seq)`,
  ]),
);

/** Every recorded draw: its key, the set or table of uses it was drawn from, the frame's hash and size, the seed, how
 *  many, the method, the keys drawn (as JSON), the question, its focus, who drew it and when. */
// canon:prp5rz — Draw
export const DRAW = table(
  "draw",
  "exported",
  "append-only",
  ["key"],
  created((t) => [
    sql`CREATE TABLE ${t} (key TEXT NOT NULL, frame TEXT NOT NULL, frame_hash TEXT NOT NULL, frame_size INTEGER NOT NULL, seed TEXT NOT NULL, n INTEGER NOT NULL, method TEXT NOT NULL, sample TEXT NOT NULL, question TEXT, focus TEXT, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
  ]),
);

/** Every visit, never changed or removed: the draw, the item, the testimony, the finding, the exhibits (as JSON), when
 *  observed (as JSON), the visitor and when it was recorded, numbered in the order recorded. */
// canon:pygct7 — A visit is a member's own firsthand testimony about one drawn item, and is never changed or removed
export const VISIT = table(
  "visit",
  "exported",
  "append-only",
  ["draw", "seq"],
  created((t) => [
    sql`CREATE TABLE ${t} (draw TEXT NOT NULL, seq INTEGER NOT NULL, item TEXT NOT NULL, testimony TEXT NOT NULL, finding TEXT NOT NULL, exhibits TEXT NOT NULL, observed_at TEXT, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
  ]),
);

/** Every gate recorded for a pattern's version, numbered in the order made; the latest governs, the earlier kept. */
// canon:v5ew0a — An administrator records a pattern's false-alarm rate
export const PATTERN_GATE = table(
  "pattern_gate",
  "exported",
  "mutable",
  [],
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, pattern TEXT NOT NULL, version INTEGER NOT NULL, gold_set TEXT NOT NULL, rate TEXT NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_version ON ${t} (pattern, version, seq)`,
  ]),
);

/** Every switch of a pattern for a project, numbered in the order made; the latest for a project governs. */
// canon:tzr9r5 — A joined participant who holds contribute switches a detector, pattern or interest check off or on for a project
export const PATTERN_SWITCH = table(
  "pattern_switch",
  "exported",
  "mutable",
  [],
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, pattern TEXT NOT NULL, project TEXT NOT NULL, switched_on INTEGER NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_project ON ${t} (pattern, project, seq)`,
  ]),
);

/** The patterns' results, held apart from every fact: one row per result, keyed by its pattern, version, value and
 *  what it rests on, so a run over unchanged data writes nothing; the result as answered (as JSON), the ids it rests on
 *  (as JSON), and when it was first written. */
// canon:m659tj — A pattern's result is labeled the machine's, in the hypothesis layer, shown as "Noticed"; a pattern runs in every project unless a member taking part switches it off
export const PATTERN_RESULT = table(
  "pattern_result",
  "administrators_only",
  "mutable",
  [],
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, result_key TEXT NOT NULL UNIQUE, pattern TEXT NOT NULL, version INTEGER NOT NULL, result TEXT NOT NULL, rests_on TEXT NOT NULL, made_at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_pattern ON ${t} (pattern, version, seq)`,
  ]),
);

/** When the patterns last ran, on this copy: its row says nothing of the record, and one that a copy holding nothing
 *  had written would stop a team's copy from being put back into it, so it never leaves. */
export const PATTERNS_RUN = table(
  "patterns_run",
  "never",
  "mutable",
  [],
  created((t) => [sql`CREATE TABLE ${t} (one INTEGER PRIMARY KEY CHECK (one = 1), at TEXT NOT NULL)`]),
);

/** Every workbook: its calculation, its capture, the document whose sight it follows, its capture's grade, what
 *  `found/formats` read of it (as JSON) and its lint findings (as JSON). */
// canon:wsb20m — Workbook
export const WORKBOOK = table(
  "workbook",
  "exported",
  "append-only",
  ["calculation"],
  created((t) => [
    sql`CREATE TABLE ${t} (calculation TEXT NOT NULL, capture TEXT NOT NULL, document TEXT NOT NULL, grade TEXT NOT NULL, envelope TEXT NOT NULL, lint TEXT NOT NULL)`,
  ]),
);

/** Every binding of a workbook's input cells: its id, workbook, sheet, range and source (as JSON), who made it and
 *  when, and its withdrawal (as JSON), which keeps it. */
// canon:ttgdfy — Binding, of a workbook
export const WORKBOOK_BINDING = table(
  "workbook_binding",
  "exported",
  "mutable",
  [],
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, id TEXT NOT NULL UNIQUE, calculation TEXT NOT NULL, sheet TEXT NOT NULL, range TEXT NOT NULL, source TEXT NOT NULL, passages_undetermined TEXT NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL, withdrawn TEXT)`,
    sql`CREATE INDEX ${t}_by_workbook ON ${t} (calculation, seq)`,
  ]),
);

/** Every recompute of a workbook (as JSON), latest last. */
export const RECOMPUTE = table(
  "recompute",
  "exported",
  "append-only",
  ["calculation", "seq"],
  created((t) => [sql`CREATE TABLE ${t} (calculation TEXT NOT NULL, seq INTEGER NOT NULL, recompute TEXT NOT NULL)`]),
);

/** Every note a member recorded against a lint finding, a method note or a second check of a workbook: what it is, its
 *  content (as JSON), who and when, in the order recorded. Each is kept. */
// canon:zwwx4j — A method note states purpose, sources, steps and limitations, each required, and every note is kept
export const WORKBOOK_NOTE = table(
  "workbook_note",
  "exported",
  "append-only",
  ["calculation", "seq"],
  created((t) => [
    sql`CREATE TABLE ${t} (calculation TEXT NOT NULL, seq INTEGER NOT NULL, what TEXT NOT NULL, content TEXT NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
  ]),
);

/** Every proposal received from the work route, held apart under its own id until a member decides it: the request it
 *  answers (`null` for none), the proposal (as JSON), who proposed it, whether as machine work, and for whom (`null`
 *  where the call names no member), when, and how it was taken up, by whom, when and what it made; or its setting aside
 *  (as JSON: by whom, when and why). At most one of the two decides it. */
// canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
export const PROPOSAL = table(
  "proposal",
  "exported",
  "mutable",
  [],
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, id TEXT NOT NULL UNIQUE, request TEXT, proposal TEXT NOT NULL, proposer TEXT NOT NULL, machine INTEGER NOT NULL, member TEXT, made_at TEXT NOT NULL, uptake TEXT, taken_by TEXT, taken_at TEXT, made TEXT)`,
  ]).concat(
    { step: 2, statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN taken_reason TEXT`] },
    { step: 3, statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN set_aside TEXT`] },
  ),
);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  DATA_TABLE,
  TABLE_ROW,
  ROSTER_MATCH,
  MONEY_BINDING,
  INGEST,
  INGEST_OUTCOME,
  CALCULATION,
  COMPUTED_ROW,
  CALC_INPUT,
  CALC_EVIDENCE,
  STALED,
  STALENESS_CURSOR,
  FROZEN_SET,
  DRAW,
  VISIT,
  PATTERN_GATE,
  PATTERN_SWITCH,
  PATTERN_RESULT,
  PATTERNS_RUN,
  WORKBOOK,
  WORKBOOK_BINDING,
  RECOMPUTE,
  WORKBOOK_NOTE,
  PROPOSAL,
]);
