// The tables. No statement applies a call's sight, so every read does. Each table with rows about a document names the
// document its rows go with in a purge.
import { declareTable, type Statement, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./values.ts";

type Creating = Parameters<Parameters<typeof declareTable>[0]["migrations"][number]["statements"]>[0];
const table = (
  name: string,
  create: (table: Creating) => readonly Statement[],
  more: Partial<Parameters<typeof declareTable>[0]> = {},
  later: readonly ((table: Creating) => readonly Statement[])[] = [],
): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "mutable",
      key: ["document"],
      purge: "clear",
      exportClass: "exported",
      bundleColumn: "document",
      // A change to a merged table is a step more, never another first step.
      migrations: [create, ...later].map((statements, at) => ({ step: at + 1, statements })),
      ...more,
    }),
    `the table ${name}`,
  );
/** What waits, what a machine proposed, and what was interpreted and for what: of this copy alone. */
const NEVER = { exportClass: "never" } as const;

// ---- what a document's reader found ----

/** One row for each document whose kind's reader ran, or was given up, over the text now held: when that landed; the
 *  kind whose reader it was, and its version; the version of every recognizer then, by which one that nothing
 *  recognized is seen to be judged by older ones; why nothing was read; whether text was missing from what the reader
 *  was given; the first place it was not given whole, for one over what a reader takes; whether a machine read any of
 *  it; how many things were found; when the document entered the record, by which names are listed; and whether words
 *  of pages read again landed in the text since, whose reading has not ended (`followWords`). */
export const FOUND = table("found", (t) => [
  sql`CREATE TABLE ${t} (document TEXT PRIMARY KEY, at TEXT NOT NULL, type TEXT, version TEXT, judges TEXT NOT NULL, why TEXT, of_part INTEGER NOT NULL, cut_at TEXT, machine_read INTEGER NOT NULL, things INTEGER NOT NULL, entered INTEGER NOT NULL, outdated INTEGER NOT NULL)`,
]);
/** What it found, as JSON, cut into rows since no value of a row may be over the platform's limit. `of` is `facts`, whose
 *  one text begins at 0, or `things`, each text a list whose first thing has the number `first`. */
export const FOUND_TEXT = table("found_text", (t) => [
  sql`CREATE TABLE ${t} (document TEXT NOT NULL, of TEXT NOT NULL, first INTEGER NOT NULL, part INTEGER NOT NULL, text TEXT NOT NULL, PRIMARY KEY (document, of, first, part)) WITHOUT ROWID`,
]);

// ---- what members stated ----

/** A stated reading, all but what it holds. `stands` is what stands behind each thing in it, as JSON; `words` the digest
 *  of the document's words that a cleaned text was made of, by which it is told whether they still stand. */
export const STATED = table(
  "stated",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY AUTOINCREMENT, stated TEXT NOT NULL UNIQUE, document TEXT NOT NULL, entered INTEGER NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, of TEXT NOT NULL, stands TEXT NOT NULL, words TEXT, proposal TEXT, uptake TEXT, machine_function TEXT, machine_version TEXT, justification TEXT, withdrawn_at TEXT, withdrawn_reason TEXT)`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document, n)`,
  ],
  { key: ["stated"] },
);
/** What it holds, as JSON, cut into rows. */
export const STATED_TEXT = table(
  "stated_text",
  (t) => [
    sql`CREATE TABLE ${t} (stated TEXT NOT NULL, document TEXT NOT NULL, part INTEGER NOT NULL, text TEXT NOT NULL, PRIMARY KEY (stated, part)) WITHOUT ROWID`,
  ],
  { key: ["stated"] },
);

/** The data that stated readings say to measure something over some days, the newest document first: `find` is what is
 *  counted and those days, as `measured.ts` writes them; `n` the number of the datum in its reading; `subjects` whose it
 *  is, as it was stated, as JSON; and `standing` how settled it was found to be, `null` for nothing found. By these the
 *  same data is told without a document's reading or text being opened. A row goes as its reading is withdrawn. */
export const DATA_SAID = table(
  "data_said",
  (t) => [
    sql`CREATE TABLE ${t} (find TEXT NOT NULL, entered INTEGER NOT NULL, document TEXT NOT NULL, stated TEXT NOT NULL, n INTEGER NOT NULL, subjects TEXT NOT NULL, standing TEXT, PRIMARY KEY (find, entered, document, stated, n)) WITHOUT ROWID`,
    sql`CREATE INDEX ${t}_by_stated ON ${t} (stated)`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
  ],
  { key: [], derivedFrom: ["stated", "stated_text"] },
);

// ---- the words by which names are found ----

/** By which documents a word or a key of a name is held, the newest document first: `find` is the word or the key, as
 *  `names.ts` writes it; `stated` the stated reading that names it, empty for the document's own; and `things` the
 *  numbers of the things that hold it. One row a document and word, so that a long list of a budget's lines costs a row
 *  for each word it uses and not for each time. */
export const NAME_WORDS = table(
  "name_words",
  (t) => [
    sql`CREATE TABLE ${t} (find TEXT NOT NULL, entered INTEGER NOT NULL, document TEXT NOT NULL, stated TEXT NOT NULL, things TEXT NOT NULL, PRIMARY KEY (find, entered, document, stated)) WITHOUT ROWID`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document, stated)`,
  ],
  { key: [], derivedFrom: ["found", "found_text", "stated", "stated_text"] },
);

// ---- the parts interpreted ----

/** A part: its place, as JSON and in its canonical form. When it came to be one is not kept, since nobody is told. */
export const PART = table(
  "part",
  (t) => [
    sql`CREATE TABLE ${t} (part INTEGER PRIMARY KEY AUTOINCREMENT, document TEXT NOT NULL, place TEXT NOT NULL, canonical TEXT NOT NULL, UNIQUE (document, canonical))`,
  ],
  NEVER,
);
/** How one kind of interpretation of a part stands, by the table in `state.ts`, and `since` when. `turn` says whose it
 *  is while it waits: `asked`, the consumer of what somebody waits for, or `again`. `parked` says that its document was
 *  out of use or not read when its turn came, so that no consumer wakes for it before one of the two has changed.
 *  `taken_until` is when the claim on its run ends, by which that run is known. */
export const PART_KIND = table(
  "part_kind",
  (t) => [
    sql`CREATE TABLE ${t} (part INTEGER NOT NULL, kind TEXT NOT NULL, document TEXT NOT NULL, stands TEXT NOT NULL, turn TEXT NOT NULL, parked INTEGER NOT NULL, since TEXT NOT NULL, tries INTEGER NOT NULL, taken_until TEXT, found INTEGER, resolved INTEGER, why TEXT, PRIMARY KEY (part, kind)) WITHOUT ROWID`,
    sql`CREATE INDEX ${t}_waiting ON ${t} (stands, parked, turn, since)`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
  ],
  NEVER,
);
/** Why a part is interpreted: a member's request, whose id is `reason`, or a finding that cites it. `dates_given` says
 *  whether its dates were given to `substrate/time` for this reason from the reading held. */
export const PART_REASON = table(
  "part_reason",
  (t) => [
    sql`CREATE TABLE ${t} (part INTEGER NOT NULL, how TEXT NOT NULL, reason TEXT NOT NULL, document TEXT NOT NULL, by_actor TEXT, at TEXT NOT NULL, question TEXT, project TEXT, proposal TEXT, uptake TEXT, dates_given INTEGER NOT NULL, PRIMARY KEY (part, how, reason)) WITHOUT ROWID`,
    sql`CREATE INDEX ${t}_by_reason ON ${t} (reason)`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
  ],
  NEVER,
);
/** What was drawn from a part and given to the package that holds it: the kind; what tells the same thing in another
 *  reading (`mark`, a digest); what was given there, as JSON, by which it is told of again, and the place it was drawn
 *  from; and the id it is held by: a name's entity, empty for one that matched none, a date's own id, or the document
 *  that a file is. `thing` is the number of a name of those words at that place in the reading held, `null` where that
 *  reading no longer gives it, and for the other kinds; `gone` whether the package that holds it was told that. `stated`
 *  is the stated reading a name was resolved from, empty for a part. */
export const DRAWN = table(
  "drawn",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY AUTOINCREMENT, document TEXT NOT NULL, part INTEGER, stated TEXT NOT NULL, kind TEXT NOT NULL, mark TEXT NOT NULL, given TEXT NOT NULL, place TEXT NOT NULL, held TEXT NOT NULL, thing INTEGER, gone INTEGER NOT NULL)`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document, stated, thing)`,
    sql`CREATE INDEX ${t}_by_part ON ${t} (part, kind, mark)`,
  ],
  NEVER,
);
/** The addresses that the links of an interpreted agenda lead to, by which it waits again once one is in use. */
export const AGENDA_LINK = table(
  "agenda_link",
  (t) => [
    sql`CREATE TABLE ${t} (address TEXT NOT NULL, part INTEGER NOT NULL, document TEXT NOT NULL, PRIMARY KEY (address, part)) WITHOUT ROWID`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
  ],
  NEVER,
);

// ---- proposals ----

/** Whose request for a reading it was, by which it is told to them alone which proposals answer it; and, by step 2, what
 *  it asked: the part, `null` for all of the document, and what is sought. */
export const READING_ASK = table(
  "reading_ask",
  (t) => [
    sql`CREATE TABLE ${t} (request TEXT PRIMARY KEY, document TEXT NOT NULL, by_actor TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
  ],
  { ...NEVER, key: ["request"] },
  [(t) => [sql`ALTER TABLE ${t} ADD COLUMN part TEXT`, sql`ALTER TABLE ${t} ADD COLUMN seeks TEXT`]],
);
/** A proposal, all but what it holds: open, `taken` or `set_aside`. `for_question` and `for_project` are what parts are
 *  proposed for; `words` as a stated reading has it; and `aside`, of one taken up after it was set aside, who had done
 *  that, when and why, as JSON. */
export const PROPOSAL = table(
  "proposal",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY AUTOINCREMENT, proposal TEXT NOT NULL UNIQUE, document TEXT NOT NULL, request TEXT, of TEXT NOT NULL, for_question TEXT, for_project TEXT, by_actor TEXT NOT NULL, is_machine INTEGER NOT NULL, at TEXT NOT NULL, words TEXT, stands TEXT NOT NULL, decided_by TEXT, decided_at TEXT, reason TEXT, uptake TEXT)`,
    sql`CREATE INDEX ${t}_open ON ${t} (stands, document, n)`,
    sql`CREATE INDEX ${t}_by_request ON ${t} (request)`,
  ],
  { ...NEVER, key: ["proposal"] },
  [(t) => [sql`ALTER TABLE ${t} ADD COLUMN aside TEXT`]],
);
export const PROPOSAL_TEXT = table(
  "proposal_text",
  (t) => [
    sql`CREATE TABLE ${t} (proposal TEXT NOT NULL, document TEXT NOT NULL, part INTEGER NOT NULL, text TEXT NOT NULL, PRIMARY KEY (proposal, part)) WITHOUT ROWID`,
  ],
  { ...NEVER, key: ["proposal"] },
);
/** The names of a stated reading that are still to be resolved, as the kinds of a part wait: taken under a claim, and
 *  `parked` while the document is out of use or not read. */
export const STATED_OWED = table(
  "stated_owed",
  (t) => [
    sql`CREATE TABLE ${t} (stated TEXT PRIMARY KEY, document TEXT NOT NULL, parked INTEGER NOT NULL, since TEXT NOT NULL, tries INTEGER NOT NULL, taken_until TEXT)`,
  ],
  { ...NEVER, key: ["stated"] },
);

/** How far each feed was read, and the secret that positions are sealed under. */
export const KEPT = table("kept", (t) => [sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value TEXT NOT NULL)`], {
  ...NEVER,
  key: [],
  bundleColumn: null,
});

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  FOUND,
  FOUND_TEXT,
  STATED,
  STATED_TEXT,
  DATA_SAID,
  NAME_WORDS,
  PART,
  PART_KIND,
  PART_REASON,
  DRAWN,
  AGENDA_LINK,
  READING_ASK,
  PROPOSAL,
  PROPOSAL_TEXT,
  STATED_OWED,
  KEPT,
]);
