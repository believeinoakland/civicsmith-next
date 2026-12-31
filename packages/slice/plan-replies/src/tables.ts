// The tables. None leaves with a copy of either kind: a proposal that was adopted leaves with its option. No statement
// applies a call's sight, so every read does. What was written in words stands in a table of its own, so that it can be
// expunged and what was done stays. Every row belongs to its plan.
import { declareTable, type Statement, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./values.ts";

type Creating = Parameters<Parameters<typeof declareTable>[0]["migrations"][number]["statements"]>[0];
const table = (
  name: string,
  create: (table: Creating) => readonly Statement[],
  more: Partial<Parameters<typeof declareTable>[0]> = {},
  since: readonly ((table: Creating) => readonly Statement[])[] = [],
): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "mutable",
      key: [],
      purge: "clear",
      exportClass: "never",
      bundleColumn: "plan",
      migrations: [create, ...since].map((statements, at) => ({ step: at + 1, statements })),
      ...more,
    }),
    `the table ${name}`,
  );

/** A proposal, in the order sent, what it names by ids alone, and what became of it (`HELD` of `state.ts`): `decided_*`
 *  say who decided last, and `aside_*`, of one adopted after it was set aside, who had set it aside. A plan's project
 *  never changes. */
export const PROPOSAL = table(
  "proposal",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, proposal TEXT NOT NULL UNIQUE, plan TEXT NOT NULL, project TEXT, request TEXT, run TEXT, instructions TEXT, machine INTEGER NOT NULL, names TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, stands TEXT NOT NULL, option TEXT, decided_by TEXT, decided_at TEXT)`,
    sql`CREATE INDEX ${t}_by_plan ON ${t} (plan, n)`,
  ],
  { key: ["proposal"] },
  [(t) => [sql`ALTER TABLE ${t} ADD COLUMN aside_by TEXT`, sql`ALTER TABLE ${t} ADD COLUMN aside_at TEXT`]],
);
/** What a proposal states, whole, and why it was set aside. Once an option was adopted from it, that reason alone
 *  stands. */
export const WORDS = table(
  "words",
  (t) => [sql`CREATE TABLE ${t} (proposal TEXT PRIMARY KEY, plan TEXT NOT NULL, states TEXT, reason TEXT)`],
  { key: ["proposal"] },
);
/** What a reply came to for one plan (`CAME_TO` of `state.ts`). */
export const REPLY = table(
  "reply",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, entry TEXT NOT NULL, plan TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, came TEXT NOT NULL, request TEXT, run TEXT, code TEXT, UNIQUE (entry, plan))`,
  ],
  { key: ["entry", "plan"] },
);
/** What was expunged of one plan's by one act, with why, and whether a litigation hold stood over it: an AI's proposals in
 *  a row of their own, whose hold is one anywhere in the team (`stoodOf` of `expunge.ts`). */
export const REMOVAL = table("removal", (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, plan TEXT NOT NULL, project TEXT, ground TEXT NOT NULL, reason TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, hold TEXT)`,
]);
/** The secret that a page's positions are sealed under. */
export const KEPT = table("kept", (t) => [sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value TEXT NOT NULL)`], {
  bundleColumn: null,
});

export const TABLES: readonly TableDeclaration[] = Object.freeze([PROPOSAL, WORDS, REPLY, REMOVAL, KEPT]);
