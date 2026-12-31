// Steps' tables in the meaning scope. No statement applies a call's sight, so every read does. `bundle` is the project
// a step was placed in, or, in the rows of an act about a question, that question: what a purge clears a row by.
import { declareTable, type ExportClass, type Statement, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";

type Creating = Parameters<Parameters<typeof declareTable>[0]["migrations"][number]["statements"]>[0];

const table = (
  name: string,
  bundleColumn: string | null,
  exportClass: ExportClass,
  create: (table: Creating) => readonly Statement[],
  key: readonly string[] = [],
  since: readonly ((table: Creating) => readonly Statement[])[] = [],
): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "mutable",
      key,
      purge: "clear",
      exportClass,
      bundleColumn,
      migrations: [create, ...since].map((statements, n) => ({ step: n + 1, statements })),
    }),
    `the table ${name}`,
  );

/** Every step, by the order they were planned in, as it stands now. Its texts are in `WORDS`, under the act that wrote
 *  each: `day_act` set the day, and `day_why` says that it wrote why. `costed` says that a cost was ever recorded, `cost_due` when who shares its costs is next worked out. */
export const STEP = table("step", "bundle", "exported", (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, step TEXT NOT NULL UNIQUE, bundle TEXT, place TEXT NOT NULL, planned_by TEXT NOT NULL, at TEXT NOT NULL, work_act TEXT NOT NULL, state TEXT NOT NULL, started INTEGER NOT NULL, costed INTEGER NOT NULL, doer_by TEXT, doer TEXT, closed_by TEXT, closed_at TEXT, closed_act TEXT, stopped TEXT, day TEXT, day_act TEXT, day_why INTEGER, day_by TEXT, machine INTEGER, uptake TEXT, cost_due INTEGER)`,
  sql`CREATE INDEX ${t}_by_bundle ON ${t} (bundle)`,
  sql`CREATE INDEX ${t}_by_day ON ${t} (day)`,
  sql`CREATE INDEX ${t}_by_cost ON ${t} (cost_due)`,
]);

/** The questions each step serves, and since when. */
export const REFERENCE = table("reference", "question", "exported", (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, step TEXT NOT NULL, question TEXT NOT NULL, at TEXT NOT NULL, UNIQUE (step, question))`,
  sql`CREATE INDEX ${t}_by_question ON ${t} (question)`,
]);

/** What a step did for each question somebody has judged it for. */
export const OUTCOME = table("outcome", "question", "exported", (t) => [
  sql`CREATE TABLE ${t} (step TEXT NOT NULL, question TEXT NOT NULL, outcome TEXT NOT NULL, act TEXT NOT NULL, noted INTEGER NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (step, question))`,
]);

/** The project each step was taken in, which only a discoverable one is told by. */
// canon:ccqk4y — A step is seen wherever it is taken, and one in a hidden project names no project
export const TAKEN_IN = table("taken_in", "project", "never", (t) => [
  sql`CREATE TABLE ${t} (step TEXT PRIMARY KEY, project TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_project ON ${t} (project)`,
]);

/** What was done to each step, in order. Nothing changes a row but an expunging, which removes only words, and nothing
 *  removes one but a purge, or the deletion of a step nobody worked on. One about a product says which tie it made or
 *  took back; of those kept before that was said, a tie is the member's who made it, since no release had a package
 *  that recorded what an act brought, and the one taken back is the last made before. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export const ACT = table(
  "act",
  "bundle",
  "exported",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, act TEXT NOT NULL UNIQUE, step TEXT NOT NULL, bundle TEXT, did TEXT NOT NULL, by_actor TEXT, at TEXT NOT NULL, question TEXT, wrote INTEGER NOT NULL, said TEXT)`,
    sql`CREATE INDEX ${t}_by_step ON ${t} (step, n)`,
    sql`CREATE INDEX ${t}_by_did ON ${t} (did)`,
  ],
  [],
  [
    (t) => [
      sql`UPDATE ${t} SET said = json_set(said, '$.tie', act, '$.made', CASE WHEN by_actor IS NULL THEN 'by_act' ELSE 'by_hand' END) WHERE did = 'product_tied'`,
      sql`UPDATE ${t} AS u SET said = (SELECT json_set(u.said, '$.tie', o.act, '$.made', json_extract(o.said, '$.made')) FROM ${t} o WHERE o.step = u.step AND o.did = 'product_tied' AND o.n < u.n AND json_extract(o.said, '$.product') = json_extract(u.said, '$.product') ORDER BY o.n DESC LIMIT 1) WHERE did = 'product_untied'`,
    ],
  ],
);

/** Every text a member wrote on a step, by the act that wrote it; and the words a look recorded there was made for, by
 *  the look, until the log has it. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const WORDS = table(
  "words",
  "bundle",
  "exported",
  (t) => [
    sql`CREATE TABLE ${t} (act TEXT PRIMARY KEY, step TEXT NOT NULL, bundle TEXT, words TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_step ON ${t} (step)`,
  ],
  ["act"],
);

/** What each step waits for. `awaited` is a step's or an action's id, an address, or a day; `over` says that a member
 *  ended the wait, `came` that the document had come by their word. */
export const WAIT = table("wait", "bundle", "exported", (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, wait TEXT NOT NULL UNIQUE, step TEXT NOT NULL, bundle TEXT, kind TEXT NOT NULL, awaited TEXT, by_actor TEXT NOT NULL, at TEXT NOT NULL, over INTEGER NOT NULL, came INTEGER NOT NULL)`,
  sql`CREATE INDEX ${t}_by_step ON ${t} (step)`,
  sql`CREATE INDEX ${t}_by_awaited ON ${t} (awaited)`,
]);
/** The project each wait was set in. */
// canon:1249ha — Questions and some notices name the discoverable projects that draw on them
export const WAIT_IN = table("wait_in", "project", "never", (t) => [
  sql`CREATE TABLE ${t} (wait TEXT PRIMARY KEY, step TEXT NOT NULL, project TEXT NOT NULL)`,
]);

/** Each member's own reminder of a step, which nobody else is told of. */
// canon:sfza3r — A wait on a question is seen wherever the question is; a reminder only by the member who asked for it
export const REMINDER = table("reminder", "bundle", "never", (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, step TEXT NOT NULL, bundle TEXT, member TEXT NOT NULL, on_day TEXT NOT NULL, UNIQUE (step, member))`,
  sql`CREATE INDEX ${t}_by_member ON ${t} (member)`,
]);

export const COST = table("cost", "bundle", "exported", (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, cost TEXT NOT NULL UNIQUE, step TEXT NOT NULL, bundle TEXT, amount TEXT NOT NULL, currency TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_step ON ${t} (step)`,
]);

/** The looks recorded on each step. `given` is what the log is to be told, `null` once it has the look, which `logged`
 *  then names. `handing` says that the look was offered to the log and its answer not yet kept. */
// canon:2frjyx — The log keeps one append site, beside the captures; a look made in another scope joins it a moment later
export const LOOK = table("look", "bundle", "exported", (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, look TEXT NOT NULL UNIQUE, act TEXT NOT NULL UNIQUE, step TEXT NOT NULL, bundle TEXT, by_actor TEXT, noted INTEGER NOT NULL, given TEXT, logged TEXT, handing INTEGER NOT NULL, gone INTEGER NOT NULL, tries INTEGER NOT NULL, since INTEGER NOT NULL, due INTEGER)`,
  sql`CREATE INDEX ${t}_by_step ON ${t} (step)`,
  sql`CREATE INDEX ${t}_by_logged ON ${t} (logged)`,
  sql`CREATE INDEX ${t}_by_due ON ${t} (due)`,
]);
/** The later looks that found what a look of a step's had not, in the order they came: more than one where some may not
 *  be seen by all. `told_at` is when each was brought to the step. */
// canon:txwjk4 — Data a step looked for and found later is brought to the step and its questions, and the earlier look stays
export const FOUND = table("found", "bundle", "exported", (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, look TEXT NOT NULL, step TEXT NOT NULL, bundle TEXT, found TEXT NOT NULL, found_at TEXT NOT NULL, told_at TEXT NOT NULL, UNIQUE (look, found))`,
  sql`CREATE INDEX ${t}_by_step ON ${t} (step)`,
  sql`CREATE INDEX ${t}_by_found ON ${t} (found, n)`,
]);
/** The looks made under a step or a run that a later one answered, as the log's feed says them, for one that comes to
 *  stand on a step only after. A copy put back reads the feed again. */
export const ANSWERED = table("answered", null, "never", (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, earlier TEXT NOT NULL, found TEXT NOT NULL, found_at TEXT NOT NULL, UNIQUE (earlier, found))`,
]);

/** The runs in which the system did each step, or does it now. No read names one. */
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
export const DOING = table("doing", "bundle", "never", (t) => [
  sql`CREATE TABLE ${t} (step TEXT NOT NULL, run TEXT NOT NULL, bundle TEXT, now INTEGER NOT NULL, PRIMARY KEY (step, run))`,
  sql`CREATE INDEX ${t}_by_run ON ${t} (run)`,
]);

/** What each step brought: `target` is a thing's or a lead's id, or the document of a piece, `address` a piece's.
 *  `tied` is the act that first tied it, by which it has its place among what the step found. `ties` lists the ties
 *  that stand, the oldest first (`Tie`): never none, since the row goes with the last.
 *
 *  Of the forms before, `by_hand` said that a member had tied it, and `brought` listed the marks of the acts that
 *  counted for it; where an act was first, `hand` was the member's own act. Of the acts that came to a tie after its
 *  first, neither who nor when was kept, so none of them becomes a tie; no release had a package that recorded one. A
 *  tie an act made before any mark was kept bears the empty mark, which is no act's: none withdraws it. */
export const PRODUCT = table(
  "product",
  "bundle",
  "exported",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, tied TEXT NOT NULL UNIQUE, step TEXT NOT NULL, bundle TEXT, kind TEXT NOT NULL, target TEXT NOT NULL, address TEXT NOT NULL, by_actor TEXT, at TEXT NOT NULL, by_hand INTEGER NOT NULL, UNIQUE (step, kind, target, address))`,
    sql`CREATE INDEX ${t}_by_target ON ${t} (target)`,
  ],
  [],
  [
    (t) => [
      sql`ALTER TABLE ${t} ADD COLUMN brought TEXT NOT NULL DEFAULT '[]'`,
      sql`UPDATE ${t} SET brought = '[""]' WHERE by_hand = 0`,
      sql`ALTER TABLE ${t} ADD COLUMN hand TEXT`,
    ],
    (t) => [
      sql`ALTER TABLE ${t} ADD COLUMN ties TEXT NOT NULL DEFAULT '[]'`,
      sql`UPDATE ${t} SET ties = json_array(json_object('tied', tied, 'by', by_actor, 'at', at, 'mark', CASE WHEN by_hand = 1 AND hand IS NULL THEN NULL ELSE json_extract(brought, '$[0]') END))`,
      sql`UPDATE ${t} SET ties = (SELECT json_insert(ties, '$[#]', json_object('tied', a.act, 'by', a.by_actor, 'at', a.at, 'mark', NULL)) FROM ${ACT} a WHERE a.act = hand) WHERE hand IS NOT NULL`,
      sql`ALTER TABLE ${t} DROP COLUMN by_actor`,
      sql`ALTER TABLE ${t} DROP COLUMN at`,
      sql`ALTER TABLE ${t} DROP COLUMN by_hand`,
      sql`ALTER TABLE ${t} DROP COLUMN brought`,
      sql`ALTER TABLE ${t} DROP COLUMN hand`,
    ],
  ],
);

/** Each time the owners of projects sharing a step were told what it costs, the last of a step's being what stands. */
export const TELLING = table("telling", null, "never", (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, telling TEXT NOT NULL UNIQUE, step TEXT NOT NULL, totals TEXT NOT NULL, projects TEXT NOT NULL, at TEXT NOT NULL, ended INTEGER NOT NULL)`,
  sql`CREATE INDEX ${t}_by_step ON ${t} (step, n)`,
]);
/** What an owner wrote to the others, with the projects whose owners it was passed to. */
export const MESSAGE = table("message", null, "never", (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, message TEXT NOT NULL UNIQUE, step TEXT NOT NULL, projects TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_step ON ${t} (step, n)`,
]);
export const MESSAGE_WORDS = table(
  "message_words",
  null,
  "never",
  (t) => [sql`CREATE TABLE ${t} (message TEXT PRIMARY KEY, step TEXT NOT NULL, words TEXT NOT NULL)`],
  ["message"],
);

/** What each member chose to follow, or to stop following. */
// canon:0ffgc0 — Each member may stop following a question, or start following one
export const FOLLOW = table("follow", "question", "never", (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, member TEXT NOT NULL, question TEXT NOT NULL, follow INTEGER NOT NULL, UNIQUE (member, question))`,
]);

/** What was proposed, apart from every step until a member decides. `became` is the step it was taken up as, and
 *  `stands_on` how many things it does (`PROPOSAL_ON`). `gone` says that its words were expunged.
 *  `decided_*` say who set it aside, or took it up; and `aside_*`, of one taken up after it was set aside, who had done
 *  that. Why is with its words. `theirs` says which of its words the member who took it up was told and left as they were
 *  (`free-words.ts`), and is null in one taken up before that was kept. */
// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
export const PROPOSAL = table(
  "proposal",
  "bundle",
  "never",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, proposal TEXT NOT NULL UNIQUE, bundle TEXT, request TEXT, propose TEXT NOT NULL, place TEXT, step TEXT, question TEXT, by_actor TEXT NOT NULL, machine INTEGER NOT NULL, stands_on INTEGER NOT NULL, at TEXT NOT NULL, decided_by TEXT, decided_at TEXT, uptake TEXT, became TEXT, gone INTEGER NOT NULL)`,
    sql`CREATE INDEX ${t}_by_became ON ${t} (became)`,
  ],
  [],
  [
    (t) => [sql`ALTER TABLE ${t} ADD COLUMN aside_by TEXT`, sql`ALTER TABLE ${t} ADD COLUMN aside_at TEXT`],
    (t) => [sql`ALTER TABLE ${t} ADD COLUMN theirs TEXT`, sql`ALTER TABLE ${t} ADD COLUMN made TEXT`],
  ],
);
/** The questions and projects a proposal goes with once one of them is purged; `hides` marks the hidden project its run
 *  was over. */
// canon:a19qth — Purge clears declared tables only, and names the store it clears
export const PROPOSAL_ON = table("proposal_on", "named", "never", (t) => [
  sql`CREATE TABLE ${t} (proposal TEXT NOT NULL, named TEXT NOT NULL, hides INTEGER NOT NULL, PRIMARY KEY (proposal, named))`,
]);
export const PROPOSAL_WORDS = table(
  "proposal_words",
  "bundle",
  "never",
  (t) => [sql`CREATE TABLE ${t} (proposal TEXT PRIMARY KEY, bundle TEXT, work TEXT, why TEXT NOT NULL, reason TEXT)`],
  ["proposal"],
);

/** What was done on steps, for the packages whose own records stand on them. */
export const CHANGED = table("changed", "bundle", "never", (t) => [
  sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY, step TEXT NOT NULL, bundle TEXT, did TEXT NOT NULL, by_actor TEXT, by_member INTEGER NOT NULL, at TEXT NOT NULL, state TEXT NOT NULL)`,
]);
/** The questions a step served then, and the project it was taken in, hidden or not: each goes with a purge of its own. */
// canon:a19qth — Purge clears declared tables only, and names the store it clears
export const CHANGED_ON = table("changed_on", "named", "never", (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, position INTEGER NOT NULL, kind TEXT NOT NULL, named TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_position ON ${t} (position)`,
]);
/** What was expunged of a step, or of a proposal, which names none, while a litigation hold covered it or could not be
 *  asked. */
export const UNDER_HOLD = table("under_hold", "bundle", "exported", (t) => [
  sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY, step TEXT, bundle TEXT, ground TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, hold TEXT NOT NULL)`,
]);

/** How far the log's feed was read, and the last position each feed of this package's gave. It never leaves, so a copy
 *  put back reads the log's feed from the start, and its own positions follow the clock. */
export const REACHED = table("reached", null, "never", (t) => [
  sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value INTEGER NOT NULL)`,
]);

/** The secret positions are sealed under, which no answer tells. */
export const SECRET = table("secret", null, "never", (t) => [
  sql`CREATE TABLE ${t} (one INTEGER PRIMARY KEY, secret TEXT NOT NULL)`,
]);

/** The tables whose rows are one step's and go with it, each by its column `step`. */
export const OF_A_STEP: readonly TableDeclaration[] = Object.freeze([
  REFERENCE,
  OUTCOME,
  TAKEN_IN,
  ACT,
  WORDS,
  WAIT,
  WAIT_IN,
  REMINDER,
  COST,
  LOOK,
  FOUND,
  DOING,
  PRODUCT,
  TELLING,
  MESSAGE,
  MESSAGE_WORDS,
  STEP,
]);
export const TABLES: readonly TableDeclaration[] = Object.freeze([
  ...OF_A_STEP,
  ANSWERED,
  FOLLOW,
  PROPOSAL,
  PROPOSAL_ON,
  PROPOSAL_WORDS,
  CHANGED,
  CHANGED_ON,
  UNDER_HOLD,
  REACHED,
  SECRET,
]);
