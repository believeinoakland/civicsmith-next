// The tables, for every part of the package. Each lives in a project's scope, and every statement names the project,
// since a storage object may hold several. A reason a member wrote stands in a table of its own, so that it can be
// expunged and what was done stays. No case, and no part of one, is kept here.
//
// Which one place answers each fact. An act's number follows the clock and is greater than every one before
// (`nextAct` of `state.ts`); it is its position in the feed `acknowledgedAfter`.
//
//   the fact                                              its one place
//   what an owner acknowledged, and how it stood then     `acknowledged`, the newest row of one thing
//   why they rely on a document nothing confirms          `acknowledged_words`, by the act
//   that a case came of a draft, so its acknowledgments
//   ended                                                 `closed`, by the edition
//   that an outcome an edition states is still to be told `outcome_owed`: a row is what is owed
//   that something was expunged, and under which hold     `expunged`
//   the secret of `AsShown` and of marks in the pins       `kept`, drawn anew in a copy put back
//
// Worked out at each read and kept nowhere: whether an acknowledgment still stands (`STANDS` of `standing.ts`), what
// a case is, what is wanted for it, and whether one prepared still stands.
import { declareTable, type Statement, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./values.ts";

type Creating = Parameters<Parameters<typeof declareTable>[0]["migrations"][number]["statements"]>[0];
const table = (
  name: string,
  key: readonly string[],
  create: (table: Creating) => readonly Statement[],
  more: Partial<Parameters<typeof declareTable>[0]> = {},
): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "mutable",
      key,
      purge: "clear",
      exportClass: "exported",
      bundleColumn: null,
      migrations: [{ step: 1, statements: create }],
      ...more,
    }),
    `the table ${name}`,
  );

/** One acknowledgment. `kind` is `conflict`, `self_attested` or `own_matter`; `thing` the conflict or the document and
 *  empty for the last; `finding` the question whose conflict it is, and else empty; `stood` how the thing stood,
 *  by which alone it stands still, under the row's own `salt` (`keptUnder` of `state.ts`). `gone` marks one whose reason was expunged: it counts as none. */
export const ACKNOWLEDGED = table("acknowledged", ["project", "act"], (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, act INTEGER NOT NULL, draft TEXT NOT NULL, kind TEXT NOT NULL, thing TEXT NOT NULL, finding TEXT NOT NULL, salt TEXT NOT NULL, stood TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, gone INTEGER NOT NULL, PRIMARY KEY (project, act)) WITHOUT ROWID`,
  sql`CREATE INDEX ${t}_of ON ${t} (project, draft, kind, thing, finding, act)`,
]);
export const ACKNOWLEDGED_WORDS = table("acknowledged_words", ["project", "act"], (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, act INTEGER NOT NULL, reason TEXT NOT NULL, PRIMARY KEY (project, act)) WITHOUT ROWID`,
]);
/** The edition that came of a draft, written as its prepared case was closed. */
export const CLOSED = table("closed", ["project", "case_id", "edition"], (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, case_id TEXT NOT NULL, edition INTEGER NOT NULL, draft TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (project, case_id, edition)) WITHOUT ROWID`,
  sql`CREATE INDEX ${t}_draft ON ${t} (project, draft)`,
]);
/** An outcome that a published edition states and of which the package that keeps outcomes isn't told yet. */
export const OUTCOME_OWED = table("outcome_owed", ["project", "case_id", "edition", "carried"], (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, case_id TEXT NOT NULL, edition INTEGER NOT NULL, carried TEXT NOT NULL, PRIMARY KEY (project, case_id, edition, carried)) WITHOUT ROWID`,
]);
/** What was expunged: of which acknowledgment (`act`), on what ground, by whom, why, and the hold it went on under,
 *  `null` for none. */
export const EXPUNGED = table("expunged", ["project", "position"], (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, position INTEGER NOT NULL, act INTEGER NOT NULL, ground TEXT NOT NULL, reason TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, hold TEXT, PRIMARY KEY (project, position)) WITHOUT ROWID`,
]);
/** The project's secret. It never leaves the team. */
export const KEPT = table(
  "kept",
  ["project", "name"],
  (t) => [
    sql`CREATE TABLE ${t} (project TEXT NOT NULL, name TEXT NOT NULL, value TEXT NOT NULL, PRIMARY KEY (project, name)) WITHOUT ROWID`,
  ],
  { exportClass: "never" },
);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  ACKNOWLEDGED,
  ACKNOWLEDGED_WORDS,
  CLOSED,
  OUTCOME_OWED,
  EXPUNGED,
  KEPT,
]);
