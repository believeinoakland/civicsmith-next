// This package's tables, in the corpus, beside the index it asks. None is ever exported: what a member asks alone, and
// what it found, is theirs. None holds a word of a document: only ids, places and keys.
import {
  type ColumnName,
  declareTable,
  type ExportClass,
  type Migration,
  sql,
  type TableDeclaration,
} from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";

// canon:yzad1w — The member stops it at any time
const NEVER: ExportClass = "never";

// canon:h6t7f0 — Every change to a package's tables ships with its migration
const table = (
  name: string,
  key: readonly string[],
  bundleColumn: string | null,
  statements: Migration["statements"],
): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "mutable",
      key,
      purge: "clear",
      exportClass: NEVER,
      bundleColumn: bundleColumn as ColumnName | null,
      migrations: [{ step: 1, statements }],
    }),
    `the table ${name}`,
  );

/** Each question: whose it is, when it was asked, its words, what is asked again, what it is over, how often and from
 *  which day its turns are counted, its last day with those before it, and the day of its next turn; when it ended and
 *  by whom.
 *
 *  Of its looks: `look`, the number of the last begun; `turn`, the day of the one under way, `NULL` for none; `whole`,
 *  whether that one has looked at everything so far; `restarts`, how often it began anew; `based`, whether a first one
 *  came to its end, so that what is found from then on is news. Of the last that ended: when, whether it was whole, or
 *  why it was not made; `failing`, since when none could be; `filled`, since when it knows as many things as it may,
 *  `NULL` where it does not; and `left_out`, whether a match was left out for want of room, so that no later one can be
 *  told from it.
 *
 *  Of the reading: `reads`, whether the assistant is to; `asked_reader`, whether a reader ever was, so that there may
 *  be a run to close; the last run; and why it does not read, since when.
 *
 *  `claimed` is until when the question is worked on; `kept`, until when a hold is not asked of again, 0 for one that
 *  no hold has kept: any other is gone for its member. */
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
export const QUESTION = table("question", ["question"], null, (t) => [
  sql`CREATE TABLE ${t} (question TEXT PRIMARY KEY, member TEXT NOT NULL, asked INTEGER NOT NULL, words TEXT, ask TEXT NOT NULL, asked_over TEXT NOT NULL, every TEXT NOT NULL, counted_from TEXT NOT NULL, until TEXT NOT NULL, until_before TEXT NOT NULL, next TEXT NOT NULL, ended INTEGER, ended_by TEXT, look INTEGER NOT NULL DEFAULT 0, turn TEXT, whole INTEGER NOT NULL DEFAULT 1, restarts INTEGER NOT NULL DEFAULT 0, based INTEGER NOT NULL DEFAULT 0, looked INTEGER, looked_whole INTEGER, looked_why TEXT, failing INTEGER, filled INTEGER, left_out INTEGER NOT NULL DEFAULT 0, reads INTEGER NOT NULL, asked_reader INTEGER NOT NULL DEFAULT 0, run TEXT, unable TEXT, unable_since INTEGER, claimed INTEGER NOT NULL DEFAULT 0, kept INTEGER NOT NULL DEFAULT 0)`,
  sql`CREATE INDEX ${t}_by_member ON ${t} (member, asked DESC, question DESC)`,
  sql`CREATE INDEX ${t}_by_until ON ${t} (until) WHERE ended IS NULL`,
  sql`CREATE INDEX ${t}_by_ended ON ${t} (ended) WHERE ended IS NOT NULL`,
]);

/** The positions a look under way goes on from, one for each lane that has more. */
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
export const GOING = table("going", ["question", "n"], null, (t) => [
  sql`CREATE TABLE ${t} (question TEXT NOT NULL, n INTEGER NOT NULL, position TEXT NOT NULL, PRIMARY KEY (question, n))`,
]);

/** Everything a question's looks found: the key; which look found it, and in what order; and the id of the thing, or of
 *  the document it is a passage of, or the observation it is a piece of. Of what a piece of news names also where it
 *  was found, `lane:` or `kind:` and its name; the place of a passage; and whether something asked was undetermined of
 *  it. */
// canon:dszjns — A search hit is an address, never content, and a candidate list withholds the whole row across the fence
export const KNOWN = table("known", ["question", "match"], "thing", (t) => [
  sql`CREATE TABLE ${t} (question TEXT NOT NULL, match TEXT NOT NULL, look INTEGER NOT NULL, n INTEGER NOT NULL, thing TEXT NOT NULL, found TEXT, place TEXT, undetermined INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (question, match)) WITHOUT ROWID`,
  sql`CREATE INDEX ${t}_by_look ON ${t} (question, look, n)`,
  sql`CREATE INDEX ${t}_by_thing ON ${t} (thing)`,
]);

/** What each look found new: by which look, when, and how its reading stands (`NewsRead`): `handed`, whether the
 *  reader took it; when it was settled, by which run or why not; and until when it is worked on, by which it is
 *  known to be with the reader now. */
export const NEWS = table("news", ["news"], null, (t) => [
  sql`CREATE TABLE ${t} (news TEXT PRIMARY KEY, question TEXT NOT NULL, look INTEGER NOT NULL, at INTEGER NOT NULL, reading TEXT NOT NULL, handed INTEGER NOT NULL DEFAULT 0, settled INTEGER, run TEXT, why TEXT, claimed INTEGER NOT NULL DEFAULT 0)`,
  sql`CREATE INDEX ${t}_by_question ON ${t} (question, at DESC, news DESC)`,
  sql`CREATE INDEX ${t}_by_waiting ON ${t} (at) WHERE reading = 'waiting'`,
]);

/** Questions whose run is still to be closed, by id alone, since the question itself may be gone; and from when that is
 *  asked again. */
export const CLOSING = table("closing", ["question"], null, (t) => [
  sql`CREATE TABLE ${t} (question TEXT PRIMARY KEY, again INTEGER NOT NULL) WITHOUT ROWID`,
]);

export const TABLES: readonly TableDeclaration[] = Object.freeze([QUESTION, GOING, KNOWN, NEWS, CLOSING]);
