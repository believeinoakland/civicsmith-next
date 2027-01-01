// The tables. No statement applies a call's sight, so every read does. Each table names the document its rows
// go with in a purge.
//
// What was read stands in two tables of one shape: one for the text a document holds, which travels in a copy, and one
// for a text still landing, which never does. A landing that ends well is moved from the one to the other.
import { declareTable, type Statement, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./values.ts";

type Creating = Parameters<Parameters<typeof declareTable>[0]["migrations"][number]["statements"]>[0];
type Creates = (table: Creating) => readonly Statement[];

const table = (
  name: string,
  key: readonly string[],
  create: Creates,
  more: Partial<Parameters<typeof declareTable>[0]> = {},
): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "mutable",
      key,
      purge: "clear",
      exportClass: "exported",
      bundleColumn: "document",
      // A change to a merged table is a step more, never another first step.
      migrations: [{ step: 1, statements: create }],
      ...more,
    }),
    `the table ${name}`,
  );

/** Where a text stands: as the one its document holds, or as one still landing. */
export type Side = "held" | "waiting";
export type Pair = { readonly [S in Side]: TableDeclaration };
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
const pair = (name: string, key: readonly string[], create: Creates, ...later: readonly Creates[]): Pair => {
  const migrations = [create, ...later].map((statements, at) => ({ step: at + 1, statements }));
  return {
    held: table(name, key, create, { migrations }),
    waiting: table(`${name}_waiting`, key, create, { exportClass: "never", migrations }),
  };
};

/** One text of a document: whether it is told; the reading it is of now; the earliest instant any of its words was read
 *  since; its title and its count of pages; and how far it was read, in pages or bytes, with the pieces that landed whole
 *  (`read`) and with the piece now landing (`reach`). */
export const BODY = pair("body", ["body"], (t) => [
  sql`CREATE TABLE ${t} (body INTEGER PRIMARY KEY, document TEXT NOT NULL, told INTEGER NOT NULL, reading TEXT NOT NULL, begun TEXT NOT NULL, title TEXT, pages INTEGER, read INTEGER NOT NULL, reach INTEGER NOT NULL)`,
  sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
]);
/** The units, in the document's order by `seq`, `at_seq` and `n`: `at_seq` is 0 for the document's own text, and above
 *  it for the words of a picture, which stand after what shows it. `spot` is the place without its run. `try` names the
 *  request a picture's words came of (`PICTURE_TRY`). `machine` is 1 for words that stand between the notes of a copy that
 *  a letter's file gave way to, by which a machine had read them there (`MACHINE_BEGINS` of `intake/withholding`). */
export const UNIT = pair(
  "unit",
  ["body", "n"],
  (t) => [
    sql`CREATE TABLE ${t} (body INTEGER NOT NULL, n INTEGER NOT NULL, document TEXT NOT NULL, seq INTEGER NOT NULL, at_seq INTEGER NOT NULL, page INTEGER, kind TEXT NOT NULL, spot TEXT NOT NULL, place TEXT NOT NULL, text TEXT NOT NULL, lead TEXT NOT NULL, numbers TEXT, hidden INTEGER NOT NULL, level INTEGER, cell TEXT, anchor TEXT, line_rows TEXT, words INTEGER NOT NULL, try INTEGER, PRIMARY KEY (body, n)) WITHOUT ROWID`,
    sql`CREATE INDEX ${t}_in_order ON ${t} (body, seq, at_seq, n)`,
    sql`CREATE INDEX ${t}_by_spot ON ${t} (body, spot)`,
  ],
  (t) => [
    sql`ALTER TABLE ${t} ADD COLUMN machine INTEGER NOT NULL DEFAULT 0`,
    // Few texts have any such unit, and whether one does is asked of each that is listed.
    sql`CREATE INDEX ${t}_machines ON ${t} (body) WHERE machine = 1`,
  ],
);
/** Each page's account as the ladder gave it, or, of one half landed, as what landed of it stands. */
export const PAGE = pair("page", ["body", "page"], (t) => [
  sql`CREATE TABLE ${t} (body INTEGER NOT NULL, page INTEGER NOT NULL, document TEXT NOT NULL, half INTEGER NOT NULL, record TEXT NOT NULL, digest_checked INTEGER, PRIMARY KEY (body, page)) WITHOUT ROWID`,
]);
/** The lines read of a page or a picture (`spot`), some to a row, by the number of the first: each as its reader gave it,
 *  or, of a page's own text, its rectangle alone (`LineKept`). */
export const LINES = pair("lines", ["body", "spot", "first"], (t) => [
  sql`CREATE TABLE ${t} (body INTEGER NOT NULL, spot TEXT NOT NULL, first INTEGER NOT NULL, document TEXT NOT NULL, lines TEXT NOT NULL, PRIMARY KEY (body, spot, first)) WITHOUT ROWID`,
]);
/** What the readers stated of a text beside its pages: a `part`, as `Unread` of `found/formats`; a `note`, as `Note` of
 *  `found/formats-pdf`; or why the `rest` was never read, as `FinishedReading.cut`. The same is stated once, by the
 *  digest of what was said (`mark`). */
export const MISSED = pair("missed", ["body", "mark"], (t) => [
  sql`CREATE TABLE ${t} (body INTEGER NOT NULL, mark TEXT NOT NULL, n INTEGER NOT NULL, document TEXT NOT NULL, of TEXT NOT NULL, said TEXT NOT NULL, PRIMARY KEY (body, mark)) WITHOUT ROWID`,
]);
/** What a document holds beside its text, each item in its list's order, by the lists of `StructureLists`. */
export const BESIDE = pair("beside", ["body", "list", "n"], (t) => [
  sql`CREATE TABLE ${t} (body INTEGER NOT NULL, list TEXT NOT NULL, n INTEGER NOT NULL, document TEXT NOT NULL, item TEXT NOT NULL, PRIMARY KEY (body, list, n)) WITHOUT ROWID`,
]);
/** What is told of a text whole, by name (`Says` of `held.ts`), in as many parts as its length takes. */
export const SAYS = pair("says", ["body", "what", "part"], (t) => [
  sql`CREATE TABLE ${t} (body INTEGER NOT NULL, what TEXT NOT NULL, part INTEGER NOT NULL, document TEXT NOT NULL, value TEXT NOT NULL, PRIMARY KEY (body, what, part)) WITHOUT ROWID`,
]);
/** The account of a reading, which outlives its text. `capture` is the digest of the file it was read from. `n` orders those a document has had, and is `null` until the
 *  reading is one of them. `complete` and `producers` are worked out from its text, and written as that goes, or
 *  at once of one that leaves none. `why` is set for one refused whole and for an attempt that took no place. */
export const READING = pair("reading", ["reading"], (t) => [
  sql`CREATE TABLE ${t} (reading TEXT PRIMARY KEY, document TEXT NOT NULL, capture TEXT NOT NULL, n INTEGER, at TEXT NOT NULL, build TEXT, asked TEXT, chain TEXT, counts TEXT NOT NULL, words_read INTEGER, words_total INTEGER, tier INTEGER, digest TEXT, compared TEXT, why TEXT, complete TEXT, producers TEXT)`,
  sql`CREATE INDEX ${t}_by_document ON ${t} (document, n)`,
]);
/** A page as a past reading, or an attempt, had it: who read it and the digest of its text. One that isn't here was as
 *  in the reading held after it. */
export const PAGE_PAST = table("page_past", ["reading", "page"], (t) => [
  sql`CREATE TABLE ${t} (reading TEXT NOT NULL, page INTEGER NOT NULL, document TEXT NOT NULL, producers TEXT NOT NULL, chars INTEGER NOT NULL, digest TEXT, PRIMARY KEY (reading, page)) WITHOUT ROWID`,
  sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
]);
/** The one landing a document may have: the text it lands in, the piece it is at and how many of that one's units have
 *  landed. */
export const LANDING = table("landing", ["document"], (t) => [
  sql`CREATE TABLE ${t} (document TEXT PRIMARY KEY, reading TEXT NOT NULL, body INTEGER NOT NULL, reads TEXT NOT NULL, begun TEXT NOT NULL, piece INTEGER NOT NULL, given INTEGER NOT NULL)`,
]);
/** Every request for a picture beside a document's text that has ended, by the picture's place (`spot`): what the
 *  engine gave, `read`, without its words and lines, and the digest of the words. */
export const PICTURE_TRY = table("picture_try", ["n"], (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, document TEXT NOT NULL, spot TEXT NOT NULL, place TEXT NOT NULL, asked TEXT NOT NULL, ended TEXT NOT NULL, read TEXT NOT NULL, digest TEXT, digest_checked INTEGER NOT NULL)`,
  sql`CREATE UNIQUE INDEX ${t}_once ON ${t} (document, spot, asked)`,
]);
/** The feed of readings that ended and texts that were cleared; `asked` is the request for pictures that ended. */
export const ENDED = table("ended", ["position"], (t) => [
  sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY, document TEXT NOT NULL, reading TEXT, before TEXT, at TEXT NOT NULL, asked TEXT)`,
  sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
]);
/** What an expunged document came out of, who had its bytes, which page or archive named its file, that file, and the
 *  files it named, each by its way as `tiesOf` of `intake/capture` tells it; and, in rows of their own, what keeps rows of
 *  a register's file that was read from it: by it a line of copies holds where one of it
 *  goes, and the same file is known again. A row is of one that went and one other, of a file by a digest keyed by the
 *  secret alone; it has the mark of each and is sealed (`sealing.ts`), so that the open part of a copy doesn't tell that
 *  the bytes of a document removed as confidential are held elsewhere. Whoever can open the administrators' part has the
 *  secret there too, and can read which removed documents were tied to which, and how. `under` tells by which secret. It
 *  goes once no document of its line is held and no text declared from one (`leaveLine`, `tiesKept`). */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
export const GONE_LINE = table(
  "gone_line",
  ["gone", "other"],
  (t) => [
    sql`CREATE TABLE ${t} (gone TEXT NOT NULL, other TEXT NOT NULL, said TEXT NOT NULL, under TEXT NOT NULL, PRIMARY KEY (gone, other)) WITHOUT ROWID`,
    sql`CREATE INDEX ${t}_by_other ON ${t} (other)`,
    sql`CREATE INDEX ${t}_by_under ON ${t} (under)`,
  ],
  { exportClass: "administrators_only", bundleColumn: null },
);
/** The secret that those rows are marked and sealed by. It goes where they go, or they would tell nothing there, and a
 *  text would be kept in every document (`keptBy`); and no read, no log and no refusal gives it. `looked` says when all
 *  rows were last looked through for those that may go. */
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
export const LINE_KEY = table(
  "line_key",
  ["one"],
  (t) => [sql`CREATE TABLE ${t} (one INTEGER PRIMARY KEY CHECK (one = 1), secret TEXT NOT NULL, looked TEXT)`],
  { exportClass: "administrators_only", bundleColumn: null },
);
/** The last number given to a unit of each document. */
export const NUMBERED = table("numbered", ["document"], (t) => [
  sql`CREATE TABLE ${t} (document TEXT PRIMARY KEY, last INTEGER NOT NULL)`,
]);
/** The last number given to a text and to a row of the feed. It travels, so that neither is given again in a copy put
 *  back. */
export const COUNT = table(
  "count",
  ["name"],
  (t) => [sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, last INTEGER NOT NULL)`],
  { bundleColumn: null },
);

/** The tables whose rows go by the text they are of. */
export const OF_BODY = [UNIT, PAGE, LINES, MISSED, BESIDE, SAYS] as const;

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  ...[BODY, READING, ...OF_BODY].flatMap(({ held, waiting }) => [held, waiting]),
  PAGE_PAST,
  LANDING,
  PICTURE_TRY,
  ENDED,
  GONE_LINE,
  LINE_KEY,
  NUMBERED,
  COUNT,
]);
