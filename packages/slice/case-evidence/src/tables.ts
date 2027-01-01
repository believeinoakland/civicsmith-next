// The tables, for every part of the package. Each lives in a project's scope, and every statement names the project,
// since a storage object may hold several. Words a member wrote stand in tables of their own, so that they can be
// expunged and what was done stays.
//
// Which one place answers each fact. An act's number is its position in the feed (`moved` of `state.ts`), and the row that tells the
// newest act on a thing governs: nothing is changed in place, so nothing kept twice can part.
//
//   the fact                                              its one place
//   an act that bears on a draft's case                   `moved`
//   the level a member chose, for one edition             `credit`, the newest row; its reason `credit_words`
//   what a published edition showed of a credit           `credit_shown`, by the act that chose it
//   the name a level shows                                the handle in the same row, or the roster's cover (`credit.ts`)
//   whether a member may see a source, as they last chose `credit_sight`
//   whose a contribution is, by its id                    `whose`
//   that a member was asked, and what                     `credit_ask`
//   that something is left out of a case                  `left_out`, the newest row
//   how a source knows                                    `knows`, the newest row; the words `knows_words`
//   who looked through a document, and what they said     `look`, the newest row
//   that what confirms a document was asked for again     `asked_again`, the newest row
//   a timestamp over a sealed fingerprint                 `token`, by the document
//   that something was expunged                           `expunged`
//   secrets, how far each feed was read, and of which
//   copy a covered text was made                          `kept`
//
// Worked out at each read and kept nowhere: what a case reaches, how a credit stands, whether a request still stands,
// what confirms a document, and whether a look still holds (`standing.ts`).
import { declareTable, type Statement, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./values.ts";

type Creating = Parameters<Parameters<typeof declareTable>[0]["migrations"][number]["statements"]>[0];
const table = (
  name: string,
  key: readonly string[],
  create: (table: Creating) => readonly Statement[],
  { migrations: since = [], ...more }: Partial<Parameters<typeof declareTable>[0]> = {},
): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "mutable",
      key,
      purge: "clear",
      exportClass: "exported",
      bundleColumn: null,
      migrations: [{ step: 1, statements: create }, ...since],
      ...more,
    }),
    `the table ${name}`,
  );
const NEVER = { exportClass: "never" } as const;

/** Every act that bears on a draft's case. It never leaves the team: it would tell that members were asked. */
export const MOVED = table(
  "moved",
  ["project", "position"],
  (t) => [
    sql`CREATE TABLE ${t} (project TEXT NOT NULL, position INTEGER NOT NULL, draft TEXT NOT NULL, did TEXT NOT NULL, material TEXT, at TEXT NOT NULL, PRIMARY KEY (project, position)) WITHOUT ROWID`,
  ],
  NEVER,
);
/** `stood` is which edition of which case the draft was to be as the member chose, so a draft moved to another case
 *  begins again. `thing` is the observation or the document, empty for the other two kinds. `gone` marks a level that
 *  was expunged: then none is in force, one kept included, until its member chooses again. */
export const CREDIT = table("credit", ["project", "act"], (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, act INTEGER NOT NULL, draft TEXT NOT NULL, stood TEXT NOT NULL, kind TEXT NOT NULL, thing TEXT NOT NULL, member TEXT NOT NULL, level TEXT, gone INTEGER NOT NULL, at TEXT NOT NULL, PRIMARY KEY (project, act)) WITHOUT ROWID`,
  sql`CREATE INDEX ${t}_of ON ${t} (project, draft, kind, thing, member, act)`,
]);
/** Until its second step it held the name that a level shows too, a cover among them, beside the handle that `credit` has
 *  by the same act. Both tables leave the team in the open, so no name is kept: it is asked of the roster at each read. */
// canon:0mywrp — Only administrators, and the member themselves, see cover and handle together
export const CREDIT_WORDS = table(
  "credit_words",
  ["project", "act"],
  (t) => [
    sql`CREATE TABLE ${t} (project TEXT NOT NULL, act INTEGER NOT NULL, name TEXT, reason TEXT NOT NULL, PRIMARY KEY (project, act)) WITHOUT ROWID`,
  ],
  { migrations: [{ step: 2, statements: (t) => [sql`ALTER TABLE ${t} DROP COLUMN name`] }] },
);
/** `act` is the member's own act by which the level was chosen, in this edition or in one it was kept through; `gone`
 *  marks one whose words were expunged, which no later edition keeps. */
export const CREDIT_SHOWN = table("credit_shown", ["project", "case_id", "edition", "kind", "thing", "member"], (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, case_id TEXT NOT NULL, edition INTEGER NOT NULL, kind TEXT NOT NULL, thing TEXT NOT NULL, member TEXT NOT NULL, act INTEGER NOT NULL, level TEXT NOT NULL, gone INTEGER NOT NULL, at TEXT NOT NULL, PRIMARY KEY (project, case_id, edition, kind, thing, member)) WITHOUT ROWID`,
]);
/** Whether a member may see each source of a document they gave their word for, as they last chose their level. */
export const CREDIT_SIGHT = table(
  "credit_sight",
  ["project", "document", "member", "source"],
  (t) => [
    sql`CREATE TABLE ${t} (project TEXT NOT NULL, document TEXT NOT NULL, member TEXT NOT NULL, source TEXT NOT NULL, sees INTEGER NOT NULL, PRIMARY KEY (project, document, member, source)) WITHOUT ROWID`,
  ],
  NEVER,
);
/** Whose an observation is, and what the id of a member's word for a document stands for, kept as a case reaches them:
 *  `document` is `null` for an observation. The id of a word is made under the project's secret, so it tells no
 *  member, and a copy put back makes others. */
export const WHOSE = table(
  "whose",
  ["project", "id"],
  (t) => [
    sql`CREATE TABLE ${t} (project TEXT NOT NULL, id TEXT NOT NULL, document TEXT, member TEXT NOT NULL, PRIMARY KEY (project, id)) WITHOUT ROWID`,
  ],
  NEVER,
);
/** `ask` is drawn at random, so that it tells nothing of the project; `act` sets it before or after a choice. `sources`
 *  are those of the document then, by which a member who can see it no more is noted as seeing none of them. */
export const CREDIT_ASK = table(
  "credit_ask",
  ["project", "ask"],
  (t) => [
    sql`CREATE TABLE ${t} (project TEXT NOT NULL, ask TEXT NOT NULL, act INTEGER NOT NULL, draft TEXT NOT NULL, stood TEXT NOT NULL, kind TEXT NOT NULL, thing TEXT NOT NULL, member TEXT NOT NULL, sources TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (project, ask)) WITHOUT ROWID`,
    sql`CREATE INDEX ${t}_of ON ${t} (project, member, draft, kind, thing)`,
  ],
  NEVER,
);
export const LEFT_OUT = table("left_out", ["project", "act"], (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, act INTEGER NOT NULL, draft TEXT NOT NULL, document TEXT NOT NULL, what TEXT NOT NULL, left_out INTEGER NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (project, act)) WITHOUT ROWID`,
]);
/** `says` is `words`, `not_safe`, or `gone` once the words were expunged. */
export const KNOWS = table("knows", ["project", "act"], (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, act INTEGER NOT NULL, draft TEXT NOT NULL, material TEXT NOT NULL, says TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (project, act)) WITHOUT ROWID`,
]);
export const KNOWS_WORDS = table("knows_words", ["project", "act"], (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, act INTEGER NOT NULL, words TEXT NOT NULL, PRIMARY KEY (project, act)) WITHOUT ROWID`,
]);
/** `reading` is the reading of the document the member looked at; `not_personal` the keys of what they said is no
 *  person's, `marked` the places they covered besides, and `covers` every place the case covers by this look. A
 *  look from before each number and address that a machine read asked for an area of its own may leave one readable where
 *  an area was marked, or where the same was covered in the words of a PDF's page, whose picture may show it once more:
 *  it lost its `reading`, so that it counts no more, and the document is looked through again. So did each that covers all
 *  that was found, when addresses and numbers written with signs that show nothing came to be found: its `covers` has none
 *  of them, and nothing of the row tells which documents have one. `lists` is whether the
 *  member said that the document lists private persons by race or the like, and `public_at` where they said that
 *  anybody can get it (`WhereToGet`); both are `null` where neither was asked, as in every look from before (`standing.ts`). */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
export const LOOK = table(
  "look",
  ["project", "act"],
  (t) => [
    sql`CREATE TABLE ${t} (project TEXT NOT NULL, act INTEGER NOT NULL, draft TEXT NOT NULL, document TEXT NOT NULL, reading TEXT NOT NULL, not_personal TEXT NOT NULL, marked TEXT NOT NULL, covers TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (project, act)) WITHOUT ROWID`,
  ],
  {
    migrations: [
      {
        step: 2,
        statements: (t) => [
          sql`UPDATE ${t} SET reading = '' WHERE marked LIKE '%"at":"area"%' OR covers LIKE '%"kind":"pdf-page"%'`,
        ],
      },
      {
        step: 3,
        statements: (t) => [
          sql`ALTER TABLE ${t} ADD COLUMN lists INTEGER`,
          sql`ALTER TABLE ${t} ADD COLUMN public_at TEXT`,
        ],
      },
      // Only of a document that isn't such a list, and wasn't public, does a look cover what was found.
      { step: 4, statements: (t) => [sql`UPDATE ${t} SET reading = '' WHERE lists = 0`] },
    ],
  },
);
/** `form` is over what a timestamp was asked: the file's `own` digest or the `sealed` one; `due` is when one that was
 *  owed may be asked for, `null` for none owed. `put_off` marks that something was left for after a day has ended which
 *  nothing but the act itself asks for: then it counts as asked only while a timestamp waits. */
export const ASKED_AGAIN = table("asked_again", ["project", "act"], (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, act INTEGER NOT NULL, draft TEXT NOT NULL, document TEXT NOT NULL, form TEXT NOT NULL, due TEXT, put_off INTEGER NOT NULL, at TEXT NOT NULL, PRIMARY KEY (project, act)) WITHOUT ROWID`,
]);
/** `day_ended` says how it was asked for: after every day had ended on which the material came in. */
export const TOKEN = table("token", ["project", "token"], (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, token TEXT NOT NULL, document TEXT NOT NULL, fingerprint TEXT NOT NULL, authority TEXT NOT NULL, states TEXT, asked TEXT NOT NULL, day_ended INTEGER NOT NULL, bytes TEXT NOT NULL, PRIMARY KEY (project, token)) WITHOUT ROWID`,
]);
/** `hold` is `null` where none stood; `by_actor` where a member removed what was their own, since it would tell whose it
 *  is; `reason` where the consumer removed it with the document or the observation, whose removal has its own. */
export const EXPUNGED = table("expunged", ["project", "position"], (t) => [
  sql`CREATE TABLE ${t} (project TEXT NOT NULL, position INTEGER NOT NULL, draft TEXT, place TEXT NOT NULL, ground TEXT NOT NULL, reason TEXT, by_actor TEXT, at TEXT NOT NULL, hold TEXT, PRIMARY KEY (project, position)) WITHOUT ROWID`,
]);
/** A project's secret, how far each feed was read for it, of which copy a covered text was made, and the number a copy put back goes on from. */
export const KEPT = table(
  "kept",
  ["project", "name"],
  (t) => [
    sql`CREATE TABLE ${t} (project TEXT NOT NULL, name TEXT NOT NULL, value TEXT NOT NULL, PRIMARY KEY (project, name)) WITHOUT ROWID`,
  ],
  NEVER,
);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  MOVED,
  CREDIT,
  CREDIT_WORDS,
  CREDIT_SHOWN,
  CREDIT_SIGHT,
  WHOSE,
  CREDIT_ASK,
  LEFT_OUT,
  KNOWS,
  KNOWS_WORDS,
  LOOK,
  ASKED_AGAIN,
  TOKEN,
  EXPUNGED,
  KEPT,
]);
