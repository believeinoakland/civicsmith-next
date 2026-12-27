// The checks' tables in the meaning scope, under no project. Every row is team data a whole-store purge clears. What a
// check raises and whom it counted stand here alone, never on the person.
import { declareTable, type ExportClass, type Migration, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";

/** A table's migrations: the statements that made it, then each later change to its shape, in the order made. */
// canon:h6t7f0 — Every change to a package's tables ships with its migration
const created = (...steps: readonly Migration["statements"][]): readonly Migration[] =>
  steps.map((statements, at) => ({ step: at + 1, statements }));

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

/** Every interest check's version, never changed: its name, condition (as JSON), denominator, the reason given
 *  for it (`null` for one the machine ships), whether the machine ships it, who defined it and when. */
// canon:k5rxdp — Interest check
export const CHECK_VERSION = table(
  "check_version",
  "administrators_only",
  "append-only",
  ["check_id", "version"],
  created((t) => [
    sql`CREATE TABLE ${t} (check_id TEXT NOT NULL, version INTEGER NOT NULL, name TEXT NOT NULL, condition TEXT NOT NULL, denominator TEXT NOT NULL, reason TEXT, shipped INTEGER NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
  ]),
);

/** Every switch of a check for a project, in the order made; the latest for a project governs. */
// canon:tzr9r5 — A joined participant who holds contribute switches a detector, pattern or interest check off or on for a project
export const CHECK_SWITCH = table(
  "check_switch",
  "administrators_only",
  "mutable",
  [],
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, check_id TEXT NOT NULL, project TEXT NOT NULL, switched_on INTEGER NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_check ON ${t} (check_id, project, seq)`,
  ]),
);

/** Every gate recorded for a check's version, in the order made; the latest governs, the earlier kept. */
// canon:1y88pg — No check is shown before its false-alarm rate is measured on a known set
export const CHECK_GATE = table(
  "check_gate",
  "administrators_only",
  "mutable",
  [],
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, check_id TEXT NOT NULL, version INTEGER NOT NULL, gold_set TEXT NOT NULL, rate REAL NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_version ON ${t} (check_id, version, seq)`,
  ]),
);

/** What the checks noticed, held apart: each way that two records were found to match for a check's version,
 *  keyed by the two (`first_id`, `second_id`) and by what their events say (`way`, as JSON), so a run over unchanged
 *  inputs adds nothing. Beside the key, all as JSON: the two with their owners and whom each joins (`ends`), and what
 *  `Way` names, with when a run first read each so: the sectors read, with the acts that set them (`rests`), what the events say
 *  (`says`), and the lines that lead from the one to the other (`paths`) and join them (`joins`), which hold every line
 *  by which the match holds once (`Leg`), never each two that lead on from one another, however many. A row holds only
 *  so much, so these stand, in their order, in as many rows as `LINES_PART` asks (`part`, from 0), written and replaced
 *  together, of which the first alone holds the rest.
 *  Then when a run first raised the way, by whatever it was, and the pass that last did: one that no pass raises again
 *  is removed when that pass ends. What a reader is told is made of these rows as they read, one result for each match
 *  of the lines they see. */
// canon:h98657 — A check's results go to their own table, never stored on the person
export const CHECK_RESULT = table(
  "check_result",
  "administrators_only",
  "mutable",
  [],
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, check_id TEXT NOT NULL, first_id TEXT NOT NULL, version INTEGER NOT NULL, second_id TEXT NOT NULL, way TEXT NOT NULL, part INTEGER NOT NULL, ends TEXT NOT NULL, rests TEXT NOT NULL, says TEXT NOT NULL, paths TEXT NOT NULL, joins TEXT NOT NULL, made_at TEXT NOT NULL, pass INTEGER NOT NULL, UNIQUE (check_id, first_id, version, second_id, way, part))`,
  ]),
);

/** Each person a check version's denominator counts, with the facts that put them in it (as JSON): `facts` as the last
 *  completed pass held them (`null` for one no completed pass counted) and `found` as the pass under way did (`null`
 *  for one it has not reached). They stand in as many rows as `COUNT_PART` asks (`part`), since a row holds only so
 *  much. A reader's count is of the people it may see so counted, so no number is held. A version that a pass counts
 *  has a row of no person and no fact besides, which says that it was counted, though it be of nobody. */
// canon:m3nb22 — A count is a disclosure
export const CHECK_COUNT = table(
  "check_count",
  "administrators_only",
  "mutable",
  [],
  created((t) => [
    sql`CREATE TABLE ${t} (check_id TEXT NOT NULL, version INTEGER NOT NULL, person TEXT NOT NULL, part INTEGER NOT NULL, facts TEXT, found TEXT, PRIMARY KEY (check_id, version, person, part))`,
  ]),
);

/** When the checks' run last finished a pass, the mark of the lines and sectors as that pass began (`mark`), and the pass
 *  under way (its number; the last unit it finished, `null` between passes; the unit it stopped within and where in it the
 *  next firing begins, as JSON, or `null`; and the version each check stood at as it began, as JSON). It never leaves: a copy
 *  holding no row runs at once. */
export const RUN = table(
  "run",
  "never",
  "mutable",
  [],
  created((t) => [
    sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, last_ms INTEGER NOT NULL, mark TEXT NOT NULL, pass INTEGER NOT NULL, cursor TEXT, within TEXT, checks TEXT NOT NULL)`,
  ]),
);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  CHECK_VERSION,
  CHECK_SWITCH,
  CHECK_GATE,
  CHECK_RESULT,
  CHECK_COUNT,
  RUN,
]);
