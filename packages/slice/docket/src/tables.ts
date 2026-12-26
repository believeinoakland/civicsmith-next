// The tables, for every part of the package. No statement applies a call's sight, so every read does (`held.ts`).
//
// Which one place answers each fact:
//
// | Fact | Its one holder |
// |---|---|
// | whose filing it is: case, project, kind, first document, how it was found, who filed it | `filing` |
// | by which arrival a response came, or that none is known | `filing`, chosen as it is filed (`arrivals.ts`) |
// | whether its sender withdrew it, and the day | `intake/sources`, asked at each reading (`withdrawal.ts`) |
// | what a filing states, and the document in force | the newest row of `stated`, with its words in `words` |
// | how it stands | its newest act that moves it, and `placing` (`stands.ts`) |
// | whether an entry was taken back in public | `slice/public-docket`, asked at each reading |
// | whether it is owed | `isOwed` of `stands.ts`, from what it is and how it stands |
// | whether it contests its edition | the newest row of `stated`; what an act changed of that, the act |
// | its mark of pressure | its newest act that put one on or took one off (`marksOn` of `held.ts`) |
// | that its words were expunged | the act of expunging; on what ground, the tombstone the store leaves |
//
// What an expunging takes stands in `words` alone, so that what is left needs no second look: a row of `stated` holds
// only what stays.
import { declareTable, type Statement, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./values.ts";

type Creating = Parameters<Parameters<typeof declareTable>[0]["migrations"][number]["statements"]>[0];
const table = (
  name: string,
  key: readonly string[],
  create: (table: Creating) => readonly Statement[],
  more: Partial<Parameters<typeof declareTable>[0]> = {},
): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "append-only",
      key,
      purge: "clear",
      exportClass: "exported",
      bundleColumn: null,
      migrations: [{ step: 1, statements: create }],
      ...more,
    }),
    `the table ${name}`,
  );

/** One row a filing. `came` says what is known of how a response came: `arrival`, `no_one` or `not_told`; `arrival` is
 *  the arrival's name, given with `no_one` too where it was the only one. Of the arrival is kept besides what a
 *  withdrawal's day is judged by once the document is gone: whether it came through the inbox, and the local day it
 *  came into the record. */
export const FILING = table("filing", ["filing"], (t) => [
  sql`CREATE TABLE ${t} (filing TEXT NOT NULL, case_id TEXT NOT NULL, project TEXT NOT NULL, kind TEXT NOT NULL, document TEXT, item TEXT, found TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, came TEXT, arrival TEXT, through_inbox INTEGER, arrived_on TEXT)`,
  sql`CREATE INDEX ${t}_by_case ON ${t} (case_id)`,
  sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
  sql`CREATE INDEX ${t}_by_item ON ${t} (item)`,
]);
/** What each act of filing or restating stated, but for its words: the edition; the document in force from then on; and
 *  what outlives an expunging: whom it is from, without the name; the day; where it goes; and whether it contests. */
export const STATED = table("stated", ["filing", "act"], (t) => [
  sql`CREATE TABLE ${t} (filing TEXT NOT NULL, act INTEGER NOT NULL, edition INTEGER NOT NULL, document TEXT, who TEXT, received TEXT, goes_on TEXT, contests INTEGER)`,
  sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
]);
/** The words of an act, each part by itself: `states`, what was stated beside `stated`, as canonical JSON; `reason`;
 *  `pressure`, the note of a mark, or why it was taken off; and `expunged`, why words were, which stays. `document` is
 *  the one in force when they were given, by which it is judged who is told them, and with which a purge takes them. */
export const WORDS = table(
  "words",
  ["filing", "act", "part"],
  (t) => [
    sql`CREATE TABLE ${t} (filing TEXT NOT NULL, act INTEGER NOT NULL, part TEXT NOT NULL, document TEXT, words TEXT NOT NULL)`,
  ],
  { bundleColumn: "document" },
);
/** What was done on a filing, counted from 1 without a gap: `did` as `FilingAct` has it; by whom, an empty text for an
 *  entry of which a copy put back lacks who signed it; the entry it was placed under
 *  and, of a withdrawal listed, the day that gives; why it was declined; the kind of the mark of pressure put on or
 *  taken off, `null` where none stood; what was expunged, `filing` or `pressure`; and the edition that the filing
 *  contested no longer from then on, or contested. */
export const ACT = table("act", ["filing", "act"], (t) => [
  sql`CREATE TABLE ${t} (filing TEXT NOT NULL, act INTEGER NOT NULL, did TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, entry INTEGER, day TEXT, because TEXT, pressure TEXT, expunged TEXT, contest_ended INTEGER, contest_begun INTEGER)`,
]);
export const SESSION = table(
  "session",
  ["filing", "act"],
  (t) => [sql`CREATE TABLE ${t} (filing TEXT NOT NULL, act INTEGER NOT NULL, session TEXT NOT NULL)`],
  { exportClass: "administrators_only" },
);
/** The placing under way of a filing, `null` for none; and how often one began or stopped, by which a filing that stands
 *  as it did before is told from what it was. */
export const PLACING = table(
  "placing",
  ["filing"],
  (t) => [sql`CREATE TABLE ${t} (filing TEXT PRIMARY KEY, placing TEXT, moves INTEGER NOT NULL)`],
  { mode: "mutable", exportClass: "never" },
);
/** What was expunged while a litigation hold covered it, or could not be asked. */
export const UNDER_HOLD = table("under_hold", ["filing", "act"], (t) => [
  sql`CREATE TABLE ${t} (filing TEXT NOT NULL, act INTEGER NOT NULL, project TEXT NOT NULL, over TEXT, ground TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, hold TEXT NOT NULL)`,
]);
/** The secret that positions and how a filing stood are sealed under. It never leaves, so a copy put back has its own. */
export const KEPT = table(
  "kept",
  ["name"],
  (t) => [sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value TEXT NOT NULL)`],
  {
    mode: "mutable",
    exportClass: "never",
  },
);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  FILING,
  STATED,
  WORDS,
  ACT,
  SESSION,
  PLACING,
  UNDER_HOLD,
  KEPT,
]);
