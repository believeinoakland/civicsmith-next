// This package's tables, in a project's scope. Every row names its project, which a purge of the project clears and by
// which a litigation hold is asked. What was done, by whom and when is in the bundles (`books.ts`); the words a member
// wrote stand here alone, each by the act that wrote it, so that they can be removed for good without a trace of them
// in any earlier version of a bundle.
import { declareTable, type ExportClass, type Statement, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";

type Creating = Parameters<Parameters<typeof declareTable>[0]["migrations"][number]["statements"]>[0];

const table = (
  name: string,
  key: readonly string[],
  exportClass: ExportClass,
  create: (table: Creating) => readonly Statement[],
): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "mutable",
      key: ["project", ...key],
      purge: "clear",
      exportClass,
      bundleColumn: "project",
      migrations: [{ step: 1, statements: create }],
    }),
    `the table ${name}`,
  );

/** Every bundle of a project, by which it is found: its kind; for an account, what it is; the question it is on, or
 *  `NULL`; and its place in the order they were made. */
export const HELD = table("held", ["bundle"], "exported", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, bundle TEXT NOT NULL, kind TEXT NOT NULL, is_a TEXT, question TEXT, n INTEGER NOT NULL, PRIMARY KEY (project, bundle))`,
  sql`CREATE INDEX ${t}_by_kind ON ${t} (project, kind, n)`,
  sql`CREATE UNIQUE INDEX ${t}_by_question ON ${t} (project, question) WHERE kind = 'stance'`,
]);

/** One text of one act: which bundle the act is in, what it is on, whose, and the words. A row that is gone was
 *  expunged, and its tombstone says so. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const WORDS = table("words", ["act", "part"], "exported", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, act TEXT NOT NULL, part TEXT NOT NULL, n INTEGER NOT NULL, bundle TEXT NOT NULL, topic TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, drafted TEXT, words TEXT NOT NULL, PRIMARY KEY (project, act, part))`,
  sql`CREATE INDEX ${t}_by_bundle ON ${t} (project, bundle)`,
  sql`CREATE INDEX ${t}_by_order ON ${t} (project, n)`,
]);

/** The feed of what was done, which the packages above and this one's own consumers read. */
export const CHANGED = table("changed", ["position"], "exported", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, position INTEGER NOT NULL, did TEXT NOT NULL, question TEXT, act TEXT, by_actor TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (project, position))`,
]);

/** Each expunging that went on while a litigation hold stood, or could not be asked. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const UNDER_HOLD = table("expunged_under_hold", ["position"], "exported", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, position INTEGER NOT NULL, ground TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, hold TEXT NOT NULL, PRIMARY KEY (project, position))`,
]);

/** Each time a project's progress came to stand otherwise, with everything both readings were worked out from, by which
 *  is judged who may be told of it. */
// canon:z0917b — Pursuit record
export const MEASURED = table("measured", ["n"], "exported", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, n INTEGER NOT NULL, work TEXT NOT NULL, at TEXT NOT NULL, read_from TEXT NOT NULL, PRIMARY KEY (project, n))`,
]);

/** The day on which a member asked to be reminded of a milestone. `ended` once they had left the project, so that it does
 *  not come back should they join it again. */
export const REMINDER = table("reminder", ["milestone", "member"], "never", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, milestone TEXT NOT NULL, member TEXT NOT NULL, on_day TEXT NOT NULL, ended INTEGER NOT NULL, PRIMARY KEY (project, milestone, member))`,
]);

/** Words of a member's own that were checked, with the check, as one text. No export carries them, and nothing outside
 *  this table says that there are any. */
// canon:rdj7v6 — The advocacy check is on a member's own text, kept in their hidden project and never the team's act
export const OWN = table("own", ["act"], "never", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, act TEXT NOT NULL, n INTEGER NOT NULL, member TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (project, act))`,
]);
export const OWN_WORDS = table("own_words", ["act", "piece"], "never", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, act TEXT NOT NULL, piece INTEGER NOT NULL, words TEXT NOT NULL, PRIMARY KEY (project, act, piece))`,
]);

/** How far a consumer read a feed for a project, and whatever else it keeps to know what is left to do, by name. */
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
export const AT = table("at", ["name"], "never", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, name TEXT NOT NULL, value TEXT NOT NULL, PRIMARY KEY (project, name))`,
]);

/** How often a question a project draws on moved, by which one move of its own is told from the next. */
export const MOVED = table("moved", ["question"], "never", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, question TEXT NOT NULL, times INTEGER NOT NULL, PRIMARY KEY (project, question))`,
]);

/** What was last found new at a source a project watches, still to be told. */
export const NEWS = table("news", ["position"], "never", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, position INTEGER NOT NULL, act TEXT NOT NULL, address TEXT NOT NULL, news TEXT NOT NULL, document TEXT, at TEXT NOT NULL, PRIMARY KEY (project, position))`,
]);

/** Each gap as last worked out under a sight of everything, by its need, and since when it is told. */
export const GAP = table("gap", ["gap"], "never", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, gap TEXT NOT NULL, need TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (project, gap))`,
]);

/** What a project's condition was last read from, under a sight of everything: each thing, and whether it is under a gap
 *  (`gap`), a source the objective rests on (`source`) or a money fact it was added up from (`fact`). */
export const READ_FROM = table("read_from", ["how", "thing"], "never", (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, how TEXT NOT NULL, thing TEXT NOT NULL, PRIMARY KEY (project, how, thing))`,
]);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  HELD,
  WORDS,
  CHANGED,
  UNDER_HOLD,
  MEASURED,
  REMINDER,
  OWN,
  OWN_WORDS,
  AT,
  MOVED,
  NEWS,
  GAP,
  READ_FROM,
]);
