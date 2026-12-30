// The tables. No statement applies a call's sight, so every read does. What a member wrote stands in a table of its own,
// so that it can be expunged and what was done stays. Every row that belongs to a question goes with it in a purge.
//
// What each holds, and which is its only holder:
//   reevaluation  that a member looked again: the act, by whom and when
//   note          the words of that act
//   closed        a cause that an act closed, whole but for the words of others that it told of
//   closed_thing  what a closed cause was reached through, by id, so that something purged or expunged finds its notes;
//                 `stood` is 1 where the record held it as a thing that can be purged as the note was written, 2 where
//                 that was a document or an account, whose words a note may repeat, and else 0
//   answered      an event under the record's flag that an act answered, and the cause that told of it
//   met           when the consumer first met a cause
//   begun         the name drawn for each time that a conflict began or its side was found wrong, of which the ids for who
//                 sees one side alone are made
//   fall          how many times a strength fell, and at what letter it was last seen
//   rests         which question rests on what, and in which published cases it is a finding; made from what the
//                 packages beneath answer, and made again wherever one of them moves
//   named         every thing that a question looked at rested on or was about, so that its purge changes this scope
//   moved_calculation  how each calculation that a leg names stood as the consumer last compared it, by an opaque mark
//                 of its owner's, and when it was found to stand otherwise than before: for somebody, it isn't said whom
//   looked        when a question was last looked at whole, and when last in its turn (`turn`), which alone is told;
//                 since when it waits to be looked at again, what work on it serves, for the order of that, and how
//                 often it was asked to, so that a look never answers for a later move; when a member last changed its
//                 basis or its conclusion, as the questions' feed has told; and whether the record's flag stood on it
//   listed        where a question on which something may stand lies in the lists: the instant of each move met there as
//                 it was last looked at, whoever may be told of it, and after all of them the end of the list
//   nobodys       the events under a question's flag that nobody may be told of any more, as it was last looked at
//   contesting    the filings that contest an edition, as the docket's feed has told
//   edition       which case and number an imported edition's own id stands for, how many flags are open on it, and how
//                 many ever were, and when the last was raised, as import's feed has told
//   told          both feeds of this package's own changes
//   removal       that a member had notes expunged, and why; only ever added to
//   under_hold    what was expunged while a hold stood
//   leaving       a document or an account expunged whose notes are still to go, and when that was last tried
//   kept          how far each feed was read, how many purges had come by then, and the secret positions are sealed under
import { declareTable, type Statement, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./values.ts";

type Creating = Parameters<Parameters<typeof declareTable>[0]["migrations"][number]["statements"]>[0];
type Spec = Parameters<typeof declareTable>[0];
const table = (
  name: string,
  create: (table: Creating) => readonly Statement[],
  more: Partial<Spec> = {},
  since: ((table: Creating) => readonly Statement[]) | null = null,
): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "mutable",
      key: [],
      purge: "clear",
      exportClass: "exported",
      bundleColumn: null,
      migrations: [{ step: 1, statements: create }, ...(since === null ? [] : [{ step: 2, statements: since }])],
      ...more,
    }),
    `the table ${name}`,
  );
const OF_A_QUESTION = { bundleColumn: "question" } as const;
/** What a copy finds again by itself, from the packages beneath. */
const STAYS = { exportClass: "never" } as const;

export const REEVALUATION = table(
  "reevaluation",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, act TEXT NOT NULL UNIQUE, question TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, drafted TEXT)`,
    sql`CREATE INDEX ${t}_by_question ON ${t} (question, n)`,
  ],
  OF_A_QUESTION,
);
export const NOTE = table(
  "note",
  (t) => [sql`CREATE TABLE ${t} (act TEXT PRIMARY KEY, question TEXT NOT NULL, words TEXT NOT NULL)`],
  { key: ["act"], ...OF_A_QUESTION },
);
export const CLOSED = table(
  "closed",
  (t) => [
    sql`CREATE TABLE ${t} (question TEXT NOT NULL, cause TEXT NOT NULL, act TEXT NOT NULL, code TEXT NOT NULL, thing TEXT NOT NULL, since TEXT, held TEXT NOT NULL, PRIMARY KEY (question, cause))`,
    sql`CREATE INDEX ${t}_by_act ON ${t} (act)`,
  ],
  OF_A_QUESTION,
);
export const CLOSED_THING = table(
  "closed_thing",
  (t) => [
    sql`CREATE TABLE ${t} (id TEXT NOT NULL, act TEXT NOT NULL, question TEXT NOT NULL, stood INTEGER NOT NULL, PRIMARY KEY (id, act))`,
    sql`CREATE INDEX ${t}_by_act ON ${t} (act)`,
  ],
  OF_A_QUESTION,
);
export const ANSWERED = table(
  "answered",
  (t) => [
    sql`CREATE TABLE ${t} (question TEXT NOT NULL, event TEXT NOT NULL, act TEXT NOT NULL, cause TEXT NOT NULL, PRIMARY KEY (question, event))`,
  ],
  OF_A_QUESTION,
);
export const MET = table(
  "met",
  (t) => [
    sql`CREATE TABLE ${t} (question TEXT NOT NULL, cause TEXT NOT NULL, code TEXT NOT NULL, thing TEXT NOT NULL, since TEXT, at TEXT NOT NULL, PRIMARY KEY (question, cause))`,
  ],
  OF_A_QUESTION,
);
/** It goes with a copy, so that what was closed stays closed in it: to administrators alone, since it says of an id what
 *  the member it is told to isn't. */
export const BEGUN = table(
  "begun",
  (t) => [
    sql`CREATE TABLE ${t} (question TEXT NOT NULL, thing TEXT NOT NULL, since TEXT NOT NULL, name TEXT NOT NULL, PRIMARY KEY (question, thing, since))`,
  ],
  { ...OF_A_QUESTION, exportClass: "administrators_only" },
);
export const FALL = table(
  "fall",
  (t) => [
    sql`CREATE TABLE ${t} (question TEXT NOT NULL, strength TEXT NOT NULL, falls INTEGER NOT NULL, seen TEXT NOT NULL, PRIMARY KEY (question, strength))`,
  ],
  OF_A_QUESTION,
);
export const RESTS = table(
  "rests",
  (t) => [
    sql`CREATE TABLE ${t} (id TEXT NOT NULL, question TEXT NOT NULL, how TEXT NOT NULL, PRIMARY KEY (id, question, how))`,
    sql`CREATE INDEX ${t}_by_question ON ${t} (question)`,
  ],
  { ...OF_A_QUESTION, ...STAYS },
);
export const NAMED = table("named", (t) => [sql`CREATE TABLE ${t} (id TEXT PRIMARY KEY)`], {
  bundleColumn: "id",
  ...STAYS,
});
export const MOVED_CALCULATION = table(
  "moved_calculation",
  (t) => [sql`CREATE TABLE ${t} (calculation TEXT PRIMARY KEY, mark TEXT NOT NULL, moved TEXT)`],
  { bundleColumn: "calculation", ...STAYS },
);
export const LOOKED = table(
  "looked",
  (t) => [
    sql`CREATE TABLE ${t} (question TEXT PRIMARY KEY, at TEXT, owed TEXT, asked INTEGER NOT NULL DEFAULT 0, held_back INTEGER NOT NULL DEFAULT 0, flagged INTEGER NOT NULL DEFAULT 0, serves INTEGER NOT NULL DEFAULT 2, acted TEXT)`,
    sql`CREATE INDEX ${t}_in_turn ON ${t} (at)`,
  ],
  { ...OF_A_QUESTION, ...STAYS },
  (t) => [
    sql`ALTER TABLE ${t} ADD COLUMN turn TEXT`,
    // Looked at anew, since a place kept before may not be one of the reader's own.
    sql`UPDATE ${t} SET turn = at, owed = coalesce(owed, at)`,
    sql`DROP INDEX ${t}_in_turn`,
    sql`CREATE INDEX ${t}_by_turn ON ${t} (turn)`,
  ],
);
export const LISTED = table(
  "listed",
  (t) => [
    sql`CREATE TABLE ${t} (question TEXT NOT NULL, newest INTEGER NOT NULL, PRIMARY KEY (question, newest))`,
    sql`CREATE INDEX ${t}_in_order ON ${t} (newest DESC, question)`,
  ],
  { ...OF_A_QUESTION, ...STAYS },
);
export const NOBODYS = table(
  "nobodys",
  (t) => [sql`CREATE TABLE ${t} (question TEXT NOT NULL, event TEXT NOT NULL, PRIMARY KEY (question, event))`],
  { ...OF_A_QUESTION, ...STAYS },
);
export const CONTESTING = table(
  "contesting",
  (t) => [
    sql`CREATE TABLE ${t} (filing TEXT PRIMARY KEY, published TEXT NOT NULL, edition INTEGER NOT NULL, since TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_case ON ${t} (published, edition)`,
  ],
  STAYS,
);
export const EDITION = table(
  "edition",
  (t) => [
    sql`CREATE TABLE ${t} (edition TEXT PRIMARY KEY, imported TEXT NOT NULL, number INTEGER NOT NULL, flags INTEGER NOT NULL DEFAULT 0, raised INTEGER NOT NULL DEFAULT 0, flagged TEXT)`,
    sql`CREATE INDEX ${t}_by_case ON ${t} (imported)`,
  ],
  STAYS,
);
export const TOLD = table(
  "told",
  (t) => [
    sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY, did TEXT NOT NULL, question TEXT NOT NULL, by_actor TEXT, at TEXT NOT NULL)`,
  ],
  { ...OF_A_QUESTION, ...STAYS },
);
export const REMOVAL = table(
  "removal",
  (t) => [
    sql`CREATE TABLE ${t} (removal TEXT PRIMARY KEY, by_actor TEXT NOT NULL, at TEXT NOT NULL, ground TEXT NOT NULL, reason TEXT NOT NULL)`,
  ],
  { mode: "append-only", key: ["removal"] },
);
export const UNDER_HOLD = table(
  "under_hold",
  (t) => [
    sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY, ground TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, hold TEXT NOT NULL)`,
  ],
  STAYS,
);
export const LEAVING = table(
  "leaving",
  (t) => [sql`CREATE TABLE ${t} (id TEXT PRIMARY KEY, ground TEXT NOT NULL, by_actor TEXT NOT NULL, tried TEXT)`],
  STAYS,
);
export const KEPT = table("kept", (t) => [sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value TEXT NOT NULL)`], STAYS);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  REEVALUATION,
  NOTE,
  CLOSED,
  CLOSED_THING,
  ANSWERED,
  MET,
  BEGUN,
  FALL,
  RESTS,
  NAMED,
  MOVED_CALCULATION,
  LOOKED,
  LISTED,
  NOBODYS,
  CONTESTING,
  EDITION,
  TOLD,
  REMOVAL,
  UNDER_HOLD,
  LEAVING,
  KEPT,
]);
