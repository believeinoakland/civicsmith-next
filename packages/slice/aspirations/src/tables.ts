// The tables. No statement applies a call's sight, so every read does. What was done stands as an act, once; its words
// stand apart, so that they can be expunged and what was done stays; and what an aspiration or a goal is now points at
// the acts that made it so. Each table names the project its rows go with in a purge.
import { declareTable, type Statement, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./values.ts";

type Creating = Parameters<Parameters<typeof declareTable>[0]["migrations"][number]["statements"]>[0];
const table = (
  name: string,
  key: readonly string[],
  create: (table: Creating) => readonly Statement[],
  more: Partial<Parameters<typeof declareTable>[0]> = {},
): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "mutable",
      key,
      purge: "clear",
      exportClass: "exported",
      bundleColumn: "project",
      migrations: [{ step: 1, statements: create }],
      ...more,
    }),
    `the table ${name}`,
  );

/** Everything a member did here, in the order done: what (`Did` of `state.ts`); on which aspiration or goal, a pair's
 *  first, and its second in `other`; the project it was done in; by whom and when; what a judgment said; and the names
 *  of the texts it wrote, which stay when the words go. */
export const ACT = table("act", ["act"], (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, act TEXT NOT NULL UNIQUE, did TEXT NOT NULL, thing TEXT NOT NULL, other TEXT, project TEXT, by_actor TEXT NOT NULL, at TEXT NOT NULL, contradict INTEGER, texts TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_thing ON ${t} (thing, n)`,
  sql`CREATE INDEX ${t}_by_other ON ${t} (other, n)`,
  sql`CREATE INDEX ${t}_by_project ON ${t} (project, did)`,
]);
export const WORDS = table("words", ["act", "text"], (t) => [
  sql`CREATE TABLE ${t} (act TEXT NOT NULL, text TEXT NOT NULL, words TEXT NOT NULL, drafted TEXT, project TEXT, PRIMARY KEY (act, text))`,
]);
/** What an act that declared or revised an aspiration directs work at. Those of the act that wrote the present words
 *  are the aspiration's; the others stay as its history. */
export const AIM = table("aim", ["act", "kind", "place"], (t) => [
  sql`CREATE TABLE ${t} (act TEXT NOT NULL, kind TEXT NOT NULL, place INTEGER NOT NULL, value TEXT NOT NULL, project TEXT, PRIMARY KEY (act, kind, place))`,
]);
/** Whose each aspiration is, and the acts that declared it, wrote its present words and retired it. */
export const ASPIRATION = table("aspiration", ["aspiration"], (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, aspiration TEXT NOT NULL UNIQUE, project TEXT, member TEXT, declared TEXT NOT NULL, said TEXT NOT NULL, retired TEXT)`,
]);
/** Each goal: what it is pursued under, and the acts that declared it, wrote its present words and closed it. A goal is
 *  the team's, whatever it is under, so it goes with no project. */
export const GOAL = table(
  "goal",
  ["goal"],
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, goal TEXT NOT NULL UNIQUE, under TEXT, declared TEXT NOT NULL, said TEXT NOT NULL, closed TEXT)`,
    sql`CREATE INDEX ${t}_by_under ON ${t} (under, n)`,
  ],
  { bundleColumn: null },
);
/** Each expunging here: the acts whose words went, by whom, when, on what ground and why. */
export const REMOVAL = table("removal", ["removal"], (t) => [
  sql`CREATE TABLE ${t} (removal TEXT PRIMARY KEY, acts TEXT NOT NULL, project TEXT, by_actor TEXT NOT NULL, at TEXT NOT NULL, ground TEXT NOT NULL, reason TEXT NOT NULL)`,
]);

/** The two feeds: a position, and the act or the expunging it tells of. */
export const CHANGED = table(
  "changed",
  ["position"],
  (t) => [
    sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY, act TEXT NOT NULL, project TEXT)`,
    sql`CREATE INDEX ${t}_by_act ON ${t} (act)`,
  ],
  { exportClass: "never" },
);
export const UNDER_HOLD = table(
  "under_hold",
  ["position"],
  (t) => [
    sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY, removal TEXT NOT NULL, hold TEXT NOT NULL, project TEXT)`,
  ],
  { exportClass: "never" },
);
/** The last position each feed gave. It leaves with a copy, where the feeds go on past it, and is no feed itself. */
export const GIVEN = table(
  "given",
  ["feed"],
  (t) => [sql`CREATE TABLE ${t} (feed TEXT PRIMARY KEY, last INTEGER NOT NULL)`],
  { bundleColumn: null },
);
/** When the consumer last looked through everything, and the secret that positions are sealed under. */
export const KEPT = table(
  "kept",
  ["name"],
  (t) => [sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value TEXT NOT NULL)`],
  { exportClass: "never", bundleColumn: null },
);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  ACT,
  WORDS,
  AIM,
  ASPIRATION,
  GOAL,
  REMOVAL,
  CHANGED,
  UNDER_HOLD,
  GIVEN,
  KEPT,
]);
