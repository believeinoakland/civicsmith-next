// The tables. No statement applies a call's sight, so every read does. What was done is only added to; the words and the
// values that a member may have removed stand in `words` alone, and every row beside them says that they were given, so
// that what was removed never reads as none given. Each table names the bundle its rows go with in a purge.
import { declareTable, type Statement, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./values.ts";

type Creating = Parameters<Parameters<typeof declareTable>[0]["migrations"][number]["statements"]>[0];
const table = (
  name: string,
  create: (table: Creating) => readonly Statement[],
  more: Partial<Parameters<typeof declareTable>[0]>,
): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "append-only",
      key: [],
      purge: "clear",
      exportClass: "exported",
      bundleColumn: null,
      migrations: [{ step: 1, statements: create }],
      ...more,
    }),
    `the table ${name}`,
  );

// ---- acts and their words ----

/** Each act here, by whom and when: the one place that says either. `bundle` is the team's template it was on, `null`
 *  for a review of a starter one. */
export const ACT = table(
  "act",
  (t) => [
    sql`CREATE TABLE ${t} (act TEXT NOT NULL UNIQUE, bundle TEXT, did TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL)`,
  ],
  { key: ["act"], bundleColumn: "bundle" },
);
/** That an act gave words in a slot, with the mark of the draft they began as. It outlives them. */
export const SAID = table(
  "said",
  (t) => [
    sql`CREATE TABLE ${t} (act TEXT NOT NULL, slot TEXT NOT NULL, bundle TEXT, drafted TEXT, UNIQUE (act, slot))`,
  ],
  { key: ["act", "slot"], bundleColumn: "bundle" },
);
/** The words of a slot, while they are held. An expunging takes rows from here and from no other table that travels. */
export const WORDS = table(
  "words",
  (t) => [
    sql`CREATE TABLE ${t} (act TEXT NOT NULL, slot TEXT NOT NULL, bundle TEXT, words TEXT NOT NULL, UNIQUE (act, slot))`,
  ],
  { mode: "mutable", key: ["act", "slot"], bundleColumn: "bundle" },
);

// ---- templates ----

/** A team's template: `act` first wrote it and gave its title, `retired` ended it. */
export const TEMPLATE = table(
  "template",
  (t) => [
    sql`CREATE TABLE ${t} (template TEXT PRIMARY KEY, kind TEXT NOT NULL, use TEXT NOT NULL, purpose TEXT, profiles TEXT, act TEXT NOT NULL, retired TEXT)`,
  ],
  { mode: "mutable", key: ["template"], bundleColumn: "template" },
);
/** A version of a team's template: what it was made from; `starter_born`, fixed as it is written, whether at whatever
 *  remove that is a starter one (rule: the label); and whether a member has it in use. */
export const TEMPLATE_VERSION = table(
  "template_version",
  (t) => [
    sql`CREATE TABLE ${t} (template TEXT NOT NULL, version INTEGER NOT NULL, act TEXT NOT NULL UNIQUE, made_from TEXT, starter_born INTEGER NOT NULL, in_use INTEGER NOT NULL, PRIMARY KEY (template, version))`,
  ],
  { mode: "mutable", key: ["template", "version"], bundleColumn: "template" },
);
/** A review a member recorded of a version, of a starter one too, which its digest names beside its number. `own` is
 *  whether it is the member's, or a professional's they recorded. */
export const REVIEW = table(
  "review",
  (t) => [
    sql`CREATE TABLE ${t} (act TEXT NOT NULL UNIQUE, bundle TEXT, template TEXT NOT NULL, version INTEGER NOT NULL, digest TEXT, own INTEGER NOT NULL, as_lawyer INTEGER NOT NULL, found TEXT NOT NULL, whole INTEGER NOT NULL)`,
    sql`CREATE INDEX ${t}_by_template ON ${t} (template, version)`,
  ],
  { key: ["act"], bundleColumn: "bundle" },
);

/** The secret that a page's positions are made under. */
export const KEPT = table("kept", (t) => [sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value TEXT NOT NULL)`], {
  ...{ mode: "mutable", key: ["name"], exportClass: "never" },
});

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  ...[ACT, SAID, WORDS, TEMPLATE, TEMPLATE_VERSION, REVIEW, KEPT],
]);
