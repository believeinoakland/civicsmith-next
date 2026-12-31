// The tables. No statement applies a call's sight, so every read does.
//
// A question's document holds what every reader of the question may see (`document.ts`). The tables hold the rest: what
// is read across questions; what names a project; how what a leg names stood; and the logs.
//
// One place for a version's name. `version.name` is the only one: the document calls a version by its number, and so
// does every row here, of this question or another. Expunging the name clears one cell.
import { declareTable, type Statement, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./values.ts";

type Creating = Parameters<Parameters<typeof declareTable>[0]["migrations"][number]["statements"]>[0];
const table = (
  name: string,
  create: (table: Creating) => readonly Statement[],
  more: Partial<Parameters<typeof declareTable>[0]> = {},
  since: ((table: Creating) => readonly Statement[]) | null = null,
): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "mutable",
      key: [],
      purge: "clear",
      exportClass: "exported",
      bundleColumn: "question",
      migrations: [{ step: 1, statements: create }, ...(since === null ? [] : [{ step: 2, statements: since }])],
      ...more,
    }),
    `the table ${name}`,
  );

/** What is asked across questions: a question's state, the norm of its requirement, what a package opened it for and
 *  the question it was divided from, each written with the document that holds it. `n` is the order they were made.
 *  `concluded_by` stands here alone: a package hands a question back in a call that is no member's, and such a call
 *  writes no document that a member has written. `asked_apart`: it was asked in a project that it isn't limited to, so
 *  that a copy put back, which no longer knows which, says that it can't tell and not that there was none. */
export const QUESTION = table(
  "question",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, question TEXT NOT NULL UNIQUE, state TEXT NOT NULL, norm TEXT, opened_by TEXT, opened_of TEXT, parent TEXT, concluded_by TEXT, asked_apart INTEGER NOT NULL DEFAULT 0)`,
    sql`CREATE INDEX ${t}_opened ON ${t} (opened_of, opened_by)`,
    sql`CREATE INDEX ${t}_parent ON ${t} (parent)`,
  ],
  { key: ["question"] },
);
/** The project a question was asked in, or its run was over. It never leaves the team. */
export const ASKED_IN = table(
  "asked_in",
  (t) => [
    sql`CREATE TABLE ${t} (question TEXT PRIMARY KEY, project TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_project ON ${t} (project)`,
  ],
  { key: ["question"], exportClass: "never" },
);
/** How the machine raised a question. `same_as` is the digest of its words as they were surfaced, by which the same one
 *  is found again; it goes with the words. `over_project` says that the run was over a project, so that in a copy put
 *  back, which no longer knows which, `run` and `why` are told to nobody. `matter_of` is the member in whose own private
 *  matter it was surfaced, who becomes its asker whoever asks it. `words` holds the question itself while it stands in the
 *  AI's words, which its document then doesn't (`raised.ts`); `theirs` is 1 where a member took them up as they were, and
 *  0 where one worded it otherwise first; a question from before these were kept has neither, and its document has its
 *  words. `worked` is 1 once a member did work on it, for which it stays when the AI's words go, and `gone` while it then
 *  stands without any. */
export const SURFACED = table(
  "surfaced",
  (t) => [
    sql`CREATE TABLE ${t} (question TEXT PRIMARY KEY, run TEXT, over_project INTEGER NOT NULL, why TEXT, same_as TEXT, taken_by TEXT, taken_at TEXT, reworded INTEGER, matter_of TEXT)`,
    sql`CREATE INDEX ${t}_same ON ${t} (same_as)`,
  ],
  { key: ["question"] },
  (t) => [
    sql`ALTER TABLE ${t} ADD COLUMN words TEXT`,
    sql`ALTER TABLE ${t} ADD COLUMN theirs INTEGER`,
    sql`ALTER TABLE ${t} ADD COLUMN worked INTEGER`,
    sql`ALTER TABLE ${t} ADD COLUMN gone INTEGER`,
  ],
);
export const INSTANCE = table(
  "instance",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, question TEXT NOT NULL, instance TEXT NOT NULL, UNIQUE (question, instance))`,
  ],
  { key: ["question", "instance"] },
);
/** What a question is about, by the thing, as its document has it. */
export const SUBJECT = table(
  "subject",
  (t) => [
    sql`CREATE TABLE ${t} (question TEXT NOT NULL, subject TEXT NOT NULL, PRIMARY KEY (subject, question)) WITHOUT ROWID`,
    sql`CREATE INDEX ${t}_question ON ${t} (question)`,
  ],
  { key: ["question", "subject"] },
);
/** A version by its number in its question: its name; its digest as it was written; and for one the assistant
 *  suggested, its proposal, its run, the project that run was over and how it was taken up. `from_v` is the number of the
 *  one it was derived from, which stays though that one is gone. `gone`: it was expunged, and its name is held only
 *  while a version derived from it stands (`namesGone`). */
export const VERSION = table(
  "version",
  (t) => [
    sql`CREATE TABLE ${t} (question TEXT NOT NULL, v INTEGER NOT NULL, name TEXT, digest TEXT, from_v INTEGER, gone INTEGER NOT NULL, proposal TEXT, run TEXT, over TEXT, uptake TEXT, PRIMARY KEY (question, v)) WITHOUT ROWID`,
  ],
  { key: ["question", "v"] },
);
/** A leg's row, for every place it is held in: `live`, `withdrawn`, `cleared`, or the `version` numbered `v`. The
 *  document holds the leg itself and names its row; here is what it rests on, whether it counts as resting there, and
 *  how that thing stood (`LegStood`): `stood` is 0 for a leg older than that is kept, and `cited_v` the number of the
 *  version the question it rests on stood on, or 0 where the leg was written anew once that version was expunged. */
export const LEG = table(
  "leg",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, question TEXT NOT NULL, place TEXT NOT NULL, v INTEGER, leg TEXT NOT NULL, role TEXT NOT NULL, target TEXT NOT NULL, counts INTEGER NOT NULL, stood INTEGER NOT NULL, limited TEXT, started_by TEXT, cited_v INTEGER, cited TEXT, through TEXT, compared TEXT)`,
    sql`CREATE INDEX ${t}_question ON ${t} (question, place, v)`,
  ],
  { key: ["n"] },
);
/** Each id a leg names, or its grade was read through. `bundle`: the record held it as a bundle, and not as a row, when
 *  the leg was written, which nothing tells any more once it is gone. */
export const LEG_NAMES = table(
  "leg_names",
  (t) => [
    sql`CREATE TABLE ${t} (name TEXT NOT NULL, leg INTEGER NOT NULL, through INTEGER NOT NULL, bundle INTEGER NOT NULL, question TEXT NOT NULL, PRIMARY KEY (name, leg, through)) WITHOUT ROWID`,
    sql`CREATE INDEX ${t}_leg ON ${t} (leg)`,
  ],
  { key: ["name", "leg", "through"] },
);
export const WAIT = table(
  "wait",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, wait TEXT NOT NULL UNIQUE, question TEXT NOT NULL, what TEXT NOT NULL, from_whom TEXT, due TEXT NOT NULL, set_by TEXT NOT NULL, set_in TEXT, looked_by TEXT, looked_at TEXT, looked_note TEXT, ended TEXT)`,
    sql`CREATE INDEX ${t}_question ON ${t} (question, n)`,
    sql`CREATE INDEX ${t}_due ON ${t} (due) WHERE ended IS NULL`,
  ],
  { key: ["wait"] },
);
/** The history: who did what, and when. The words an act left, which can be expunged, are `act_words`'; `worded` says
 *  that there were some, so that a line without them reads as one they were removed from, and is 2 once a member's reason
 *  went from beside an AI's words that a hold kept. `stood` calls the version that
 *  a cited question stood on by its number (`packed` of `state.ts`), since a name can be expunged. `made_by` and `made_at`
 *  name the run, and when, whose words the line holds beside its own or tells of, by which it is judged who is told them
 *  (`actsTold`): `made_by` is empty and `made_at` null for none, and both are null in a line from before that was kept. */
export const ACT = table(
  "act",
  (t) => [
    sql`CREATE TABLE ${t} (place INTEGER PRIMARY KEY, question TEXT NOT NULL, did TEXT NOT NULL, by_actor TEXT, at TEXT NOT NULL, leg TEXT, target TEXT, stood TEXT, v INTEGER, wait TEXT, proposal TEXT, over TEXT, limited TEXT, stands INTEGER, ground TEXT, worded INTEGER NOT NULL)`,
    sql`CREATE INDEX ${t}_question ON ${t} (question, place)`,
    sql`CREATE INDEX ${t}_stood ON ${t} (place) WHERE stood IS NOT NULL`,
  ],
  { key: ["place"] },
  (t) => [sql`ALTER TABLE ${t} ADD COLUMN made_by TEXT`, sql`ALTER TABLE ${t} ADD COLUMN made_at TEXT`],
);
/** What an act was on, where it was on some of what a question rests on or is about, and not on the question itself: each
 *  leg it wrote otherwise, or document it tied or untied, as `target`, with how a leg's thing stood; and `set_off`, the
 *  instant the record gave the cascade the act set off, `NULL` where it set off none. An act on the question itself that
 *  set one off has one row with no target. Whether a call is told of an act is worked out from these at each reading
 *  (`acts.ts`), so that what is released later is told then. */
export const ACT_ON = table(
  "act_on",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, place INTEGER NOT NULL, question TEXT NOT NULL, set_off TEXT, target TEXT, stood INTEGER NOT NULL, limited TEXT, started_by TEXT)`,
    sql`CREATE INDEX ${t}_place ON ${t} (place)`,
    sql`CREATE INDEX ${t}_set_off ON ${t} (question, set_off) WHERE set_off IS NOT NULL`,
  ],
  { key: ["n"] },
);
export const ACT_WORDS = table(
  "act_words",
  (t) => [
    sql`CREATE TABLE ${t} (place INTEGER PRIMARY KEY, question TEXT NOT NULL, reason TEXT, words TEXT)`,
    sql`CREATE INDEX ${t}_question ON ${t} (question)`,
  ],
  { key: ["place"] },
);
/** The feed of what changed. `set_off` is what set the flag, where another package did, by which a question isn't told of
 *  twice for one thing, in a copy put back too, where the cascades are read again from the first. */
export const CHANGE = table(
  "change",
  (t) => [
    sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY, question TEXT NOT NULL, what TEXT NOT NULL, v INTEGER, at TEXT NOT NULL, set_off TEXT)`,
    sql`CREATE INDEX ${t}_set_off ON ${t} (question, set_off) WHERE set_off IS NOT NULL`,
  ],
  { key: ["position"] },
);
/** The last position the feed gave. It leaves with a copy and no purge clears it, so none is ever given twice. */
export const LAST = table("last", (t) => [sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, position INTEGER NOT NULL)`], {
  key: ["name"],
  purge: "exempt",
  bundleColumn: null,
});
/** Which edition moved, how, and when the published record says it did: one row for each move that a cascade was set off
 *  for, by which none is set off twice. `at` is the instant the record gave the cascade, by which it is found again, or
 *  nothing where it flagged nothing. */
export const EDITION_MOVED = table(
  "edition_moved",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, published_case TEXT NOT NULL, edition INTEGER NOT NULL, became TEXT NOT NULL, moved TEXT NOT NULL, at TEXT, UNIQUE (published_case, edition, became, moved))`,
    sql`CREATE INDEX ${t}_at ON ${t} (published_case, at)`,
  ],
  { key: ["n"], bundleColumn: null },
);
/** How far each feed was read, and how far the day's turn over what was purged has come. It never leaves the team. */
export const KEPT = table("kept", (t) => [sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value TEXT NOT NULL)`], {
  exportClass: "never",
  bundleColumn: null,
});

/** The key that every stamp is made under, one row. It never leaves the team, and no purge clears it: it is drawn as the
 *  package starts, and nothing is read without it. */
// canon:a19qth — Purge clears declared tables only, and names the store it clears
export const STAMP_KEY = table(
  "stamp_key",
  (t) => [sql`CREATE TABLE ${t} (one INTEGER PRIMARY KEY CHECK (one = 1), value TEXT NOT NULL)`],
  { purge: "exempt", exportClass: "never", bundleColumn: null },
);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  QUESTION,
  ASKED_IN,
  SURFACED,
  INSTANCE,
  SUBJECT,
  VERSION,
  LEG,
  LEG_NAMES,
  WAIT,
  ACT,
  ACT_ON,
  ACT_WORDS,
  CHANGE,
  LAST,
  EDITION_MOVED,
  KEPT,
  STAMP_KEY,
]);
