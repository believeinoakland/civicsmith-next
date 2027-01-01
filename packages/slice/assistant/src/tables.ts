// The tables. No statement applies a call's sight, so every read does (`runs.ts`, `read.ts`). Every other row names its
// run by `n`, since a run has a row before it has an id, and carries the project the run is over, by which a purge clears
// it and a litigation hold covers it. What travels with a team's copy is `run`, `rests`, `spent`, `draft` and `find` with
// its words; a run that travels without its row of `work` had not ended, and reads as ended (`stands` of `runs.ts`).
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
import { declareTable, type Statement, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./values.ts";

type Statements = Parameters<typeof declareTable>[0]["migrations"][number]["statements"];
type Creating = Parameters<Statements>[0];
const table = (
  name: string,
  create: (table: Creating) => readonly Statement[],
  more: Partial<Parameters<typeof declareTable>[0]> = {},
  ...later: readonly Statements[]
): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "mutable",
      key: [],
      purge: "clear",
      exportClass: "never",
      bundleColumn: "project",
      migrations: [create, ...later].map((statements, at) => ({ step: at + 1, statements })),
      ...more,
    }),
    `the table ${name}`,
  );
/** What ties a run to its member and its project is for administrators alone, where it travels. */
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
const TRAVELS = { exportClass: "administrators_only" } as const;

/** A run, what it was formed under and what it was allowed, for good; and its end, once it has one, which `move` alone
 *  writes. `run` is `null` until its credential has opened it. `shown` is the random name of the quote it was started
 *  by. `moved` is when it last moved. `cut_short` is 1 once it was ended as it was being opened, and 2 once the
 *  credential that had opened it is revoked too. `caller` is the name that its calls are made by, under which others keep
 *  what it proposed, `null` until the first of them. `false_alarms` is what `Chosen.falseAlarms` said.
 *  Which account's setting or limit ended it stands with the answer it was at (`came`), and doesn't travel.
 *  `finished` numbers the runs in the order they ended. No word that was asked, read or answered stands here, nor an
 *  address. */
export const RUN = table(
  "run",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, run TEXT UNIQUE, credential TEXT, opened_by TEXT NOT NULL, part TEXT NOT NULL, member TEXT, minted_by TEXT NOT NULL, over_kind TEXT NOT NULL, item TEXT, project TEXT, shown TEXT, request TEXT, work_kind TEXT, step TEXT, remakes TEXT, instructions TEXT NOT NULL, told TEXT, lens TEXT NOT NULL, question TEXT, bar TEXT, allowed TEXT NOT NULL, false_alarms TEXT, opened TEXT NOT NULL, moved TEXT NOT NULL, ended_at TEXT, why TEXT, bound TEXT, at_step TEXT, code TEXT, cut_short INTEGER NOT NULL DEFAULT 0, remade TEXT, finished INTEGER UNIQUE, UNIQUE (member, shown))`,
    sql`CREATE INDEX ${t}_by_item ON ${t} (item, n)`,
    sql`CREATE INDEX ${t}_by_member ON ${t} (member, n)`,
    sql`CREATE INDEX ${t}_by_request ON ${t} (request)`,
  ],
  { ...TRAVELS, key: ["n"] },
  (t) => [
    sql`ALTER TABLE ${t} ADD COLUMN caller TEXT`,
    // By that name `kernel/credentials` had each act until then.
    sql`UPDATE ${t} SET caller = 'ai:' || credential WHERE credential IS NOT NULL`,
    sql`CREATE INDEX ${t}_by_caller ON ${t} (caller)`,
  ],
);
/** How far a run has come that has not ended, one row for each, which `move` alone writes as to its state. The row goes
 *  with the end. `answer` is the one it works toward. `stretch` names the live stretch, `begun` and `bearer_ends` its
 *  span; `taken_up` says that the worker has it. `step` is the id of the step to do, `done` that of the last one done.
 *  `wait` names what it waits for, and never an address. `hold` is the room held on the account chosen; `heard` when the
 *  worker last asked something; `attended` when its member was last known to be there; `agreed` whom they agreed may
 *  pay; `picked` the account they picked, or the one that a run explores on; `picked_payer` whose that
 *  is, where the run moved to it by itself, which they agreed to for as long as it stays picked; `reply_in` that the run began at a reply, with the project whose account it is
 *  chosen for. `asks` is what a step was given out with, and `short` the bound that a use of a tool met, each naming the
 *  step or the answer it is of, so that it says nothing of the next. `job` is what it is asked as through the exchange, from
 *  its beginning, `null` for one that goes the way of its part. */
export const WORK = table(
  "work",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, project TEXT, state TEXT NOT NULL, since TEXT NOT NULL, answer INTEGER NOT NULL, stretch TEXT, begun TEXT, bearer_ends TEXT, taken_up INTEGER NOT NULL, step TEXT, step_name TEXT, pass INTEGER NOT NULL, did TEXT, done TEXT, silences INTEGER NOT NULL, heard TEXT, wait TEXT, hold TEXT, attended TEXT, agreed TEXT NOT NULL, picked TEXT, picked_payer TEXT, moves_at TEXT, moves_to TEXT, moves_payer TEXT, reply_in TEXT, chosen_again INTEGER NOT NULL, reads INTEGER, asks TEXT, short TEXT)`,
    sql`CREATE INDEX ${t}_by_state ON ${t} (state, since)`,
  ],
  {},
  (t) => [sql`ALTER TABLE ${t} ADD COLUMN job TEXT`],
);
/** Each answer that a run works or worked toward: 1, or each reading's in turn. It stays when its words go. `act` is the
 *  id its calls are charged under; `gave` the kind of what came of it; `over_at` when that was; `held` when a litigation hold last
 *  kept its words from being deleted. */
export const ANSWER = table(
  "answer",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER NOT NULL, answer INTEGER NOT NULL, project TEXT, act TEXT NOT NULL UNIQUE, news TEXT, part TEXT NOT NULL, ai TEXT, instructions TEXT, gave TEXT, began TEXT NOT NULL, over_at TEXT, came TEXT, taken TEXT, forgotten TEXT, held TEXT, PRIMARY KEY (n, answer))`,
    sql`CREATE INDEX ${t}_by_over ON ${t} (over_at)`,
  ],
  { key: ["n", "answer"] },
);
/** Every word that a run holds, by the answer it led to: 0 for a standing question's own. No other table holds any but a
 *  find's. */
// canon:7z23py — Transcripts are internal notes, never in the record
export const WORDS = table(
  "words",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER NOT NULL, answer INTEGER NOT NULL, kind TEXT NOT NULL, id TEXT NOT NULL, project TEXT, value TEXT NOT NULL, PRIMARY KEY (n, answer, kind, id))`,
  ],
  { key: ["n", "answer", "kind", "id"] },
);
/** A use of a tool, by the worker's id for it, with how it stands, how many pages it read, and the code of one given
 *  back. */
export const USED = table("used", (t) => [
  sql`CREATE TABLE ${t} (n INTEGER NOT NULL, answer INTEGER NOT NULL, id TEXT NOT NULL, project TEXT, step TEXT NOT NULL, pass INTEGER NOT NULL, op TEXT NOT NULL, use TEXT NOT NULL, state TEXT NOT NULL, pages INTEGER NOT NULL, code TEXT, at TEXT NOT NULL, PRIMARY KEY (n, id))`,
]);
/** A proposal that passed the check, and how its sending stands. What it said stands in `words`. */
export const PROPOSAL = table("proposal", (t) => [
  sql`CREATE TABLE ${t} (n INTEGER NOT NULL, answer INTEGER NOT NULL, id TEXT NOT NULL, project TEXT, op TEXT NOT NULL, state TEXT NOT NULL, held_as TEXT, held_id TEXT, code TEXT, at TEXT NOT NULL, PRIMARY KEY (n, id))`,
]);
/** What the words of a use, of a find or what a proposal names are of (`WordsOf` of `slice/run-kinds`): a row for each
 *  thing, by which it is judged who may see them. `sort` is `document`, `thing` or `work`, with the project of the last in
 *  `within`; of a document or a thing that another run had read, of whose words this one was told, `within` is that run's
 *  number. The id of what was read in such a run's turn, given back, is that of no use of a tool: `turn/` and the run;
 *  and that of what a package's request names is `request`. `at` is when it was read, or sent: what was read in a
 *  letter's file that gave way is told by that alone. It travels, ids alone, since by it go who may see what a run
 *  proposed, and what is removed once a document goes. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export const RESTS = table(
  "rests",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER NOT NULL, answer INTEGER NOT NULL, role TEXT NOT NULL, id TEXT NOT NULL, project TEXT, sort TEXT NOT NULL, what TEXT NOT NULL, within TEXT NOT NULL, PRIMARY KEY (n, role, id, sort, what, within))`,
    sql`CREATE INDEX ${t}_by_what ON ${t} (what, sort)`,
  ],
  { ...TRAVELS, key: ["n", "role", "id", "sort", "what", "within"] },
  // What was kept before there was an instant counts as read before any.
  (t) => [sql`ALTER TABLE ${t} ADD COLUMN at TEXT NOT NULL DEFAULT '1970-01-01T00:00:00.000Z'`],
);
/** A request to capture that a run made, until it ended, and what it came to. The address stands with the words. */
export const CAPTURE = table("capture", (t) => [
  sql`CREATE TABLE ${t} (request TEXT PRIMARY KEY, n INTEGER NOT NULL, answer INTEGER NOT NULL, project TEXT, used TEXT NOT NULL, state TEXT NOT NULL, ended INTEGER NOT NULL, document TEXT, expires TEXT)`,
  sql`CREATE INDEX ${t}_by_run ON ${t} (n, ended)`,
]);
/** A call of an AI, from the leave given for it. `tokens_in`, `tokens_out` and `searches` are what counts now: what was
 *  held for it, or, once stated, what was metered, and `stated` says which are. One that `askOnce` made has no run. */
export const CALLED = table("called", (t) => [
  sql`CREATE TABLE ${t} (id TEXT PRIMARY KEY, n INTEGER, answer INTEGER, project TEXT, step TEXT, hold TEXT NOT NULL, ai TEXT NOT NULL, connecting INTEGER NOT NULL, state TEXT NOT NULL, tokens_in INTEGER NOT NULL, tokens_out INTEGER NOT NULL, searches INTEGER NOT NULL, stated TEXT NOT NULL, trouble INTEGER NOT NULL, at TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_run ON ${t} (n, state)`,
]);
/** How much of each bound an answer has taken: the one place that says it (`spent.ts`). Minutes are held in
 *  milliseconds, and without those of a stretch that goes on. */
// canon:weerrh — A run is bounded, and its bounds are recorded as allowed and consumed
export const SPENT = table(
  "spent",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER NOT NULL, answer INTEGER NOT NULL, bound TEXT NOT NULL, project TEXT, amount INTEGER NOT NULL, PRIMARY KEY (n, answer, bound))`,
  ],
  { ...TRAVELS, key: ["n", "answer", "bound"] },
);
/** That a run may use a member's sign-in at a place, and by which session that was directed. */
export const LOGIN = table("login", (t) => [
  sql`CREATE TABLE ${t} (n INTEGER NOT NULL, site TEXT NOT NULL, whose TEXT NOT NULL, project TEXT, session TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (n, site, whose))`,
]);
/** Each time the work moved to another account. */
export const MOVED = table("moved", (t) => [
  sql`CREATE TABLE ${t} (id INTEGER PRIMARY KEY, n INTEGER NOT NULL, project TEXT, at TEXT NOT NULL, from_account TEXT NOT NULL, to_account TEXT NOT NULL, why TEXT NOT NULL)`,
]);
/** What is still to be told to others of a run that ended or stopped, in the order of `id`, each kept until it was
 *  answered (`owed.ts`). `run` and `of` are ids and codes. */
export const OWED = table("owed", (t) => [
  sql`CREATE TABLE ${t} (id INTEGER PRIMARY KEY, n INTEGER NOT NULL, project TEXT, what TEXT NOT NULL, of TEXT, at TEXT NOT NULL, tried TEXT)`,
  sql`CREATE INDEX ${t}_by_run ON ${t} (n, id)`,
]);
/** An end that the run's member did not watch, for the item that says so. */
export const UNWATCHED = table("unwatched", (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, project TEXT, member TEXT NOT NULL, at TEXT NOT NULL)`,
]);
/** A verdict on an answer, by the answer's mark, and all that is kept of it. */
// canon:vm8xj2 — Once the assistant answers what a charge or a rule means, its accuracy is measured over time and each wrong answer traced to its cause
export const VERDICT = table("verdict", (t) => [
  sql`CREATE TABLE ${t} (mark TEXT PRIMARY KEY, n INTEGER NOT NULL, project TEXT, part TEXT NOT NULL, ai TEXT NOT NULL, instructions TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, because TEXT)`,
]);
/** That a draft was made. The digest of its words is `null` once they are expunged. */
export const DRAFT = table(
  "draft",
  (t) => [
    sql`CREATE TABLE ${t} (draft TEXT PRIMARY KEY, n INTEGER NOT NULL, project TEXT, at TEXT NOT NULL, member TEXT NOT NULL, op TEXT, field TEXT, words TEXT)`,
  ],
  { ...TRAVELS, key: ["draft"] },
);
/** A standing question that a run reads for, its last day, and the instant that day ends in the team's zone. The row goes
 *  as the question ends. */
export const STANDING = table("standing", (t) => [
  sql`CREATE TABLE ${t} (question TEXT PRIMARY KEY, n INTEGER NOT NULL, project TEXT, until TEXT NOT NULL, ends TEXT NOT NULL)`,
]);
/** The news of a standing question: waiting, reading, read or not read; the run that read it, or why none did; what it
 *  brought, by id and place; and whether nothing is left to be told of it. */
export const NEWS = table("news", (t) => [
  sql`CREATE TABLE ${t} (news TEXT PRIMARY KEY, question TEXT NOT NULL, project TEXT, things TEXT NOT NULL, state TEXT NOT NULL, run TEXT, why TEXT, at TEXT NOT NULL, told INTEGER NOT NULL)`,
]);
/** A question as it stands to an account that explores it: since when something new waits to be looked into, `null` for
 *  nothing, with when that was last tried and the act it is to be charged under; and when it was last explored there. */
export const EXPLORE = table(
  "explore",
  (t) => [
    sql`CREATE TABLE ${t} (account TEXT NOT NULL, question TEXT NOT NULL, since TEXT, tried TEXT, act TEXT NOT NULL, explored TEXT, PRIMARY KEY (account, question))`,
  ],
  { bundleColumn: "question" },
);
/** Something found for a question: one for each question and thing found, so exploring again raises none anew. */
export const FIND = table(
  "find",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, find TEXT NOT NULL UNIQUE, question TEXT NOT NULL, found TEXT NOT NULL, bears TEXT NOT NULL, false_alarms TEXT NOT NULL, at TEXT NOT NULL, aside_by TEXT, aside_at TEXT, UNIQUE (question, found))`,
  ],
  { exportClass: "exported", bundleColumn: "question", key: ["find"] },
);
/** How a find was judged and why it was set aside, apart, so that they can be expunged and the find stays known. */
export const FIND_WORDS = table(
  "find_words",
  (t) => [sql`CREATE TABLE ${t} (find TEXT PRIMARY KEY, question TEXT NOT NULL, how TEXT, why TEXT)`],
  { exportClass: "exported", bundleColumn: "question", key: ["find"] },
);
/** Each expunging of this package's own: by an act, whose reason stands here alone, or of what came of a document that
 *  was expunged, or of a letter's file that gave way after one was, whose own act has the reason. `hold` says whether it went on under a litigation hold, or while none
 *  could be asked. */
export const EXPUNGED = table("expunged", (t) => [
  sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY, what TEXT NOT NULL, project TEXT, by_actor TEXT NOT NULL, at TEXT NOT NULL, ground TEXT NOT NULL, hold TEXT NOT NULL, reason TEXT)`,
]);
/** The secret of this copy, how far each feed was read, what of a document expunged a litigation hold keeps, and up to
 *  which file of a letter what the web had of it went. */
export const KEPT = table("kept", (t) => [sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value TEXT NOT NULL)`], {
  bundleColumn: null,
});

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  RUN,
  WORK,
  ANSWER,
  WORDS,
  USED,
  PROPOSAL,
  RESTS,
  CAPTURE,
  CALLED,
  SPENT,
  LOGIN,
  MOVED,
  OWED,
  UNWATCHED,
  VERDICT,
  DRAFT,
  STANDING,
  NEWS,
  EXPLORE,
  FIND,
  FIND_WORDS,
  EXPUNGED,
  KEPT,
]);
