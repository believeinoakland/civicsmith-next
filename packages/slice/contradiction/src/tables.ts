// Contradiction's tables in the meaning scope. No statement applies a call's sight, so every read does. A row's bundle
// column names the question, project or document it goes with when that is purged; what stands on several things has a
// row for each in `STANDS_ON`, and is shown to nobody once one of them is gone.
import { declareExpungedTables, type ExpungedTables } from "@civicsmith/kernel-passages";
import { declareTable, type ExportClass, type Statement, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";

type Creating = Parameters<Parameters<typeof declareTable>[0]["migrations"][number]["statements"]>[0];
type More = {
  readonly key?: readonly string[];
  readonly bundle?: string;
  readonly exportClass?: ExportClass;
  /** Its second step, where it has one. */
  readonly then?: (table: Creating) => readonly Statement[];
};

const table = (name: string, create: (table: Creating) => readonly Statement[], more: More = {}): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "mutable",
      key: more.key ?? [],
      purge: "clear",
      exportClass: more.exportClass ?? "exported",
      derivedFrom: [],
      bundleColumn: more.bundle ?? null,
      migrations: [
        { step: 1, statements: create },
        ...(more.then === undefined ? [] : [{ step: 2, statements: more.then }]),
      ],
    }),
    `the table ${name}`,
  );
const OF_CANDIDATE = { key: ["candidate"] } as const;

/** Every candidate, in the order raised: its two sides, always in the one order; what joined them (`join_key`, `null`
 *  where a member put them side by side); the label given, `null` with no key; where in each side the words gone by
 *  stand, with their digest; and what was told of it last: whether each side was held (`held_a`, `held_b`) and where it
 *  stood (`told`), `looked` being when that was looked at. `pair` is a digest of the two sides, which no answer tells. `hides` says that
 *  a run over a hidden project judged it and no member has acted on it since, that project being in `RUN` alone;
 *  `in_part`, that a side was read only in part when it was raised; `gave_way`, that one everybody sees took its
 *  place. A side whose passage went with a letter's old file has `went`, and a digest in the place of its address; and
 *  what joined the two by that file keeps no more than the document. */
// canon:y69pab — A candidate is append-only
// canon:3b8zze — A question the assistant surfaced in a run over a hidden project is seen only there until a member's act opens it to the team
export const CANDIDATE = table(
  "candidate",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, candidate TEXT NOT NULL UNIQUE, pair TEXT NOT NULL, a TEXT NOT NULL, b TEXT NOT NULL, join_key TEXT, through TEXT, roles TEXT, label TEXT, raised_by TEXT NOT NULL, machine INTEGER NOT NULL, at TEXT NOT NULL, hides INTEGER NOT NULL, in_part INTEGER NOT NULL, gave_way INTEGER NOT NULL, stands_on INTEGER NOT NULL, quoted TEXT, proposal TEXT, held_a INTEGER NOT NULL, held_b INTEGER NOT NULL, told TEXT NOT NULL, looked INTEGER NOT NULL)`,
    sql`CREATE INDEX ${t}_by_pair ON ${t} (pair)`,
    sql`CREATE INDEX ${t}_by_look ON ${t} (looked)`,
  ],
  OF_CANDIDATE,
);
/** The question, project, document or norm each side of a candidate is of, and every document held then that the table
 *  of an amount was declared from: each row goes with a purge of its own. */
// canon:a19qth — Purge clears declared tables only, and names the store it clears
export const STANDS_ON = table(
  "stands_on",
  (t) => [
    sql`CREATE TABLE ${t} (candidate TEXT NOT NULL, named TEXT NOT NULL, PRIMARY KEY (candidate, named))`,
    sql`CREATE INDEX ${t}_by_named ON ${t} (named)`,
  ],
  { ...OF_CANDIDATE, bundle: "named" },
);
/** The sides of the candidates, by what each is of. `document` is the passage's, the one an amount was read from, or
 *  the one that states a rule; and `data_table` the table a row of which an amount is, by its stand-in
 *  (`TableSource` of `substrate/datasets`), which may have been declared from more documents than that one. */
export const SIDE = table(
  "side",
  (t) => [
    sql`CREATE TABLE ${t} (candidate TEXT NOT NULL, side TEXT NOT NULL, side_key TEXT NOT NULL, kind TEXT NOT NULL, question TEXT, version TEXT, project TEXT, document TEXT, address TEXT, norm TEXT, fact TEXT, data_table TEXT, PRIMARY KEY (candidate, side))`,
    sql`CREATE INDEX ${t}_by_key ON ${t} (side_key)`,
    sql`CREATE INDEX ${t}_by_question ON ${t} (question)`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
    sql`CREATE INDEX ${t}_by_norm ON ${t} (norm)`,
    sql`CREATE INDEX ${t}_by_fact ON ${t} (fact)`,
    sql`CREATE INDEX ${t}_by_table ON ${t} (data_table)`,
  ],
  OF_CANDIDATE,
);
/** The run a candidate or a recommendation came from, with the project it was over. */
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
export const RUN = table(
  "run",
  (t) => [
    sql`CREATE TABLE ${t} (thing TEXT PRIMARY KEY, candidate TEXT NOT NULL, run TEXT NOT NULL, project TEXT)`,
    sql`CREATE INDEX ${t}_by_candidate ON ${t} (candidate)`,
  ],
  { ...OF_CANDIDATE, bundle: "project", exportClass: "administrators_only" },
);

/** What was done on each candidate, in order. `said` is what it decided, and `undone` the act that took it back, or
 *  took its place. Nothing else changes a row. One done through a question goes with that question. `recommendation` is
 *  the one that was set aside, or whose words were expunged. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export const ACT = table(
  "act",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, act TEXT NOT NULL UNIQUE, candidate TEXT NOT NULL, did TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, question TEXT, recommendation TEXT, said TEXT, undone TEXT)`,
    sql`CREATE INDEX ${t}_by_candidate ON ${t} (candidate, n)`,
    sql`CREATE INDEX ${t}_by_did ON ${t} (did, at)`,
  ],
  { ...OF_CANDIDATE, bundle: "question" },
);
/** Every text written on a candidate, by the act that wrote it, or, for why one was raised, by its own id; and what it
 *  is: the member's `own` words, or what is said beside the side `a` or `b`. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const WORDS = table(
  "words",
  (t) => [
    sql`CREATE TABLE ${t} (act TEXT NOT NULL, candidate TEXT NOT NULL, question TEXT, beside TEXT NOT NULL, words TEXT NOT NULL, PRIMARY KEY (act, beside))`,
    sql`CREATE INDEX ${t}_by_candidate ON ${t} (candidate)`,
  ],
  { key: ["act", "candidate", "beside"], bundle: "question" },
);
/** What was given to show a difference, by the act that said it and the respect. `named` is the document or question it
 *  goes with, `null` for what is of neither. What went with a letter's old file is `gone` alone, and
 *  names the letter. */
// canon:0fk9vy — A coordinate offered to dissolve a conflict is itself a claim that needs evidence
export const EVIDENCE = table(
  "evidence",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, act TEXT NOT NULL, candidate TEXT NOT NULL, respect TEXT NOT NULL, named TEXT, shown TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_act ON ${t} (act)`,
    sql`CREATE INDEX ${t}_by_named ON ${t} (named)`,
  ],
  { ...OF_CANDIDATE, bundle: "named" },
);

/** The questions candidates were taken up as, with the leg each side is. */
export const TAKEN = table(
  "taken",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, candidate TEXT NOT NULL, question TEXT NOT NULL UNIQUE, by_actor TEXT NOT NULL, at TEXT NOT NULL, leg_a TEXT NOT NULL, leg_b TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_candidate ON ${t} (candidate)`,
  ],
  { ...OF_CANDIDATE, bundle: "question" },
);
/** The respects recommended for each candidate. How a member decided on one is in `ACT`. */
// canon:74bbh4 — The machine recommends only which coordinates may differ
export const RECOMMENDATION = table(
  "recommendation",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, proposal TEXT NOT NULL UNIQUE, candidate TEXT NOT NULL, request TEXT, respects TEXT NOT NULL, by_actor TEXT NOT NULL, machine INTEGER NOT NULL, hides INTEGER NOT NULL, at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_candidate ON ${t} (candidate)`,
  ],
  OF_CANDIDATE,
);
export const REASONS = table(
  "reasons",
  (t) => [
    sql`CREATE TABLE ${t} (proposal TEXT PRIMARY KEY, candidate TEXT NOT NULL, reasons TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_candidate ON ${t} (candidate)`,
  ],
  { key: ["proposal", "candidate"] },
);

/** The documents beside those of the sides that the machine went by as it raised a candidate or recommended (`thing`): where
 *  how settled an amount is was read. Its words go with them. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export const READ_BESIDE = table(
  "read_beside",
  (t) => [
    sql`CREATE TABLE ${t} (thing TEXT NOT NULL, candidate TEXT NOT NULL, document TEXT NOT NULL, PRIMARY KEY (thing, document))`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
  ],
  { ...OF_CANDIDATE, bundle: "document" },
);

/** The projects that asked to resolve a conflict, and those named to each other since, which stay named. */
// canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
export const ASKING = table(
  "asking",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, candidate TEXT NOT NULL, project TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, UNIQUE (candidate, project))`,
  ],
  { ...OF_CANDIDATE, bundle: "project" },
);
export const ASKED_WORDS = table(
  "asked_words",
  (t) => [
    sql`CREATE TABLE ${t} (candidate TEXT NOT NULL, project TEXT NOT NULL, words TEXT NOT NULL, PRIMARY KEY (candidate, project))`,
  ],
  { key: ["candidate", "project"], bundle: "project" },
);
export const NAMED = table(
  "named",
  (t) => [
    sql`CREATE TABLE ${t} (candidate TEXT NOT NULL, project TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (candidate, project))`,
  ],
  { ...OF_CANDIDATE, bundle: "project" },
);
export const RESPONSE = table(
  "response",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, response TEXT NOT NULL UNIQUE, candidate TEXT NOT NULL, project TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_candidate ON ${t} (candidate, n)`,
  ],
  { ...OF_CANDIDATE, bundle: "project" },
);
/** What a response says and shares. Until its second step it held the cover its writer shared, whose handle `RESPONSE`
 *  has by the same id, and both tables leave in the open. So it keeps that they shared it, and the roster is asked at each
 *  read for the one they had then. */
// canon:0mywrp — Only administrators, and the member themselves, see cover and handle together
export const RESPONSE_WORDS = table(
  "response_words",
  (t) => [
    sql`CREATE TABLE ${t} (response TEXT PRIMARY KEY, candidate TEXT NOT NULL, project TEXT NOT NULL, words TEXT NOT NULL, cover TEXT, reach TEXT)`,
    sql`CREATE INDEX ${t}_by_candidate ON ${t} (candidate)`,
  ],
  {
    ...{ key: ["response", "candidate"], bundle: "project" },
    then: (t) => [
      sql`ALTER TABLE ${t} ADD COLUMN by_cover INTEGER`,
      sql`UPDATE ${t} SET by_cover = 1 WHERE cover IS NOT NULL`,
      sql`ALTER TABLE ${t} DROP COLUMN cover`,
    ],
  },
);

/** Each time that what a project said as it asked, or in a `response`, was expunged, or why it was. The words of why are
 *  apart, so that they can be expunged in their turn. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const EXCHANGE_GONE = table(
  "exchange_gone",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, went TEXT NOT NULL UNIQUE, candidate TEXT NOT NULL, project TEXT NOT NULL, response TEXT, by_actor TEXT NOT NULL, at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_candidate ON ${t} (candidate, n)`,
  ],
  { ...OF_CANDIDATE, bundle: "project" },
);
export const GONE_WHY = table(
  "gone_why",
  (t) => [
    sql`CREATE TABLE ${t} (went TEXT PRIMARY KEY, candidate TEXT NOT NULL, project TEXT NOT NULL, words TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_candidate ON ${t} (candidate)`,
  ],
  { key: ["went", "candidate"], bundle: "project" },
);

/** The candidates something changed on, for the packages whose own records stand on a side. */
export const CHANGED = table(
  "changed",
  (t) => [
    sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY, candidate TEXT NOT NULL, at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_candidate ON ${t} (candidate)`,
  ],
  { ...OF_CANDIDATE, exportClass: "never" },
);
/** Of each conflict that a case may have had to disclose and that went since a side was purged or expunged: every change
 *  put in `changed` of it, as its position and when; whether it was to be disclosed from the last of these on (`owed`,
 *  `null` where that can't be told); when it was raised, and when it went. `candidate` names it only until its rows are
 *  removed. */
export const LOST = table(
  "lost",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, candidate TEXT UNIQUE, changes TEXT NOT NULL, owed INTEGER, raised TEXT NOT NULL, went TEXT NOT NULL)`,
  ],
  { exportClass: "never" },
);
/** What each side of these is known by, as digests alone, under the secret, since the address of a passage is itself a
 *  digest of what the document says. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const LOST_SIDE = table(
  "lost_side",
  (t) => [
    sql`CREATE TABLE ${t} (named TEXT NOT NULL, lost INTEGER NOT NULL, side TEXT NOT NULL, PRIMARY KEY (named, lost, side))`,
  ],
  { exportClass: "never" },
);
/** What a conflict leaves on a side that stands once a document that the other was in is expunged whole (`stood.ts`): the
 *  side by its name, with what it is of (`node`) and what it goes with, its document or its question; the document gone
 *  (`read_in`); what else it took to see the conflict, projects apart; when it was raised; whether it is told on a person
 *  or an organisation; for each question it was taken up as, whether whoever sees that one had a mark there and a
 *  tension to walk; and, of an amount in a table alone, the other side's name, as a digest under the secret of
 *  `PASSAGE_KEY`. No address or word of what went is here. A project may be a hidden one that a run was over, so it
 *  leaves as `RUN` does. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
export const STOOD = table(
  "stood",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, node TEXT NOT NULL, goes_with TEXT NOT NULL, kind TEXT NOT NULL, side TEXT NOT NULL, read_in TEXT NOT NULL, seen_by TEXT NOT NULL, projects TEXT NOT NULL, at TEXT NOT NULL, party INTEGER NOT NULL, views TEXT NOT NULL, other TEXT)`,
    sql`CREATE INDEX ${t}_by_node ON ${t} (node)`,
    sql`CREATE INDEX ${t}_by_goes_with ON ${t} (goes_with)`,
  ],
  { key: ["goes_with"], bundle: "goes_with", exportClass: "administrators_only" },
);
/** What was expunged while a litigation hold stood or could not be asked. `over` is the project the hold was asked of,
 *  `null` where any in the team covers the words. */
export const UNDER_HOLD = table(
  "under_hold",
  (t) => [
    sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY, candidate TEXT NOT NULL, over TEXT, ground TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, hold TEXT NOT NULL)`,
  ],
  { bundle: "over" },
);

/** The documents and observations expunged of which something may be left here, on what ground and by whom, until it is
 *  removed. */
export const GONE = table(
  "gone",
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT PRIMARY KEY, ground TEXT NOT NULL, by_actor TEXT NOT NULL, due INTEGER NOT NULL)`,
  ],
  { exportClass: "never" },
);
/** The questions of candidates nobody is answered again, since a side is gone: each to be handed back to its members,
 *  and whether that was done. A row stays once it was, so that none is listed twice. */
export const HAND_BACK = table(
  "hand_back",
  (t) => [sql`CREATE TABLE ${t} (question TEXT PRIMARY KEY, listed TEXT NOT NULL, noted INTEGER NOT NULL)`],
  { bundle: "question" },
);

/** How far each feed was read, the last position each feed of this package's gave, and when the last daily look ended. It
 *  never leaves, so a copy put back reads every feed from its start. */
export const REACHED = table("reached", (t) => [sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value TEXT NOT NULL)`], {
  exportClass: "never",
});
/** The secret positions are sealed under, and what conflicts gone were known by is a digest under; which no answer
 *  tells. */
export const SECRET = table("secret", (t) => [sql`CREATE TABLE ${t} (one INTEGER PRIMARY KEY, secret TEXT NOT NULL)`], {
  exportClass: "never",
});

/** The secret under which a digest stands for the address of a passage that went, drawn as the first passage is made a side
 *  and told in no answer. It goes along in a team's copy, for administrators alone, since by it a leg that has the old
 *  address is known there again (Bob, item 936). */
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
export const PASSAGE_KEY = table(
  "passage_key",
  (t) => [sql`CREATE TABLE ${t} (one INTEGER PRIMARY KEY CHECK (one = 1), secret TEXT NOT NULL)`],
  { exportClass: "administrators_only" },
);

/** The tables by which this package follows the files that give way under a letter that stays (`src/files-gone.ts`). */
export const EXPUNGED: ExpungedTables = declareExpungedTables();

/** The tables whose rows are one candidate's and go with it, each by its column `candidate`. */
export const OF_ONE: readonly TableDeclaration[] = Object.freeze([
  ...[STANDS_ON, SIDE, RUN, ACT, WORDS, EVIDENCE, TAKEN, RECOMMENDATION, REASONS, READ_BESIDE],
  ...[ASKING, ASKED_WORDS, NAMED, RESPONSE, RESPONSE_WORDS, EXCHANGE_GONE, GONE_WHY, CHANGED, CANDIDATE],
]);
export const TABLES: readonly TableDeclaration[] = Object.freeze([
  ...OF_ONE,
  LOST,
  LOST_SIDE,
  STOOD,
  UNDER_HOLD,
  GONE,
  HAND_BACK,
  REACHED,
  SECRET,
  PASSAGE_KEY,
  EXPUNGED.read,
  EXPUNGED.gone,
  EXPUNGED.gaveWay,
  EXPUNGED.notes,
]);
