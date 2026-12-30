// This package's tables, in the meaning scope under no project: adoptions, impositions, reliances, offices recorded as
// outside and benchmark declarations, each a row keyed by its `NBF` id, a withdrawal being a row beside it and never an edit; proposals, held apart in a table of
// their own; and one feed, which tells what was done to each and finds a fact by its id. The passage of a fact read from
// a document since expunged, or in a file of it that gave way since, is that document's id with no extent, by which
// nobody sees the fact (`src/expunged.ts`).
import { declareExpungedTables } from "@civicsmith/kernel-passages";
import { declareTable, type ExportClass, type Migration, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import type { BindingChanged } from "../contract.ts";
import { must } from "./outcome.ts";

const created = (statements: Migration["statements"]): readonly Migration[] => [{ step: 1, statements }];
/** How much of the norm was taken in, as JSON; `null` in a row recorded before that was asked, which doesn't say, and in one
 *  whose document was expunged. */
const TAKES: Migration = { step: 2, statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN takes TEXT`] };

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
  ]).concat(TAKES),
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
  ]).concat(TAKES),
);

/** Offices' reliance on a policy or a commitment for one of their decisions, an event. */
// canon:eznhp2 — An office that relied on a policy for one decision is held to it in its others
export const RELIANCE = table(
  "reliance",
  "exported",
  "append-only",
  ["id"],
  created((t) => [
    sql`CREATE TABLE ${t} (id TEXT NOT NULL, norm TEXT NOT NULL, body TEXT NOT NULL, decision TEXT NOT NULL, cites TEXT NOT NULL, by TEXT NOT NULL, at TEXT NOT NULL, reason TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_norm ON ${t} (norm, body)`,
  ]),
);

/** Offices outside a norm, or outside all that a body issues, passes and adopts: `norm` or `all_of`, the other `null`,
 *  and with `all_of` the kinds of norm as JSON, `null` for every one; and the first and the last day it is so, each a day, a
 *  month or a year, `null` where the passage states none, and `{}` once what it states was taken out, which is no "every day". */
// canon:3va9ag — An office outside a body's policies, laws or adopted standards is recorded once, with the passage that shows it
export const OUTSIDE = table(
  "outside",
  "exported",
  "append-only",
  ["id"],
  created((t) => [
    sql`CREATE TABLE ${t} (id TEXT NOT NULL, norm TEXT, all_of TEXT, kinds TEXT, body TEXT NOT NULL, cites TEXT NOT NULL, first_day TEXT, last_day TEXT, by TEXT NOT NULL, at TEXT NOT NULL, reason TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_norm ON ${t} (norm, body)`,
    sql`CREATE INDEX ${t}_by_all_of ON ${t} (all_of, body)`,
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

/** Proposals, each held apart under its own id: the request it answers (`null` for none), what is proposed, the parts
 *  its detail names (`null` for none), by whom, whether machine work, the project it is made for, and, once a member
 *  takes it up, what it was adopted as and how, or who set it aside, when and why. What is proposed is `null` once a
 *  document that a decided one cites is expunged, or the file it was read in gave way. */
// canon:8qs4rb — A proposed norm is stored apart, labeled with its proposer, and never read as a norm
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const PROPOSAL = table(
  "proposal",
  "exported",
  "mutable",
  ["id"],
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, id TEXT NOT NULL UNIQUE, request TEXT, proposal TEXT NOT NULL, names TEXT, project TEXT, proposer TEXT NOT NULL, machine INTEGER NOT NULL, made_at TEXT NOT NULL, adopted_as TEXT, uptake TEXT, taken_by TEXT, taken_at TEXT, aside_by TEXT, aside_at TEXT, aside_reason TEXT)`,
    sql`CREATE INDEX ${t}_by_project ON ${t} (project, seq)`,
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

/** The passages of a fact or a proposal (`subject` its id) whose place in their document could not be told when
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

/** What was done to each kind of fact, in order: the fact's id, what it is, the norms it names, the one it is of first,
 *  what was done and when. Its body, and the one all of whose norms an office is outside of, are read from its own row. */
export const CHANGE = table(
  "change",
  "exported",
  "append-only",
  ["position"],
  created((t) => [
    sql`CREATE TABLE ${t} (position INTEGER NOT NULL, subject TEXT NOT NULL, fact_kind TEXT NOT NULL, norms TEXT NOT NULL, did TEXT NOT NULL, at TEXT NOT NULL)`,
    sql`CREATE UNIQUE INDEX ${t}_by_position ON ${t} (position)`,
    sql`CREATE INDEX ${t}_by_subject ON ${t} (subject)`,
  ]),
);

/** How this package follows the documents that are expunged, and the files that gave way. */
export const EXPUNGED = declareExpungedTables();

/** The table that holds each kind of fact. */
export const TABLE_OF: Readonly<Record<BindingChanged["is"], TableDeclaration>> = {
  adoption: ADOPTION,
  imposition: IMPOSITION,
  reliance: RELIANCE,
  outside: OUTSIDE,
  benchmark: BENCHMARK,
};

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  ADOPTION,
  IMPOSITION,
  RELIANCE,
  OUTSIDE,
  BENCHMARK,
  WITHDRAWAL,
  PROPOSAL,
  PLACE_UNDETERMINED,
  CHANGE,
  EXPUNGED.read,
  EXPUNGED.gone,
  EXPUNGED.gaveWay,
  EXPUNGED.notes,
]);
