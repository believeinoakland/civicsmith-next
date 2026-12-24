// Every table of the package. Each that says anything of a document has `document` as its bundle column, so that a purge
// takes its rows and `forgetText` finds them by walking `TABLES`. No statement applies a call's sight, so every read does.
//
// What travels in an export is what was read, stated and measured. What a member asked for, what is owed, what a machine
// proposed and which parts were interpreted never leave, nor does anything that tells of them: a column that would say
// so stands in a table that stays.
//
// A document's text stands in bodies. A body is the units one reading landed, with their pages, lines, pictures and
// names, under a number of the document's own; a reading of some pages lands in the body it begins with, so readings
// may share one. A document's row names the body that is read and searched. Rows of any other are inert: they are of a
// whole reading that has not taken its place yet, or of one that lost it, and are cleared in batches.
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
      bundleColumn: "document",
      // A change to a merged table is a step more, never another first step.
      migrations: [{ step: 1, statements: create }],
      ...more,
    }),
    `the table ${name}`,
  );
/** What never leaves the team's copy. */
const STAYS = { exportClass: "never" } as const;

// ---- where a document's text stands ----

/** One row for each document taken up. A document with none may be held, in use and waiting, so nothing is told of a
 *  document from its lack. `unit_next` and `body_next` only grow, so that no number is given twice. */
export const DOCUMENT = table(
  "document",
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT PRIMARY KEY, capture TEXT NOT NULL, state TEXT NOT NULL, reading TEXT, body INTEGER, complete TEXT, pictures_unread INTEGER NOT NULL DEFAULT 0, only_pictures INTEGER NOT NULL DEFAULT 0, over_limit INTEGER NOT NULL DEFAULT 0, unit_next INTEGER NOT NULL DEFAULT 1, body_next INTEGER NOT NULL DEFAULT 1)`,
  ],
  { key: ["document"] },
);
/** A reading a document has, had or was tried for: the first going on, the one that stands, those before, one that waits
 *  beside, and those that ended in nothing. `complete_then` is how whole a past one was as another took its place; of
 *  the current one the document's row alone says it. Its long values stand in `long`. */
export const READING = table(
  "reading",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, reading TEXT NOT NULL UNIQUE, document TEXT NOT NULL, body INTEGER, stands TEXT NOT NULL, what TEXT NOT NULL, began TEXT NOT NULL, ended TEXT, build TEXT, complete_then TEXT, tier INTEGER, counts TEXT, words TEXT, why TEXT, asked TEXT)`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document, n)`,
  ],
  { key: ["reading"] },
);
/** Values that may be long, in parts: of a reading (`reading:<id>`), a body (`body:<n>`), a page (`page:<n>`), a unit
 *  (`unit:<n>`), a stated reading (`stated:<id>`). `body` is there for what goes with a body. */
export const LONG = table(
  "long",
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, body INTEGER, owner TEXT NOT NULL, name TEXT NOT NULL, part INTEGER NOT NULL, value TEXT NOT NULL, PRIMARY KEY (document, owner, name, part)) WITHOUT ROWID`,
    sql`CREATE INDEX ${t}_by_body ON ${t} (document, body)`,
  ],
  { key: ["document", "owner", "name", "part"] },
);

// ---- a body ----

/** A unit of text. Its order is (`seq`, `beside`, `at`), and its number says nothing of it: pages are replaced, and a
 *  scanned page lands last. `region` is what `extentRelation` can relate its place within, `cell_region` that of the
 *  table cell it stands in, and `first_row` and `last_row` the rows of a sheet it holds. */
export const UNIT = table(
  "unit",
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, unit INTEGER NOT NULL, body INTEGER NOT NULL, seq INTEGER NOT NULL, beside INTEGER NOT NULL, at INTEGER NOT NULL, kind TEXT NOT NULL, says TEXT NOT NULL, place TEXT NOT NULL, region TEXT NOT NULL, cell_region TEXT, page INTEGER, first_row INTEGER, last_row INTEGER, text TEXT, lead TEXT NOT NULL, numbers TEXT, words INTEGER NOT NULL, hidden INTEGER NOT NULL, level INTEGER, cell TEXT, anchor TEXT, line_rows TEXT, producers TEXT NOT NULL, machine_read INTEGER NOT NULL, PRIMARY KEY (document, unit))`,
    sql`CREATE UNIQUE INDEX ${t}_in_order ON ${t} (document, body, seq, beside, at)`,
    sql`CREATE INDEX ${t}_by_region ON ${t} (document, body, region, seq, at)`,
    sql`CREATE INDEX ${t}_by_cell ON ${t} (document, body, cell_region, seq, at) WHERE cell_region IS NOT NULL`,
    sql`CREATE INDEX ${t}_by_page ON ${t} (document, body, page) WHERE page IS NOT NULL`,
    sql`CREATE INDEX ${t}_by_machine ON ${t} (document, body) WHERE machine_read = 1`,
  ],
  { key: ["document", "unit"] },
);
/** A page's account (`record`, whole; "" where what it could not decode, or where it shows pictures, is so much that it
 *  stands in `long`). `own_text` is the page number of a page that shows no more, kept apart from what an engine read of
 *  the page, without which the page could not be read again. */
export const PAGE = table(
  "page",
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, body INTEGER NOT NULL, page INTEGER NOT NULL, record TEXT NOT NULL, units INTEGER NOT NULL, words INTEGER NOT NULL, own_text TEXT, digest_checked INTEGER, PRIMARY KEY (document, body, page))`,
  ],
  { key: ["document", "body", "page"] },
);
/** What was not read. `pictures` is said of an item that tells of pictures and `others` of one that tells of anything else;
 *  an item may tell of both, and one that tells of neither means no text missing. `anywhere` is said of a loss that no
 *  place is known of, `apart` of a part that all the text read stands without, and `misses` names the kinds of thing beside
 *  the text of which some may be missing for the item. */
export const UNREAD = table(
  "unread",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, document TEXT NOT NULL, body INTEGER NOT NULL, seq INTEGER NOT NULL, page INTEGER, item TEXT NOT NULL, owed INTEGER NOT NULL, pictures INTEGER NOT NULL, others INTEGER NOT NULL, over_limit INTEGER NOT NULL, anywhere INTEGER NOT NULL, apart INTEGER NOT NULL, misses TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_in_order ON ${t} (document, body, seq, n)`,
  ],
  { key: ["document", "n"] },
);
/** What the file holds beside its text, by kind (`BesideItem`), in the order its reader gave it. An item that is long, as a
 *  deletion of many pages, stands in `long`, "" being here. */
export const BESIDE = table(
  "beside",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, document TEXT NOT NULL, body INTEGER NOT NULL, what TEXT NOT NULL, at INTEGER NOT NULL, item TEXT NOT NULL)`,
    sql`CREATE UNIQUE INDEX ${t}_in_order ON ${t} (document, body, what, at)`,
  ],
  { key: ["document", "n"] },
);
/** The lines an OCR engine read on a page (`picture` is null) or in a picture beside the text. */
export const LINE = table(
  "line",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, document TEXT NOT NULL, body INTEGER NOT NULL, page INTEGER, picture TEXT, at INTEGER NOT NULL, line TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_of_page ON ${t} (document, body, page, at) WHERE picture IS NULL`,
    sql`CREATE INDEX ${t}_of_picture ON ${t} (document, body, picture, at) WHERE picture IS NOT NULL`,
  ],
  { key: ["document", "n"] },
);
/** A picture that stands beside the text, by its canonical place. `unit` holds its words, once an engine read some;
 *  `words` says how they were read, `words_try` which try gave them, `unread` why there are none, and `tried_since` the
 *  last try that gave none after words were read. `readable` says whether an engine could be given it at all, `owed`
 *  whether asking may read what is unread. */
export const PICTURE = table(
  "picture",
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, body INTEGER NOT NULL, picture TEXT NOT NULL, seq INTEGER NOT NULL, at INTEGER NOT NULL, place TEXT NOT NULL, anchor TEXT, hidden INTEGER NOT NULL, page INTEGER, readable INTEGER NOT NULL, unit INTEGER, words TEXT, words_try INTEGER, unread TEXT, owed INTEGER NOT NULL, tried_since TEXT, PRIMARY KEY (document, body, picture))`,
    sql`CREATE UNIQUE INDEX ${t}_in_order ON ${t} (document, body, seq, at)`,
  ],
  { key: ["document", "body", "picture"] },
);
/** Every request for a picture that ended. It is of the document and the place, whichever body shows it. */
export const PICTURE_TRY = table(
  "picture_try",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, document TEXT NOT NULL, picture TEXT NOT NULL, ended TEXT NOT NULL, asked TEXT NOT NULL, producer TEXT, gave TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_of_picture ON ${t} (document, picture, n)`,
  ],
  { key: ["document", "n"] },
);

// ---- what a document is, and what it names ----

/** What a body is held to be, and what the reader of its kind found. `run` names the rows of `name` that stand: a reader
 *  that runs again lands its names under the next, and the row here changes to it in the commit that ends the reading.
 *  `content` is null until a reader ran or was found not to run. The facts of the document stand in `long`. Of a
 *  document refused whole the row is under body 0, which is no body (`contentStanding`). */
export const CONTENT = table(
  "content",
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, body INTEGER NOT NULL, profile TEXT NOT NULL, content TEXT, run INTEGER NOT NULL DEFAULT 0, made_by TEXT, PRIMARY KEY (document, body))`,
  ],
  { key: ["document", "body"] },
);
/** What the reader found, in the order read. Facts and places that are long stand in `long`, "" being here. `stretches`
 *  is of an agenda's item: where it stands in the text. `uncut` is of a thing whose label lacks words that it has in the
 *  text: where those it was read as stand there (`uncutOf`). No answer tells either. */
export const NAME = table(
  "name",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, document TEXT NOT NULL, body INTEGER NOT NULL, run INTEGER NOT NULL, at INTEGER NOT NULL, kind TEXT NOT NULL, key TEXT, label TEXT, facts TEXT NOT NULL, places TEXT NOT NULL, stretches TEXT, uncut TEXT, machine_read INTEGER NOT NULL)`,
    sql`CREATE UNIQUE INDEX ${t}_in_order ON ${t} (document, body, run, at)`,
  ],
  { key: ["document", "n"] },
);
/** What `documentsNaming` searches: a row for each name of the reading that stands and of each stated reading that was
 *  not withdrawn, by where it stands (`source`, `row_of`). `newest` orders documents. */
export const FOUND_BY = table(
  "found_by",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, document TEXT NOT NULL, source TEXT NOT NULL, row_of TEXT NOT NULL, newest TEXT NOT NULL, at INTEGER NOT NULL, key TEXT, words TEXT NOT NULL)`,
    sql`CREATE UNIQUE INDEX ${t}_by_row ON ${t} (document, source, row_of, at)`,
    sql`CREATE INDEX ${t}_by_key ON ${t} (key, newest, n) WHERE key IS NOT NULL`,
  ],
  { key: ["document", "n"], derivedFrom: ["name", "stated_name"] },
);
export const FOUND_WORD = table(
  "found_word",
  (t) => [
    sql`CREATE TABLE ${t} (word TEXT NOT NULL, newest TEXT NOT NULL, n INTEGER NOT NULL, document TEXT NOT NULL, PRIMARY KEY (word, newest, n)) WITHOUT ROWID`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document, n)`,
  ],
  { key: ["word", "newest", "n"], derivedFrom: ["name", "stated_name"] },
);

// ---- what is owed ----

/** The work of the consumers `text-reading` and `text-asked` (`queue.ts`). `next` is when it may be taken up, null while
 *  it waits for something else, which wakes it. `asker` is there for a member's request alone: of a part somebody
 *  opened, cited or asked for it says nothing. */
export const WORK = table(
  "work",
  (t) => [
    sql`CREATE TABLE ${t} (work TEXT PRIMARY KEY, document TEXT NOT NULL, lane TEXT NOT NULL, kind TEXT NOT NULL, about TEXT NOT NULL, asker TEXT, since TEXT NOT NULL, turned TEXT, next TEXT, claimed_until TEXT, claim TEXT, version INTEGER NOT NULL DEFAULT 1, code TEXT, UNIQUE (document, kind, about))`,
    sql`CREATE INDEX ${t}_by_next ON ${t} (lane, next)`,
    sql`CREATE INDEX ${t}_by_claim ON ${t} (lane, claimed_until) WHERE claimed_until IS NOT NULL`,
  ],
  { key: ["work"], ...STAYS },
);
/** The tries of one step of a piece of work, each written before the step. `began` without an end is one the platform
 *  ended, once the claim it was made under is over. */
export const TRY = table(
  "try",
  (t) => [
    sql`CREATE TABLE ${t} (work TEXT NOT NULL, step TEXT NOT NULL, document TEXT NOT NULL, tries INTEGER NOT NULL, began TEXT, code TEXT, PRIMARY KEY (work, step))`,
  ],
  { key: ["work", "step"], ...STAYS },
);
/** Whether the bytes the storage holds for a document are those captured, where that was ever doubted (`bytes.ts`). A copy
 *  put back judges its own anew. */
export const BYTES = table(
  "bytes",
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT PRIMARY KEY, doubted INTEGER NOT NULL, altered TEXT, mended TEXT, read INTEGER NOT NULL, hash TEXT)`,
  ],
  { key: ["document"], ...STAYS },
);
/** A member's request to read a document again that is not finished: one for each document at most. `detail` holds what
 *  its kind needs besides, such as the project and account of a transcription, which no answer names. */
export const REQUEST = table(
  "request",
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT PRIMARY KEY, what TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, reason TEXT NOT NULL, detail TEXT NOT NULL)`,
  ],
  { key: ["document"], ...STAYS },
);
/** The pages or pictures of a request, each done once it was read or tried to its end. */
export const REQUEST_ITEM = table(
  "request_item",
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, at INTEGER NOT NULL, page INTEGER, picture TEXT, gave INTEGER, PRIMARY KEY (document, at))`,
  ],
  { key: ["document", "at"], ...STAYS },
);
/** A reading in progress, one for each document. `input` is what it began with, `landed` the last piece landed whole and
 *  `batch` how many batches of the next have; `revision` changes with every write, so that a late double finds another.
 *  The state itself, and what is passed on beside it, stand in `ladder_part`. */
export const LADDER = table(
  "ladder",
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT PRIMARY KEY, reading TEXT NOT NULL, body INTEGER NOT NULL, began TEXT NOT NULL, input TEXT NOT NULL, revision INTEGER NOT NULL, landed INTEGER NOT NULL, batch INTEGER NOT NULL, progress TEXT NOT NULL)`,
  ],
  { key: ["document"], ...STAYS },
);
export const LADDER_PART = table(
  "ladder_part",
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, body INTEGER, owner TEXT NOT NULL, name TEXT NOT NULL, part INTEGER NOT NULL, value TEXT NOT NULL, PRIMARY KEY (document, owner, name, part)) WITHOUT ROWID`,
  ],
  { key: ["document", "owner", "name", "part"], ...STAYS },
);

// ---- parts interpreted ----

/** A part that is interpreted or is to be, by its canonical place. Nothing here says that somebody opened it, nor when. */
export const PART = table(
  "part",
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, part TEXT NOT NULL, place TEXT NOT NULL, PRIMARY KEY (document, part))`,
  ],
  { key: ["document", "part"], ...STAYS },
);
/** How each kind of interpretation of a part stands, and the reading it was made from. */
export const PART_KIND = table(
  "part_kind",
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, part TEXT NOT NULL, kind TEXT NOT NULL, stands TEXT NOT NULL, found INTEGER, resolved INTEGER, why TEXT, reading TEXT, PRIMARY KEY (document, part, kind))`,
  ],
  { key: ["document", "part", "kind"], ...STAYS },
);
/** Why a part was interpreted: a member's request (`ask`), or a finding that cites it. `dated` says whether the part's
 *  dates were given for this reason, which each reason owes apart: 0 owed, 1 given, 2 refused. */
export const PART_REASON = table(
  "part_reason",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, document TEXT NOT NULL, part TEXT NOT NULL, ask TEXT UNIQUE, finding TEXT, by_actor TEXT, at TEXT, question TEXT, project TEXT, proposal TEXT, uptake TEXT, dated INTEGER NOT NULL DEFAULT 0)`,
    sql`CREATE UNIQUE INDEX ${t}_by_finding ON ${t} (document, part, finding) WHERE finding IS NOT NULL`,
    sql`CREATE INDEX ${t}_by_part ON ${t} (document, part, n)`,
  ],
  { key: ["document", "n"], ...STAYS },
);
/** What was given to entities, time or ties, exactly as given (`value`), written before the call (`state` is `giving`),
 *  then `given` with the id answered, or `refused` with why; then `gone` once its holder was told that no reading gives
 *  it any longer. */
export const GIVEN = table(
  "given",
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, kind TEXT NOT NULL, digest TEXT NOT NULL, value TEXT NOT NULL, state TEXT NOT NULL, answered TEXT, resolved INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (document, kind, digest))`,
  ],
  { key: ["document", "kind", "digest"], ...STAYS },
);
/** Which parts, and which stated readings, give a thing now (`part:<canonical>`, `stated:<id>`). One that nothing gives is
 *  no longer given, and its holder is told. */
export const GIVEN_BY = table(
  "given_by",
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, kind TEXT NOT NULL, digest TEXT NOT NULL, giver TEXT NOT NULL, PRIMARY KEY (document, kind, digest, giver))`,
    sql`CREATE INDEX ${t}_by_giver ON ${t} (document, giver)`,
  ],
  { key: ["document", "kind", "digest", "giver"], ...STAYS },
);

// ---- proposed, and stated ----

/** A request for a reading that this package made, for whom its proposals are kept apart. */
export const WORK_REQUEST = table(
  "work_request",
  (t) => [
    sql`CREATE TABLE ${t} (request TEXT PRIMARY KEY, document TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL)`,
  ],
  { key: ["request"], ...STAYS },
);
/** What was proposed, kept after it is decided, since a page may be read on after it. `by_actor` is null for a machine's,
 *  and for no other: its caller's name would name its run. What it proposes stands in `proposal_part`. What its names
 *  earn and what its chain's cap is are worked out at each read, and never kept. */
export const PROPOSAL = table(
  "proposal",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, proposal TEXT NOT NULL UNIQUE, document TEXT NOT NULL, request TEXT, by_actor TEXT, at TEXT NOT NULL, proposes TEXT NOT NULL, question TEXT, project TEXT, decided TEXT, decided_by TEXT, decided_at TEXT, reason TEXT, uptake TEXT)`,
    sql`CREATE INDEX ${t}_open ON ${t} (n) WHERE decided IS NULL`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document, n)`,
  ],
  { key: ["document", "n"], ...STAYS },
);
export const PROPOSAL_PART = table(
  "proposal_part",
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, body INTEGER, owner TEXT NOT NULL, name TEXT NOT NULL, part INTEGER NOT NULL, value TEXT NOT NULL, PRIMARY KEY (document, owner, name, part)) WITHOUT ROWID`,
  ],
  { key: ["document", "owner", "name", "part"], ...STAYS },
);
/** A reading a member put their name to. It travels, so it says of a proposal its id, its uptake and its program, and
 *  nothing of a run. A table or a cleaned text stands in `long`, names in `stated_name`. What stands behind it
 *  (`stands`, here and there) is kept as it was when it was stated, a machine's step with its letter among it. */
export const STATED = table(
  "stated",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, stated TEXT NOT NULL UNIQUE, document TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, holds TEXT NOT NULL, stands TEXT, proposal TEXT, uptake TEXT, machine TEXT, justification TEXT, withdrawn_at TEXT, withdrawn_reason TEXT)`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document, n)`,
  ],
  { key: ["document", "n"] },
);
/** `machine_read` is what `wordsStand` said of the quote as it was stated: the document may no longer hold it. */
export const STATED_NAME = table(
  "stated_name",
  (t) => [
    sql`CREATE TABLE ${t} (stated TEXT NOT NULL, at INTEGER NOT NULL, document TEXT NOT NULL, kind TEXT NOT NULL, key TEXT, label TEXT, place TEXT NOT NULL, quote TEXT NOT NULL, facts TEXT NOT NULL, stands TEXT NOT NULL, machine_read INTEGER NOT NULL, PRIMARY KEY (stated, at))`,
  ],
  { key: ["stated", "at"] },
);

// ---- how faithful an engine is ----

const OF_NO_DOCUMENT = { bundleColumn: null, purge: "exempt" } as const;
export const CALIBRATION = table(
  "calibration",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, calibration TEXT NOT NULL UNIQUE, engine TEXT NOT NULL, version TEXT NOT NULL, at TEXT NOT NULL, letter TEXT, probe TEXT NOT NULL, inputs TEXT NOT NULL, scores TEXT NOT NULL, figures TEXT NOT NULL, decision TEXT NOT NULL, by_actor TEXT NOT NULL, recorded TEXT NOT NULL, supersedes TEXT, drift TEXT, superseded_by TEXT)`,
    sql`CREATE UNIQUE INDEX ${t}_live ON ${t} (engine) WHERE superseded_by IS NULL`,
  ],
  { key: ["calibration"], ...OF_NO_DOCUMENT },
);
/** The engines whose measuring the team turned on. `owed_since` is written once the next measurement is owed. */
export const ENGINE = table(
  "engine",
  (t) => [
    sql`CREATE TABLE ${t} (engine TEXT PRIMARY KEY, version TEXT NOT NULL, probe TEXT NOT NULL, turned_on TEXT NOT NULL, owed_since TEXT)`,
  ],
  { key: ["engine"], ...OF_NO_DOCUMENT },
);
export const SIGNAL = table(
  "signal",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, engine TEXT NOT NULL, source TEXT NOT NULL, at TEXT NOT NULL, probe_by TEXT NOT NULL, by_actor TEXT NOT NULL, answered_by TEXT)`,
    sql`CREATE INDEX ${t}_open ON ${t} (engine, n) WHERE answered_by IS NULL`,
  ],
  { key: ["n"], ...OF_NO_DOCUMENT },
);
/** Which calibrations the chain of a document's current reading rests on. */
export const RESTS_ON = table(
  "rests_on",
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, calibration TEXT NOT NULL, PRIMARY KEY (document, calibration))`,
    sql`CREATE INDEX ${t}_by_calibration ON ${t} (calibration, document)`,
  ],
  { key: ["document", "calibration"], derivedFrom: ["document", "long"] },
);

// ---- for others ----

/** The feed of ended readings. Its positions come from a count that never goes back (`numberOf`), since the last row may be
 *  removed and a reader of the feed would pass over another given its number. */
export const ENDED = table(
  "ended",
  (t) => [
    sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY, document TEXT NOT NULL, reading TEXT, before TEXT, at TEXT NOT NULL)`,
  ],
  { key: ["position"] },
);
/** What a member is told of a document's reading that ended: one row for each member and document, the last ending's. */
export const TOLD = table(
  "told",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, told TEXT NOT NULL UNIQUE, member TEXT NOT NULL, document TEXT NOT NULL, at TEXT NOT NULL, summary TEXT NOT NULL, detail TEXT NOT NULL, UNIQUE (member, document))`,
    sql`CREATE INDEX ${t}_by_member ON ${t} (member, n)`,
  ],
  { key: ["told"], ...STAYS },
);
/** How long this copy took: over all of one kind of work, how many pieces and how many milliseconds. */
export const SPEED = table(
  "speed",
  (t) => [sql`CREATE TABLE ${t} (work TEXT PRIMARY KEY, pieces INTEGER NOT NULL, took INTEGER NOT NULL)`],
  { key: ["work"], bundleColumn: null, ...STAYS },
);
/** How far each feed was read, the counts that never go back, and the secret that positions are sealed under. It never
 *  leaves the team, so a copy put back reads every feed from its start. */
export const KEPT = table("kept", (t) => [sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value TEXT NOT NULL)`], {
  key: ["name"],
  bundleColumn: null,
  ...STAYS,
});

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  ...[DOCUMENT, READING, LONG, UNIT, PAGE, UNREAD, BESIDE, LINE, PICTURE, PICTURE_TRY],
  ...[CONTENT, NAME, FOUND_BY, FOUND_WORD],
  ...[WORK, TRY, BYTES, REQUEST, REQUEST_ITEM, LADDER, LADDER_PART],
  ...[PART, PART_KIND, PART_REASON, GIVEN, GIVEN_BY],
  ...[WORK_REQUEST, PROPOSAL, PROPOSAL_PART, STATED, STATED_NAME],
  ...[CALIBRATION, ENGINE, SIGNAL, RESTS_ON],
  ...[ENDED, TOLD, SPEED, KEPT],
]);
