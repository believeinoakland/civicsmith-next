// The tables. No statement applies a call's sight, so every read does. Members' own words stand in `words` alone, beside
// the document of a success; who wrote each, and that there was such a text, stay in `written`. Each table names the
// bundle its rows go with in a purge: a success, or for an outcome carried, which is none, its project.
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

/** A success, in the order made. That it was replaced is told by the one whose `replaces` names it, and nowhere else. */
export const SUCCESS = table(
  "success",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, success TEXT NOT NULL UNIQUE, project TEXT NOT NULL, act TEXT NOT NULL UNIQUE, about_kind TEXT NOT NULL, about TEXT NOT NULL, day TEXT NOT NULL, replaces TEXT UNIQUE, by_actor TEXT NOT NULL, at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_project ON ${t} (project, n)`,
  ],
  { key: ["success"], bundleColumn: "success" },
);
/** What shows a success (`shows`) or what brought it about (`cause`), in the order given: a piece, or a question with the
 *  answer that stood when it was given. */
export const SHOWN = table(
  "shown",
  (t) => [
    sql`CREATE TABLE ${t} (success TEXT NOT NULL, of TEXT NOT NULL, n INTEGER NOT NULL, document TEXT, address TEXT, question TEXT, answer TEXT, PRIMARY KEY (success, of, n))`,
    sql`CREATE INDEX ${t}_by_question ON ${t} (question)`,
  ],
  { key: ["success", "of", "n"], bundleColumn: "success" },
);
/** The figures of a success, in the order given, each with what stood of it then. */
export const FIGURE = table(
  "figure",
  (t) => [
    sql`CREATE TABLE ${t} (success TEXT NOT NULL, n INTEGER NOT NULL, kind TEXT NOT NULL, id TEXT NOT NULL, pin TEXT NOT NULL, PRIMARY KEY (success, n))`,
  ],
  { key: ["success", "n"], bundleColumn: "success" },
);
/** What had moved under a success that another took the place of, by the record's flag on it, and that whoever made that
 *  other wasn't told of: it goes on under the later one, whose row this is. Each by what set the flag, why and when. */
export const LEFT = table(
  "left_flag",
  (t) => [
    sql`CREATE TABLE ${t} (success TEXT NOT NULL, source TEXT NOT NULL, cause TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (success, source, cause, at))`,
  ],
  { key: ["success", "source", "cause", "at"], bundleColumn: "success" },
);
/** An outcome a member carried, by the act that carried it, with what became of it: `state` is of the table in
 *  `state.ts`. `statement` is, of a harm put right, the one it was carried on. */
export const CARRIED = table(
  "carried",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, carried TEXT NOT NULL UNIQUE, project TEXT NOT NULL, case_id TEXT NOT NULL, kind TEXT NOT NULL, id TEXT NOT NULL, statement TEXT, state TEXT NOT NULL, edition INTEGER, withdrawn_by TEXT, withdrawn_at TEXT, by_actor TEXT NOT NULL, at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_case ON ${t} (case_id, state, n)`,
  ],
  { key: ["carried"], bundleColumn: "project" },
);
/** That an act wrote a text, and the mark of the draft it began as. A text that has a row here and none in `words` was
 *  expunged. */
export const WRITTEN = table(
  "written",
  (t) => [
    sql`CREATE TABLE ${t} (act TEXT NOT NULL, slot TEXT NOT NULL, bundle TEXT NOT NULL, draft TEXT, PRIMARY KEY (act, slot))`,
  ],
  { key: ["act", "slot"], bundleColumn: "bundle" },
);
export const WORDS = table(
  "words",
  (t) => [
    sql`CREATE TABLE ${t} (act TEXT NOT NULL, slot TEXT NOT NULL, bundle TEXT NOT NULL, words TEXT NOT NULL, PRIMARY KEY (act, slot))`,
  ],
  { key: ["act"], bundleColumn: "bundle" },
);
/** Each expunging, once for each bundle whose words went: the acts that wrote them, why, on what ground, and what the
 *  litigation hold answered. */
export const EXPUNGING = table(
  "expunging",
  (t) => [
    sql`CREATE TABLE ${t} (act TEXT NOT NULL, over TEXT NOT NULL, project TEXT NOT NULL, acts TEXT NOT NULL, ground TEXT NOT NULL, reason TEXT NOT NULL, hold TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (act, over))`,
  ],
  { key: ["act", "over"], bundleColumn: "over" },
);

/** What happened here, in order, by which a case is told what moved: `did` is one of `HAPPENED` (`state.ts`), `what` the
 *  success or the act that carried an outcome, and `case_id` the case of an outcome. */
export const FEED = table(
  "feed",
  (t) => [
    sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY, did TEXT NOT NULL, project TEXT NOT NULL, what TEXT NOT NULL, case_id TEXT, at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_project ON ${t} (project, position)`,
  ],
  { exportClass: "never", bundleColumn: "project" },
);
/** The place of each expunging that went on under a hold in the feed of those. */
export const UNDER_HOLD = table(
  "under_hold",
  (t) => [sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY, act TEXT NOT NULL, over TEXT NOT NULL)`],
  { exportClass: "never", bundleColumn: "over" },
);
/** The secret that the positions of a page, and what a case is told by of an act, are sealed under. */
export const KEPT = table("kept", (t) => [sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value TEXT NOT NULL)`], {
  exportClass: "never",
});

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  SUCCESS,
  SHOWN,
  FIGURE,
  LEFT,
  CARRIED,
  WRITTEN,
  WORDS,
  EXPUNGING,
  FEED,
  UNDER_HOLD,
  KEPT,
]);
