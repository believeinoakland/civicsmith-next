// The tables, each with its export class. No statement applies a call's sight, so every read does. Each table names the
// bundle its rows go with in a purge: a link its plan, and what is said of a thing that thing.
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

/** The links of watches to plans, in the order made. `project` is the plan's as it was linked, which marks the row in an
 *  export. One taken back stays, with who took it back. */
export const LINK = table(
  "link",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, link TEXT NOT NULL UNIQUE, plan TEXT NOT NULL, project TEXT, matters TEXT, watch_of TEXT NOT NULL, watch_id TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, taken_by TEXT, taken_at TEXT)`,
    sql`CREATE INDEX ${t}_by_plan ON ${t} (plan, n)`,
    sql`CREATE INDEX ${t}_by_watch ON ${t} (watch_of, watch_id)`,
  ],
  { key: ["link"], bundleColumn: "plan" },
);
/** What a link's question was answered: `until` is the day it is kept to, `null` for one stopped. */
export const ANSWER = table(
  "answer",
  (t) => [
    sql`CREATE TABLE ${t} (link TEXT PRIMARY KEY, plan TEXT NOT NULL, project TEXT, until TEXT, by_actor TEXT NOT NULL, at TEXT NOT NULL)`,
  ],
  { key: ["link"], bundleColumn: "plan" },
);
/** An answer that is being carried out by the owner of the watch, under the claim `token` until `expires`. `day_before`
 *  is the watch's last day as it was. */
export const CARRYING = table(
  "carrying",
  (t) => [
    sql`CREATE TABLE ${t} (link TEXT PRIMARY KEY, plan TEXT NOT NULL, token TEXT NOT NULL, until TEXT, day_before TEXT, by_actor TEXT NOT NULL, at TEXT NOT NULL, expires TEXT NOT NULL)`,
  ],
  { key: ["link"], bundleColumn: "plan", exportClass: "never" },
);

/** Members' watch marks, in the order set. */
// canon:25nyjs — A watch mark is read back only to the member who set it
export const MARK = table(
  "mark",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, member TEXT NOT NULL, kind TEXT NOT NULL, item TEXT NOT NULL, since TEXT NOT NULL, UNIQUE (member, item))`,
    sql`CREATE INDEX ${t}_by_item ON ${t} (item)`,
  ],
  { key: ["n"], bundleColumn: "item", exportClass: "never" },
);
/** The flags for a second look, in the order raised; an item has one that is open. The `expunged` columns say of its note
 *  that it was taken out, by whom, when and on what ground. */
export const FLAG = table(
  "flag",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, kind TEXT NOT NULL, item TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, cleared_by TEXT, cleared_at TEXT, expunged_by TEXT, expunged_at TEXT, expunged_ground TEXT)`,
    sql`CREATE UNIQUE INDEX ${t}_open ON ${t} (item) WHERE cleared_at IS NULL`,
    sql`CREATE INDEX ${t}_by_item ON ${t} (item, n)`,
  ],
  { key: ["n"], bundleColumn: "item" },
);
/** The note of each flag, by the flag's `n`, apart from it so that it can be taken out and the flag stays. */
export const FLAG_NOTE = table(
  "flag_note",
  (t) => [sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, item TEXT NOT NULL, note TEXT NOT NULL)`],
  { key: ["n"], bundleColumn: "item" },
);

/** What members said of whose meetings a document is about, in the order said: the last of a document stands, and says
 *  nothing any longer where `body` is `null`. */
export const MEETINGS = table(
  "meetings",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, document TEXT NOT NULL, body TEXT, notice TEXT, by_actor TEXT NOT NULL, at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document, n)`,
  ],
  { key: ["n"], bundleColumn: "document" },
);
/** The coming meetings of each body under each notice rule that a document names, as worked out on `day`: in order, each
 *  with when a look before it is due, or `why` that can't be told; one row with no meeting where there is none to tell
 *  of. Whom the meetings are asked for is said in `meetings`, so it is made from that and doesn't travel. */
export const COMING = table(
  "coming",
  (t) => [
    sql`CREATE TABLE ${t} (body TEXT NOT NULL, notice TEXT NOT NULL, place INTEGER NOT NULL, day TEXT NOT NULL, meeting TEXT, held INTEGER NOT NULL, due TEXT, why TEXT, PRIMARY KEY (body, notice, place))`,
  ],
  { derivedFrom: ["meetings"] },
);

/** Which entities a limited document names, each by one name of its that stands there, and since when that is known. The
 *  words are the document's own, so they go with it or with the passage. They say nothing of a question, a project or a
 *  holder. No copy takes them: the next look makes them again. */
export const NAMED = table(
  "named",
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, entity TEXT NOT NULL, name TEXT NOT NULL, since TEXT NOT NULL, PRIMARY KEY (document, entity))`,
    sql`CREATE INDEX ${t}_by_entity ON ${t} (entity, document)`,
  ],
  { key: ["document", "entity"], bundleColumn: "document", exportClass: "never" },
);
/** The limited documents looked through for that: how the text and the registry's names stood (`stands`), and the day of
 *  the last look. */
export const LOOKED = table(
  "looked",
  (t) => [sql`CREATE TABLE ${t} (document TEXT PRIMARY KEY, stands TEXT NOT NULL, day TEXT NOT NULL)`],
  { key: ["document"], bundleColumn: "document", exportClass: "never" },
);
/** How far the look of a day has come, one row: the position it goes on after, and whether it is over. */
export const LOOKING = table(
  "looking",
  (t) => [sql`CREATE TABLE ${t} (day TEXT PRIMARY KEY, after TEXT, over INTEGER NOT NULL)`],
  { exportClass: "never" },
);

/** What an AI judged as it looked through a limited document: of each question it was read beside and each part of the
 *  text, whether that part bears on it; if so, where in which unit the passage stands and why; which AI said it, and
 *  when. `words` is a keyed digest of the question's words as they were read. The passage's own words stand in the
 *  document alone. No row names a holder, a project or a payer. One goes with its document, with a passage taken from
 *  it, and once its question or its text reads otherwise. No copy takes them. */
export const BESIDE = table(
  "beside",
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, question TEXT NOT NULL, part INTEGER NOT NULL, words TEXT NOT NULL, bears INTEGER NOT NULL, unit INTEGER, starts INTEGER, ends INTEGER, why TEXT, model TEXT NOT NULL, version TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (document, question, part))`,
    sql`CREATE INDEX ${t}_by_question ON ${t} (question)`,
  ],
  { key: ["document", "question", "part"], bundleColumn: "document", exportClass: "never" },
);
/** How the looking through a limited document stands: how its text stood (`stands`), in how many parts it is read and
 *  whether these are all of it; the day it was last begun; the questions still to be read beside it, each with that
 *  digest, `null` for none (`asks`), how many askings of them are done (`place`) and whether the first was begun; from
 *  when it may go on; and the day of the last round that found it limited. */
export const READING = table(
  "reading",
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT PRIMARY KEY, stands TEXT NOT NULL, parts INTEGER NOT NULL, whole INTEGER NOT NULL, last TEXT, asks TEXT, place INTEGER NOT NULL, begun INTEGER NOT NULL, goes_on TEXT NOT NULL, seen TEXT NOT NULL)`,
  ],
  { key: ["document"], bundleColumn: "document", exportClass: "never" },
);
/** Whether an AI may look through what a member holds, of those who said; and of everybody else in the row of
 *  `EVERYBODY`, which a copy put back has alone, since no copy takes what members said. It is a setting, so no purge
 *  clears it. */
export const LOOKS_SAID = table(
  "looks_said",
  (t) => [sql`CREATE TABLE ${t} (member TEXT PRIMARY KEY, looks INTEGER NOT NULL)`],
  { key: ["member"], purge: "exempt", exportClass: "never" },
);

/** The feed of notes taken out under a litigation hold: what the hold was asked of, `null` for the whole store. */
export const UNDER_HOLD = table(
  "under_hold",
  (t) => [
    sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY, held_over TEXT, ground TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, hold TEXT NOT NULL)`,
  ],
  { exportClass: "never" },
);
/** The secret that positions and digests are sealed under; and how far the round of the day through the limited
 *  documents, and the feed of changed questions, were read for an AI's looks. */
export const KEPT = table("kept", (t) => [sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value TEXT NOT NULL)`], {
  exportClass: "never",
});

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  LINK,
  ANSWER,
  CARRYING,
  MARK,
  FLAG,
  FLAG_NOTE,
  MEETINGS,
  COMING,
  NAMED,
  LOOKED,
  LOOKING,
  BESIDE,
  READING,
  LOOKS_SAID,
  UNDER_HOLD,
  KEPT,
]);
