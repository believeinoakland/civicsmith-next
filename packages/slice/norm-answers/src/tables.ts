// The tables. No statement applies a call's sight or tells what counts in a project: `counts.ts` does, at every read. Each
// row names its project, with which it goes in a purge. What a member wrote stands in a table of its own, and so do the
// pieces of each document, so that either can be removed and what was done stays.
import { declareTable, type ExportClass, type Statement, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./values.ts";

type Creating = Parameters<Parameters<typeof declareTable>[0]["migrations"][number]["statements"]>[0];
const table = (
  name: string,
  create: (table: Creating) => readonly Statement[],
  exportClass: ExportClass,
  bundleColumn: string | null = "project",
  key: readonly string[] = [],
  later: Parameters<typeof declareTable>[0]["migrations"] = [],
): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "mutable",
      key,
      purge: "clear",
      exportClass,
      derivedFrom: [],
      bundleColumn,
      // A change to a merged table is a step more, never another first step.
      migrations: [{ step: 1, statements: create }, ...later],
    }),
    `the table ${name}`,
  );

const OF: Parameters<typeof table>[5] = [{ step: 2, statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN of TEXT`] }];

/** An act and a norm for which something is held, under the ids it was first named by: `pair` is their one spelling
 *  (`spelling.ts`), and `portion` the path as it is written, `null` for the whole norm. */
export const PAIR = table(
  "answers_pair",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, pair TEXT NOT NULL UNIQUE, project TEXT NOT NULL, event TEXT NOT NULL, office TEXT NOT NULL, norm TEXT NOT NULL, portion TEXT)`,
    sql`CREATE INDEX ${t}_by_norm ON ${t} (project, norm)`,
  ],
  "exported",
);
/** A member's act: `did` is `lay`, `leave_out`, `say_of_sums`, `ask`, `say_handed`, `agree_handed` or `take_back_handed`. */
export const ACT = table(
  "answers_act",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, act TEXT NOT NULL UNIQUE, project TEXT NOT NULL, pair TEXT NOT NULL, did TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, drafted TEXT)`,
  ],
  "exported",
);
/** The words of a reason, of what a sum is, or of who handed a paper over: the only things here that a member writes. */
export const WORDS = table(
  "answers_words",
  (t) => [sql`CREATE TABLE ${t} (act TEXT PRIMARY KEY, project TEXT NOT NULL, words TEXT NOT NULL)`],
  "exported",
  "project",
  ["act"],
);
/** One thing laid: `gave_way` is the one that took its place. */
export const LAID = table(
  "answers_laid",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, laid TEXT NOT NULL UNIQUE, project TEXT NOT NULL, pair TEXT NOT NULL, question TEXT NOT NULL, act TEXT NOT NULL, lays TEXT NOT NULL, list TEXT NOT NULL, gave_way TEXT)`,
    sql`CREATE INDEX ${t}_by_question ON ${t} (pair, question, n)`,
  ],
  "exported",
);
/** Each document of a thing laid, by its `slot` in it (`laid.ts`); `gone`, when it was removed for good. */
export const LAID_DOCUMENT = table(
  "answers_laid_document",
  (t) => [
    sql`CREATE TABLE ${t} (laid TEXT NOT NULL, slot TEXT NOT NULL, project TEXT NOT NULL, document TEXT NOT NULL, as_kind TEXT NOT NULL, day TEXT, gone TEXT, PRIMARY KEY (laid, slot))`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
  ],
  "exported",
);
/** Each piece of it, by the slot of its document and its part there. */
export const LAID_PIECE = table(
  "answers_laid_piece",
  (t) => [
    sql`CREATE TABLE ${t} (laid TEXT NOT NULL, slot TEXT NOT NULL, part TEXT NOT NULL, project TEXT NOT NULL, document TEXT NOT NULL, address TEXT NOT NULL, PRIMARY KEY (laid, slot, part))`,
  ],
  "exported",
);
/** One thing left out of a question: something laid, or a document that nobody laid. */
export const LEFT_OUT = table(
  "answers_left_out",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, project TEXT NOT NULL, pair TEXT NOT NULL, question TEXT NOT NULL, act TEXT NOT NULL UNIQUE, laid TEXT, document TEXT, why TEXT NOT NULL, checked INTEGER NOT NULL)`,
    sql`CREATE INDEX ${t}_by_question ON ${t} (pair, question, n)`,
  ],
  "exported",
);
export const LEFT_OUT_PIECE = table(
  "answers_left_out_piece",
  (t) => [
    sql`CREATE TABLE ${t} (act TEXT NOT NULL, n INTEGER NOT NULL, project TEXT NOT NULL, document TEXT NOT NULL, address TEXT NOT NULL, PRIMARY KEY (act, n))`,
  ],
  "exported",
);
/** What a member said of another sum of money in a document, by the act that holds the words: `sum` is the amount
 *  (`sums.ts`), empty once the document is gone. */
export const SUM = table(
  "answers_sum",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, project TEXT NOT NULL, pair TEXT NOT NULL, question TEXT NOT NULL, act TEXT NOT NULL, document TEXT NOT NULL, sum TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_question ON ${t} (pair, question, n)`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
  ],
  "exported",
);
/** One member's word on how a paper reached the team: that an office handed it over on a day (`on_day`, with from whom in
 *  the words of the act), or, by `agrees_to`, that they looked at the paper and agree to such a word. `digest` is the file
 *  that they looked at, `null` once the document is gone; `over`, the act by which the word stands no more. */
export const HANDED = table(
  "answers_handed",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, project TEXT NOT NULL, pair TEXT NOT NULL, act TEXT NOT NULL UNIQUE, document TEXT NOT NULL, digest TEXT, on_day TEXT, agrees_to TEXT, over TEXT)`,
    sql`CREATE INDEX ${t}_by_pair ON ${t} (pair, n)`,
  ],
  "exported",
);
/** What was removed of a question, or of the act's days where `question` is empty: the document by its id, when, the
 *  place in the list's order of its kind, and whether it holds the question still: not at all where its going changed
 *  nothing, and no more while one of the documents stands that ended it (`ended_by`). It tells no kind and no reading. */
export const REMOVED = table(
  "answers_removed",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, project TEXT NOT NULL, pair TEXT NOT NULL, question TEXT NOT NULL, document TEXT NOT NULL, at TEXT NOT NULL, place INTEGER, list TEXT, version INTEGER, for_good INTEGER NOT NULL, holds INTEGER NOT NULL, ended_by TEXT)`,
    sql`CREATE INDEX ${t}_by_question ON ${t} (pair, question)`,
  ],
  "exported",
);
/** Each outcome a norm had, with the documents that counted while it stood, by their ids; and in `of` the further
 *  spellings whose answers it was of too, where two events were one then, `NULL` for none. */
export const HAD = table(
  "answers_outcome_had",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, project TEXT NOT NULL, pair TEXT NOT NULL, outcome TEXT, list TEXT, version INTEGER, part TEXT, from_at TEXT NOT NULL, until_at TEXT NOT NULL, moved TEXT NOT NULL, by_what TEXT NOT NULL, documents TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_pair ON ${t} (pair, n)`,
  ],
  "exported",
  "project",
  [],
  OF,
);
/** What a norm turned on from a time on, with how it read: a row more whenever a noting finds either another, and none is
 *  written anew, so that what comes to count later changes nothing of what was told before (`before.ts`). */
export const TURNED = table(
  "answers_turned",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, project TEXT NOT NULL, pair TEXT NOT NULL, outcome TEXT, documents TEXT NOT NULL, from_at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_pair ON ${t} (pair, n)`,
  ],
  "exported",
);
export const ASKED = table(
  "answers_asked",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, project TEXT NOT NULL, pair TEXT NOT NULL, needs TEXT NOT NULL, question TEXT NOT NULL, act TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_pair ON ${t} (pair, n)`,
  ],
  "exported",
);
/** What was noted of a norm at the last act or firing (`noted.ts`). Its digests are under this copy's secret; `moves` is
 *  how often `stood` was found to be another, and `of` is as of `HAD`. */
export const NOTED = table(
  "answers_noted",
  (t) => [
    sql`CREATE TABLE ${t} (pair TEXT PRIMARY KEY, project TEXT NOT NULL, list TEXT, version INTEGER, part TEXT, outcome TEXT, since TEXT NOT NULL, stood TEXT NOT NULL, moves INTEGER NOT NULL, each TEXT NOT NULL, documents TEXT NOT NULL)`,
  ],
  "never",
  "project",
  [],
  OF,
);
/** Where what a list asks after stands in one reading of a document: places alone. It goes with the document. */
export const FOUND = table(
  "answers_found",
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, asks TEXT NOT NULL, reading TEXT NOT NULL, places TEXT NOT NULL, joined INTEGER NOT NULL, PRIMARY KEY (document, asks))`,
  ],
  "never",
  "document",
);
/** `events` names, where an outcome was of an event alone that was then joined to another, that event by its ids. */
export const CHANGED = table(
  "answers_changed",
  (t) => [
    sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY, project TEXT NOT NULL, pair TEXT NOT NULL, did TEXT NOT NULL, had TEXT, part TEXT, by_actor TEXT, at TEXT NOT NULL)`,
  ],
  "never",
  "project",
  [],
  [{ step: 2, statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN events TEXT`] }],
);
/** Each document of the team's record that was removed from it for good, by its id, with when: whoever lays answers is
 *  told how many of these they could see went since the act (`gone.ts`). It is no project's. */
export const GONE = table(
  "answers_gone",
  (t) => [sql`CREATE TABLE ${t} (document TEXT PRIMARY KEY, at TEXT NOT NULL)`, sql`CREATE INDEX ${t}_at ON ${t} (at)`],
  "exported",
  "document",
);
export const KEPT = table(
  "answers_kept",
  (t) => [sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value TEXT NOT NULL)`],
  "never",
  null,
);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  ...[
    PAIR,
    ACT,
    WORDS,
    LAID,
    LAID_DOCUMENT,
    LAID_PIECE,
    LEFT_OUT,
    LEFT_OUT_PIECE,
    SUM,
    HANDED,
    REMOVED,
    HAD,
    TURNED,
    ASKED,
    GONE,
  ],
  ...[NOTED, FOUND, CHANGED, KEPT],
]);
