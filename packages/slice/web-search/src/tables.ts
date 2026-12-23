// The package's tables, all in the head. None holds a key, a search's words or a result.
import { declareTable, type ExportClass, type Migration, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";

// The team's settings and its members' stand through a purge, which clears projects.
const table = (name: string, exportClass: ExportClass, statements: Migration["statements"]): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "mutable",
      key: [],
      purge: "exempt",
      exportClass,
      derivedFrom: [],
      bundleColumn: null,
      migrations: [{ step: 1, statements }],
    }),
    `the table ${name}`,
  );

/** The engine an administrator chose for the team, one row at most; none where the usual one serves. */
export const TEAM_CHOICE = table("team_choice", "exported", (t) => [
  sql`CREATE TABLE ${t} (one INTEGER PRIMARY KEY CHECK (one = 1), engine TEXT NOT NULL, chosen_by TEXT NOT NULL, chosen_at TEXT NOT NULL)`,
]);
/** The engine each member chose for themselves, `NULL` for the team's again, and when. */
export const MEMBER_CHOICE = table("member_choice", "never", (t) => [
  sql`CREATE TABLE ${t} (member TEXT PRIMARY KEY, engine TEXT, chosen_at TEXT NOT NULL)`,
]);
/** The connection under which the keyholder holds an engine's key: who last began giving one and when, until it is
 *  finished; and whether one was put in use. */
// canon:t0cxsk — No secret is ever written into the record
export const ENGINE_KEY = table("engine_key", "never", (t) => [
  sql`CREATE TABLE ${t} (engine TEXT PRIMARY KEY, connection TEXT NOT NULL UNIQUE, begun_by TEXT, begun_ms INTEGER, is_held INTEGER NOT NULL)`,
]);
/** What an engine last said against being asked, none once it answers: that it has no credit, or that it refuses the
 *  key. */
export const ENGINE_TROUBLE = table("engine_trouble", "never", (t) => [
  sql`CREATE TABLE ${t} (engine TEXT PRIMARY KEY, trouble TEXT NOT NULL)`,
]);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  TEAM_CHOICE,
  MEMBER_CHOICE,
  ENGINE_KEY,
  ENGINE_TROUBLE,
]);
