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
 *  put back. `word` is what a closing closed the project as, whether a watching was begun or ended, and how a litigation
 *  hold stood to an expunging; `ends` the
 *  instant of the deactivation that a reopening is to end; `landed` that of `kernel/authority`'s own act that a closing
 *  or a reopening landed as, `null` where it goes with none or that isn't noted. */
export const ACT = table(
  "act",
  (t) => [
    sql`CREATE TABLE ${t} (project TEXT NOT NULL, n INTEGER NOT NULL, act TEXT NOT NULL UNIQUE, bundle TEXT NOT NULL, subject TEXT NOT NULL, did TEXT NOT NULL, word TEXT, ends TEXT, landed TEXT, by_actor TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (project, n))`,
    sql`CREATE INDEX ${t}_by_subject ON ${t} (project, subject, n)`,
  ],
  { key: ["act"], bundleColumn: "bundle" },
);
/** What `project-gaps` last kept of a project: when it read it, the acts on the objective and the condition that stood
 *  then, how the condition stood, how many gaps are open, and the entities and questions it asks of, with those beneath, by which
 *  `project-moves` knows that one moved, and how often something did since (`moved`). A project with no row has not been read, or has
 *  nothing to read: it is closed, or has no condition. */
export const READING = table(
  "reading",
  (t) => [
    sql`CREATE TABLE ${t} (project TEXT PRIMARY KEY, bundle TEXT NOT NULL, at TEXT NOT NULL, read_by TEXT NOT NULL, state TEXT NOT NULL, open INTEGER NOT NULL, names TEXT NOT NULL, moved INTEGER NOT NULL)`,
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
/** The entities whom the amounts of a condition were last read to be asked of, a list, and the act that wrote that
 *  condition. A relation leads to them, and those are read by an op alone, for which `concernsReader` can't wait. */
export const ASKED_OF = table(
  "asked_of",
  (t) => [sql`CREATE TABLE ${t} (project TEXT PRIMARY KEY, act TEXT NOT NULL, entities TEXT NOT NULL)`],
  { key: ["project"] },
);
/** Through what the evidence that a condition asks a letter on connection of was last read to be connected: the entities,
 *  a list, `null` where they were too many to keep; and the documents whose names they are among, by which one that a
 *  document has come to name since is known too. A project with no row has not been read since it asked for one. */
export const LINKED = table(
  "linked",
  (t) => [sql`CREATE TABLE ${t} (project TEXT PRIMARY KEY, entities TEXT, documents TEXT NOT NULL)`],
  { key: ["project"] },
);
/** Each time a project's progress came to stand otherwise, with the ids of all that was read for it, a list, or `null`
 *  where they were too many to keep. Nothing makes it again, so it travels. */
export const MEASURED = table(
  "measured",
  (t) => [
    sql`CREATE TABLE ${t} (project TEXT NOT NULL, n INTEGER NOT NULL, bundle TEXT NOT NULL, at TEXT NOT NULL, state TEXT NOT NULL, read_from TEXT NOT NULL, PRIMARY KEY (project, n))`,
  ],
  { key: ["project", "n"], exportClass: "exported", bundleColumn: "bundle" },
);
/** The steps taken in a project, by their ids alone: `slice/steps` lists none that is on a question for a project that
 *  is hidden, and whether one is withheld from a reader is asked of it by its id. Made from its feed. */
export const TAKEN = table(
  "taken",
  (t) => [sql`CREATE TABLE ${t} (project TEXT NOT NULL, step TEXT NOT NULL, PRIMARY KEY (project, step))`],
  { key: ["project", "step"] },
);
/** The projects whose work went quiet, with sight of everything, and since when `project-moves` knows it. A reader is
 *  told of a spell by what they see themselves, whose first instant is its name. */
export const QUIET = table("quiet", (t) => [sql`CREATE TABLE ${t} (project TEXT PRIMARY KEY, since TEXT NOT NULL)`], {
  key: ["project"],
});
/** News of a watched source that is to be told to a project's members, by its place in the feed of `slice/operations`,
 *  one for each look that found it. The address is read of the watch when it is told. */
export const NEWS = table(
  "news",
  (t) => [
    sql`CREATE TABLE ${t} (project TEXT NOT NULL, n INTEGER NOT NULL, watch TEXT NOT NULL, document TEXT, news TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (project, n))`,
  ],
  { key: ["project", "n"] },
);
/** How far a consumer went, for each project. */
export const KEPT = table("kept", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, name TEXT NOT NULL, value TEXT NOT NULL, PRIMARY KEY (project, name))`,
]);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  ...[ACT, READING, GAP_OF, RESTS, ASKED_OF, LINKED, MEASURED],
  ...[TAKEN, QUIET, NEWS, KEPT],
]);
