// Find's tables, in the corpus. The index is made from the documents' text, capture's facts and the record, and a
// selection ends within minutes: none of them is ever exported. Every row about a document or a bundle names it, so a
// purge of it takes them all.
import {
  type ColumnName,
  declareTable,
  type ExportClass,
  type Migration,
  sql,
  type TableDeclaration,
} from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";

type Kept = {
  readonly key: readonly string[];
  /** The column that names the document or bundle a row is about; `null` for a table of none, which no purge clears. */
  readonly of: string | null;
  readonly derivedFrom?: readonly string[];
};

const NEVER: ExportClass = "never";

// canon:h6t7f0 — Every change to a package's tables ships with its migration
// canon:4nrjbb — Every piece of data is marked authoritative or derived
const table = (name: string, kept: Kept, statements: Migration["statements"]): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "mutable",
      key: kept.key,
      purge: kept.of === null ? "exempt" : "clear",
      exportClass: NEVER,
      derivedFrom: kept.derivedFrom ?? [],
      bundleColumn: kept.of as ColumnName | null,
      migrations: [{ step: 1, statements }],
    }),
    `the table ${name}`,
  );

const CAPTURE = "@civicsmith/intake-capture";
const ACQUISITION = "@civicsmith/intake-acquisition";
const TEXT = "@civicsmith/intake-text";
const PROVENANCE = "@civicsmith/kernel-provenance";
const RECORD = "@civicsmith/kernel-record";

/** Each document the index holds something of: `limited`, the projects it is limited to, `NULL` where it is open, and
 *  `judged`, whether that is known, without which nobody finds it; what is said of it (`told`, whether that was taken
 *  in): its name, address, host, issuing body (`NULL` where it is not determined), state, whether it is set aside, when
 *  it entered and last changed, its name and issuing body as they are ordered by; the reading whose text is searched;
 *  `owes`, whether its units are to be held against what `intake/text` holds (1) or all taken from it anew (2), with how
 *  far that came (`brought`, `NULL` before it begins) and the number of that going through (`pass`); and which making
 *  of the index the row is of. */
// canon:pksm4g — Anything that gathers across scopes is a read model fed by the change feed, never a join
export const DOCUMENT = table(
  "document",
  { key: ["document"], of: "document", derivedFrom: [CAPTURE, PROVENANCE, RECORD] },
  (t) => [
    sql`CREATE TABLE ${t} (document_no INTEGER PRIMARY KEY AUTOINCREMENT, document TEXT NOT NULL UNIQUE, judged INTEGER NOT NULL DEFAULT 0, limited TEXT, told INTEGER NOT NULL DEFAULT 0, name TEXT, address TEXT, site TEXT, authority TEXT, state TEXT, set_aside INTEGER NOT NULL DEFAULT 0, entered TEXT, changed TEXT, name_order TEXT, authority_order TEXT, reading TEXT, owes INTEGER NOT NULL DEFAULT 0, brought TEXT, pass INTEGER NOT NULL DEFAULT 0, made INTEGER NOT NULL DEFAULT 0)`,
    sql`CREATE INDEX ${t}_by_changed ON ${t} (changed DESC, document)`,
    sql`CREATE INDEX ${t}_by_entered ON ${t} (entered DESC, document)`,
    sql`CREATE INDEX ${t}_by_owes ON ${t} (document) WHERE owes > 0`,
  ],
);

/** The words of each document's name, address and issuing body, each as `indexed` writes them. */
// canon:421g38 — A source's address and authority are searchable
// canon:sp4px8 — The text index is kept inside the protected store
export const DOCUMENT_WORDS = table(
  "document_words",
  { key: ["document"], of: "document", derivedFrom: [CAPTURE, PROVENANCE] },
  (t) => [
    sql`CREATE VIRTUAL TABLE ${t} USING fts5(name, address, authority, document UNINDEXED, tokenize = 'ascii')`,
    sql`INSERT INTO ${t} (${t}, rank) VALUES ('secure-delete', 1)`,
  ],
);

/** The units of documents' text: which reading each is of, its number, what kind of part it is, whether it is the
 *  file's envelope, hidden, or read by a machine, how many of its words stand before it and not in it (`lead`), and the
 *  going through of its document's text in which it was last written. `intake/text` gives the units, and a copy put back
 *  has them whole once `intake/acquisition` has ended the readings it left open: so they are made from both. */
// canon:t4242x — Extracted text is indexed as one unit per addressable part, whose address is an extent
// canon:bjba2f — The index holds the text of the capture's current chain only
export const UNIT = table(
  "unit",
  { key: ["document", "unit"], of: "document", derivedFrom: [ACQUISITION, TEXT] },
  (t) => [
    sql`CREATE TABLE ${t} (unit_no INTEGER PRIMARY KEY AUTOINCREMENT, document TEXT NOT NULL, unit INTEGER NOT NULL, reading TEXT NOT NULL, kind TEXT NOT NULL, envelope INTEGER NOT NULL, hidden INTEGER NOT NULL, machine INTEGER NOT NULL, lead INTEGER NOT NULL, pass INTEGER NOT NULL, UNIQUE (document, unit))`,
  ],
);

/** The words of each unit, as `indexed` writes them, under the unit's own number. */
// canon:cn8n77 — The text index
// canon:sp4px8 — The text index is kept inside the protected store
export const UNIT_WORDS = table(
  "unit_words",
  { key: ["document", "unit"], of: "document", derivedFrom: [ACQUISITION, TEXT] },
  (t) => [
    sql`CREATE VIRTUAL TABLE ${t} USING fts5(words, document UNINDEXED, unit UNINDEXED, tokenize = 'ascii')`,
    // Without this a word removed would stand in the index's own tables until it next merged them.
    sql`INSERT INTO ${t} (${t}, rank) VALUES ('secure-delete', 1)`,
  ],
);

/** Each item of the team's: where it is held (`place`, a scope, or its project's id), what the record says of it, and
 *  what its owner says a search may know of it. `documents` holds the documents its edges name. Of one whose text is
 *  more than a row takes (`whole` 0), the title, the parts, whom it is about and its words are not here: it is read
 *  from the record, and `held` has the beginnings of its values alone, by which items are ordered. */
// canon:pksm4g — Anything that gathers across scopes is a read model fed by the change feed, never a join
// canon:r8sy7g — The team's notes and what the documents say are searched by two arms, labeled apart
export const ITEM = table("item", { key: ["item"], of: "item", derivedFrom: [RECORD] }, (t) => [
  sql`CREATE TABLE ${t} (item_no INTEGER PRIMARY KEY AUTOINCREMENT, item TEXT NOT NULL UNIQUE, place TEXT NOT NULL, project TEXT, limited TEXT, type TEXT NOT NULL, state TEXT NOT NULL, title TEXT, title_order TEXT, changed TEXT NOT NULL, awaits INTEGER NOT NULL, documents TEXT NOT NULL, about TEXT NOT NULL, held TEXT NOT NULL, parts TEXT NOT NULL, whole INTEGER NOT NULL, made INTEGER NOT NULL)`,
  sql`CREATE INDEX ${t}_by_changed ON ${t} (changed DESC, item)`,
  sql`CREATE INDEX ${t}_by_place ON ${t} (place)`,
]);

export const ITEM_WORDS = table("item_words", { key: ["item"], of: "item", derivedFrom: [RECORD] }, (t) => [
  sql`CREATE VIRTUAL TABLE ${t} USING fts5(words, item UNINDEXED, tokenize = 'ascii')`,
  sql`INSERT INTO ${t} (${t}, rank) VALUES ('secure-delete', 1)`,
]);

/** How far each place was taken in: a scope or a project of the record's, or a feed of another package's; the form of
 *  the index it was taken in by; and, while the index is made again, which making that is and how far that came. */
// canon:18rb1g — The marker that says a piece of work is complete is written last
export const PLACE = table("place", { key: ["place"], of: null }, (t) => [
  sql`CREATE TABLE ${t} (place TEXT PRIMARY KEY, position TEXT, form INTEGER NOT NULL, made INTEGER NOT NULL DEFAULT 1, again INTEGER NOT NULL DEFAULT 0, again_at TEXT) WITHOUT ROWID`,
]);

/** The secret under which positions and what was picked are written, so that neither tells anything. */
export const SECRET = table("secret", { key: ["one"], of: null }, (t) => [
  sql`CREATE TABLE ${t} (one INTEGER PRIMARY KEY, secret TEXT NOT NULL)`,
]);

/** Each selection: who holds it, the search it was made of with its lane (`NULL` for things named), when it was made,
 *  until when it is held and when it was last read, and how many things it was made with. */
// canon:22rztf — A selection is a lease whose term is published when it is made
export const SELECTION = table("selection", { key: ["selection"], of: null }, (t) => [
  sql`CREATE TABLE ${t} (selection_no INTEGER PRIMARY KEY AUTOINCREMENT, selection TEXT NOT NULL UNIQUE, holder TEXT NOT NULL, ask TEXT, lane TEXT, made INTEGER NOT NULL, until INTEGER NOT NULL, read_at INTEGER NOT NULL, picked INTEGER NOT NULL)`,
  sql`CREATE INDEX ${t}_by_holder ON ${t} (holder, selection_no)`,
  sql`CREATE INDEX ${t}_by_until ON ${t} (until)`,
]);

/** The things of each selection in the order they were picked: `thing` the id, or the document a passage is of with its
 *  place; the key a search gives it; and `stamp`, by which it is told whether it changed. */
export const PICKED = table("picked", { key: ["selection", "n"], of: "thing" }, (t) => [
  sql`CREATE TABLE ${t} (selection TEXT NOT NULL, n INTEGER NOT NULL, thing TEXT NOT NULL, place TEXT, match TEXT NOT NULL, stamp TEXT, PRIMARY KEY (selection, n)) WITHOUT ROWID`,
  sql`CREATE INDEX ${t}_by_thing ON ${t} (thing)`,
]);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  DOCUMENT,
  DOCUMENT_WORDS,
  UNIT,
  UNIT_WORDS,
  ITEM,
  ITEM_WORDS,
  PLACE,
  SECRET,
  SELECTION,
  PICKED,
]);
