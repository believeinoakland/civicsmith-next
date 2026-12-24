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

// Settings and accounts stand through a purge, as the members they belong to do; what is a project's own goes with it.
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

/** The checks Civicsmith suggested when what is kept of one last changed its form. */
const SUGGESTED = [
  "no_training",
  "no_human_reading",
  "retention_stated",
  "place_and_law_stated",
  "no_onward_passing",
  "limits_and_notice_hold",
  "developer_origin",
] as const;

/** A suggested check was kept as required or not, and one with nothing kept was required. Now a row is a level's
 *  requiring it, with whether stated exceptions are enough, which none was asked before. */
// canon:x28xse — The team alone decides which privacy checks are required; Civicsmith only suggests them
const REQUIRED_AS_CHOSEN: Migration["statements"] = (t) => [
  ...SUGGESTED.map((check) => sql`DELETE FROM ${t} WHERE value = 'false' AND name = ${check}`),
  ...SUGGESTED.map((check) => sql`UPDATE ${t} SET value = '{"acceptsExceptions":false}' WHERE name = ${check}`),
];

/** The team's own settings, its keeping away from AI among them, each by name with its JSON value, who set it, when. */
export const TEAM_SETTING = table(
  "team_setting",
  { exportClass: "administrators_only" },
  SETTING_SHAPE,
  REQUIRED_AS_CHOSEN,
);
/** A project's settings, by its id: its keeping away from AI, the checks it requires and the AIs it allows. They travel
 *  as the team's do, since a project with no row of its own is one that limits nothing. */
// canon:hjk254 — The assistant never reads material under a keep-away limit
export const PROJECT_SETTING = table(
  "project_setting",
  { exportClass: "administrators_only", project: "owner" },
  SETTING_SHAPE,
  REQUIRED_AS_CHOSEN,
);
/** A member's settings, by their handle. */
export const MEMBER_SETTING = table("member_setting", {}, SETTING_SHAPE, REQUIRED_AS_CHOSEN);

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

/** Every account, the removed ones among them. `owner` is the owner's key; `generation` counts its connectings, so that
 *  what a provider said of an earlier one is not taken of the present; `first_on_at` is when it was first turned on;
 *  `pays_past_free` is who agreed to pay past its plan's free amount, and when;
 *  `open_projects` and `open_members` are the instants it was last opened to each, `ais` the order set, and
 *  `removed_with` the name of the team's own AI it was removed with, each `NULL` where there is none.
 *
 *  What it presents is one of: `place`, where the gateway holds its key, with `key_due` and `due_way` a key still to
 *  come and how; `reference`; `federated`, the deployment's name for the account, with `unnamed_at` the start that
 *  first found it named no more; `route`, a provider's program, with `secret` the sealed secret that opens the sign-in
 *  there; or `route`, a provider of the keyholder's, with `connection_name` and `ends_at`, when what the keyholder
 *  holds ends by itself. */
// canon:1gp92p — Account
// canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
export const ACCOUNT = table(
  "account",
  {},
  (t) => [
    sql`CREATE TABLE ${t} (account TEXT PRIMARY KEY, owner TEXT NOT NULL, name TEXT NOT NULL, plan TEXT NOT NULL, way TEXT NOT NULL, reference TEXT, place TEXT, key_due TEXT, secret TEXT, secret_ends TEXT, connection TEXT NOT NULL, refused_at TEXT, generation INTEGER NOT NULL, connected_by TEXT, connected_at TEXT NOT NULL, is_on INTEGER NOT NULL, first_on_at TEXT, uses TEXT NOT NULL, exploring TEXT NOT NULL, open_projects TEXT, open_members TEXT, limits TEXT NOT NULL, ais TEXT, warning TEXT, stop TEXT, health TEXT, tested TEXT, removed_at TEXT, removed_with TEXT)`,
    sql`CREATE INDEX ${t}_by_owner ON ${t} (owner)`,
    sql`CREATE INDEX ${t}_by_plan ON ${t} (plan)`,
  ],
  // A provider's token kept here before is let go: nothing names it any more, so the upkeep destroys it, and its account
  // is connected again. A key that a sign-in gave stands as any other.
  (t) => [
    sql`ALTER TABLE ${t} ADD COLUMN route TEXT`,
    sql`ALTER TABLE ${t} ADD COLUMN connection_name TEXT`,
    sql`ALTER TABLE ${t} ADD COLUMN federated TEXT`,
    sql`ALTER TABLE ${t} ADD COLUMN due_way TEXT`,
    sql`ALTER TABLE ${t} ADD COLUMN ends_at TEXT`,
    sql`ALTER TABLE ${t} ADD COLUMN unnamed_at TEXT`,
    sql`ALTER TABLE ${t} DROP COLUMN secret_ends`,
    sql`UPDATE ${t} SET due_way = 'key_at_gateway' WHERE key_due IS NOT NULL`,
    sql`UPDATE ${t} SET way = 'key' WHERE way = 'sign_in' AND secret IS NULL`,
    sql`UPDATE ${t} SET way = 'keyholder', secret = NULL, connection = 'refused', refused_at = COALESCE(refused_at, connected_at) WHERE way = 'sign_in'`,
  ],
  (t) => [sql`ALTER TABLE ${t} ADD COLUMN pays_past_free TEXT`],
  // What opens the account's sign-in for those it is lent to, sealed a second time, to the team.
  (t) => [sql`ALTER TABLE ${t} ADD COLUMN loan_secret TEXT`],
);

/** Which accounts stand on an owner's list, and in what place; another owner's that left it keeps its row, so that the
 *  list's owners can be told. */
// canon:avjdqm — When an account's limit or a member's budget on it is used up, the member's work goes on with the next account available to them
export const LISTED = table("listed", {}, (t) => [
  sql`CREATE TABLE ${t} (owner TEXT NOT NULL, account TEXT NOT NULL, place INTEGER NOT NULL, added_at TEXT NOT NULL, PRIMARY KEY (owner, account))`,
]);

/** Each member's account lent to a project, since when, and the limit on what teammates' work there may take of it. */
// canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
export const LOAN = table("loan", { project: "project" }, (t) => [
  sql`CREATE TABLE ${t} (account TEXT NOT NULL, project TEXT NOT NULL, lent_at TEXT NOT NULL, spends TEXT NOT NULL, PRIMARY KEY (account, project))`,
  sql`CREATE INDEX ${t}_by_project ON ${t} (project)`,
]);

/** The owners who have ordered their list. */
export const ORDER_RULE = table(
  "order_rule",
  {},
  (t) => [sql`CREATE TABLE ${t} (owner TEXT PRIMARY KEY, carries_on INTEGER NOT NULL)`],
  (t) => [sql`ALTER TABLE ${t} DROP COLUMN carries_on`],
);

/** Every place in the gateway's store a key was or is to be put in, recorded before it is, until it is emptied for
 *  good; `lapses_ms` is when the form that puts a key there lapses, 0 where none was given. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export const KEY_PLACE = table(
  "key_place",
  {},
  (t) => [sql`CREATE TABLE ${t} (place TEXT PRIMARY KEY, made_ms INTEGER NOT NULL)`],
  (t) => [sql`ALTER TABLE ${t} ADD COLUMN lapses_ms INTEGER NOT NULL DEFAULT 0`],
);

/** Every connection the keyholder was or is to be asked for, by its name, recorded before it is, until it is undone. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export const KEYHOLDER_CONNECTION = table("keyholder_connection", {}, (t) => [
  sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, made_ms INTEGER NOT NULL)`,
]);

/** Every sign-in in a provider's program that is not known to be over: the program's name for it, whom it was opened
 *  for, as the program was told, and the sealed secret that opens it. Neither name opens anything: by them alone it is
 *  ended once the secret is gone, as it is when its member is deactivated. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export const PROGRAM_SIGN_IN = table("program_sign_in", {}, (t) => [
  sql`CREATE TABLE ${t} (in_program TEXT PRIMARY KEY, member TEXT NOT NULL, secret TEXT NOT NULL, made_ms INTEGER NOT NULL)`,
]);

/** Sign-ins begun and not finished, each in a provider's program, with the sealed secret that opens it there, or with
 *  the keyholder, under a connection's name. `route` is the program or the keyholder's provider; `lapses` the instant
 *  from which it cannot be finished. */
export const SIGN_IN = table(
  "sign_in",
  {},
  (t) => [
    sql`CREATE TABLE ${t} (sign_in TEXT PRIMARY KEY, member TEXT NOT NULL, made_for TEXT NOT NULL, plan TEXT NOT NULL, told TEXT NOT NULL, lapses TEXT NOT NULL, secret TEXT NOT NULL)`,
  ],
  // One begun before had a provider's own secret in it, which no route takes now: it is begun again.
  (t) => [
    sql`DELETE FROM ${t}`,
    sql`ALTER TABLE ${t} DROP COLUMN secret`,
    sql`ALTER TABLE ${t} ADD COLUMN secret TEXT`,
    sql`ALTER TABLE ${t} ADD COLUMN connection_name TEXT`,
    sql`ALTER TABLE ${t} ADD COLUMN way TEXT NOT NULL DEFAULT 'program'`,
    sql`ALTER TABLE ${t} ADD COLUMN route TEXT NOT NULL DEFAULT ''`,
    sql`ALTER TABLE ${t} ADD COLUMN begun_ms INTEGER NOT NULL DEFAULT 0`,
  ],
  // The provider's program's own name for it, which opens nothing: the browser comes back from the form with that alone.
  (t) => [sql`ALTER TABLE ${t} ADD COLUMN in_program TEXT`],
);

/** What each account's AI was told first, a row for each call that carried it, by the connecting it presented: whom the
 *  account was said to serve, the statement whole, the reply and whether it objected. */
// canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
export const OPENING = table("opening", {}, (t) => [
  sql`CREATE TABLE ${t} (account TEXT NOT NULL, generation INTEGER NOT NULL, hold TEXT NOT NULL, call TEXT NOT NULL, whom TEXT NOT NULL, statement TEXT NOT NULL, sent_at TEXT NOT NULL, reply TEXT, objected INTEGER NOT NULL, PRIMARY KEY (account, generation, hold, call))`,
]);

/** The name each member goes by with each provider, drawn at random. */
export const END_USER = table("end_user", {}, (t) => [
  sql`CREATE TABLE ${t} (member TEXT NOT NULL, provider TEXT NOT NULL, name TEXT NOT NULL UNIQUE, PRIMARY KEY (member, provider))`,
]);

/** Which recipients each member was told of. */
// canon:fystn8 — A member is told before first use that their questions and the material read go to the provider and its host
export const TOLD = table("told", {}, (t) => [
  sql`CREATE TABLE ${t} (member TEXT NOT NULL, provider TEXT NOT NULL, host TEXT NOT NULL, told_at TEXT NOT NULL, PRIMARY KEY (member, provider, host))`,
]);

/** What each member marked seen. */
export const SEEN = table("seen", {}, (t) => [
  sql`CREATE TABLE ${t} (member TEXT NOT NULL, item TEXT NOT NULL, seen_at TEXT NOT NULL, PRIMARY KEY (member, item))`,
]);

/** Each step's room on an account: whose work, the AI with the names it answers under and the prices then, and the room
 *  held. Kept after it ends, so that a late call is still counted to it. */
// canon:59mdhw — Every account's owner can set usage limits on it, and they bind that account only
export const USE_HOLD = table(
  "use_hold",
  {},
  (t) => [
    sql`CREATE TABLE ${t} (hold TEXT PRIMARY KEY, account TEXT NOT NULL, generation INTEGER NOT NULL, owner TEXT NOT NULL, member TEXT, made_by TEXT NOT NULL, act TEXT NOT NULL, part TEXT NOT NULL, use TEXT NOT NULL, project TEXT, ai TEXT NOT NULL, plan TEXT NOT NULL, names TEXT NOT NULL, prices TEXT, made_ms INTEGER NOT NULL, lapses_ms INTEGER NOT NULL, tokens INTEGER NOT NULL, calls INTEGER NOT NULL, money TEXT, currency TEXT, ended_at TEXT)`,
    sql`CREATE INDEX ${t}_by_act ON ${t} (act, made_ms)`,
    sql`CREATE INDEX ${t}_by_account ON ${t} (account, lapses_ms)`,
    sql`CREATE INDEX ${t}_by_work ON ${t} (part, ai, plan, made_ms)`,
    sql`CREATE INDEX ${t}_by_project ON ${t} (project) WHERE project IS NOT NULL`,
  ],
  // Which connecting a call presented is the call's to say, since a step may outlast one.
  (t) => [sql`ALTER TABLE ${t} DROP COLUMN generation`],
  // Whether the step was chosen with nobody there, which each call under it is judged by again.
  (t) => [sql`ALTER TABLE ${t} ADD COLUMN unattended INTEGER NOT NULL DEFAULT 0`],
  // The adapter and the door the step was given, `NULL` for one held before they were kept.
  (t) => [sql`ALTER TABLE ${t} ADD COLUMN asked_by TEXT`],
);

/** Each call made. `tokens` and `cost` are `NULL` where nobody has said; `cost_by` says whether the cost was stated or
 *  worked out from the prices. It says nothing of what the work was or of the project it was in. */
// canon:jghyy1 — Use and cost are tracked per account, per member and per type of use, and the payer sees what it pays for
export const AI_CALL = table("ai_call", {}, (t) => [
  sql`CREATE TABLE ${t} (hold TEXT NOT NULL, call TEXT NOT NULL, account TEXT NOT NULL, member TEXT, act TEXT NOT NULL, use TEXT NOT NULL, ai TEXT NOT NULL, ms INTEGER NOT NULL, metered TEXT NOT NULL, tokens INTEGER, cost TEXT, currency TEXT, cost_by TEXT, answered_by TEXT, other_model INTEGER NOT NULL, ended TEXT NOT NULL, charged TEXT NOT NULL, PRIMARY KEY (hold, call))`,
  sql`CREATE INDEX ${t}_by_account ON ${t} (account, ms)`,
  sql`CREATE INDEX ${t}_by_member ON ${t} (member, ms)`,
  sql`CREATE INDEX ${t}_by_act ON ${t} (act)`,
  sql`CREATE INDEX ${t}_by_time ON ${t} (ms)`,
  sql`CREATE INDEX ${t}_by_other ON ${t} (ai, answered_by, ms) WHERE other_model = 1`,
]);

/** The one question put before an account's owners each day, what it would cost, the answer, and the act it paid
 *  for. */
// canon:bg3m67 — Each account’s owner sets exploring on it to No, Ask every day or Yes
export const EXPLORE_ASK = table("explore_ask", {}, (t) => [
  sql`CREATE TABLE ${t} (account TEXT NOT NULL, day TEXT NOT NULL, question TEXT NOT NULL, project TEXT, estimate TEXT NOT NULL, answer INTEGER, act TEXT, PRIMARY KEY (account, day))`,
]);

const CHANGE_SHAPE: Migration["statements"] = (t) => [
  sql`CREATE TABLE ${t} (change TEXT NOT NULL, owner TEXT NOT NULL, made_by TEXT NOT NULL, at TEXT NOT NULL, what TEXT NOT NULL, account TEXT, set_to TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_owner ON ${t} (owner)`,
];

/** Every change to the team's and members' AI, by the team's or the member's key. */
// canon:6h78md — Any one owner of a project sets the project’s AI settings, and every owner sees each change
export const CHANGE = table("change", { key: ["change"] }, CHANGE_SHAPE);
/** Every change to a project's AI, by the project's id. */
// canon:6h78md — Any one owner of a project sets the project’s AI settings, and every owner sees each change
export const PROJECT_CHANGE = table("project_change", { key: ["change"], project: "owner" }, CHANGE_SHAPE);

/** The one list held: its text; when it was taken; when it was last fetched, `NULL` for the shipped one; whether a
 *  newer one is out that this release cannot read; and, by plan, each warning's version and since when it has stood. */
// canon:k2bt7h — A copy that cannot fetch the list keeps the last one, and says after two weeks that it is old
export const LIST_HELD = table("list_held", {}, (t) => [
  sql`CREATE TABLE ${t} (one INTEGER PRIMARY KEY CHECK (one = 1), number INTEGER NOT NULL, text TEXT NOT NULL, taken_at TEXT NOT NULL, fetched_at TEXT, newer_unread INTEGER NOT NULL, warned TEXT NOT NULL)`,
]);

/** The AIs a provider said it no longer serves on a plan, until a newer list is taken or, for the team's own, it is
 *  saved again. */
export const GONE_MODEL = table("gone_model", {}, (t) => [
  sql`CREATE TABLE ${t} (plan TEXT NOT NULL, ai TEXT NOT NULL, PRIMARY KEY (plan, ai))`,
]);

/** The team's own AIs: what an administrator stated, the recipient members are told of, and what its tests measured, each
 *  part by the newest test that rated it. */
// canon:jg6v82 — Test an AI that isn't listed
export const OWN_AI = table(
  "own_ai",
  { exportClass: "administrators_only" },
  (t) => [
    sql`CREATE TABLE ${t} (ai TEXT PRIMARY KEY, plan TEXT NOT NULL UNIQUE, own TEXT NOT NULL, recipient TEXT NOT NULL, result TEXT, saved_at TEXT NOT NULL, removed_at TEXT)`,
  ],
  // A result kept no measure to judge it by, so its AI is tested again; and what was stated of a check was yes or no.
  (t) => [
    sql`UPDATE ${t} SET result = NULL`,
    ...SUGGESTED.map(
      (check) =>
        sql`UPDATE ${t} SET own = json_set(own, ${`$.checks.${check}.value`}, json(CASE WHEN json_extract(own, ${`$.checks.${check}.value`}) THEN '{"met":"yes","exceptions":[]}' ELSE '{"met":"no","exceptions":[]}' END)) WHERE json_extract(own, ${`$.checks.${check}.known`})`,
    ),
  ],
);

/** The team's tests. `rests_on` is what the test was of, so a result is not taken for an AI changed since; `parts` what
 *  it found, by the marks then. What its sealed results hold is longer than a row may be, and stands in `TEST_TEXT`. */
// canon:jg6v82 — Test an AI that isn't listed
export const OWN_AI_TEST = table(
  "own_ai_test",
  { exportClass: "administrators_only" },
  (t) => [
    sql`CREATE TABLE ${t} (test TEXT PRIMARY KEY, ai TEXT NOT NULL, rests_on TEXT NOT NULL, made_by TEXT NOT NULL, at TEXT NOT NULL, made_ms INTEGER NOT NULL, ceiling TEXT NOT NULL, state TEXT NOT NULL, parts_done TEXT NOT NULL, spent TEXT NOT NULL, parts TEXT, holds TEXT NOT NULL, sealed TEXT, sent INTEGER)`,
  ],
  // No release before this could reach a tester, so no row of theirs has a result to bring over.
  (t) => [
    sql`UPDATE ${t} SET state = 'failed', parts = NULL WHERE state <> 'stopped'`,
    sql`ALTER TABLE ${t} DROP COLUMN holds`,
    sql`ALTER TABLE ${t} DROP COLUMN sealed`,
    sql`ALTER TABLE ${t} ADD COLUMN named TEXT`,
    sql`ALTER TABLE ${t} ADD COLUMN because TEXT`,
    sql`ALTER TABLE ${t} ADD COLUMN disclosure TEXT`,
    sql`ALTER TABLE ${t} ADD COLUMN unsealed TEXT`,
  ],
);
/** What each test's sealed results hold, and those results as the tester sealed them, in pieces a row can hold. */
// canon:jg6v82 — Test an AI that isn't listed
export const TEST_TEXT = table("own_ai_test_text", { exportClass: "administrators_only" }, (t) => [
  sql`CREATE TABLE ${t} (test TEXT NOT NULL, what TEXT NOT NULL, piece INTEGER NOT NULL, text TEXT NOT NULL, PRIMARY KEY (test, what, piece))`,
]);

/** What each consumer last did, and what was done once and is not done again. */
export const MARK = table("mark", {}, (t) => [sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value TEXT NOT NULL)`]);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  TEAM_SETTING,
  PROJECT_SETTING,
  MEMBER_SETTING,
  TEAM_CHECK,
  TEAM_CHECK_ANSWER,
  ACCOUNT,
  LISTED,
  LOAN,
  ORDER_RULE,
  KEY_PLACE,
  KEYHOLDER_CONNECTION,
  PROGRAM_SIGN_IN,
  SIGN_IN,
  OPENING,
  END_USER,
  TOLD,
  SEEN,
  USE_HOLD,
  AI_CALL,
  EXPLORE_ASK,
  CHANGE,
  PROJECT_CHANGE,
  LIST_HELD,
  GONE_MODEL,
  OWN_AI,
  OWN_AI_TEST,
  TEST_TEXT,
  MARK,
]);
