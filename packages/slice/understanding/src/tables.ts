// Understanding's tables in the meaning scope. No statement applies a call's sight, so every read does. A row's bundle
// column names the question or the project it goes with when that is purged; a row that names another project besides is
// seen by nobody once that one is gone, and is removed by `understanding-orphans`.
import { declareTable, type ExportClass, type Statement, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";

type Creating = Parameters<Parameters<typeof declareTable>[0]["migrations"][number]["statements"]>[0];
type More = {
  readonly key?: readonly string[];
  readonly bundle?: string;
  readonly exportClass?: ExportClass;
  readonly derivedFrom?: readonly string[];
};

const table = (name: string, create: (table: Creating) => readonly Statement[], more: More = {}): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "mutable",
      key: more.key ?? [],
      purge: "clear",
      exportClass: more.exportClass ?? "exported",
      derivedFrom: more.derivedFrom ?? [],
      bundleColumn: more.bundle ?? null,
      migrations: [{ step: 1, statements: create }],
    }),
    `the table ${name}`,
  );
const NEVER = { exportClass: "never" } as const;
const OF_QUESTION = { bundle: "question" } as const;
const OF_PROJECT = { bundle: "project" } as const;

/** Every text a member gave an act, but for a private note: by the act and which of its texts it is; what kind of act
 *  that was (`kind`, in the words of `WordsKept`, or `decision`), and the hypothesis, question, aspiration or goal it was
 *  on. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const WORDS = table(
  "words",
  (t) => [
    sql`CREATE TABLE ${t} (act TEXT NOT NULL, field TEXT NOT NULL, kind TEXT NOT NULL, thing TEXT, bundle TEXT, words TEXT NOT NULL, drafted TEXT, PRIMARY KEY (act, field))`,
    sql`CREATE INDEX ${t}_by_thing ON ${t} (thing)`,
  ],
  { key: ["act", "field"], bundle: "bundle" },
);

/** The texts whose words were expunged, so that a reason taken out is told from one never given. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const EMPTIED = table(
  "emptied",
  (t) => [
    sql`CREATE TABLE ${t} (act TEXT NOT NULL, field TEXT NOT NULL, kind TEXT NOT NULL, thing TEXT, bundle TEXT, PRIMARY KEY (act, field))`,
    sql`CREATE INDEX ${t}_by_thing ON ${t} (thing)`,
  ],
  { bundle: "bundle" },
);

// ---- hypotheses ----

/** Every hypothesis as it stands. `project` is the one it was held for; `proposal` and `uptake`, the system's it was
 *  taken from; `finding`, what was noticed that it was held from; `words_act`, the act that wrote what it says. */
export const HYPOTHESIS = table(
  "hypothesis",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, hypothesis TEXT NOT NULL UNIQUE, question TEXT NOT NULL, project TEXT, by_actor TEXT NOT NULL, kind TEXT NOT NULL, joins TEXT, about TEXT NOT NULL, words_act TEXT NOT NULL, state TEXT NOT NULL, at TEXT NOT NULL, changed_at TEXT NOT NULL, proposal TEXT, uptake TEXT, finding TEXT)`,
    sql`CREATE INDEX ${t}_by_question ON ${t} (question, n)`,
  ],
  { ...OF_QUESTION, key: ["hypothesis"] },
);
/** What was done on each, in order. `said` is what it said from then on, `null` where the act changed none of it. */
// canon:va61b6 — A hypothesis is never edited in place; revising and withdrawing are appended
export const HYPOTHESIS_ACT = table(
  "hypothesis_act",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, act TEXT NOT NULL UNIQUE, hypothesis TEXT NOT NULL, question TEXT NOT NULL, did TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, said TEXT)`,
    sql`CREATE INDEX ${t}_by_hypothesis ON ${t} (hypothesis, n)`,
  ],
  OF_QUESTION,
);
/** Everything any form of a hypothesis or a proposal named, each a thing of the record, or a piece by its address, with
 *  the document it is of, by which it goes as that does. */
export const NAMED = table(
  "named",
  (t) => [
    sql`CREATE TABLE ${t} (holder TEXT NOT NULL, question TEXT NOT NULL, named TEXT NOT NULL, address TEXT NOT NULL, PRIMARY KEY (holder, named, address))`,
    sql`CREATE INDEX ${t}_by_named ON ${t} (named)`,
  ],
  OF_QUESTION,
);
/** Each member's judgments of how things bear on a hypothesis. `target` is the digest of what is weighed, `document`
 *  the one it is of, and `ended` what took its place or took it back. */
export const BEARING = table(
  "bearing",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, act TEXT NOT NULL UNIQUE, hypothesis TEXT NOT NULL, question TEXT NOT NULL, target TEXT NOT NULL, weighed TEXT NOT NULL, document TEXT, bears TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, under TEXT NOT NULL, ended INTEGER NOT NULL)`,
    sql`CREATE INDEX ${t}_by_hypothesis ON ${t} (hypothesis, n)`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
  ],
  OF_QUESTION,
);

/** Every hypothesis proposed, taken up or not. `gone` says that its words were expunged while it was open. */
// canon:rz2ym0 — The system's hunches are kept apart from members', and one taken up is the member's own
export const PROPOSAL = table(
  "proposal",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, proposal TEXT NOT NULL UNIQUE, question TEXT NOT NULL, project TEXT, request TEXT, by_actor TEXT NOT NULL, machine INTEGER NOT NULL, false_alarms TEXT, at TEXT NOT NULL, gone INTEGER NOT NULL)`,
    sql`CREATE INDEX ${t}_by_question ON ${t} (question, n)`,
  ],
  { ...OF_QUESTION, ...NEVER },
);
export const PROPOSAL_WORDS = table(
  "proposal_words",
  (t) => [
    sql`CREATE TABLE ${t} (proposal TEXT PRIMARY KEY, question TEXT NOT NULL, content TEXT NOT NULL, aside TEXT)`,
    sql`CREATE INDEX ${t}_by_question ON ${t} (question)`,
  ],
  { ...OF_QUESTION, ...NEVER, key: ["proposal"] },
);
/** How each was decided on, once on either side of a hidden project's fence. `project` is the hidden one it was decided
 *  for. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const PROPOSAL_DECIDED = table(
  "proposal_decided",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, proposal TEXT NOT NULL, question TEXT NOT NULL, did TEXT NOT NULL, uptake TEXT, hypothesis TEXT, project TEXT, by_actor TEXT NOT NULL, at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_proposal ON ${t} (proposal)`,
  ],
  { ...OF_QUESTION, ...NEVER },
);

// ---- private notes ----

/** A member's own notes, which no other read here touches, and no export carries. */
// canon:nrsqcw — A member may keep their own notes, seen only by them, never cited or published
export const NOTE = table(
  "note",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, note TEXT NOT NULL UNIQUE, author TEXT NOT NULL, text TEXT NOT NULL, at TEXT NOT NULL, changed_at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_author ON ${t} (author, n)`,
  ],
  NEVER,
);
export const NOTE_MADE = table(
  "note_made",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, note TEXT NOT NULL, made TEXT NOT NULL, at TEXT NOT NULL, UNIQUE (note, made))`,
  ],
  NEVER,
);

// ---- what a finding rests on has moved ----

/** Each re-evaluation a member recorded, and the causes it closed, each as it stood. `document` is the one a cause was
 *  about, and `later` the norm that took the place of the one it was about, which no cause names. */
// canon:8a5cd8 — A member closes a cause by recording a re-evaluation, and it stays closed until the target moves
export const REEVALUATED = table(
  "reevaluated",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, act TEXT NOT NULL UNIQUE, question TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_question ON ${t} (question, n)`,
  ],
  OF_QUESTION,
);
export const CLOSED = table(
  "closed",
  (t) => [
    sql`CREATE TABLE ${t} (act TEXT NOT NULL, question TEXT NOT NULL, cause TEXT NOT NULL, document TEXT, later TEXT, stood TEXT NOT NULL, PRIMARY KEY (act, cause))`,
    sql`CREATE INDEX ${t}_by_question ON ${t} (question, cause)`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
  ],
  OF_QUESTION,
);

/** The letter a question last read at on each axis, and its number among those it has read at, by which a letter come
 *  back to is told from the same one before: as the question stands (`version` empty), or in a version of it. */
// canon:8a5cd8 — A member closes a cause by recording a re-evaluation, and it stays closed until the target moves
export const READS_AT = table(
  "reads_at",
  (t) => [
    sql`CREATE TABLE ${t} (question TEXT NOT NULL, version TEXT NOT NULL, axis TEXT NOT NULL, letter TEXT, n INTEGER NOT NULL, PRIMARY KEY (question, version, axis))`,
  ],
  OF_QUESTION,
);

// ---- intent ----

export const ASPIRATION = table(
  "aspiration",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, aspiration TEXT NOT NULL UNIQUE, scope TEXT NOT NULL, project TEXT, member TEXT, entities TEXT NOT NULL, progressions TEXT NOT NULL, words_act TEXT NOT NULL, state TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, changed_at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_state ON ${t} (state, scope)`,
  ],
  { ...OF_PROJECT, key: ["aspiration"] },
);
/** What an aspiration's pursuit left here: `declared`, `revised`, `retired` and `dead_end`, the last in the project it
 *  was met in. */
// canon:7wj7d7 — An aspiration keeps a pursuit record, dead ends included, that survives its retirement
export const PURSUED = table(
  "pursued",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, act TEXT NOT NULL UNIQUE, aspiration TEXT NOT NULL, project TEXT, did TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_aspiration ON ${t} (aspiration, n)`,
  ],
  OF_PROJECT,
);
/** Each time a project departed from an aspiration of the team's, or came back to it; the latest stands. */
export const DEPARTURE = table(
  "departure",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, act TEXT NOT NULL UNIQUE, aspiration TEXT NOT NULL, project TEXT NOT NULL, departs INTEGER NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_project ON ${t} (project, aspiration, n)`,
  ],
  OF_PROJECT,
);
/** Members' judgments of whether two aspirations that meet contradict; `a` is the earlier declared. `met` names the
 *  projects by whose order of questions alone they met then, `null` where they met by what they name. */
export const JUDGED = table("judged", (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, act TEXT NOT NULL UNIQUE, a TEXT NOT NULL, b TEXT NOT NULL, contradict INTEGER NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, met TEXT, ended INTEGER NOT NULL)`,
  sql`CREATE INDEX ${t}_by_pair ON ${t} (a, b)`,
]);

export const GOAL = table(
  "goal",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, goal TEXT NOT NULL UNIQUE, words_act TEXT NOT NULL, under TEXT, state TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, changed_at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_under ON ${t} (under)`,
  ],
  { key: ["goal"] },
);
export const GOAL_ACT = table("goal_act", (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, act TEXT NOT NULL UNIQUE, goal TEXT NOT NULL, did TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_goal ON ${t} (goal, n)`,
]);
/** Each time a member said that a project's objective serves a goal, or no longer does; the latest stands. */
// canon:aq8yn5 — Breaking a goal into objectives is a member's claim, authored and dated
export const LINK = table(
  "link",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, act TEXT NOT NULL UNIQUE, goal TEXT NOT NULL, project TEXT NOT NULL, serves INTEGER NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_goal ON ${t} (goal, project, n)`,
  ],
  OF_PROJECT,
);

// ---- what was noticed ----

/** Every decision on something noticed, by the project that made it, or outside any: which check found it, at which
 *  version and for which project (`finding`); and, by digest, every instance there was then (`found`), so that one found
 *  since is told from them. */
// canon:bwp4zd — Setting a finding aside is recorded with its reason
export const DECISION = table(
  "decision",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, act TEXT NOT NULL UNIQUE, finding TEXT NOT NULL, project TEXT, did TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, question TEXT, found TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_project ON ${t} (project, finding, n)`,
  ],
  OF_PROJECT,
);
/** What a finding said as it was decided on, with those of the things it rested on that the record names by id. It is
 *  told no more once one of them is held no longer, and goes with the document that one was of (`under`: the documents
 *  each was read from, none where that is not known). */
export const SAID = table(
  "said",
  (t) => [
    sql`CREATE TABLE ${t} (act TEXT PRIMARY KEY, project TEXT, said TEXT NOT NULL, rests TEXT NOT NULL, under TEXT NOT NULL)`,
  ],
  { ...OF_PROJECT, key: ["act"] },
);
/** The questions made of what was noticed, each by the opaque name its origin gives (`name`), with the project it was
 *  asked in, or whose run surfaced it. */
export const ASKED = table(
  "asked",
  (t) => [
    sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, finding TEXT NOT NULL, project TEXT, question TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_finding ON ${t} (finding)`,
  ],
  OF_QUESTION,
);

// ---- the feeds, and what the consumers keep ----

export const CHANGED = table(
  "changed",
  (t) => [
    sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY, did TEXT NOT NULL, by_actor TEXT, at TEXT NOT NULL, project TEXT, question TEXT, of TEXT)`,
  ],
  OF_QUESTION,
);
/** What was expunged while a litigation hold stood or could not be asked. */
export const UNDER_HOLD = table("under_hold", (t) => [
  sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY, ground TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, hold TEXT NOT NULL)`,
]);
/** The documents expunged of which something may be left here, on what ground and by whom, until it is removed. */
export const GONE = table(
  "gone",
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT PRIMARY KEY, ground TEXT NOT NULL, by_actor TEXT NOT NULL, due INTEGER NOT NULL)`,
  ],
  NEVER,
);

const held = (name: string, owner: string, create: (table: Creating) => readonly Statement[], bundle?: string) =>
  table(name, create, {
    derivedFrom: [`@civicsmith/slice-${owner}`],
    ...(bundle === undefined ? {} : { bundle }),
  });
/** What each question's legs name, in its live basis and in every accepted version, by which a move is followed to the
 *  questions it reaches. */
export const RESTS = held(
  "rests",
  "inquiry",
  (t) => [
    sql`CREATE TABLE ${t} (question TEXT NOT NULL, named TEXT NOT NULL, PRIMARY KEY (question, named))`,
    sql`CREATE INDEX ${t}_by_named ON ${t} (named)`,
  ],
  "question",
);
/** The entries of the registry each question is about. */
export const CONCERNS = held(
  "concerns",
  "inquiry",
  (t) => [
    sql`CREATE TABLE ${t} (question TEXT NOT NULL, entity TEXT NOT NULL, PRIMARY KEY (question, entity))`,
    sql`CREATE INDEX ${t}_by_entity ON ${t} (entity)`,
  ],
  "question",
);
/** Since when each conflict has stood, `null` where it never did; whether it was resolved since with both sides held
 *  (`ended`), after which it stands anew; and since when a side of it has been found wrong. */
export const CONFLICT = held("conflict", "contradiction", (t) => [
  sql`CREATE TABLE ${t} (candidate TEXT PRIMARY KEY, stands TEXT, ended INTEGER NOT NULL, wrong TEXT)`,
]);
/** Since when each filing has contested an edition, `null` for one that no longer does. */
export const CONTEST = held("contest", "docket", (t) => [
  sql`CREATE TABLE ${t} (filing TEXT PRIMARY KEY, of_case TEXT NOT NULL, edition INTEGER NOT NULL, since TEXT)`,
  sql`CREATE INDEX ${t}_by_edition ON ${t} (of_case, edition)`,
]);
/** The case and the number of each imported edition a leg may name. */
export const IMPORTED = held("imported", "import", (t) => [
  sql`CREATE TABLE ${t} (edition TEXT PRIMARY KEY, imported TEXT NOT NULL, number INTEGER NOT NULL)`,
]);

/** Every question held, with when it was looked at last for what moved under it, and since when it waits to be, `null`
 *  where it does not. */
export const LOOKED = table(
  "looked",
  (t) => [
    sql`CREATE TABLE ${t} (question TEXT PRIMARY KEY, looked INTEGER NOT NULL, waits INTEGER)`,
    sql`CREATE INDEX ${t}_by_wait ON ${t} (waits)`,
    sql`CREATE INDEX ${t}_by_look ON ${t} (looked)`,
  ],
  { ...OF_QUESTION, ...NEVER },
);
/** When each cause was first heard of here, and why it stands, as the whole record has it. Whether it stands is worked out at each reading, never read from this. */
// canon:zj8j2j — The obligation is derived on read from facts about the target
export const HEARD = table(
  "heard",
  (t) => [
    sql`CREATE TABLE ${t} (question TEXT NOT NULL, cause TEXT NOT NULL, why TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (question, cause))`,
  ],
  { ...OF_QUESTION, ...NEVER },
);

/** How far each feed was read, the last position each feed of this package's gave, and other marks of the consumers. It
 *  never leaves, so a copy put back reads every feed from its start. */
export const REACHED = table(
  "reached",
  (t) => [sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value TEXT NOT NULL)`],
  NEVER,
);
/** The secret positions are sealed under, which no answer tells. */
export const SECRET = table(
  "secret",
  (t) => [sql`CREATE TABLE ${t} (one INTEGER PRIMARY KEY, secret TEXT NOT NULL)`],
  NEVER,
);

/** The tables made from what other packages hold. */
export const MADE: readonly TableDeclaration[] = Object.freeze([RESTS, CONCERNS, CONFLICT, CONTEST, IMPORTED]);
export const TABLES: readonly TableDeclaration[] = Object.freeze([
  ...[WORDS, EMPTIED],
  ...[HYPOTHESIS, HYPOTHESIS_ACT, NAMED, BEARING, PROPOSAL, PROPOSAL_WORDS, PROPOSAL_DECIDED],
  ...[NOTE, NOTE_MADE, REEVALUATED, CLOSED, READS_AT],
  ...[ASPIRATION, PURSUED, DEPARTURE, JUDGED, GOAL, GOAL_ACT, LINK],
  ...[DECISION, SAID, ASKED, CHANGED, UNDER_HOLD, GONE],
  ...MADE,
  ...[LOOKED, HEARD, REACHED, SECRET],
]);
