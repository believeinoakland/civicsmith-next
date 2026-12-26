// The tables. Only that a search was made and how it came out ever leaves the team; every other table is of runs under
// way, or of words and addresses that no copy carries. A row that a document of the record gave names it as its bundle,
// so that a purge of the document takes the row too.
import { declareTable, type Statement, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./values.ts";

type Creating = Parameters<Parameters<typeof declareTable>[0]["migrations"][number]["statements"]>[0];
const table = (
  name: string,
  create: (table: Creating) => readonly Statement[],
  more: Partial<Parameters<typeof declareTable>[0]> = {},
): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "mutable",
      key: [],
      purge: "clear",
      exportClass: "never",
      bundleColumn: null,
      migrations: [{ step: 1, statements: create }],
      ...more,
    }),
    `the table ${name}`,
  );

/** An answer that a run works toward: for whom, the project it is over, whether it goes on, and since when the words of
 *  its searches are gone. */
export const ANSWER = table(
  "answer",
  (t) => [
    sql`CREATE TABLE ${t} (run TEXT NOT NULL, answer INTEGER NOT NULL, member TEXT, over TEXT, is_open INTEGER NOT NULL, words_gone TEXT, PRIMARY KEY (run, answer))`,
  ],
  { key: ["run", "answer"] },
);
/** An address shown to a run while it goes on, and by what. `alike` is the address without its scheme. */
export const SHOWN = table(
  "shown",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, run TEXT NOT NULL, address TEXT NOT NULL, alike TEXT NOT NULL, host TEXT NOT NULL, by_what TEXT NOT NULL, document TEXT)`,
    sql`CREATE UNIQUE INDEX ${t}_once ON ${t} (run, alike, by_what, ifnull(document, ''))`,
    sql`CREATE INDEX ${t}_by_host ON ${t} (run, host)`,
  ],
  { key: ["run"], bundleColumn: "document" },
);
/** An address a run sent, by its digest alone: it may be one that a document showed, and outlasts that document's
 *  showing. `is_varied` is whether the run tried it as one it made from another, which is taken for good. */
export const SENT = table(
  "sent",
  (t) => [
    sql`CREATE TABLE ${t} (run TEXT NOT NULL, digest TEXT NOT NULL, is_varied INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (run, digest))`,
  ],
  { key: ["run"] },
);
/** An address a run tried and had made from another: a row for each document that showed the other, and one of no
 *  document where something else showed it, so that each goes, and is seen, as what stands behind it. `belongs` is what
 *  a litigation hold must cover to keep the row: that document, or else the project the run is over. */
export const TRIED = table(
  "tried",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, run TEXT NOT NULL, answer INTEGER NOT NULL, at TEXT NOT NULL, address TEXT NOT NULL, alike TEXT NOT NULL, made_from TEXT NOT NULL, from_alike TEXT NOT NULL, changed TEXT NOT NULL, document TEXT, belongs TEXT)`,
    sql`CREATE UNIQUE INDEX ${t}_once ON ${t} (run, answer, alike, ifnull(document, ''))`,
  ],
  { key: ["run", "answer"], bundleColumn: "belongs" },
);
/** An address a run tried that a document showed it, with that document. `mark` is drawn at random, and orders the
 *  places, so that no position tells how many there are. */
export const PLACE = table(
  "place",
  (t) => [
    sql`CREATE TABLE ${t} (mark TEXT PRIMARY KEY, run TEXT NOT NULL, answer INTEGER NOT NULL, address TEXT NOT NULL, alike TEXT NOT NULL, document TEXT NOT NULL)`,
    sql`CREATE UNIQUE INDEX ${t}_once ON ${t} (run, answer, alike, document)`,
    sql`CREATE INDEX ${t}_by_address ON ${t} (alike, mark)`,
  ],
  { key: ["run", "answer"], bundleColumn: "document" },
);
/** That a search was made, when, by what and how it came out. `kept` is when that was known here. */
export const SEARCH = table(
  "search",
  (t) => [
    sql`CREATE TABLE ${t} (search INTEGER PRIMARY KEY, run TEXT NOT NULL, answer INTEGER NOT NULL, at TEXT NOT NULL, kept TEXT NOT NULL, made_by TEXT NOT NULL, engine TEXT, ai TEXT, came TEXT NOT NULL, ask_again TEXT, captures INTEGER NOT NULL, others TEXT NOT NULL, look TEXT)`,
    sql`CREATE INDEX ${t}_by_answer ON ${t} (run, answer, search)`,
  ],
  { key: ["search"], exportClass: "exported" },
);
/** The words of a search, while they are held, with the project the run is over, which a hold must cover to keep them.
 *  Those that are to go, and wait for what the hold answers, are withheld: nobody is answered them. */
export const WORDS = table(
  "words",
  (t) => [
    sql`CREATE TABLE ${t} (search INTEGER PRIMARY KEY, run TEXT NOT NULL, answer INTEGER NOT NULL, words TEXT NOT NULL, is_cut INTEGER NOT NULL, over TEXT, is_withheld INTEGER NOT NULL DEFAULT 0)`,
    sql`CREATE INDEX ${t}_by_answer ON ${t} (run, answer)`,
  ],
  { key: ["run", "answer"], bundleColumn: "over" },
);
/** A call of an AI whose own searches are kept already. */
export const CALL = table(
  "call",
  (t) => [sql`CREATE TABLE ${t} (run TEXT NOT NULL, call TEXT NOT NULL, PRIMARY KEY (run, call))`],
  { key: ["run", "call"] },
);
/** A search whose look the log has not answered yet, with the message id drawn for it. */
export const OWED = table("owed", (t) => [sql`CREATE TABLE ${t} (search INTEGER PRIMARY KEY, message TEXT NOT NULL)`], {
  key: ["search"],
});

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  ANSWER,
  SHOWN,
  SENT,
  TRIED,
  PLACE,
  SEARCH,
  WORDS,
  CALL,
  OWED,
]);
