// The tables of every section. No statement applies a call's sight, so every read does (`eyes.ts`).
//
// `over_bundle` is what a row belongs to, in a purge and for a litigation hold: the escalation; or, for a decline to
// escalate, the determination declined. Words stand in a table of their own, so that they can be expunged and what was
// done stays. How an escalation stands is in no row: it is read off its acts (`standing.ts`).
import { declareTable, type ExportClass, type Statement, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./values.ts";

type Creating = Parameters<Parameters<typeof declareTable>[0]["migrations"][number]["statements"]>[0];
const table = (
  name: string,
  create: (table: Creating) => readonly Statement[],
  { key = [], bundle = "over_bundle", leaves = "exported" }: Varying = {},
): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "mutable",
      key,
      purge: "clear",
      exportClass: leaves,
      derivedFrom: [],
      bundleColumn: bundle,
      // A change to a merged table is a step more, never another first step.
      migrations: [{ step: 1, statements: create }],
    }),
    `the table ${name}`,
  );
type Varying = {
  readonly key?: readonly string[];
  readonly bundle?: string | null;
  readonly leaves?: ExportClass;
};

/** An escalation: `line` is the first determination of its line, `opened_on` the one it was opened on, and `office` the
 *  one that acted, as the record read it then. */
export const ESCALATION = table("escalation", (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, over_bundle TEXT NOT NULL UNIQUE, line TEXT NOT NULL, opened_on TEXT NOT NULL, project TEXT NOT NULL, office TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_line ON ${t} (line, n)`,
  sql`CREATE INDEX ${t}_by_project ON ${t} (project, n)`,
]);
/** Every act, in the order done: `did` is a key of `EFFECTS`, and `drafted` the mark of the draft its reason began as.
 *  One that has a reason and no row in `words` was expunged. */
export const ACT = table("act", (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, act TEXT NOT NULL UNIQUE, did TEXT NOT NULL, over_bundle TEXT NOT NULL, project TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, drafted TEXT)`,
  sql`CREATE INDEX ${t}_over ON ${t} (over_bundle, n)`,
  sql`CREATE INDEX ${t}_did ON ${t} (did, n)`,
]);
/** The number the last act was given, which stands though that act is purged, so that no place is given twice. */
export const LAST = table("last", (t) => [sql`CREATE TABLE ${t} (of TEXT PRIMARY KEY, n INTEGER NOT NULL)`], {
  bundle: null,
});
export const WORDS = table(
  "words",
  (t) => [sql`CREATE TABLE ${t} (act TEXT PRIMARY KEY, over_bundle TEXT NOT NULL, words TEXT NOT NULL)`],
  { key: ["act"] },
);
/** An action attached, by the act that did: at the last stage its `purpose`, the norms it names (`[]` elsewhere), and
 *  how the office stood to that purpose then. */
export const ATTACHED = table("attached", (t) => [
  sql`CREATE TABLE ${t} (act TEXT PRIMARY KEY, over_bundle TEXT NOT NULL, action TEXT NOT NULL, stage TEXT NOT NULL, purpose TEXT, norms TEXT NOT NULL, office TEXT)`,
  sql`CREATE INDEX ${t}_over ON ${t} (over_bundle)`,
  sql`CREATE INDEX ${t}_by_action ON ${t} (action)`,
]);
/** An evaluation, with the ids of the replies it judged. */
export const EVALUATED = table("evaluated", (t) => [
  sql`CREATE TABLE ${t} (act TEXT PRIMARY KEY, over_bundle TEXT NOT NULL, found TEXT NOT NULL, responses TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_over ON ${t} (over_bundle)`,
]);
/** A stage advanced to or declined, with each fact that met the edge as the member saw it (`FactKept`). */
export const ANSWERED = table("answered", (t) => [
  sql`CREATE TABLE ${t} (act TEXT PRIMARY KEY, over_bundle TEXT NOT NULL, from_stage TEXT NOT NULL, to_stage TEXT NOT NULL, facts TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_over ON ${t} (over_bundle)`,
]);
/** An end: the determination it ended on, which ending, and what showed each norm restored then (`NormEnded`). */
export const ENDED = table("ended", (t) => [
  sql`CREATE TABLE ${t} (act TEXT PRIMARY KEY, over_bundle TEXT NOT NULL UNIQUE, determination TEXT NOT NULL, ending TEXT NOT NULL, norms TEXT NOT NULL)`,
]);
/** A decline to escalate, under the first determination of the line. */
export const NOT_ESCALATED = table("not_escalated", (t) => [
  sql`CREATE TABLE ${t} (act TEXT PRIMARY KEY, over_bundle TEXT NOT NULL, line TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_line ON ${t} (line)`,
]);
/** An expunging: its ground, why, which nothing cuts, and what the litigation hold's check answered (`none`,
 *  `in_place` or `unknown`). */
export const EXPUNGED = table("expunged", (t) => [
  sql`CREATE TABLE ${t} (act TEXT PRIMARY KEY, over_bundle TEXT NOT NULL, ground TEXT NOT NULL, reason TEXT NOT NULL, hold TEXT NOT NULL)`,
]);
/** The secret that `EscalationSeen` and the places on a page are sealed under. */
export const KEPT = table("kept", (t) => [sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value TEXT NOT NULL)`], {
  bundle: null,
  leaves: "never",
});

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  ESCALATION,
  ACT,
  LAST,
  WORDS,
  ATTACHED,
  EVALUATED,
  ANSWERED,
  ENDED,
  NOT_ESCALATED,
  EXPUNGED,
  KEPT,
]);
