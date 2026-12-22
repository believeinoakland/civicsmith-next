// The service's tables. No request's address, header or sender is a column of any of them.
import { declareTable, type Migration, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";

const table = (name: string, statements: Migration["statements"], key: readonly string[] = []): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: key.length > 0 ? "append-only" : "mutable",
      key,
      purge: "exempt",
      exportClass: "never",
      bundleColumn: null,
      migrations: [{ step: 1, statements }],
    }),
    `the table ${name}`,
  );

/** What is stated of each provider, plan and AI, as JSON, in the order given. */
export const FACT = table("fact", (t) => [
  sql`CREATE TABLE ${t} (of TEXT NOT NULL, id TEXT NOT NULL, place INTEGER NOT NULL, fact TEXT NOT NULL, PRIMARY KEY (of, id))`,
]);

/** Every move of a standing, the newest of an entry being where it stands. `made_by` is Bob, the keeper or the standing
 *  rule; `evidence` names what the rule acted on. An AI with no row is a candidate. */
// canon:89h4n5 — Civicsmith keeps the list of AIs, and adding an AI to it or bringing one back is Bob's decision
// canon:8m2wfk — A listed AI is marked watch, lapsed or retired when a stated trigger fires
export const MOVE = table(
  "move",
  (t) => [
    sql`CREATE TABLE ${t} (move INTEGER NOT NULL PRIMARY KEY, of TEXT NOT NULL, id TEXT NOT NULL, standing TEXT NOT NULL, because TEXT, evidence TEXT, made_by TEXT NOT NULL, at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_entry ON ${t} (of, id, move)`,
  ],
  ["move"],
);

/** The moves Bob is still to be told of. */
export const UNTOLD = table("untold", (t) => [sql`CREATE TABLE ${t} (move INTEGER PRIMARY KEY)`]);

/** Each result recorded, by its source: a receipt, or a run of Civicsmith's own. `team` is a name, where it has one. */
// canon:eesct0 — A team's own test result is shown at once, and active results combine into each AI's figures
export const RESULT = table("result", (t) => [
  sql`CREATE TABLE ${t} (source TEXT NOT NULL, kind TEXT NOT NULL, ai TEXT NOT NULL, name TEXT NOT NULL, day TEXT NOT NULL, version TEXT NOT NULL, team TEXT, found TEXT NOT NULL, challenge TEXT UNIQUE, recorded INTEGER NOT NULL, PRIMARY KEY (kind, source))`,
  sql`CREATE INDEX ${t}_by_ai ON ${t} (ai, day)`,
]);

/** Sealed results by their digest: `arriving` until they are kept whole, `waiting` until opened, `recorded`, and
 *  `gone` once removed. */
export const SEALED = table("sealed", (t) => [
  sql`CREATE TABLE ${t} (receipt TEXT PRIMARY KEY, received_ms INTEGER NOT NULL, length INTEGER NOT NULL, state TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_state ON ${t} (state, received_ms)`,
]);

/** The counts teams sent, added by AI and day. */
// canon:c14wnp — Each listed AI names an exact version, and Civicsmith watches for it changing or drifting
export const COUNT = table("shared_count", (t) => [
  sql`CREATE TABLE ${t} (ai TEXT NOT NULL, day TEXT NOT NULL, calls INTEGER NOT NULL, errors INTEGER NOT NULL, refusals INTEGER NOT NULL, other_model INTEGER NOT NULL, PRIMARY KEY (ai, day))`,
]);

/** Each list made: its number, the digest of what it says and the key it is signed with, and whether it was served. */
export const ISSUE = table("issue", (t) => [
  sql`CREATE TABLE ${t} (number INTEGER PRIMARY KEY, issued TEXT NOT NULL, says TEXT NOT NULL, left_out INTEGER NOT NULL, served INTEGER NOT NULL)`,
]);

/** The one secret challenges are marked with, drawn when first needed. */
export const MARKING = table("marking", (t) => [
  sql`CREATE TABLE ${t} (one INTEGER PRIMARY KEY CHECK (one = 1), secret TEXT NOT NULL)`,
]);

export const TABLES = [FACT, MOVE, UNTOLD, RESULT, SEALED, COUNT, ISSUE, MARKING] as const;
