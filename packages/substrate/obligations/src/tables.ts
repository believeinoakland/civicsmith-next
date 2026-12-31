// Obligations' tables in the meaning scope, under no project. Every row is team data a whole-store purge clears. An
// obligation's row holds the pointers its reads use (its current version, who adopted it, its withdrawal); its fields
// are its versions', never rewritten. Matches, recorded changes of state and links of uses are appended, never changed,
// so a later act corrects an earlier one beside it. No due date and no "in force" is stored anywhere. What was read out of
// a document since expunged, or of a file of one that gave way, is in none of them (`src/expunged.ts`).
import { declareExpungedTables } from "@civicsmith/kernel-passages";
import { declareTable, type ExportClass, type Migration, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";

const created = (statements: Migration["statements"]): readonly Migration[] => [{ step: 1, statements }];

/** A step that adds columns. */
const adding = (step: number, statements: Migration["statements"]): Migration => ({ step, statements });

const table = (
  name: string,
  exportClass: ExportClass,
  mode: "mutable" | "append-only",
  key: readonly string[],
  migrations: readonly Migration[],
) =>
  must(
    declareTable({ name, mode, key, purge: "clear", exportClass, bundleColumn: null, migrations }),
    `the table ${name}`,
  );

/** Every obligation: its id; its current version; the columns its reads look it up by (modality, obligor, obligee,
 *  enforcer, the matter and the norm it commits its obligor to, kept to the current version); who adopted it, when and the clause they named, with whether
 *  its source's text had it (`in_text`, `NULL` where that can't be told, as of one held before it was asked); the
 *  proposal it was adopted from, with who proposed it, whether the machine did and why; its withdrawal; the documents
 *  its versions rest on without naming them (`behind`, as `Behind` of `behind.ts` in JSON); and whether the feed told that
 *  nobody is answered it any more (`gone`). */
// canon:bkq93g — There is one obligation object, and no second home for the same idea exists anywhere
// canon:jv1xs8 — An obligation is held only by a member's act, adopting it from its source and naming the clause
export const OBLIGATION = table(
  "obligation",
  "exported",
  "mutable",
  ["id"],
  created((t) => [
    sql`CREATE TABLE ${t} (id TEXT PRIMARY KEY, version INTEGER NOT NULL, modality TEXT NOT NULL, obligor TEXT NOT NULL, obligee TEXT, enforcer TEXT, matter TEXT, commits_to TEXT, adopted_by TEXT NOT NULL, adopted_at TEXT NOT NULL, clause TEXT NOT NULL, proposal TEXT, proposed_by TEXT, proposed_machine INTEGER, proposed_why TEXT, withdrawn_by TEXT, withdrawn_at TEXT, withdrawn_reason TEXT)`,
    sql`CREATE INDEX ${t}_by_obligor ON ${t} (obligor, id)`,
    sql`CREATE INDEX ${t}_by_obligee ON ${t} (obligee, id)`,
    sql`CREATE INDEX ${t}_by_enforcer ON ${t} (enforcer, id)`,
    sql`CREATE INDEX ${t}_by_matter ON ${t} (matter, id)`,
    sql`CREATE INDEX ${t}_by_commits_to ON ${t} (commits_to, id)`,
  ]).concat(
    adding(2, (t) => [
      sql`ALTER TABLE ${t} ADD COLUMN behind TEXT`,
      sql`ALTER TABLE ${t} ADD COLUMN gone INTEGER NOT NULL DEFAULT 0`,
    ]),
    adding(3, (t) => [sql`ALTER TABLE ${t} ADD COLUMN in_text INTEGER`]),
  ),
);

/** Every version of every obligation, kept whole: its fields (as JSON), the passages it cites that the record could not
 *  place when each was first cited (as JSON), the reason for a revision, who made it and when, and whether the passage
 *  cited for a day it states gives it (`due_in_text`, `NULL` where that can't be told, as of one made before it was asked,
 *  and where it states none). Version 1 is its adoption. The fields of one that rests on an expunged document, or on a file of it that gave way, are that document's
 *  id alone, and nobody sees it; but where that is the text it was adopted from, they stay, each passage there naming the
 *  document whole. */
export const VERSION = table(
  "version",
  "exported",
  "append-only",
  ["obligation", "version"],
  created((t) => [
    sql`CREATE TABLE ${t} (obligation TEXT NOT NULL, version INTEGER NOT NULL, fields TEXT NOT NULL, undetermined TEXT NOT NULL, reason TEXT, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
  ]).concat(adding(2, (t) => [sql`ALTER TABLE ${t} ADD COLUMN due_in_text INTEGER`])),
);

/** Every member's match of an occurrence, numbered per obligation in the order made: the occurrence, the version
 *  current when it was made, the event, the exception's index or the money facts (as JSON) it names, the reason, who
 *  made it and when. The latest as known on a date governs; the earlier are kept. One that names none of the three takes
 *  back an earlier one, by its number (`taken_back`), and is no match. */
// canon:nee22w — Matching an event to an occurrence is a member's act, recorded with who, when and why, and correctable by a later act that keeps the earlier one
export const MATCH = table(
  "match",
  "exported",
  "append-only",
  ["obligation", "seq"],
  created((t) => [
    sql`CREATE TABLE ${t} (obligation TEXT NOT NULL, seq INTEGER NOT NULL, occurrence TEXT NOT NULL, version INTEGER NOT NULL, event TEXT, exception INTEGER, payment TEXT, reason TEXT NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_occurrence ON ${t} (obligation, occurrence, seq)`,
    sql`CREATE INDEX ${t}_by_event ON ${t} (event)`,
  ]).concat(adding(2, (t) => [sql`ALTER TABLE ${t} ADD COLUMN taken_back INTEGER`])),
);

/** Every recorded change of an occurrence's state, appended by the consumer alone and never rewritten: the obligation
 *  and occurrence, the state, the instant derived as of, when it was recorded, its cause, the occurrence's trigger, the
 *  derivation and what the state rests on beyond the obligation (the governing match's event or money facts, the
 *  measured evidence that counted; each as JSON), the documents that the day of its trigger was read from and, where it says
 *  that nothing is owed, those that say so (as JSON), and the system actor
 *  that recorded it. What its source was read to say is kept apart (`SOURCE_SAID`), but of those recorded before that was:
 *  they have it in their derivation, and its documents among their own. Its order of writing is the feeds' order. */
// canon:5zj7n7 — Each change of an occurrence's state is recorded, append-only, the one stored exception to deriving occurrences on read
// canon:ar2gpe — A recorded change is never rewritten by a later capture, correction or rule change
// canon:3w3fb6 — A recorded change of state commits in the obligations' own scope, and a plan step reads it by date
export const TRANSITION = table(
  "transition",
  "exported",
  "append-only",
  ["obligation", "occurrence", "state", "as_of"],
  created((t) => [
    sql`CREATE TABLE ${t} (obligation TEXT NOT NULL, occurrence TEXT NOT NULL, state TEXT NOT NULL, as_of TEXT NOT NULL, recorded_at TEXT NOT NULL, cause TEXT NOT NULL, trigger TEXT NOT NULL, derivation TEXT NOT NULL, rests TEXT NOT NULL, author TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_occurrence ON ${t} (obligation, occurrence)`,
    sql`CREATE INDEX ${t}_by_state ON ${t} (state)`,
  ]).concat(adding(2, (t) => [sql`ALTER TABLE ${t} ADD COLUMN documents TEXT`])),
);

/** What the source of an occurrence was read to say as a change of its state was recorded, under that change's own key: the
 *  answer, with the end of the source and its last day where the change says so (as JSON), the documents that it was read in
 *  (as JSON), and when it was recorded. No state rests on it but one that says that nothing is owed, so it goes with its
 *  documents alone, and the change stays in its order, each reader then told what they read of the source themselves; and it
 *  goes whenever the change does. */
// canon:ar2gpe — A recorded change is never rewritten by a later capture, correction or rule change
// canon:6t0dsw — An overdue occurrence of an adopted obligation reaches members once
export const SOURCE_SAID = table(
  "source_said",
  "exported",
  "append-only",
  ["obligation", "occurrence", "state", "as_of"],
  created((t) => [
    sql`CREATE TABLE ${t} (obligation TEXT NOT NULL, occurrence TEXT NOT NULL, state TEXT NOT NULL, as_of TEXT NOT NULL, recorded_at TEXT NOT NULL, said TEXT NOT NULL, documents TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_change ON ${t} (obligation, occurrence, state, as_of)`,
  ]),
);

/** Every member's act linking an event to a power or unlinking it, numbered per power in the order made; the latest
 *  on an event governs, the earlier kept. */
// canon:ka8qc0 — Each exercise of discretion and each waiver a team can see is an event of the power used
export const USE_LINK = table(
  "use_link",
  "exported",
  "append-only",
  ["obligation", "seq"],
  created((t) => [
    sql`CREATE TABLE ${t} (obligation TEXT NOT NULL, seq INTEGER NOT NULL, event TEXT NOT NULL, linked INTEGER NOT NULL, reason TEXT NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_event ON ${t} (event, obligation, seq)`,
  ]),
);

/** Every proposal received from the work route, held apart under its own id until a member takes it up or sets it
 *  aside: the request it answers (`null` for none), the proposal (as JSON), the passages it cites or was read from that
 *  the record could not place (as JSON), who proposed it, whether the machine did, and when; and how it was taken up,
 *  by whom, when and the obligation it made, or who set it aside, when and why; or both. Once a document that a decided
 *  one cites is expunged, or the file it was read in gave way, `proposal` holds the document it was read from alone,
 *  and how it was taken up says by `whyKept`, and no more, that the member kept why it was proposed. Once something is
 *  expunged that the AI had read, its own words go from it: of one that a member set aside all but that document, and of
 *  one taken up those that the member changed, marked by `wordsGone`. `behind` is as an obligation's. */
// canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
export const PROPOSAL = table(
  "proposal",
  "exported",
  "mutable",
  ["id"],
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, id TEXT NOT NULL UNIQUE, request TEXT, proposal TEXT NOT NULL, undetermined TEXT NOT NULL, proposer TEXT NOT NULL, machine INTEGER NOT NULL, made_at TEXT NOT NULL, uptake TEXT, taken_by TEXT, taken_at TEXT, made TEXT, aside_by TEXT, aside_at TEXT, aside_reason TEXT)`,
  ])
    .concat(adding(2, (t) => [sql`ALTER TABLE ${t} ADD COLUMN behind TEXT`]))
    .concat(
      // The project that the assistant's run was over, which alone is told of the proposal; `NULL` for any other.
      adding(3, (t) => [sql`ALTER TABLE ${t} ADD COLUMN project TEXT`]),
    ),
);

/** Where the transitions' consumer stands: the obligation its pass last finished (`NULL` between passes); the one it has
 *  taken a part of (`under`) and the last instance of its trigger in that part, both `NULL` where it stands between
 *  two; whether an act marked another pass due; and when the last pass ended. One row. */
export const RUN = table(
  "run",
  "exported",
  "mutable",
  [],
  created((t) => [
    sql`CREATE TABLE ${t} (one INTEGER PRIMARY KEY CHECK (one = 1), cursor TEXT, due INTEGER NOT NULL, last_ms INTEGER NOT NULL)`,
  ]).concat({
    step: 2,
    statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN under TEXT`, sql`ALTER TABLE ${t} ADD COLUMN instance TEXT`],
  }),
);

/** Where the transitions' consumer has not read an obligation's trigger whole: why (it has gone through a part so far, or
 *  an event could not be read, with the refusal's code) and the instant of the firing. Each pass sets it anew, and
 *  clears it once it has gone through the last, so members' reads state that the recorded changes may be missing. */
// canon:8ghvb1 — Undetermined is a first-class answer
export const EVENTS_UNREAD = table(
  "events_unread",
  "exported",
  "mutable",
  [],
  created((t) => [
    sql`CREATE TABLE ${t} (obligation TEXT PRIMARY KEY, why TEXT NOT NULL, code TEXT, as_of TEXT NOT NULL)`,
  ]),
);

/** What was done to obligations, for the packages above: a row for each revision, each withdrawal and each recorded
 *  change of an occurrence's state (which occurrence, `null` for the first two), by its position in the feed, and when.
 *  It is written in the transaction of what it tells of, so that it travels with that in an export (`feed.ts`). */
export const CHANGED = table(
  "changed",
  "exported",
  "mutable",
  [],
  created((t) => [
    sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY, obligation TEXT NOT NULL, occurrence TEXT, did TEXT NOT NULL, at TEXT NOT NULL)`,
  ]),
);

/** How obligations follows the documents that are expunged, and those whose file gave way. */
export const EXPUNGED = declareExpungedTables();

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  OBLIGATION,
  VERSION,
  MATCH,
  TRANSITION,
  SOURCE_SAID,
  USE_LINK,
  PROPOSAL,
  RUN,
  EVENTS_UNREAD,
  CHANGED,
  EXPUNGED.read,
  EXPUNGED.gone,
  EXPUNGED.gaveWay,
  EXPUNGED.notes,
]);
