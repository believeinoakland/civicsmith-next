// The tables. No statement applies a call's sight, so every read does. Members' own words stand in a table of their own,
// so that they can be expunged and what was done stays. Each table names the bundle its rows go with in a purge.
import { declareTable, type Statement, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./values.ts";

type Creating = Parameters<Parameters<typeof declareTable>[0]["migrations"][number]["statements"]>[0];
const table = (
  name: string,
  create: (table: Creating) => readonly Statement[],
  more: Partial<Parameters<typeof declareTable>[0]> = {},
): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "mutable",
      key: [],
      purge: "clear",
      exportClass: "exported",
      bundleColumn: null,
      // A change to a merged table is a step more, never another first step.
      migrations: [{ step: 1, statements: create }],
      ...more,
    }),
    `the table ${name}`,
  );

export const NOTE = table(
  "note",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, note TEXT NOT NULL UNIQUE, document TEXT NOT NULL, project TEXT, by_actor TEXT NOT NULL, at TEXT NOT NULL, state TEXT NOT NULL, question TEXT)`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document, n)`,
  ],
  { key: ["note"], bundleColumn: "document" },
);
export const WORDS = table(
  "words",
  (t) => [sql`CREATE TABLE ${t} (note TEXT PRIMARY KEY, document TEXT NOT NULL, words TEXT NOT NULL, reason TEXT)`],
  { key: ["note"], bundleColumn: "document" },
);
/** How many notes are open on a document. Made from `note`, so it doesn't travel: it is rebuilt where a copy is put
 *  back (`readings.ts`). */
export const OPEN_ON = table(
  "open_on",
  (t) => [sql`CREATE TABLE ${t} (document TEXT PRIMARY KEY, open INTEGER NOT NULL)`],
  { derivedFrom: ["note"], bundleColumn: "document" },
);
export const UNDER_HOLD = table("under_hold", (t) => [
  sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY, note TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, hold TEXT NOT NULL)`,
]);
/** How far each feed was read, what a litigation hold keeps from being removed, and the secret that positions are sealed
 *  under. It never leaves the team, so a copy put
 *  back reads every feed from its start. */
export const KEPT = table("kept", (t) => [sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value TEXT NOT NULL)`], {
  exportClass: "never",
});

export const TABLES: readonly TableDeclaration[] = Object.freeze([NOTE, WORDS, OPEN_ON, UNDER_HOLD, KEPT]);
