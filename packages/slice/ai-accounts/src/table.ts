// How a table of this package is declared, and the two that both the accounts and their use keep rows in, each by names
// of its own.
import { declareTable, type ExportClass, type Migration, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";

type Kept = {
  readonly key?: readonly string[];
  readonly exportClass?: ExportClass;
  /** The column naming the project a row goes with, for a table a project's purge clears. */
  readonly project?: string;
};

// Settings and accounts stand through a purge, as the members they belong to do; what is a project's own goes with it.
export const table = (
  name: string,
  { key = [], exportClass = "never", project }: Kept,
  ...steps: readonly Migration["statements"][]
): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: key.length > 0 ? "append-only" : "mutable",
      key,
      purge: project === undefined ? "exempt" : "clear",
      exportClass,
      derivedFrom: [],
      bundleColumn: project ?? null,
      migrations: steps.map((statements, before) => ({ step: before + 1, statements })),
    }),
    `the table ${name}`,
  );

export const SETTING_SHAPE: Migration["statements"] = (t) => [
  sql`CREATE TABLE ${t} (owner TEXT NOT NULL, name TEXT NOT NULL, value TEXT NOT NULL, set_by TEXT NOT NULL, set_at TEXT NOT NULL, PRIMARY KEY (owner, name))`,
];

/** The team's own settings, each by name with its JSON value, who set it, when. */
export const TEAM_SETTING = table("team_setting", { exportClass: "administrators_only" }, SETTING_SHAPE);

/** What each consumer last did, and what was done once and is not done again. */
export const MARK = table("mark", {}, (t) => [sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value TEXT NOT NULL)`]);
