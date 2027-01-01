// The tables. A row's cells stand in its kept file and in none of them; what tells rows apart stands here as digests.
// No statement applies a call's sight, so every read does.
import { declareTable, type Statement, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./values.ts";

type Declared = Parameters<typeof declareTable>[0];
type Creating = Parameters<Declared["migrations"][number]["statements"]>[0];
const table = (
  name: string,
  create: (table: Creating) => readonly Statement[],
  more: Partial<Declared> = {},
  ...later: readonly ((table: Creating) => readonly Statement[])[]
): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "mutable",
      key: [],
      purge: "clear",
      exportClass: "exported",
      bundleColumn: null,
      migrations: [create, ...later].map((statements, at) => ({ step: at + 1, statements })),
      ...more,
    }),
    `the table ${name}`,
  );
const forAdministrators = { exportClass: "administrators_only" } as const;
const never = { exportClass: "never" } as const;

// ---- the files read ----

/** Data that files hold: a part of a register and what is covered, by its first and last day, or as it stands (`span`).
 *  `keyed` is the key its rows are known by, `NULL` while it has none. */
const data = (t: Creating): readonly Statement[] => [
  sql`CREATE TABLE ${t} (data INTEGER PRIMARY KEY, register TEXT NOT NULL, part TEXT NOT NULL, span TEXT NOT NULL, covers TEXT NOT NULL, keyed TEXT, UNIQUE (register, part, span))`,
];
export const DATA = table("data", data);
/** Every file by which something goes. `same` tells it among those of its part; it and `sha256` give way to marks
 *  (`goneAs`) as the last document goes that had the file. What was read of it and what a member
 *  said of it stand apart, so that what they said can be taken back; `why` is a reason given for a lesser file.
 *  `document` goes with it, and `cut` says that something was left out of it as it arrived. Its number `n`, as that of its data, is drawn, since numbers given in turn would tell by
 *  their gaps of files that only a hidden project read. */
const file = (t: Creating): readonly Statement[] => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, file TEXT NOT NULL UNIQUE, register TEXT NOT NULL, part TEXT NOT NULL, same TEXT NOT NULL, data INTEGER NOT NULL, confirmed TEXT, dated TEXT NOT NULL, dated_by TEXT, standing TEXT NOT NULL, standing_by TEXT, why TEXT, came TEXT NOT NULL, at TEXT NOT NULL, address TEXT, changed TEXT, document TEXT, arrival TEXT, inside TEXT, bytes INTEGER NOT NULL, sha256 TEXT NOT NULL, whole TEXT NOT NULL, cut INTEGER NOT NULL, UNIQUE (register, part, same))`,
  sql`CREATE INDEX ${t}_by_data ON ${t} (data)`,
  sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
];
/** By its bytes a file is found that another document has too. */
const byBytes = (t: Creating): readonly Statement[] => [sql`CREATE INDEX ${t}_by_bytes ON ${t} (sha256)`];
export const FILE = table("file", file, {}, byBytes);
/** Every document that a file was read from, though the file is noted once (`FILE.document`). A row goes with the
 *  document; what that was to the file, `intake/text` keeps then. For administrators alone, since it tells that a
 *  document has a file in it, whoever may see either. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export const CARRIER = table(
  "carrier",
  (t) => [
    sql`CREATE TABLE ${t} (file INTEGER NOT NULL, document TEXT NOT NULL, PRIMARY KEY (file, document)) WITHOUT ROWID`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
  ],
  forAdministrators,
);
/** The files by which nothing goes, and data that no other file holds: only a hidden project's reading found one as it
 *  was, or something is still being kept of it. Each goes to the table above as something goes by it. */
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
export const FILE_ALONE = table("file_alone", file, forAdministrators, byBytes);
export const DATA_ALONE = table("data_alone", data, forAdministrators);
/** What members said of a file, each time whole, the last of them standing. `page` is the document that the words quoted
 *  in it stand in, with which it goes. For administrators alone, since one of a file by which nothing goes would tell of
 *  that file. */
export const SETTLED = table(
  "settled",
  (t) => [
    sql`CREATE TABLE ${t} (write_order INTEGER PRIMARY KEY, file INTEGER NOT NULL, n INTEGER NOT NULL, said TEXT NOT NULL, page TEXT, reason TEXT, by_actor TEXT NOT NULL, at TEXT NOT NULL, UNIQUE (file, n))`,
  ],
  { mode: "append-only", key: ["file", "n"], bundleColumn: "page", ...forAdministrators },
);
/** The files by which something goes, each with its place among those of its data, `NULL` out of order. `nth` grows with
 *  each by which something came to go, and that is what tells which of two was brought in first: a hidden project's
 *  earlier look at a file tells nobody anything, so it takes no place from another. */
export const PLACED = table("placed", (t) => [
  sql`CREATE TABLE ${t} (file INTEGER PRIMARY KEY, place INTEGER, nth INTEGER NOT NULL)`,
]);
/** The better files of the same data that were held as a file came in, or as it was last dated or its standing said. */
export const LESSER = table(
  "lesser",
  (t) => [sql`CREATE TABLE ${t} (file INTEGER NOT NULL, than INTEGER NOT NULL, PRIMARY KEY (file, than))`],
  forAdministrators,
);
/** Each reading of a file: for an import every member could see (`open`) or not; how far it speaks; whether it asked for
 *  every row there is, and the register had a key; when the rows it was to look for were listed; up to which row
 *  (`RowKnown`) it was compared, `~` once to its end; and how many of its rows are `owed`, compared and not kept yet. */
export const PASS = table(
  "pass",
  (t) => [
    sql`CREATE TABLE ${t} (file INTEGER NOT NULL, reading TEXT NOT NULL, data INTEGER NOT NULL, open INTEGER NOT NULL, speaks TEXT NOT NULL, every INTEGER NOT NULL, keyed INTEGER NOT NULL, listed TEXT NOT NULL, upto TEXT NOT NULL, owed INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (file, reading))`,
    sql`CREATE INDEX ${t}_by_reading ON ${t} (reading)`,
  ],
  forAdministrators,
);

// ---- the rows ----

/** Every row held. `known` is `RowKnown`; `came` when it came in; `shown` the text it is shown by; `frozen` that it is
 *  looked for no more; `into` the row that its id names while it has nothing of its own (`RowId`). */
export const ROW = table("row", (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, row TEXT NOT NULL UNIQUE, data INTEGER NOT NULL, known TEXT NOT NULL, came TEXT NOT NULL, standing TEXT NOT NULL, since TEXT, shown INTEGER, frozen INTEGER NOT NULL DEFAULT 0, into_row INTEGER)`,
  sql`CREATE INDEX ${t}_by_known ON ${t} (data, known)`,
  sql`CREATE INDEX ${t}_by_standing ON ${t} (data, standing)`,
  sql`CREATE INDEX ${t}_by_shown ON ${t} (shown)`,
]);
/** One way a row reads, in the one place its cells are kept: the kept file, its line there, and where that line's bytes
 *  lie; the file and line it was read from; the reading, and when; the register as it was described then; and the
 *  digests it is compared by. `entry` and `nth` are what it says of an amendment. */
export const TEXT = table("text", (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, kept INTEGER NOT NULL, line INTEGER NOT NULL, begins INTEGER NOT NULL, bytes INTEGER NOT NULL, file INTEGER NOT NULL, file_line INTEGER NOT NULL, reading TEXT NOT NULL, at TEXT NOT NULL, described INTEGER NOT NULL, stated TEXT NOT NULL, written TEXT NOT NULL, view TEXT NOT NULL, places TEXT NOT NULL, entry TEXT, nth INTEGER, UNIQUE (kept, line))`,
  sql`CREATE INDEX ${t}_by_entry ON ${t} (entry)`,
]);
/** What a file says of a row, where that differs from the file before it in order, or where no reading that every member
 *  may know tells it; and when that was written. A `text` that went with its document is `NULL`. */
export const SAY = table("say", (t) => [
  sql`CREATE TABLE ${t} (row INTEGER NOT NULL, file INTEGER NOT NULL, did TEXT NOT NULL, text INTEGER, at TEXT NOT NULL, PRIMARY KEY (row, file)) WITHOUT ROWID`,
  sql`CREATE INDEX ${t}_by_file ON ${t} (file)`,
  sql`CREATE INDEX ${t}_by_text ON ${t} (text)`,
]);
/** What a later reading told of the address in a cell, since when, and by which view. */
export const FILLED = table("filled", (t) => [
  sql`CREATE TABLE ${t} (text INTEGER NOT NULL, cell INTEGER NOT NULL, address TEXT NOT NULL, since TEXT NOT NULL, view TEXT NOT NULL, PRIMARY KEY (text, cell))`,
]);
/** Whose map tells the areas of a town, and what it rests on, once for each view of the profiles. */
export const AREA = table("area", (t) => [
  sql`CREATE TABLE ${t} (view TEXT NOT NULL, kind TEXT NOT NULL, town TEXT NOT NULL, told TEXT NOT NULL, PRIMARY KEY (view, kind, town))`,
]);
/** A register as it was described when rows of it were read. */
export const DESCRIBED = table("described", (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, register TEXT NOT NULL, name TEXT NOT NULL, source TEXT NOT NULL, address TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_register ON ${t} (register)`,
]);
/** What each reading did to a row, by the text shown before and the one it brought; one that came back among them, by
 *  which alone it is known that the reading changed something. */
export const FOUND = table("found", (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, reading TEXT NOT NULL, did TEXT NOT NULL, row INTEGER NOT NULL, before INTEGER, text INTEGER, UNIQUE (reading, did, row))`,
  sql`CREATE INDEX ${t}_by_row ON ${t} (row)`,
]);
/** The feed of what changed of the rows held, or of a register. */
export const MOVED = table("moved", (t) => [
  sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY AUTOINCREMENT, register TEXT NOT NULL, row TEXT, did TEXT NOT NULL, at TEXT NOT NULL)`,
]);
/** Of each line of that feed that told that a register's file says otherwise from where it came, since its document was
 *  expunged: on what ground, and whose act it was. None of an order or a demand. */
export const ORIGIN_GONE = table(
  "origin_gone",
  (t) => [sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY, ground TEXT NOT NULL, by_actor TEXT NOT NULL)`],
  forAdministrators,
);

// ---- the kept files ----

/** Every file kept, once it was filed: by which reading, and which of its files it is; the file its rows were read from;
 *  its document; where it stands; its columns, and the headings left out as it arrived; how many lines it has, its
 *  headings and the lines of rows removed since among them; and what it brought. `searched` names its index among the
 *  derived files. Both digests are `NULL` once it is expunged. `redacted` is the ground its document went on where a member's own copy stands in its place, until
 *  that is read for the rows it still has. */
export const KEPT_FILE = table(
  "kept_file",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, reading TEXT NOT NULL, file_no INTEGER NOT NULL, register TEXT NOT NULL, part TEXT NOT NULL, file INTEGER, document TEXT UNIQUE, stands TEXT NOT NULL, columns TEXT NOT NULL, left_out TEXT NOT NULL, lines INTEGER NOT NULL, redacted TEXT, sha256 TEXT, searched TEXT, added INTEGER NOT NULL, changed INTEGER NOT NULL, behind INTEGER NOT NULL, passed_over INTEGER NOT NULL, at TEXT NOT NULL, UNIQUE (reading, file_no))`,
    sql`CREATE INDEX ${t}_by_register ON ${t} (register)`,
  ],
  {},
  (t) => [sql`CREATE INDEX ${t}_by_file ON ${t} (file)`],
);
/** A file that a reading was to keep and of which every row had been removed: none was made. For administrators alone,
 *  since it would tell of a hidden project's reading. */
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
export const KEPT_NONE = table(
  "kept_none",
  (t) => [
    sql`CREATE TABLE ${t} (reading TEXT NOT NULL, file_no INTEGER NOT NULL, passed_over INTEGER NOT NULL, PRIMARY KEY (reading, file_no))`,
  ],
  forAdministrators,
);
/** Who keeps a file at this moment, from before its first row is put by: the claim, its mark, and since when. A run that was stopped leaves it, and by it what that put
 *  by is found. */
export const KEEPING = table(
  "keeping",
  (t) => [
    sql`CREATE TABLE ${t} (reading TEXT NOT NULL, file_no INTEGER NOT NULL, claim TEXT NOT NULL, mark TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (reading, file_no))`,
  ],
  never,
);
/** A file still being kept: what is to be filed, and under which digest its bytes are put by. */
export const MEANT = table(
  "meant",
  (t) => [
    sql`CREATE TABLE ${t} (reading TEXT NOT NULL, file_no INTEGER NOT NULL, register TEXT NOT NULL, part TEXT NOT NULL, file INTEGER NOT NULL, keep TEXT NOT NULL, columns TEXT NOT NULL, sha256 TEXT NOT NULL UNIQUE, by_actor TEXT NOT NULL, passed_over INTEGER NOT NULL, at TEXT NOT NULL, PRIMARY KEY (reading, file_no))`,
  ],
  never,
);
/** The rows of such a file, put by. */
export const PUT_BY = table(
  "put_by",
  (t) => [
    sql`CREATE TABLE ${t} (reading TEXT NOT NULL, file_no INTEGER NOT NULL, line INTEGER NOT NULL, keep TEXT NOT NULL, PRIMARY KEY (reading, file_no, line)) WITHOUT ROWID`,
  ],
  never,
);
/** Derived files named by nothing any more, or not yet, to be deleted from an instant on, empty for at once: one is
 *  written here before its bytes are put by, and taken out as something names it. */
export const LET_GO = table(
  "let_go",
  (t) => [sql`CREATE TABLE ${t} (sha256 TEXT PRIMARY KEY, at TEXT NOT NULL)`],
  never,
);

// ---- what may not come in again ----

/** The random number that a register's marks are keyed by, those of rows and of files. */
export const BAR_KEY = table(
  "bar_key",
  (t) => [sql`CREATE TABLE ${t} (register TEXT PRIMARY KEY, secret TEXT NOT NULL)`],
  forAdministrators,
);
/** The marks of rows that may not come in again, each by its key in a part or by its cells in the register. */
export const BAR = table(
  "bar",
  (t) => [
    sql`CREATE TABLE ${t} (bar TEXT PRIMARY KEY, register TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_register ON ${t} (register)`,
  ],
  forAdministrators,
);
/** Every key (`key`) and every set of columns (`columns`) that rows of a register were known and kept by, since a mark
 *  holds by those its row had. */
export const KNOWN_BY = table("known_by", (t) => [
  sql`CREATE TABLE ${t} (register TEXT NOT NULL, kind TEXT NOT NULL, by_these TEXT NOT NULL, PRIMARY KEY (register, kind, by_these))`,
]);
/** What is left of a row removed: the ground, by whom and when; the places it stood at, each a kept file and a line, and
 *  the files it was read from; `ended`, `NULL` while a file still has to give way; and how far the count of removals had
 *  come (`fed`), by which `UNDER_HOLD` goes on in a copy put back, and which tells of no hold since every step of every
 *  removal counts. `into_row` is the row that the id named, where it named another. `giving` names the kept file's
 *  document that gives way for it, from that being written until the document goes in the same commit. */
export const REMOVED = table(
  "removed",
  (t) => [
    sql`CREATE TABLE ${t} (row TEXT PRIMARY KEY, register TEXT NOT NULL, ground TEXT NOT NULL, reason TEXT, by_actor TEXT NOT NULL, at TEXT NOT NULL, ended TEXT, places TEXT NOT NULL, files TEXT NOT NULL, fed INTEGER NOT NULL, into_row TEXT, giving TEXT)`,
  ],
  forAdministrators,
);
/** The lines of kept files whose cells a member's own copy, which stands there now, has no more: on what ground its
 *  original went, and when. */
export const EMPTIED = table(
  "emptied",
  (t) => [
    sql`CREATE TABLE ${t} (kept INTEGER NOT NULL, line INTEGER NOT NULL, ground TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (kept, line)) WITHOUT ROWID`,
  ],
  forAdministrators,
);
/** The rows removed while a litigation hold covered them, or couldn't be asked, one for each kept file. */
export const UNDER_HOLD = table(
  "under_hold",
  (t) => [
    sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY, row TEXT NOT NULL, over TEXT NOT NULL, ground TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, hold TEXT NOT NULL)`,
  ],
  never,
);

// ---- a register, as it is held ----

/** The documents that files were read from whose address was cut back, as the feed has told it. */
export const CUT_TOLD = table(
  "cut_told",
  (t) => [sql`CREATE TABLE ${t} (document TEXT PRIMARY KEY)`],
  forAdministrators,
);

/** When what is held of a register last changed, and what was last told of it and of its limit. */
export const HELD = table("held", (t) => [
  sql`CREATE TABLE ${t} (register TEXT PRIMARY KEY, changed TEXT, described TEXT, use_limit TEXT)`,
]);
/** How big a part proved, by the reading that read it whole: of one that changed what is held; and, for administrators
 *  alone, of any other, which is told to nobody but who sees that reading. */
// canon:m3nb22 — A count is a disclosure
const proved = (t: Creating): readonly Statement[] => [
  sql`CREATE TABLE ${t} (register TEXT NOT NULL, part TEXT NOT NULL, reading TEXT NOT NULL, bytes INTEGER NOT NULL, rows INTEGER NOT NULL, at TEXT NOT NULL, PRIMARY KEY (register, part, reading))`,
];
export const PROVED = table("proved", proved);
export const PROVED_ALONE = table("proved_alone", proved, forAdministrators);
/** Rows of a part that are being moved, in parts: to where files now stand, to be known by another key, or to be marked
 *  since a document they stood in was expunged; or files given again are to say what they said (`Job` of `moving.ts`).
 *  One of each kind at most. `upto` is the last row that was moved. */
export const JOB = table("job", (t) => [
  sql`CREATE TABLE ${t} (register TEXT NOT NULL, part TEXT NOT NULL, kind TEXT NOT NULL, job TEXT NOT NULL, upto TEXT NOT NULL, PRIMARY KEY (register, part, kind))`,
]);
/** One mark for each part, moved by every write of its rows, files, marks and description. */
export const MARK = table(
  "mark",
  (t) => [
    sql`CREATE TABLE ${t} (register TEXT NOT NULL, part TEXT NOT NULL, mark INTEGER NOT NULL, PRIMARY KEY (register, part))`,
  ],
  never,
);
/** The secret that positions are sealed under. It never leaves the team. */
export const KEPT = table("kept", (t) => [sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value TEXT NOT NULL)`], never);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  DATA,
  DATA_ALONE,
  FILE,
  FILE_ALONE,
  CARRIER,
  SETTLED,
  PLACED,
  LESSER,
  PASS,
  ROW,
  TEXT,
  SAY,
  FILLED,
  AREA,
  DESCRIBED,
  FOUND,
  MOVED,
  ORIGIN_GONE,
  KEPT_FILE,
  KEPT_NONE,
  KEEPING,
  MEANT,
  PUT_BY,
  LET_GO,
  BAR_KEY,
  BAR,
  KNOWN_BY,
  REMOVED,
  EMPTIED,
  UNDER_HOLD,
  CUT_TOLD,
  HELD,
  PROVED,
  PROVED_ALONE,
  JOB,
  MARK,
  KEPT,
]);
