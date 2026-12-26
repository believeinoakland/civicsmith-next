// This package's tables in the meaning scope. What is written on one edition has its id in the column `edition`, and goes
// with it. Why a statement was applied or taken off stands in a table of its own, so that it can be removed and what
// was done stays. A project's rows name it in the column a purge of the project clears by.
import { declareTable, type ExportClass, type Statement, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";

type Creating = Parameters<Parameters<typeof declareTable>[0]["migrations"][number]["statements"]>[0];
type More = {
  readonly key?: readonly string[];
  readonly bundle?: string;
  readonly exportClass?: ExportClass;
};

const table = (name: string, create: (table: Creating) => readonly Statement[], more: More = {}): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "mutable",
      key: more.key ?? [],
      purge: "clear",
      exportClass: more.exportClass ?? "exported",
      derivedFrom: [],
      bundleColumn: more.bundle ?? null,
      migrations: [{ step: 1, statements: create }],
    }),
    `the table ${name}`,
  );
const NEVER = { exportClass: "never" } as const;

/** Statements applied to legs of imported findings, by the team or a project, and who took one off. */
// canon:e0bzrd — A bias statement applied to a leg or conclusion is recorded with it
export const APPLIED = table(
  "applied",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, application TEXT NOT NULL UNIQUE, edition TEXT NOT NULL, project TEXT, finding TEXT NOT NULL, leg INTEGER NOT NULL, of_lens TEXT NOT NULL, statement TEXT NOT NULL, effect TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, off_by TEXT, off_at TEXT, gone TEXT)`,
    sql`CREATE INDEX ${t}_by_edition ON ${t} (edition, project)`,
  ],
  { key: ["edition"], bundle: "project" },
);
/** Why each was applied (`on`), and taken off (`off`), and why those words were expunged (`expunged`). */
export const APPLIED_WORDS = table(
  "applied_words",
  (t) => [
    sql`CREATE TABLE ${t} (application TEXT NOT NULL, kind TEXT NOT NULL, edition TEXT NOT NULL, project TEXT, words TEXT NOT NULL, PRIMARY KEY (application, kind))`,
  ],
  { key: ["application", "edition", "kind"], bundle: "project" },
);
/** The projects declared a redoing of an edition's work, and the questions paired with its findings. */
// canon:qgyxh3 — Rerun
export const RERUN = table(
  "rerun",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, rerun TEXT NOT NULL UNIQUE, project TEXT NOT NULL, imported TEXT NOT NULL, edition TEXT NOT NULL, number INTEGER NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, ended TEXT)`,
    sql`CREATE INDEX ${t}_by_project ON ${t} (project, n)`,
  ],
  { bundle: "project" },
);
export const PAIRED = table(
  "paired",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, rerun TEXT NOT NULL, project TEXT NOT NULL, finding TEXT NOT NULL, question TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, UNIQUE (rerun, finding, question))`,
  ],
  { bundle: "project" },
);

/** The applications whose words were expunged while a litigation hold stood or could not be asked. */
export const APPLIED_UNDER_HOLD = table(
  "applied_under_hold",
  (t) => [
    sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY, application TEXT NOT NULL, project TEXT, ground TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, hold TEXT NOT NULL)`,
  ],
  { bundle: "project" },
);

/** The last position the feed gave. */
export const REACHED = table(
  "reached",
  (t) => [sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value INTEGER NOT NULL)`],
  NEVER,
);
/** The secret positions are sealed under, which no answer tells. */
export const SECRET = table(
  "secret",
  (t) => [sql`CREATE TABLE ${t} (one INTEGER PRIMARY KEY, secret TEXT NOT NULL)`],
  NEVER,
);

/** The tables whose rows are written on one edition and go with it, each by its column `edition`. */
export const OF_ONE: readonly TableDeclaration[] = Object.freeze([APPLIED, APPLIED_WORDS]);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  ...OF_ONE,
  RERUN,
  PAIRED,
  APPLIED_UNDER_HOLD,
  REACHED,
  SECRET,
]);
