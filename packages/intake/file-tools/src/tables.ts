// This package's tables, in the corpus scope: the team's tools, how much each was used, and the copies left behind. No row
// leaves with a team's copy, and none holds a member beside a document.
import { declareTable, type Migration, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";

type Kept = {
  readonly key: readonly string[];
  /** Not cleared by a purge. */
  readonly stays?: true;
  /** Each row is of one document, whose purge takes it. */
  readonly ofDocument?: true;
};

// canon:h6t7f0 — Every change to a package's tables ships with its migration
const table = (name: string, kept: Kept, statements: Migration["statements"]): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "mutable",
      key: kept.key,
      purge: kept.stays === true ? "exempt" : "clear",
      exportClass: "never",
      derivedFrom: [],
      bundleColumn: kept.ofDocument === true ? "document" : null,
      migrations: [{ step: 1, statements }],
    }),
    `the table ${name}`,
  );

/** The team's outside tools, never with a secret: `secrets` names those kept sealed. `seen` is the digest of the
 *  handling statement its administrator was shown; `troubles` how often it came to be in trouble. */
// canon:mnm1vy — AI providers and file safety tools have two catalogs, sharing only the sealed keeping of a secret
export const TOOL = table("tool", { key: ["tool"], stays: true }, (t) => [
  sql`CREATE TABLE ${t} (tool_no INTEGER PRIMARY KEY AUTOINCREMENT, tool TEXT NOT NULL UNIQUE, offered TEXT NOT NULL, kinds TEXT NOT NULL, region TEXT, host TEXT, settings TEXT NOT NULL, secrets TEXT NOT NULL, handling TEXT NOT NULL, seen TEXT NOT NULL, max_bytes INTEGER, keeping INTEGER NOT NULL, every_file INTEGER NOT NULL, budget INTEGER NOT NULL, added_by TEXT NOT NULL, added TEXT NOT NULL, tested TEXT, state TEXT NOT NULL, state_since TEXT NOT NULL, troubles INTEGER NOT NULL DEFAULT 0, list_due INTEGER, sent_to INTEGER, sent_tries INTEGER NOT NULL DEFAULT 0, sent_due INTEGER)`,
]);

/** How many calls each tool was used for in a calendar month, for the budget. */
export const SPENT = table("spent", { key: ["tool", "month"], stays: true }, (t) => [
  sql`CREATE TABLE ${t} (tool TEXT NOT NULL, month TEXT NOT NULL, calls INTEGER NOT NULL, spent_at TEXT, PRIMARY KEY (tool, month))`,
]);

/** The same by document, so that a count of them is taken through a reader's sight. */
// canon:m3nb22 — A count is a disclosure
export const USED = table("used", { key: ["tool", "month", "document"], ofDocument: true }, (t) => [
  sql`CREATE TABLE ${t} (tool TEXT NOT NULL, month TEXT NOT NULL, document TEXT NOT NULL, calls INTEGER NOT NULL, PRIMARY KEY (tool, month, document))`,
]);

/** The copies the scanner left in the organization's own storage, by their random names. */
export const LEFT = table("left_copy", { key: ["name"], stays: true }, (t) => [
  sql`CREATE TABLE ${t} (left_no INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL UNIQUE, offered TEXT NOT NULL, at TEXT NOT NULL)`,
]);

export const TABLES: readonly TableDeclaration[] = Object.freeze([TOOL, SPENT, USED, LEFT]);
