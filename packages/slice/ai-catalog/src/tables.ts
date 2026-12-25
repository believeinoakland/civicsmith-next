// The package's tables, all in the head. Each holds one kind of row, so that whether its rows may leave the team, and
// whether a purge clears them, is one answer for the table. No row holds a key, a token or any part of one.
import { declareTable, type ExportClass, type Migration, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";

type Kept = {
  readonly key?: readonly string[];
  readonly exportClass?: ExportClass;
  /** The column naming the project a row goes with, for a table a project's purge clears. */
  readonly project?: string;
};

// Settings stand through a purge, as the members they belong to do; what is a project's own goes with it.
const table = (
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

const SETTING_SHAPE: Migration["statements"] = (t) => [
  sql`CREATE TABLE ${t} (owner TEXT NOT NULL, name TEXT NOT NULL, value TEXT NOT NULL, set_by TEXT NOT NULL, set_at TEXT NOT NULL, PRIMARY KEY (owner, name))`,
];

/** The team's own settings, its keeping away from AI and the checks it requires among them, each by name with its JSON
 *  value, who set it, when. */
export const TEAM_SETTING = table("team_setting", { exportClass: "administrators_only" }, SETTING_SHAPE);
/** A project's settings, by its id: its keeping away from AI, the checks it requires and the AIs it allows. They travel
 *  as the team's do, since a project with no row of its own is one that limits nothing. */
// canon:hjk254 — The assistant never reads material under a keep-away limit
export const PROJECT_SETTING = table(
  "project_setting",
  { exportClass: "administrators_only", project: "owner" },
  SETTING_SHAPE,
);
/** The checks a member requires for their own work, by their handle. */
export const MEMBER_SETTING = table("member_setting", {}, SETTING_SHAPE);

/** The privacy checks the team wrote. */
// canon:r3nr7d — A team can write privacy checks of its own, and its administrators say which AIs meet them
export const TEAM_CHECK = table("team_check", { exportClass: "administrators_only" }, (t) => [
  sql`CREATE TABLE ${t} (id TEXT PRIMARY KEY, words TEXT NOT NULL, made_by TEXT NOT NULL, made_at TEXT NOT NULL)`,
]);
/** What an administrator recorded of each AI against each of them. */
// canon:r3nr7d — A team can write privacy checks of its own, and its administrators say which AIs meet them
export const TEAM_CHECK_ANSWER = table("team_check_answer", { exportClass: "administrators_only" }, (t) => [
  sql`CREATE TABLE ${t} (id TEXT NOT NULL, ai TEXT NOT NULL, answer TEXT NOT NULL, basis TEXT NOT NULL, answered_by TEXT NOT NULL, answered_at TEXT NOT NULL, PRIMARY KEY (id, ai))`,
]);

const CHANGE_SHAPE: Migration["statements"] = (t) => [
  sql`CREATE TABLE ${t} (change TEXT NOT NULL, owner TEXT NOT NULL, made_by TEXT NOT NULL, at TEXT NOT NULL, what TEXT NOT NULL, set_to TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_time ON ${t} (owner, at)`,
];

/** Every change to what the team or a member allows, requires or keeps away, and to the team's own AIs and re-tests, by
 *  the team's or the member's key. */
// canon:6h78md — Any one owner of a project sets the project’s AI settings, and every owner sees each change
export const CHANGE = table("change", { key: ["change"] }, CHANGE_SHAPE);
/** Every such change of a project's, by the project's id. */
// canon:6h78md — Any one owner of a project sets the project’s AI settings, and every owner sees each change
export const PROJECT_CHANGE = table("project_change", { key: ["change"], project: "owner" }, CHANGE_SHAPE);

/** The one list held: its text; when it was taken; when it was last fetched, `NULL` for the shipped one; whether a
 *  newer one is out that this release cannot read; by plan, each warning's version and since when it has stood; and the
 *  plans and AIs it names, by which a newer list is judged though this release cannot read the one held. */
// canon:k2bt7h — A copy that cannot fetch the list keeps the last one, and says after two weeks that it is old
export const LIST_HELD = table("list_held", {}, (t) => [
  sql`CREATE TABLE ${t} (one INTEGER PRIMARY KEY CHECK (one = 1), number INTEGER NOT NULL, text TEXT NOT NULL, taken_at TEXT NOT NULL, fetched_at TEXT, newer_unread INTEGER NOT NULL, warned TEXT NOT NULL, names TEXT NOT NULL)`,
]);

/** The AIs a provider said it no longer serves on a plan, until a newer list is taken or, for the team's own, it is
 *  saved again. */
export const GONE_MODEL = table("gone_model", {}, (t) => [
  sql`CREATE TABLE ${t} (plan TEXT NOT NULL, ai TEXT NOT NULL, PRIMARY KEY (plan, ai))`,
]);

/** The team's own AIs: what an administrator stated, the recipient members are told of, and what its tests measured, each
 *  part by the newest test that rated it. `named_before` is the gateway's name for one that the release before kept
 *  here, which only the migration of `AT_GATEWAY` reads. */
// canon:jg6v82 — Test an AI that isn't listed
export const OWN_AI = table(
  "own_ai",
  { exportClass: "administrators_only" },
  (t) => [
    sql`CREATE TABLE ${t} (ai TEXT PRIMARY KEY, plan TEXT NOT NULL UNIQUE, own TEXT NOT NULL, recipient TEXT NOT NULL, result TEXT, saved_at TEXT NOT NULL, removed_at TEXT)`,
  ],
  // Only an AI whose name at the gateway was given took a key before.
  (t) => [
    sql`ALTER TABLE ${t} ADD COLUMN named_before TEXT`,
    sql`UPDATE ${t} SET named_before = json_extract(own, '$.gateway'), own = json_set(json_remove(own, '$.gateway'), '$.takesKey', json(CASE WHEN json_extract(own, '$.gateway') IS NULL THEN 'false' ELSE 'true' END))`,
  ],
);

/** What Civicsmith told the team's gateway of its own AIs, or is to: by the name drawn for each, how far it is, since
 *  when, and why it could not be told; when each ask to tell was made that is out or was left unanswered; whether
 *  something was found to stand there; and when the upkeep next sees to it. A row goes once what it names is taken away.
 *  In `typed` stands the gateway's name for the AI that an administrator gave. It never leaves the team: either name is
 *  of the gateway this installation has, and what stands under the one drawn is only its own to take away. */
// canon:x25wvn — When a team adds an AI that isn't listed and gives a key for it, Civicsmith itself tells the team's gateway of its address
export const AT_GATEWAY = table("own_ai_at_gateway", {}, (t) => [
  sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, ai TEXT NOT NULL UNIQUE, state TEXT NOT NULL, since TEXT NOT NULL, because TEXT, asks TEXT NOT NULL, stands INTEGER NOT NULL, next_ms INTEGER NOT NULL, typed TEXT)`,
  // A name given in the release before stands as the administrator's. Nothing was told by the name made here.
  sql`INSERT INTO ${t} (name, ai, state, since, asks, stands, next_ms, typed) SELECT 'civicsmith-' || ai, ai, 'to_be_typed', saved_at, '[]', 0, 0, named_before FROM ${OWN_AI} WHERE named_before IS NOT NULL AND removed_at IS NULL`,
]);

/** The team's tests. `rests_on` is what the test was of, so a result is not taken for an AI changed since; `parts` what
 *  it found, by the marks then. What its sealed results hold is longer than a row may be, and stands in `TEST_TEXT`. */
// canon:jg6v82 — Test an AI that isn't listed
export const OWN_AI_TEST = table("own_ai_test", { exportClass: "administrators_only" }, (t) => [
  sql`CREATE TABLE ${t} (test TEXT PRIMARY KEY, ai TEXT NOT NULL, rests_on TEXT NOT NULL, made_by TEXT NOT NULL, at TEXT NOT NULL, made_ms INTEGER NOT NULL, ceiling TEXT NOT NULL, named TEXT, state TEXT NOT NULL, because TEXT, parts_done TEXT NOT NULL, spent TEXT NOT NULL, disclosure TEXT, parts TEXT, unsealed TEXT, sent INTEGER)`,
]);
/** What each test's sealed results hold, and those results as the tester sealed them, in pieces a row can hold. */
// canon:jg6v82 — Test an AI that isn't listed
export const TEST_TEXT = table("own_ai_test_text", { exportClass: "administrators_only" }, (t) => [
  sql`CREATE TABLE ${t} (test TEXT NOT NULL, what TEXT NOT NULL, piece INTEGER NOT NULL, text TEXT NOT NULL, PRIMARY KEY (test, what, piece))`,
]);

/** When each consumer last began, and which shipped list was judged. */
export const MARK = table("mark", {}, (t) => [sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value TEXT NOT NULL)`]);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  TEAM_SETTING,
  PROJECT_SETTING,
  MEMBER_SETTING,
  TEAM_CHECK,
  TEAM_CHECK_ANSWER,
  CHANGE,
  PROJECT_CHANGE,
  LIST_HELD,
  GONE_MODEL,
  OWN_AI,
  AT_GATEWAY,
  OWN_AI_TEST,
  TEST_TEXT,
  MARK,
]);
