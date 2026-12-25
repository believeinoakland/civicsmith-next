// The tables of patterns in the meaning scope, none under a project; a switch names its project in its row. Every row is
// team data a whole-store purge clears.
import { declareTable, type ExportClass, type Migration, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";

const table = (name: string, exportClass: ExportClass, statements: Migration["statements"]) =>
  must(
    declareTable({
      name,
      mode: "mutable",
      key: [],
      purge: "clear",
      exportClass,
      bundleColumn: null,
      migrations: [{ step: 1, statements }],
    }),
    `the table ${name}`,
  );

/** Every gate recorded for a pattern's version, numbered in the order made; the latest governs, the earlier kept. */
// canon:v5ew0a — An administrator records a pattern's false-alarm rate
export const PATTERN_GATE = table("pattern_gate", "exported", (t) => [
  sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, pattern TEXT NOT NULL, version INTEGER NOT NULL, gold_set TEXT NOT NULL, rate TEXT NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_version ON ${t} (pattern, version, seq)`,
]);

/** Every switch of a pattern for a project, numbered in the order made; the latest for a project governs. */
// canon:tzr9r5 — A joined participant who holds contribute switches a detector, pattern or interest check off or on for a project
export const PATTERN_SWITCH = table("pattern_switch", "exported", (t) => [
  sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, pattern TEXT NOT NULL, project TEXT NOT NULL, switched_on INTEGER NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_project ON ${t} (pattern, project, seq)`,
]);

/** The patterns' results, held apart from every fact: one row per result, keyed by its pattern, version, value and
 *  what it rests on, so a run over unchanged data writes nothing; the result as answered (as JSON) but for when it was
 *  found, the uses it rests on, each with the kind of act the run read (as JSON), and when a run first raised it, which is when it was found. */
// canon:m659tj — A pattern's result is labeled the machine's, in the hypothesis layer, shown as "Noticed"; a pattern runs in every project unless a member taking part switches it off
export const PATTERN_RESULT = table("pattern_result", "administrators_only", (t) => [
  sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, result_key TEXT NOT NULL UNIQUE, pattern TEXT NOT NULL, version INTEGER NOT NULL, result TEXT NOT NULL, rests_on TEXT NOT NULL, made_at TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_pattern ON ${t} (pattern, version, seq)`,
]);

/** When the patterns last ran, on this copy: its row says nothing of the record, and one that a copy holding nothing
 *  had written would stop a team's copy from being put back into it, so it never leaves. */
export const PATTERNS_RUN = table("patterns_run", "never", (t) => [
  sql`CREATE TABLE ${t} (one INTEGER PRIMARY KEY CHECK (one = 1), at TEXT NOT NULL)`,
]);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  PATTERN_GATE,
  PATTERN_SWITCH,
  PATTERN_RESULT,
  PATTERNS_RUN,
]);
