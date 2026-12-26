// The tables. What members write for the project is in bundles, so none of these leaves the team: they hold positions,
// reminders, and a member's own words that were checked. Each is kept by project, since a statement reads one project's
// rows alone.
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

/** Every act by its place in the project's order, with the bundle it stands in. Each row says again what the act says, so
 *  that what is asked by an act's id, its place, its kind or its question opens no bundle; it is made from the acts, and
 *  made again from them in a copy put back. `kind` is what an account is, on the act that kept it, and `of_account` the
 *  account that one corrects or is quoted from. */
export const ACT = table(
  "act",
  (t) => [
    sql`CREATE TABLE ${t} (project TEXT NOT NULL, n INTEGER NOT NULL, act TEXT NOT NULL UNIQUE, bundle TEXT NOT NULL, holds TEXT NOT NULL, did TEXT NOT NULL, kind TEXT, of_account TEXT, question TEXT, by_actor TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (project, n))`,
    sql`CREATE INDEX ${t}_by_bundle ON ${t} (project, bundle, n)`,
    sql`CREATE INDEX ${t}_by_kind ON ${t} (project, kind, n)`,
  ],
  { key: ["act"], bundleColumn: "bundle" },
);
/** A member's reminder of a milestone, with since when they had been in the project without a break as they set it. */
export const REMINDER = table(
  "reminder",
  (t) => [
    sql`CREATE TABLE ${t} (project TEXT NOT NULL, member TEXT NOT NULL, milestone TEXT NOT NULL, bundle TEXT NOT NULL, on_day TEXT NOT NULL, joined_since TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (project, member, milestone))`,
  ],
  { key: ["project", "member", "milestone"], bundleColumn: "bundle" },
);
/** A member's own words that were checked: that there are some, and by the act alone what they are, so that they can be
 *  expunged and the act stays. Of these nothing but `ownWords` tells (the head of `state.ts`). */
export const OWN = table("own", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, n INTEGER NOT NULL, act TEXT NOT NULL UNIQUE, member TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (project, member, n))`,
]);
export const OWN_WORDS = table(
  "own_words",
  (t) => [sql`CREATE TABLE ${t} (act TEXT PRIMARY KEY, project TEXT NOT NULL, kept TEXT NOT NULL)`],
  { key: ["act"] },
);
/** The expungings that somebody who placed a litigation hold must hear of, of bundles and of own words alike and in an
 *  order of their own, so that no gap in another tells of the latter. */
export const UNDER_HOLD = table("under_hold", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, position INTEGER NOT NULL, ground TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, hold TEXT NOT NULL, PRIMARY KEY (project, position))`,
]);
/** What is kept once for a project, by name: the last place given in its order of acts, which a purge of some of them
 *  doesn't lower; and when its flags were last read by the consumer. */
export const KEPT = table("kept", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, name TEXT NOT NULL, value TEXT NOT NULL, PRIMARY KEY (project, name))`,
]);

export const TABLES: readonly TableDeclaration[] = Object.freeze([ACT, REMINDER, OWN, OWN_WORDS, UNDER_HOLD, KEPT]);
