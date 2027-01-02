// The tables of datasets in the meaning scope, under no project. Every row is team data a whole-store purge clears. A
// record keeps the document whose sight it follows, or the records it rests on, so each read applies the call's sight; a
// record is never changed in place but by how far an ingest has come, and a visit is never changed at all.
import { declareExpungedTables } from "@civicsmith/kernel-passages";
import { declareTable, type ExportClass, type Migration, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";

const table = (
  name: string,
  mode: "mutable" | "append-only",
  key: readonly string[],
  statements: Migration["statements"],
  further: readonly Migration[] = [],
  bundleColumn: string | null = null,
  exportClass: ExportClass = "exported",
) =>
  must(
    declareTable({
      name,
      mode,
      key,
      purge: "clear",
      exportClass,
      bundleColumn,
      migrations: [{ step: 1, statements }, ...further],
    }),
    `the table ${name}`,
  );

/** The step by which a row gains the document its declaration of a table was read from, with which it goes. One held
 *  before has none, since no row here is changed in place, and is found by its declaration. */
const READ_IN: readonly Migration[] = [
  {
    step: 2,
    statements: (t) => [
      sql`ALTER TABLE ${t} ADD COLUMN document TEXT`,
      sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
    ],
  },
];

/** Every declaration of a table, numbered in the order declared: its key; the capture and extent it was read from
 *  (a sheet's place in it where something is left out of the sheet's name), the document whose sight it follows (`null`
 *  for a frozen table of acts, which follows its events) and the capture's grade (as JSON); its columns, declared header, row and byte counts and undetermined cells (as JSON); its vintage's
 *  key and vintage (as JSON); its focus; who declared it and when; and what was left out of its cells (as JSON; `null`
 *  for a frozen table of acts, and for one declared before step 2); and, of a frozen table of acts, what it was asked
 *  for with what is told beside its rows (`FrozenOf`, as JSON; `null` for any other, and for one frozen before step 4).
 *  What a frozen table of acts is seen by, and where its quotations stand, is in `HELD_LIST`. One key may be declared more than once, from captures of the same bytes, so a table is seen through any
 *  declaration the call may see; its rows are held once. Which declaration supersedes which is read from their vintages
 *  and the dates their documents state, or a member said, under the call's sight, never stored: one the call may not see
 *  supersedes nothing for it, and a date may be drawn or marked stale later. The order declared says it only of two
 *  readings of one place in one capture. Of one whose document is expunged the capture and the columns are empty, and
 *  what else was read there is gone. `stand_in` is what whoever keeps something said of the table names it by
 *  (`stand-in.ts`), the same in each declaration, and stands in the key's place too once the table is expunged. */
// canon:kv0cy9 — Table, in analysis
// canon:w57fr8 — A table is held as canonical bytes with its schema and declared header, identified by their fingerprint
export const DATA_TABLE = table(
  "data_table",
  "mutable",
  [],
  (t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, key TEXT NOT NULL, capture TEXT NOT NULL, extent TEXT NOT NULL, document TEXT, grade TEXT NOT NULL, columns TEXT NOT NULL, header TEXT NOT NULL, rows INTEGER NOT NULL, bytes INTEGER NOT NULL, undetermined_count INTEGER NOT NULL, undetermined TEXT NOT NULL, vintage_key TEXT, vintage TEXT, focus TEXT, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_vintage ON ${t} (vintage_key, seq)`,
    sql`CREATE INDEX ${t}_by_key ON ${t} (key, seq)`,
  ],
  [
    { step: 2, statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN left_out TEXT`] },
    {
      step: 3,
      statements: (t) => [
        sql`ALTER TABLE ${t} ADD COLUMN stand_in TEXT`,
        sql`CREATE INDEX ${t}_by_stand_in ON ${t} (stand_in, seq)`,
      ],
    },
    { step: 4, statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN frozen TEXT`] },
    // By which the tables read from a document's file are found, each time a letter with it is looked at (`headingsOf`).
    // canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
    {
      step: 5,
      statements: (t) => [
        sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
        sql`CREATE INDEX ${t}_by_capture ON ${t} (capture)`,
      ],
    },
  ],
);

/** The secret that stand-ins, and the keys of bindings and ingests, are digests under. No answer, log or refusal tells
 *  it, and it leaves in no copy of the team's: each of these is kept as made, so a copy put back needs none of them made
 *  again, and draws a secret of its own. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
export const STAND_IN_KEY = table(
  "stand_in_key",
  "mutable",
  [],
  (t) => [sql`CREATE TABLE ${t} (one INTEGER PRIMARY KEY CHECK (one = 1), secret TEXT NOT NULL)`],
  [],
  null,
  "never",
);

/** Of each declaration read in a letter's file that gave way, or in a document that is gone, a mark of the key that its
 *  vintage had, by which whoever asks for the editions of that key is told that one went: a digest under a secret
 *  (`MARK_KEY`), since the key was read of the document. It is left as the declaration's own key is taken, stays, and
 *  tells of no table and no day. It leaves for administrators alone, in the team's own copy, since beside the secret it
 *  tells whoever has a key whether the team had held an edition of it. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
export const EDITION_MARK = table(
  "edition_mark",
  "mutable",
  [],
  (t) => [
    sql`CREATE TABLE ${t} (declaration INTEGER PRIMARY KEY, mark TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_mark ON ${t} (mark)`,
  ],
  [],
  null,
  "administrators_only",
);

/** The secret that those marks are keyed by, drawn at the first of them, never as datasets starts. It goes wherever they
 *  go, in the team's own copy, or they would tell nothing there, and so it isn't that of the stand-ins, which goes
 *  nowhere; and no read, no log and no refusal gives it. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
export const MARK_KEY = table(
  "mark_key",
  "mutable",
  [],
  (t) => [sql`CREATE TABLE ${t} (one INTEGER PRIMARY KEY CHECK (one = 1), secret TEXT NOT NULL)`],
  [],
  null,
  "administrators_only",
);

/** Every row of every table in canonical form: its table, its order in the table, the row number its sheet gave it,
 *  its cells (as JSON, `null` for an empty or undetermined cell), and the number of the declaration that wrote it, by
 *  which it is expunged, so that no tombstone holds a digest of the cells (`null` for a row held before step 2, which is
 *  numbered before any is expunged). */
// canon:cf3tg4 — An empty cell keeps its column, and each row keeps the row number its sheet gave it
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const TABLE_ROW = table(
  "table_row",
  "append-only",
  ["data_table", "seq", "declaration"],
  (t) => [
    sql`CREATE TABLE ${t} (data_table TEXT NOT NULL, seq INTEGER NOT NULL, row INTEGER NOT NULL, cells TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_row ON ${t} (data_table, row)`,
  ],
  [
    {
      step: 2,
      statements: (t) => [
        sql`ALTER TABLE ${t} ADD COLUMN declaration INTEGER`,
        sql`CREATE INDEX ${t}_by_declaration ON ${t} (declaration)`,
      ],
    },
  ],
);

/** The entities a roster's row names, by its roles (as JSON), as one declaration of the table resolved them on its own
 *  vintage's first day: another declaration of the same bytes holds its own, so neither tells of the other. */
// canon:6sesx5 — A payroll or staff roster stays a captured table, never copied into lines
// canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
export const ROSTER_MATCH = table("roster_match", "append-only", ["declaration", "seq"], (t) => [
  sql`CREATE TABLE ${t} (declaration INTEGER NOT NULL, seq INTEGER NOT NULL, resolved TEXT NOT NULL)`,
]);

/** Everything said of the data of one declaration of a table (as JSON), numbered in the order said, with who said it and
 *  when: its standing with its passage, its natural resolution, the date of its source (`null` in each for one taken
 *  back); and, by its own name, the resolution read from its cells as it was declared. The last of each part counts,
 *  and of a standing the last whose passage's document the call may see. Of one that told what an expunged document says
 *  only the codes are left, and a member's own reason. */
// canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
// canon:afjdth — Each dataset starts with its natural resolution, that of the data in the captured document
export const TABLE_SAID = table("table_said", "append-only", ["declaration", "seq"], (t) => [
  sql`CREATE TABLE ${t} (declaration INTEGER NOT NULL, seq INTEGER NOT NULL, part TEXT NOT NULL, said TEXT NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
]);

/** Every adoption of a money binding: the binding's key, the table's declaration it was adopted over, whose sight it
 *  follows, its table, its roles (as JSON) and the reason, who adopted it and when, and that declaration's document. One
 *  key may be adopted over several declarations of the same bytes, each answered only to who may see its own. The roles
 *  name columns, so they are empty once that document is expunged, and the table is then named by its stand-in once it is
 *  expunged itself. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:883tks — Money facts are written from a table only at a member's request, from adopted column roles, for rows whose payer and payee resolve
export const MONEY_BINDING = table(
  "money_binding",
  "append-only",
  ["key", "declaration"],
  (t) => [
    sql`CREATE TABLE ${t} (key TEXT NOT NULL, declaration INTEGER NOT NULL, data_table TEXT NOT NULL, roles TEXT NOT NULL, reason TEXT NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
  ],
  READ_IN,
  "document",
);

/** Every member's request to write money facts from a table: its key, binding, the table's declarations the binding was
 *  adopted over (`adopted`) and the facts are written from (`declaration`), both of which a caller must see,
 *  whether every row was asked for and the reason, or else the rows, which are in `HELD_LIST`; who asked and when; how
 *  far the consumer has come through the rows (`next`, an index into them) out of how many; and whether every row has
 *  been tried. */
// canon:r4txre — Rows that could not be written are listed with their reasons, and taking every row needs a stated reason
export const INGEST = table("ingest", "mutable", [], (t) => [
  sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, key TEXT NOT NULL UNIQUE, binding TEXT NOT NULL, adopted INTEGER NOT NULL, declaration INTEGER NOT NULL, every INTEGER NOT NULL, reason TEXT, author TEXT NOT NULL, made_at TEXT NOT NULL, next INTEGER NOT NULL, total INTEGER NOT NULL, done INTEGER NOT NULL)`,
  sql`CREATE INDEX ${t}_pending ON ${t} (done, seq)`,
]);

/** Every row's outcome of an ingest as money answered it (as JSON), in the order tried, with the document its facts were
 *  written from; every outcome is kept for as long as that is. */
// canon:t9qem8 — Money facts written from a table are attributed to the machine, and no row is written twice
export const INGEST_OUTCOME = table(
  "ingest_outcome",
  "append-only",
  ["ingest", "seq"],
  (t) => [sql`CREATE TABLE ${t} (ingest TEXT NOT NULL, seq INTEGER NOT NULL, outcome TEXT NOT NULL)`],
  READ_IN,
  "document",
);

/** Every freezing of a set, numbered in the order made: its key, the saved query in words, how many ids it
 *  has, which are in `HELD_LIST`, its focus, who froze it and when. The same ids frozen again with other words or
 *  another focus are a freezing of their own under the same key. */
// canon:hrrzmc — Frozen set
export const FROZEN_SET = table("frozen_set", "mutable", [], (t) => [
  sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, key TEXT NOT NULL, query TEXT NOT NULL, size INTEGER NOT NULL, focus TEXT, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_key ON ${t} (key, seq)`,
]);

/** Every recorded draw: its key, the set or table it was drawn from, the hash and size of the names drawn from, the
 *  seed, how many, the method, the question, its focus, who drew it and when. What was drawn is in `HELD_LIST`. Of one
 *  drawn from a table that is expunged the hash is empty, the size 0, and what was drawn is gone; the table is named by
 *  its stand-in. */
// canon:prp5rz — Draw
export const DRAW = table("draw", "append-only", ["key"], (t) => [
  sql`CREATE TABLE ${t} (key TEXT NOT NULL, frame TEXT NOT NULL, frame_hash TEXT NOT NULL, frame_size INTEGER NOT NULL, seed TEXT NOT NULL, n INTEGER NOT NULL, method TEXT NOT NULL, question TEXT, focus TEXT, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_frame ON ${t} (frame)`,
]);

/** Every visit, never changed or removed: the draw, the item (of a declared table's rows its number alone, so that no
 *  visit holds the table's key), the testimony, the finding, the exhibits (as JSON), when
 *  observed (as JSON), the visitor and when it was recorded, numbered in the order recorded. */
// canon:pygct7 — A visit is a member's own firsthand testimony about one drawn item, and is never changed or removed
export const VISIT = table("visit", "append-only", ["draw", "seq"], (t) => [
  sql`CREATE TABLE ${t} (draw TEXT NOT NULL, seq INTEGER NOT NULL, item TEXT NOT NULL, testimony TEXT NOT NULL, finding TEXT NOT NULL, exhibits TEXT NOT NULL, observed_at TEXT, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
]);

/** The lists that may be too long for one value of a row, each in runs: the list's name (`lists.ts` says of what),
 *  where in the list the run begins, how many it has, and those (as JSON). */
export const HELD_LIST = table("held_list", "append-only", ["list", "first"], (t) => [
  sql`CREATE TABLE ${t} (list TEXT NOT NULL, first INTEGER NOT NULL, count INTEGER NOT NULL, items TEXT NOT NULL)`,
]);

/** How far datasets has read the record's feed of what is expunged, and each expunged document, and each file of one that
 *  gave way, that it holds something of. */
export const EXPUNGED = declareExpungedTables();

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  DATA_TABLE,
  STAND_IN_KEY,
  EDITION_MARK,
  MARK_KEY,
  TABLE_ROW,
  ROSTER_MATCH,
  TABLE_SAID,
  MONEY_BINDING,
  INGEST,
  INGEST_OUTCOME,
  FROZEN_SET,
  DRAW,
  VISIT,
  HELD_LIST,
  EXPUNGED.read,
  EXPUNGED.gone,
  EXPUNGED.gaveWay,
  EXPUNGED.notes,
]);
