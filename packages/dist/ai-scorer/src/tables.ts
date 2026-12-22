// The scorer's tables. No table holds what a team's results say but for the host and the model they are of.
import { declareTable, type Migration, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";

const table = (name: string, statements: Migration["statements"]): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "mutable",
      key: [],
      purge: "exempt",
      exportClass: "never",
      bundleColumn: null,
      migrations: [{ step: 1, statements }],
    }),
    `the table ${name}`,
  );

/** Each sealed results taken up, by their receipt: what came of them, `said` being a `Judged` whole; the host and model
 *  they are of and the id they were recorded under, once they were; what read them (`readerOf`); how many times in a row
 *  scoring them was begun and not ended; and whether they are to be scored again. */
export const JUDGED = table("judged", (t) => [
  sql`CREATE TABLE ${t} (receipt TEXT PRIMARY KEY, came TEXT NOT NULL, said TEXT NOT NULL, host TEXT, model TEXT, ai TEXT, reader TEXT NOT NULL, tries INTEGER NOT NULL, again INTEGER NOT NULL, judged_ms INTEGER NOT NULL)`,
  sql`CREATE INDEX ${t}_by_came ON ${t} (came, judged_ms)`,
]);

/** Each test of a listed AI, by its name: the AI's facts and prices as it was started with, and how it stands, as JSON.
 *  `is_over` is 1 once nothing more is to be done for it, and `recorded` once its result is with the service. */
export const RUN = table("run", (t) => [
  sql`CREATE TABLE ${t} (run TEXT PRIMARY KEY, started_ms INTEGER NOT NULL, ai TEXT NOT NULL, host TEXT NOT NULL, model TEXT NOT NULL, given TEXT NOT NULL, how TEXT NOT NULL, is_over INTEGER NOT NULL, recorded INTEGER NOT NULL)`,
  sql`CREATE INDEX ${t}_by_start ON ${t} (started_ms)`,
]);

export const TABLES = [JUDGED, RUN] as const;
