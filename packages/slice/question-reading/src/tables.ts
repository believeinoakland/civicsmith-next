// The tables. None leaves with a copy: each is worked out again from the questions as they are held, or tells only how
// far that work has come. No strength is answered from them.
import { declareTable, type Statement, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./values.ts";

type Creating = Parameters<Parameters<typeof declareTable>[0]["migrations"][number]["statements"]>[0];
const table = (
  name: string,
  create: (table: Creating) => readonly Statement[],
  bundleColumn: string | null,
): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "mutable",
      key: [],
      purge: "clear",
      exportClass: "never",
      bundleColumn,
      migrations: [{ step: 1, statements: create }],
    }),
    `the table ${name}`,
  );

/** The letters a search asks for, one row a question: a letter, `unrated` or `undetermined` on each axis it may ask of,
 *  and the instant they stood. */
// canon:xndp3h — Strength is derived, never stated
export const LETTERS = table(
  "letters",
  (t) => [
    sql`CREATE TABLE ${t} (question TEXT PRIMARY KEY, capture TEXT NOT NULL, connection TEXT NOT NULL, stood_at TEXT NOT NULL)`,
  ],
  "question",
);
/** The questions whose letters are to be worked out anew: since when each has waited; what work over it serves, `NULL`
 *  until that is asked; whether its letters are worked out already; how many findings up from it what rests on it is
 *  owed its letters too; and how far through the legs on it that has come. A row goes once nothing of it is left. */
export const OWED = table(
  "owed",
  (t) => [
    sql`CREATE TABLE ${t} (question TEXT PRIMARY KEY, since TEXT NOT NULL, serves INTEGER, worked_out INTEGER NOT NULL, up INTEGER NOT NULL, place INTEGER)`,
    sql`CREATE INDEX ${t}_by_since ON ${t} (since, question)`,
  ],
  "question",
);
/** How far the feed of changes was read, and the secret that positions are sealed under. */
export const KEPT = table("kept", (t) => [sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value TEXT NOT NULL)`], null);

export const TABLES: readonly TableDeclaration[] = Object.freeze([LETTERS, OWED, KEPT]);
