// The tables, for every part of the package. Each lives in a project's scope, and every statement names the project,
// since a storage object may hold several. A reason a member wrote stands in a table of its own, so that it can be
// expunged and what was done stays. A value that may be longer than the platform lets one be stands in pieces.
//
// Which one place answers each fact. Every act here has a number that follows the clock and is greater than every one
// before (`nextAct` of `state.ts`); it is its position in each feed.
//
// No digest of a text or a file stands here as it is, outside `case_text`: each is covered by the secret of its case
// (`veil.ts`), since the rows stay once a document is expunged.
//
//   the fact                                                its one place
//   which prepared case it is, of which draft and edition,
//   by whom, when, over which text and findings             `prepared`
//   what it was checked over, and which files it carries    `pinned`, in pieces
//   whose sources it withholds, by digest                   `withheld`, in pieces
//   what reads the digests in those three                   `veil`, a secret of each case
//   its text, while it may still be needed                  `case_text`, in pieces; no row once it is cleared
//   that it is void for good, why and since when; that it
//   was closed as published                                 `ended`, a row for each
//   whether its edition is published                        `slice/publication`, by the text's digest, and never here
//   whether it is void by something not written yet         worked out at each read (`stateOf` of `held.ts`)
//   why an owner ended it                                   `ended_words`
//   which owner agreed or objected, and when                `agreement`, a row for each act; where each stands by
//                                                           their last, `standsBy` of `owners.ts`
//   what an owner objects to                                `agreement_words`
//   how far what moved was dealt with, and when it was last
//   looked at                                               `dealt`: a row is what the consumer still goes over
//   the id of a new case, and of a draft's next prepared
//   case by one owner, drawn before either is recorded      `drawn_case`, `drawn_preparation`
//   that something was expunged, and under which hold       `expunged`
//   the project's secret, the last act that a copy put back
//   brought, and from when outcomes are still to be told    `kept`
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
      bundleColumn: null,
      migrations: [{ step: 1, statements: create }],
      ...more,
    }),
    `the table ${name}`,
  );

/** One case checked and held. `act` is its place in the lists; `stands` which edition the draft would be then; `words`
 *  tells whether the draft's words changed since; `findings` each finding with its key in the text, the version pinned
 *  and its role; `sha256` the text's digest, covered; `notes` the calculations whose method notes the text states, with who wrote each; `named_at` when the
 *  draft was named for the edition, in the same commit. */
export const PREPARED = table("prepared", ["project", "preparation"], (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, preparation TEXT NOT NULL, act INTEGER NOT NULL, draft TEXT NOT NULL, stands TEXT NOT NULL, case_id TEXT NOT NULL, edition INTEGER NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, sha256 TEXT NOT NULL, opens TEXT NOT NULL, words TEXT NOT NULL, findings TEXT NOT NULL, notes TEXT NOT NULL, named_at TEXT NOT NULL, PRIMARY KEY (project, preparation)) WITHOUT ROWID`,
  sql`CREATE UNIQUE INDEX ${t}_act ON ${t} (project, act)`,
  sql`CREATE INDEX ${t}_case ON ${t} (project, case_id, edition, act)`,
]);
const inPieces = (t: Creating): readonly Statement[] => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, preparation TEXT NOT NULL, piece INTEGER NOT NULL, value TEXT NOT NULL, PRIMARY KEY (project, preparation, piece))`,
];
/** What a case was checked over, the pins of `slice/case-checks` and of `slice/case-evidence`, which name no source; and
 *  the files its text states, with what gives each; every digest among them covered. */
export const PINNED = table("pinned", ["project", "preparation", "piece"], inPieces);
/** The text, unsigned, which leaves with no export. */
export const CASE_TEXT = table("case_text", ["project", "preparation", "piece"], inPieces, { exportClass: "never" });
/** Every document and observation whose source the text withholds, by the record's own digest, covered. */
export const WITHHELD = table(
  "withheld",
  ["project", "preparation", "piece"],
  inPieces,
  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  { exportClass: "administrators_only" },
);
/** The secret of each case, by which its digests are read (`veil.ts`). It goes in the team's own copy, for administrators
 *  alone, or they would tell nothing there; and no read, item, refusal or log line gives it. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
export const VEIL = table(
  "veil",
  ["project", "preparation"],
  (t) => [
    sql`CREATE TABLE ${t} (project TEXT NOT NULL, preparation TEXT NOT NULL, secret TEXT NOT NULL, PRIMARY KEY (project, preparation)) WITHOUT ROWID`,
  ],
  { exportClass: "administrators_only" },
);
/** That a check is void (`became` `void`), with every cause, the findings that moved and, in `rules`, which of what
 *  `determination_changed` stands for it was, which only an owner who may see the whole case is told; or that the case was closed as
 *  published (`published`). `by_actor` is the owner whose act it was, `null` where none was. */
const ENDED_STEP_1 = (t: Creating): readonly Statement[] => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, preparation TEXT NOT NULL, became TEXT NOT NULL, act INTEGER NOT NULL, causes TEXT NOT NULL, findings TEXT NOT NULL, by_actor TEXT, at TEXT NOT NULL, PRIMARY KEY (project, preparation, became)) WITHOUT ROWID`,
  sql`CREATE UNIQUE INDEX ${t}_act ON ${t} (project, act)`,
];
export const ENDED = table("ended", ["project", "preparation", "became"], ENDED_STEP_1, {
  migrations: [
    { step: 1, statements: ENDED_STEP_1 },
    { step: 2, statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN rules TEXT NOT NULL DEFAULT '[]'`] },
  ],
});
export const ENDED_WORDS = table("ended_words", ["project", "preparation"], (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, preparation TEXT NOT NULL, reason TEXT NOT NULL, PRIMARY KEY (project, preparation)) WITHOUT ROWID`,
]);
/** That an owner agrees to a case (`agrees` 1), or doesn't or no longer does (0): one row for each act, never changed. */
// canon:zsh6r9 — Every owner of the project agrees to what a case holds before one of them signs it
export const AGREEMENT = table("agreement", ["project", "act"], (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, act INTEGER NOT NULL, preparation TEXT NOT NULL, by_actor TEXT NOT NULL, agrees INTEGER NOT NULL, at TEXT NOT NULL, PRIMARY KEY (project, act)) WITHOUT ROWID`,
  sql`CREATE INDEX ${t}_of ON ${t} (project, preparation, act)`,
]);
/** What an owner said they object to, by the act that said it. */
export const AGREEMENT_WORDS = table("agreement_words", ["project", "preparation", "act"], (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, preparation TEXT NOT NULL, act INTEGER NOT NULL, objection TEXT NOT NULL, PRIMARY KEY (project, preparation, act)) WITHOUT ROWID`,
]);
/** What the consumer still goes over: a case neither void nor published, or one whose text is still kept. `mark` is how
 *  far everything that moved was dealt with. */
export const DEALT = table(
  "dealt",
  ["project", "preparation"],
  (t) => [
    sql`CREATE TABLE ${t} (project TEXT NOT NULL, preparation TEXT NOT NULL, mark TEXT NOT NULL, looked TEXT NOT NULL, PRIMARY KEY (project, preparation)) WITHOUT ROWID`,
    sql`CREATE INDEX ${t}_looked ON ${t} (project, looked)`,
  ],
  { exportClass: "never" },
);
/** The id of the case that a draft of a new one makes, drawn once and the draft's for good. */
export const DRAWN_CASE = table("drawn_case", ["project", "draft"], (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, draft TEXT NOT NULL, case_id TEXT NOT NULL, PRIMARY KEY (project, draft)) WITHOUT ROWID`,
]);
/** The id of the next case that one owner prepares from a draft, under which they attest their ties before it is
 *  recorded. The row goes as the case is recorded. */
export const DRAWN_PREPARATION = table("drawn_preparation", ["project", "draft", "by_actor"], (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, draft TEXT NOT NULL, by_actor TEXT NOT NULL, preparation TEXT NOT NULL, PRIMARY KEY (project, draft, by_actor)) WITHOUT ROWID`,
]);
/** What was expunged: why the hold of which case was ended and what its owners objected to (`preparation`), on what ground, by whom, why, and the hold
 *  it went on under, `null` for none. */
export const EXPUNGED = table("expunged", ["project", "position"], (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, position INTEGER NOT NULL, preparation TEXT NOT NULL, ground TEXT NOT NULL, reason TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, hold TEXT, PRIMARY KEY (project, position)) WITHOUT ROWID`,
]);
/** What a project keeps for itself: `secret`; `last_act`, the last that came with a copy put back; and `outcomes_owed`,
 *  the instant from which the outcomes of a published edition are told again. It never leaves the team. */
export const KEPT = table(
  "kept",
  ["project", "name"],
  (t) => [
    sql`CREATE TABLE ${t} (project TEXT NOT NULL, name TEXT NOT NULL, value TEXT NOT NULL, PRIMARY KEY (project, name)) WITHOUT ROWID`,
  ],
  { exportClass: "never" },
);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  PREPARED,
  PINNED,
  CASE_TEXT,
  WITHHELD,
  VEIL,
  ENDED,
  ENDED_WORDS,
  AGREEMENT,
  AGREEMENT_WORDS,
  DEALT,
  DRAWN_CASE,
  DRAWN_PREPARATION,
  EXPUNGED,
  KEPT,
]);
