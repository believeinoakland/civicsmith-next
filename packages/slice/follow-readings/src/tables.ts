// The tables. No statement applies a call's sight, so every read does. A row under something followed has that id as its
// bundle; one that holds what a document said has that document, and goes with it. None holds a word of a captured
// document: words are read from the document as they are asked for.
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
      exportClass: "exported",
      bundleColumn: null,
      // A change to a merged table is a step more, never another first step.
      migrations: [{ step: 1, statements: create }],
      ...more,
    }),
    `the table ${name}`,
  );

/** When each thing followed is next read. `next` is its next turn, `until` the first instant after its last day, and
 *  `place` its place in the order of a list: `next` where that comes before `until`, else null. `unread_by` and
 *  `unread_since` are the member behind it, and since when they were, at the time their browser was found never read,
 *  and `unread_again` when that is asked again. `passed` is the turns not taken before a move that gave another turn, as
 *  JSON, until the next reading tells them. What stands and whose it is isn't kept: the slot is asked. */
export const TURN = table(
  "turn",
  (t) => [
    sql`CREATE TABLE ${t} (followed TEXT PRIMARY KEY, kind TEXT NOT NULL, next TEXT, until TEXT, place TEXT, unread_by TEXT, unread_since TEXT, unread_again TEXT, passed TEXT)`,
    sql`CREATE INDEX ${t}_by_place ON ${t} (kind, place, followed)`,
    sql`CREATE INDEX ${t}_by_id ON ${t} (kind, followed)`,
  ],
  { key: ["followed"], bundleColumn: "followed", derivedFrom: ["reading"] },
);

/** Why a turn that came was not taken, each reason once until the next reading, whose beginning tells them. `turn` is the
 *  last of the turns that came at which it was found, the first being 1. */
export const MISSED = table(
  "missed",
  (t) => [
    sql`CREATE TABLE ${t} (followed TEXT NOT NULL, why TEXT NOT NULL, turn INTEGER NOT NULL, PRIMARY KEY (followed, why))`,
  ],
  { bundleColumn: "followed", exportClass: "never" },
);

/** The addresses of each thing followed, as they are written, with the form they are compared in. A look points into it.
 *  `role`: `named` by what is followed, a body's lists among them; a `record` of a body, which its lists gave; or
 *  `left`, named no longer. `next` is the row of the page that goes on with a list, where the last one read was full;
 *  `again` says that what it states is handed on again at the next whole reading, and what it lists read again at its next
 *  look, though it says nothing new. */
export const ADDRESS = table(
  "address",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, followed TEXT NOT NULL, address TEXT NOT NULL, form TEXT NOT NULL, role TEXT NOT NULL, next INTEGER, again INTEGER NOT NULL DEFAULT 0, UNIQUE (followed, address))`,
    sql`CREATE INDEX ${t}_by_form ON ${t} (form, followed)`,
    sql`CREATE INDEX ${t}_of ON ${t} (followed, form)`,
  ],
  { key: ["n"], bundleColumn: "followed" },
);

/** One reading. `taken` is where it stands among the others: when it began, or when a copy that was given was taken.
 *  `state` is of `READING_STATES`. Its figures are of its looks, and none is kept here, nor how far a body's has come,
 *  which `record` tells. */
export const READING = table(
  "reading",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, reading TEXT NOT NULL UNIQUE, followed TEXT NOT NULL, began TEXT NOT NULL, taken TEXT NOT NULL, by_actor TEXT NOT NULL, because TEXT NOT NULL, state TEXT NOT NULL, settled TEXT, whole INTEGER NOT NULL DEFAULT 0)`,
    sql`CREATE INDEX ${t}_of ON ${t} (followed, taken, n)`,
    sql`CREATE INDEX ${t}_open ON ${t} (state, taken, n) WHERE settled IS NULL`,
  ],
  { key: ["reading"], bundleColumn: "followed" },
);

/** One look. `address` is its row in `address`. `state` is of `LOOK_STATES`; `request` the capture asked for that it
 *  waits on, or `LOST`; `found` what it found, as JSON, with its code beside it in `came`, or why it could not tell;
 *  `told` the text of a policy that it told of the version it met; `rows` what the rows show, or why not, and `handed`
 *  what was handed on of the document it brought, each as JSON, or `due` while that is still to be done; `stale` whether
 *  a version from before it was judged after it was, so that it is judged again. What waits to be judged is found by
 *  `state`, what may be judged again, once its file is released, by `came`, and what is to be handed on by `handed`: none
 *  is kept in a table of its own. */
export const LOOK = table(
  "look",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, reading TEXT NOT NULL, followed TEXT NOT NULL, address INTEGER NOT NULL, at TEXT NOT NULL, by_actor TEXT NOT NULL, because TEXT NOT NULL, state TEXT NOT NULL, request TEXT, route TEXT, moved_to TEXT, found TEXT NOT NULL, came TEXT NOT NULL, before TEXT, document TEXT, is_new INTEGER NOT NULL DEFAULT 0, wrote TEXT, told TEXT, rows TEXT, handed TEXT, stale INTEGER NOT NULL DEFAULT 0)`,
    sql`CREATE INDEX ${t}_of ON ${t} (followed, at, n)`,
    sql`CREATE INDEX ${t}_in ON ${t} (reading, n)`,
    sql`CREATE INDEX ${t}_at ON ${t} (address, at, n)`,
    sql`CREATE INDEX ${t}_served ON ${t} (followed, address, at) WHERE came IN ('first', 'changed')`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
    sql`CREATE INDEX ${t}_by_before ON ${t} (before)`,
    sql`CREATE INDEX ${t}_by_request ON ${t} (request) WHERE request IS NOT NULL`,
    sql`CREATE INDEX ${t}_open ON ${t} (followed, at, n) WHERE state <> 'judged' OR came = 'held_from_use' OR handed = 'due' OR stale = 1`,
  ],
  { key: ["n"], bundleColumn: "followed" },
);

/** The feed of settled readings: of what, which reading, and when. `look` is the one look a later entry tells of, whose
 *  file was released after its reading settled, else null; `rows` what a reading of a stated interest found, as JSON. */
export const SETTLED = table(
  "settled",
  (t) => [
    sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY AUTOINCREMENT, of TEXT NOT NULL, reading TEXT NOT NULL, look INTEGER, at TEXT NOT NULL, rows TEXT)`,
    sql`CREATE INDEX ${t}_of ON ${t} (of, position)`,
    sql`CREATE INDEX ${t}_in ON ${t} (reading, position)`,
  ],
  { key: ["position"], bundleColumn: "of" },
);

/** What a portal lists: each address once for each listing page, with the listing that last linked to it and the entry's
 *  place there, where its words are read. `listing` is the page's row in `address`; `gone` is when a look at the page
 *  first found it listed no longer. */
export const PORTAL = table(
  "portal",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, followed TEXT NOT NULL, listing INTEGER NOT NULL, address TEXT NOT NULL, form TEXT NOT NULL, document TEXT NOT NULL, place INTEGER NOT NULL, listed INTEGER NOT NULL, since TEXT NOT NULL, gone TEXT, UNIQUE (followed, listing, form))`,
  ],
  { key: ["n"], bundleColumn: "document" },
);

/** The records that a body's lists give, each with an address of its own to read: a meeting's items (`event`), an item's
 *  votes (`event_item`) and a matter's own record (`matter`). `list` is the form of the list it stands in, `key` its
 *  number there, `said` the digest of what the list says of it, and `day` its meeting's; `address` is the row of the
 *  address it is read at, and `read_at` when it last was since the list said this, else null. */
export const RECORD = table(
  "record",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, followed TEXT NOT NULL, kind TEXT NOT NULL, key INTEGER NOT NULL, list TEXT NOT NULL, said TEXT NOT NULL, day TEXT, document TEXT NOT NULL, address INTEGER NOT NULL, read_at TEXT, UNIQUE (followed, kind, key))`,
    sql`CREATE INDEX ${t}_in ON ${t} (followed, list)`,
    sql`CREATE INDEX ${t}_at ON ${t} (address)`,
  ],
  { key: ["n"], bundleColumn: "document" },
);

/** The rows left out, by their place in their document, null for the document whole; `part` is which of those whom a row
 *  names it is about, null for the row itself. Its key, and whom it names, are read there. `replaced` says that a reading
 *  not whole has handed the page on since: until the next whole one it is told still, and handed on no more. */
export const LEFT_OUT = table(
  "left_out",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, followed TEXT NOT NULL, reading TEXT NOT NULL, document TEXT NOT NULL, place INTEGER, part TEXT, why TEXT NOT NULL, replaced INTEGER NOT NULL DEFAULT 0)`,
    sql`CREATE INDEX ${t}_of ON ${t} (followed, document)`,
  ],
  { key: ["n"], bundleColumn: "document" },
);

/** Each stated interest that was found, and since when; of which project it is, by which it is still seen once it has
 *  ended; when the reading of it that goes on began, null for none; and when its last one did. */
export const INTEREST = table(
  "interest",
  (t) => [
    sql`CREATE TABLE ${t} (interest TEXT PRIMARY KEY, project TEXT NOT NULL, found TEXT NOT NULL, began TEXT, read_at TEXT)`,
  ],
  { key: ["interest"], bundleColumn: "interest" },
);

/** Who has a thing in hand, to read it or to hand on what its rows state (`what`), by a mark of its own, and until when. */
export const CLAIM = table(
  "claim",
  (t) => [
    sql`CREATE TABLE ${t} (followed TEXT NOT NULL, what TEXT NOT NULL, mark TEXT NOT NULL, until TEXT NOT NULL, PRIMARY KEY (followed, what))`,
  ],
  { bundleColumn: "followed", exportClass: "never" },
);

/** The numbers of a long comparison while it lasts, each part in pieces that one value may hold. `comparison` is the mark
 *  of the one that wrote them. */
export const SHELF = table(
  "shelf",
  (t) => [
    sql`CREATE TABLE ${t} (comparison TEXT NOT NULL, part INTEGER NOT NULL, piece INTEGER NOT NULL, numbers BLOB NOT NULL, at TEXT NOT NULL, PRIMARY KEY (comparison, part, piece))`,
  ],
  { exportClass: "never" },
);

/** How far each feed was read, when what waits is looked at again whatever they say, from when handing on is tried again
 *  where it couldn't be done, and the secret that positions are sealed under. */
export const KEPT = table("kept", (t) => [sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value TEXT NOT NULL)`], {
  exportClass: "never",
});

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  TURN,
  MISSED,
  ADDRESS,
  READING,
  LOOK,
  SETTLED,
  PORTAL,
  RECORD,
  LEFT_OUT,
  INTEREST,
  CLAIM,
  SHELF,
  KEPT,
]);
