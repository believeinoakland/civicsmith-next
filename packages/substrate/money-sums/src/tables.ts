// What this package keeps in the meaning scope, under no project: each check's stated parameters, and the detectors with
// their switches, their gates and what they noticed. Every row is team data a whole-store purge clears.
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

/** Every statement of a check's parameter, numbered in the order made: its value and citation (as JSON), and the
 *  contract it is stated for (`''` for every contract). The latest for a contract governs, else the latest for all. */
// canon:g5cxf1 — A check's threshold or share is a cited parameter of its definition, never a default
export const CHECK_PARAMETER = table(
  "check_parameter",
  "exported",
  "mutable",
  [],
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, check_name TEXT NOT NULL, name TEXT NOT NULL, value TEXT NOT NULL, cites TEXT NOT NULL, contract TEXT NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_check ON ${t} (check_name, name, contract, seq)`,
  ]),
);

/** Every detector's version, never changed: its label, population, condition and parameters (as JSON), denominator,
 *  derivation, whether the machine ships it, who defined it and when. */
// canon:7078en — A detector is data-defined and carries its denominator and its cited derivation
export const DETECTOR_VERSION = table(
  "detector_version",
  "exported",
  "append-only",
  ["detector", "version"],
  created((t) => [
    sql`CREATE TABLE ${t} (detector TEXT NOT NULL, version INTEGER NOT NULL, label TEXT NOT NULL, population TEXT NOT NULL, condition TEXT NOT NULL, parameters TEXT NOT NULL, denominator TEXT NOT NULL, derivation TEXT NOT NULL, shipped INTEGER NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
  ]),
);

/** Every switch of a detector for a project, numbered in the order made; the latest for a project governs. */
// canon:tzr9r5 — A joined participant who holds contribute switches a detector, pattern or interest check off or on for a project
export const DETECTOR_SWITCH = table(
  "detector_switch",
  "exported",
  "mutable",
  [],
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, detector TEXT NOT NULL, project TEXT NOT NULL, switched_on INTEGER NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_detector ON ${t} (detector, project, seq)`,
  ]),
);

/** Every gate recorded for a detector's version, numbered in the order made; the latest governs. */
// canon:4ehffh — A detector version's results are shown only where its measured false-alarm rate is at most 20%
export const DETECTOR_GATE = table(
  "detector_gate",
  "exported",
  "mutable",
  [],
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, detector TEXT NOT NULL, version INTEGER NOT NULL, gold_set TEXT NOT NULL, rate REAL NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_version ON ${t} (detector, version, seq)`,
  ]),
);

/** What the detectors noticed, held apart: one row per detector version and subject, keyed by both and the inputs read,
 *  so a run over unchanged inputs writes nothing; the result as answered (as JSON) but for its version and when it was
 *  found, which are the columns `version` and `made_at`; and why it is undetermined, `null` where it is noticed. A
 *  result whose subject no longer raises it is removed by the next run. */
// canon:9pp8x7 — A detector's results are held apart and reach members only as "Noticed", the machine's, as a hypothesis
export const DETECTOR_RESULT = table(
  "detector_result",
  "administrators_only",
  "mutable",
  [],
  created(
    (t) => [
      sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, result_key TEXT NOT NULL UNIQUE, detector TEXT NOT NULL, version INTEGER NOT NULL, subject TEXT NOT NULL, noticed TEXT NOT NULL, undetermined TEXT, made_at TEXT NOT NULL)`,
      sql`CREATE INDEX ${t}_by_detector ON ${t} (detector, version, subject)`,
    ],
    (t) => [
      sql`CREATE INDEX ${t}_by_found ON ${t} (detector, version, made_at, result_key) WHERE undetermined IS NULL`,
    ],
  ),
);

/** Whether the detectors must run again: a row while any fact, set act, detector or switch changed since the last run. */
export const DETECTORS_DUE = table(
  "detectors_due",
  "exported",
  "mutable",
  [],
  created((t) => [sql`CREATE TABLE ${t} (one INTEGER PRIMARY KEY CHECK (one = 1), since TEXT NOT NULL)`]),
);

/** What the detectors' last run read the fiscal years by: one row once they have run, `years` the digest of it, or `null`
 *  where no fact's period was held undetermined, so that no year bears on the results. It never leaves the team, so a
 *  copy put back runs its detectors again. */
export const DETECTORS_READ = table(
  "detectors_read",
  "never",
  "mutable",
  [],
  created((t) => [sql`CREATE TABLE ${t} (one INTEGER PRIMARY KEY CHECK (one = 1), years TEXT)`]),
);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  CHECK_PARAMETER,
  DETECTOR_VERSION,
  DETECTOR_SWITCH,
  DETECTOR_GATE,
  DETECTOR_RESULT,
  DETECTORS_DUE,
  DETECTORS_READ,
]);
