// The tables. What members write is in the project's bundle, so but for the dated measurements none of these leaves the
// team: they order work, or say what was told. Each is kept by project, since a statement reads one project's rows
// alone, and goes with the project's bundle in a purge.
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
      exportClass: "never",
      bundleColumn: null,
      migrations: [{ step: 1, statements: create }],
      ...more,
    }),
    `the table ${name}`,
  );

/** Every act by its place in the project's order. Each row says again what the act's file says, so that what is asked by
 *  an act's id, its place or what it is on opens no file; it is made from the files, and made again from them in a copy
 *  put back. `word` is what a closing closed the project as, and whether a watching was begun or ended; `lifecycle` the
 *  instant of `kernel/authority`'s own act that a closing or a reopening goes with, `null` where it goes with none or
 *  that one is not known to have landed. */
export const ACT = table(
  "act",
  (t) => [
    sql`CREATE TABLE ${t} (project TEXT NOT NULL, n INTEGER NOT NULL, act TEXT NOT NULL UNIQUE, bundle TEXT NOT NULL, subject TEXT NOT NULL, did TEXT NOT NULL, word TEXT, lifecycle TEXT, by_actor TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (project, n))`,
    sql`CREATE INDEX ${t}_by_subject ON ${t} (project, subject, n)`,
  ],
  { key: ["act"], bundleColumn: "bundle" },
);
/** What `project-gaps` last kept of a project: when it read it, how the condition stood, and up to which place in each
 *  feed. A project with no row has not been read. */
export const READING = table(
  "reading",
  (t) => [
    sql`CREATE TABLE ${t} (project TEXT PRIMARY KEY, bundle TEXT NOT NULL, at TEXT NOT NULL, state TEXT NOT NULL, open INTEGER NOT NULL)`,
  ],
  { bundleColumn: "bundle" },
);
/** What an open gap is of, by which work over it is told to serve one: a question, a document or an entity. */
export const GAP_OF = table(
  "gap_of",
  (t) => [sql`CREATE TABLE ${t} (project TEXT NOT NULL, thing TEXT NOT NULL, PRIMARY KEY (project, thing))`],
  { key: ["project", "thing"] },
);
/** The documents the objective of a project was last read to rest on. */
export const RESTS = table(
  "rests",
  (t) => [sql`CREATE TABLE ${t} (project TEXT NOT NULL, document TEXT NOT NULL, PRIMARY KEY (project, document))`],
  { key: ["project", "document"] },
);
/** Each time a project's progress came to stand otherwise, with the ids of all that was read for it. Nothing makes it
 *  again, so it travels. */
export const MEASURED = table(
  "measured",
  (t) => [
    sql`CREATE TABLE ${t} (project TEXT NOT NULL, n INTEGER NOT NULL, bundle TEXT NOT NULL, at TEXT NOT NULL, state TEXT NOT NULL, read_from TEXT NOT NULL, PRIMARY KEY (project, n))`,
  ],
  { key: ["project", "n"], exportClass: "exported", bundleColumn: "bundle" },
);
/** A quiet spell of a project, by the instant it began with sight of everything, and whether it is still to be told. */
export const QUIET = table(
  "quiet",
  (t) => [
    sql`CREATE TABLE ${t} (project TEXT PRIMARY KEY, bundle TEXT NOT NULL, since TEXT NOT NULL, aside INTEGER NOT NULL)`,
  ],
  { bundleColumn: "bundle" },
);
/** News of a watched source that is still to be told to a project's members, by the look that found it. */
export const NEWS = table(
  "news",
  (t) => [
    sql`CREATE TABLE ${t} (project TEXT NOT NULL, look TEXT NOT NULL, watch TEXT NOT NULL, document TEXT, news TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (project, look))`,
  ],
  { key: ["project", "look"] },
);
/** The expungings that somebody who placed a litigation hold must hear of. */
export const UNDER_HOLD = table("under_hold", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, position INTEGER NOT NULL, ground TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, hold TEXT NOT NULL, PRIMARY KEY (project, position))`,
]);
/** How far a consumer went, by project; the row of no project holds what is of all of them. */
export const KEPT = table("kept", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, name TEXT NOT NULL, value TEXT NOT NULL, PRIMARY KEY (project, name))`,
]);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  ...[ACT, READING, GAP_OF, RESTS, MEASURED],
  ...[QUIET, NEWS, UNDER_HOLD, KEPT],
]);
