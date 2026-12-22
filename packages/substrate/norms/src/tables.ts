// The core's tables, in the meaning scope under no project. A norm's declaration is its bundle in `kernel/record`; the
// norm table holds the same declaration's shared shape in named columns, and its kind's detail as one value, so the
// reads need not open each bundle. Every fact about norms is a row of its own table, keyed by its `NRF` id and indexed
// in the fact table; a withdrawal is a row beside it, never an edit. Proposals are held apart, in their own table.
import { declareTable, type ExportClass, type Migration, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";

const created = (statements: Migration["statements"]): readonly Migration[] => [{ step: 1, statements }];

const table = (
  name: string,
  exportClass: ExportClass,
  mode: "mutable" | "append-only",
  key: readonly string[],
  migrations: readonly Migration[],
): TableDeclaration =>
  must(
    declareTable({ name, mode, key, purge: "clear", exportClass, bundleColumn: null, migrations }),
    `the table ${name}`,
  );

/** One row per norm, written with its bundle and never changed: the shared shape in named columns, structured values
 *  (issuer, source, held state, copy, period, version basis, detail) as canonical JSON, and the version of each text
 *  passage's document it was declared from. */
// canon:vnn0g9 — The records about norms are append-only, and a wrong one is withdrawn with a reason
export const NORM = table(
  "norm",
  "exported",
  "append-only",
  ["id"],
  created((t) => [
    sql`CREATE TABLE ${t} (id TEXT NOT NULL, kind TEXT NOT NULL, citation TEXT NOT NULL, issuer TEXT NOT NULL, issuer_entity TEXT, source TEXT NOT NULL, held_state TEXT NOT NULL, held TEXT NOT NULL, text_versions TEXT NOT NULL, instrument TEXT, undetermined TEXT, copy TEXT NOT NULL, period TEXT NOT NULL, basis TEXT, supersedes TEXT, declared_by TEXT NOT NULL, declared_at TEXT NOT NULL, reason TEXT NOT NULL, proposal TEXT, inquiry TEXT, restricted INTEGER NOT NULL, detail TEXT NOT NULL)`,
    sql`CREATE UNIQUE INDEX ${t}_by_id ON ${t} (id)`,
    sql`CREATE UNIQUE INDEX ${t}_by_supersedes ON ${t} (supersedes)`,
    sql`CREATE INDEX ${t}_by_instrument ON ${t} (instrument)`,
    sql`CREATE INDEX ${t}_by_kind ON ${t} (kind, id)`,
  ]),
);

/** Every fact's id, its kind (`portion`, `force`, `relation`, `override`, `adoption`, `imposition`, `benchmark`,
 *  `known_through`) and the norm it is about, so a fact is found by its id alone. */
export const FACT = table(
  "fact",
  "exported",
  "append-only",
  ["id"],
  created((t) => [
    sql`CREATE TABLE ${t} (id TEXT NOT NULL, kind TEXT NOT NULL, norm TEXT NOT NULL)`,
    sql`CREATE UNIQUE INDEX ${t}_by_id ON ${t} (id)`,
  ]),
);

/** A norm's portions: its path, the passage it points at, its requirements as quoted passages, who held it and
 *  when (`NULL` for one held before step 2, whose rows an append-only table never fills in). */
// canon:7vq4xv — What a portion requires is held as quoted passages of its text, never as a paraphrase
export const PORTION = table(
  "portion",
  "exported",
  "append-only",
  ["id"],
  created((t) => [
    sql`CREATE TABLE ${t} (id TEXT NOT NULL, norm TEXT NOT NULL, path TEXT NOT NULL, passage TEXT NOT NULL, requires TEXT NOT NULL)`,
    sql`CREATE UNIQUE INDEX ${t}_by_path ON ${t} (norm, path)`,
  ]).concat({
    step: 2,
    statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN by TEXT`, sql`ALTER TABLE ${t} ADD COLUMN at TEXT`],
  }),
);

/** Confirmed forces, one provision each. */
// canon:kmy17w — Force is held per provision, never as one flag for a whole document
export const FORCE = table(
  "force",
  "exported",
  "append-only",
  ["id"],
  created((t) => [
    sql`CREATE TABLE ${t} (id TEXT NOT NULL, norm TEXT NOT NULL, path TEXT NOT NULL, force TEXT NOT NULL, cites TEXT NOT NULL, detail TEXT NOT NULL, proposal TEXT, by TEXT NOT NULL, at TEXT NOT NULL, reason TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_norm ON ${t} (norm, path)`,
  ]),
);

/** Relations between norms, of every set: the core's two and the layers' own, each kept apart by its set. */
// canon:y2yw7h — Relations between norms are of two closed sets, never mixed in one list or one read
export const RELATION = table(
  "relation",
  "exported",
  "append-only",
  ["id"],
  created((t) => [
    sql`CREATE TABLE ${t} (id TEXT NOT NULL, kind TEXT NOT NULL, set_name TEXT NOT NULL, from_norm TEXT NOT NULL, from_path TEXT, to_norm TEXT NOT NULL, to_path TEXT, cites TEXT NOT NULL, effective TEXT, detail TEXT NOT NULL, proposal TEXT, by TEXT NOT NULL, at TEXT NOT NULL, reason TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_from ON ${t} (from_norm, set_name)`,
    sql`CREATE INDEX ${t}_by_to ON ${t} (to_norm, set_name)`,
  ]),
);

/** Overrides of one norm's portion by another's. */
// canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
export const OVERRIDE = table(
  "override",
  "exported",
  "append-only",
  ["id"],
  created((t) => [
    sql`CREATE TABLE ${t} (id TEXT NOT NULL, by_norm TEXT NOT NULL, by_path TEXT NOT NULL, target_norm TEXT NOT NULL, target_path TEXT NOT NULL, until TEXT NOT NULL, cites TEXT NOT NULL, author TEXT NOT NULL, at TEXT NOT NULL, reason TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_target ON ${t} (target_norm, target_path)`,
  ]),
);

/** Bodies' adoptions of norms, the adopting act as JSON and, when it is a norm, in its own column. */
// canon:gak90s — The adopting act is a held norm or a dated event the record holds, and the adoption starts at a date or an event
export const ADOPTION = table(
  "adoption",
  "exported",
  "append-only",
  ["id"],
  created((t) => [
    sql`CREATE TABLE ${t} (id TEXT NOT NULL, norm TEXT NOT NULL, body TEXT NOT NULL, act TEXT NOT NULL, act_norm TEXT, cites TEXT NOT NULL, start TEXT NOT NULL, detail TEXT NOT NULL, proposal TEXT, by TEXT NOT NULL, at TEXT NOT NULL, reason TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_norm ON ${t} (norm, body)`,
  ]),
);

/** Held laws' impositions of norms on named bodies. */
// canon:btmf2m — Imposition
export const IMPOSITION = table(
  "imposition",
  "exported",
  "append-only",
  ["id"],
  created((t) => [
    sql`CREATE TABLE ${t} (id TEXT NOT NULL, norm TEXT NOT NULL, body TEXT NOT NULL, by_norm TEXT NOT NULL, by_path TEXT, cites TEXT NOT NULL, proposal TEXT, author TEXT NOT NULL, at TEXT NOT NULL, reason TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_norm ON ${t} (norm, body)`,
  ]),
);

/** Members' declarations that a norm is a benchmark for a body. */
// canon:1ghqrf — Benchmark
export const BENCHMARK = table(
  "benchmark",
  "exported",
  "append-only",
  ["id"],
  created((t) => [
    sql`CREATE TABLE ${t} (id TEXT NOT NULL, norm TEXT NOT NULL, body TEXT NOT NULL, by TEXT NOT NULL, at TEXT NOT NULL, reason TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_norm ON ${t} (norm, body)`,
  ]),
);

/** Members' records that a held version is known in force through a date. */
// canon:zpzwpr — A member may record that a held version is known to be in force through a date
export const KNOWN = table(
  "known_through",
  "exported",
  "append-only",
  ["id"],
  created((t) => [
    sql`CREATE TABLE ${t} (id TEXT NOT NULL, norm TEXT NOT NULL, through TEXT NOT NULL, source TEXT NOT NULL, as_kind TEXT NOT NULL, by TEXT NOT NULL, at TEXT NOT NULL, reason TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_norm ON ${t} (norm)`,
  ]),
);

/** The parts of a norm's, a force's or a relation's detail that name passages or events (`subject` the norm's, the
 *  force's or the relation's id), held only for a detail that names any. */
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export const DETAIL_NAMES = table(
  "detail_names",
  "exported",
  "append-only",
  ["subject"],
  created((t) => [
    sql`CREATE TABLE ${t} (subject TEXT NOT NULL, names TEXT NOT NULL)`,
    sql`CREATE UNIQUE INDEX ${t}_by_subject ON ${t} (subject)`,
  ]),
);

/** The passages of a norm, a fact or a proposal (`subject` its id) whose place in their document could not be told when
 *  it was recorded, held only where there are any. */
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
export const PLACE_UNDETERMINED = table(
  "place_undetermined",
  "exported",
  "append-only",
  ["subject"],
  created((t) => [
    sql`CREATE TABLE ${t} (subject TEXT NOT NULL, passages TEXT NOT NULL)`,
    sql`CREATE UNIQUE INDEX ${t}_by_subject ON ${t} (subject)`,
  ]),
);

/** Withdrawals, one per fact, kept with who, when and why. */
// canon:vnn0g9 — The records about norms are append-only, and a wrong one is withdrawn with a reason
export const WITHDRAWAL = table(
  "withdrawal",
  "exported",
  "append-only",
  ["fact"],
  created((t) => [
    sql`CREATE TABLE ${t} (fact TEXT NOT NULL, by TEXT NOT NULL, at TEXT NOT NULL, reason TEXT NOT NULL)`,
    sql`CREATE UNIQUE INDEX ${t}_by_fact ON ${t} (fact)`,
  ]),
);

/** Proposals, each held apart under its own id: the request it answers (`null` for none), what is proposed, the parts
 *  its detail names (`null` for none), by whom, whether machine work, the project it is made for, and, once a member
 *  takes it up, what it was adopted as and how, or who set it aside, when and why. */
// canon:8qs4rb — A proposed norm is stored apart, labeled with its proposer, and never read as a norm
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const PROPOSAL = table(
  "proposal",
  "exported",
  "mutable",
  [],
  [
    ...created((t) => [
      sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, id TEXT NOT NULL UNIQUE, request TEXT, proposal TEXT NOT NULL, project TEXT, proposer TEXT NOT NULL, machine INTEGER NOT NULL, made_at TEXT NOT NULL, adopted_as TEXT, uptake TEXT, taken_by TEXT, taken_at TEXT, aside_by TEXT, aside_at TEXT, aside_reason TEXT)`,
      sql`CREATE INDEX ${t}_by_project ON ${t} (project, seq)`,
    ]),
    { step: 2, statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN names TEXT`] },
  ],
);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  NORM,
  FACT,
  PORTION,
  FORCE,
  RELATION,
  OVERRIDE,
  ADOPTION,
  IMPOSITION,
  BENCHMARK,
  KNOWN,
  WITHDRAWAL,
  PROPOSAL,
  DETAIL_NAMES,
  PLACE_UNDETERMINED,
]);
