// The tables. No statement applies a call's sight, so every read does. Each table with rows about a document names the
// document its rows go with in a purge.
import { declareTable, type Statement, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./values.ts";

type Creating = Parameters<Parameters<typeof declareTable>[0]["migrations"][number]["statements"]>[0];
const table = (
  name: string,
  create: (table: Creating) => readonly Statement[],
  more: Partial<Parameters<typeof declareTable>[0]>,
): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "mutable",
      key: [],
      purge: "clear",
      exportClass: "never",
      bundleColumn: null,
      // A change to a merged table is a step more, never another first step.
      migrations: [{ step: 1, statements: create }],
      ...more,
    }),
    `the table ${name}`,
  );

// ---- the work on a document: what waits and what goes ----

/** The one piece of work a document has (`state.ts` has the states). `what`: `first`, or what a member asked: `whole`,
 *  `pages`, `pictures`, `transcription`, with `wants` what is left to read of it (`PicturesWanted` for pictures); or
 *  `left`, a landing of pages that a copy put back left open. `since` when it began to wait;
 *  `asked_by`, `asked_at` and `asked_why` are `null` for the system's own. `project` and `account` are a
 *  transcription's, told to nobody; `sent` says that its pictures may have gone to the model. `turned` is a request's
 *  place in the turns, 0 while nothing of it was read, and the last of all once something was, so that every other goes
 *  before it; `turned_at` is when that was. `reading` is the landing begun in `intake/text`. `tries` counts the
 *  tries begun of the step that is next, `stalled` is what the last of them failed by, and `next_at` when it is tried;
 *  `judged_since` is when a worker said that the bytes are others, until that is judged. `out` says that the document
 *  was found out of use and waits to be told it is back. `claim` and `claimed_until` are the run's that has it now.
 *  `paced_at` and `paced_read` are where the pace is measured from, and `moved` is when a piece landed last. */
// canon:amzw46 — A claim carries its time and expires by itself
export const WORK = table(
  "work",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, document TEXT NOT NULL UNIQUE, what TEXT NOT NULL, wants TEXT, since TEXT NOT NULL, asked_by TEXT, asked_at TEXT, asked_why TEXT, project TEXT, account TEXT, sent INTEGER NOT NULL DEFAULT 0, turned INTEGER NOT NULL DEFAULT 0, turned_at TEXT, reading TEXT, began TEXT, paced_at TEXT, paced_read INTEGER, moved TEXT, progress_of TEXT, progress_read INTEGER NOT NULL DEFAULT 0, progress_total INTEGER, tries INTEGER NOT NULL DEFAULT 0, stalled TEXT, next_at TEXT NOT NULL, judged_since TEXT, out INTEGER NOT NULL DEFAULT 0, claim TEXT, claimed_until TEXT)`,
    sql`CREATE INDEX ${t}_by_turn ON ${t} (out, next_at)`,
  ],
  { key: ["document"], bundleColumn: "document" },
);
/** The ladder's state between two steps, cut into parts that one value holds (`part` from 0), and, as part -1, what this
 *  package has to know beside it. It is there while the work is. */
export const SAVED = table(
  "saved",
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, part INTEGER NOT NULL, held TEXT NOT NULL, PRIMARY KEY (document, part))`,
  ],
  { key: ["document", "part"], bundleColumn: "document" },
);

// ---- what is told, and what was measured of this copy ----

/** A reading that ended or stopped, for whoever is told: `member`, or whoever brought the document in where it is
 *  `null`; why it is told; and how the text then stood, `stood` being the code that says so and `null` where nothing of it
 *  was held, with whether `pictures` stood unread, which a later reading changes nothing of. */
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
export const TOLD = table(
  "told",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, document TEXT NOT NULL, what TEXT NOT NULL, member TEXT, at TEXT NOT NULL, took_long INTEGER NOT NULL, short INTEGER NOT NULL, stood TEXT, pictures INTEGER NOT NULL)`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
  ],
  { key: ["n"], bundleColumn: "document" },
);
/** What the last reading of a document could not do and a later one may, or can't: `pdf_worker`, that the file is
 *  encrypted and no PDF worker was there; `password`, that one was, and did not open it; `rest`, that what follows the
 *  text held was lost to what may pass. */
export const LACKING = table(
  "lacking",
  (t) => [sql`CREATE TABLE ${t} (document TEXT NOT NULL, what TEXT NOT NULL, PRIMARY KEY (document, what))`],
  { key: ["document", "what"], bundleColumn: "document", exportClass: "exported" },
);
/** How long this copy took over a `page` as its own readers and the PDF worker read it, a `byte` of a document without
 *  pages, one page of the OCR worker's (`ocr_page`) and one `picture`: how many were measured, and the milliseconds they
 *  took together. */
export const PACE = table(
  "pace",
  (t) => [sql`CREATE TABLE ${t} (of TEXT PRIMARY KEY, n INTEGER NOT NULL, took INTEGER NOT NULL)`],
  { purge: "exempt" },
);

// ---- how faithful an engine is ----

/** Every calibration, never changed. The live one of an engine is the one recorded last; what took a calibration's place
 *  is the one that names it in `supersedes`. */
// canon:bjhded — An engine has one live calibration; a later one supersedes it and the earlier stays in the record
export const CALIBRATION = table(
  "calibration",
  (t) => [
    sql`CREATE TABLE ${t} (calibration TEXT PRIMARY KEY, engine TEXT NOT NULL, version TEXT NOT NULL, at TEXT NOT NULL, letter TEXT, probe TEXT NOT NULL, inputs TEXT NOT NULL, scores TEXT NOT NULL, figures TEXT NOT NULL, decision TEXT NOT NULL, by_actor TEXT NOT NULL, recorded TEXT NOT NULL, supersedes TEXT, drift TEXT)`,
    sql`CREATE INDEX ${t}_by_engine ON ${t} (engine)`,
  ],
  { mode: "append-only", key: ["calibration"], purge: "exempt", exportClass: "exported" },
);
/** An engine whose measuring is on: the version and the probe, and since when it is. When it is owed is worked out. */
export const MEASURED = table(
  "measured",
  (t) => [
    sql`CREATE TABLE ${t} (engine TEXT PRIMARY KEY, version TEXT NOT NULL, probe TEXT NOT NULL, since TEXT NOT NULL)`,
  ],
  { purge: "exempt", exportClass: "exported" },
);
/** A signal that no measurement has answered yet. */
export const SIGNAL = table(
  "signal",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, engine TEXT NOT NULL, source TEXT NOT NULL, at TEXT NOT NULL, probe_by TEXT NOT NULL, by_actor TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_engine ON ${t} (engine)`,
  ],
  { purge: "exempt", exportClass: "exported" },
);
/** Which calibration the words of a page rest on, under the reading they landed in. It counts while that reading is the
 *  one told. */
// canon:hpv385 — A newer calibration that is worse raises an obligation over the transcriptions that relied on the earlier, and changes none of them
export const RESTS = table(
  "rests",
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, reading TEXT NOT NULL, page INTEGER NOT NULL, calibration TEXT NOT NULL, PRIMARY KEY (document, reading, page, calibration))`,
    sql`CREATE INDEX ${t}_by_calibration ON ${t} (calibration, document)`,
  ],
  { key: ["document", "reading", "page", "calibration"], bundleColumn: "document", exportClass: "exported" },
);

/** How far each feed was read, and the secret that positions are sealed under. It never leaves the team, so a copy put
 *  back reads every feed from its start. */
export const KEPT = table("kept", (t) => [sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value TEXT NOT NULL)`], {
  purge: "exempt",
});

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  WORK,
  SAVED,
  TOLD,
  LACKING,
  PACE,
  CALIBRATION,
  MEASURED,
  SIGNAL,
  RESTS,
  KEPT,
]);
