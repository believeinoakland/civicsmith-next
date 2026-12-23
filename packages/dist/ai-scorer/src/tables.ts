// The scorer's tables. No table holds what a team's results say but for the host and the model they are of.
import { declareTable, type Migration, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";

const table = (name: string, ...steps: readonly Migration["statements"][]): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "mutable",
      key: [],
      purge: "exempt",
      exportClass: "never",
      bundleColumn: null,
      migrations: steps.map((statements, before) => ({ step: before + 1, statements })),
    }),
    `the table ${name}`,
  );

/** Each sealed results taken up, by their receipt: what came of them, `said` being a `Judged` whole; the host and model
 *  they are of and the id they were recorded under, once the service was asked to; what read them (`readerOf`); how many
 *  times in a row scoring them was begun and not ended, and when it last was; whether they are to be scored again; and
 *  when they arrived, where that is known. `doing` is what the service was last asked to do with them, until it is known
 *  to be done: `recording`, or the code they are discarded for. `judged_ms` is when what came of them was found, and for
 *  those that wait when they were first taken up. */
export const JUDGED = table("judged", (t) => [
  sql`CREATE TABLE ${t} (receipt TEXT PRIMARY KEY, came TEXT NOT NULL, said TEXT NOT NULL, host TEXT, model TEXT, ai TEXT, reader TEXT NOT NULL, tries INTEGER NOT NULL, tried_ms INTEGER NOT NULL, again INTEGER NOT NULL, doing TEXT, received_ms INTEGER, judged_ms INTEGER NOT NULL)`,
  sql`CREATE INDEX ${t}_by_came ON ${t} (came, judged_ms)`,
]);

/** Each test of a listed AI, by its name: the AI's facts and prices as it was started with, and how it stands, as JSON.
 *  `is_begun` is 1 once the tester said that it has the test, `is_over` once nothing more is to be done for it, and
 *  `recorded` once its result is with the service. `set_name` is the set it was made on, once that is known. */
export const RUN = table(
  "run",
  (t) => [
    sql`CREATE TABLE ${t} (run TEXT PRIMARY KEY, started_ms INTEGER NOT NULL, ai TEXT NOT NULL, host TEXT NOT NULL, model TEXT NOT NULL, given TEXT NOT NULL, how TEXT NOT NULL, is_begun INTEGER NOT NULL, is_over INTEGER NOT NULL, recorded INTEGER NOT NULL, set_name TEXT)`,
    sql`CREATE INDEX ${t}_by_start ON ${t} (started_ms)`,
    sql`CREATE INDEX ${t}_by_set ON ${t} (set_name)`,
  ],
  // Which adapter a test asked the AI through was not kept: its name is empty, and what the test found says it.
  (t) => [
    sql`UPDATE ${t} SET given = json_set(given, '$.asked.adapter', '') WHERE json_type(given, '$.asked.adapter') IS NULL`,
  ],
);

export const TABLES = [JUDGED, RUN] as const;
