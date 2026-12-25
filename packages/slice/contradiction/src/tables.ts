// Contradiction's tables in the meaning scope. No statement applies a call's sight, so every read does. A row's bundle
// column names the question, project or document it goes with when that is purged; what stands on several things has a
// row for each in `STANDS_ON`, and is shown to nobody once one of them is gone.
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
const OF_CANDIDATE = { key: ["candidate"] } as const;

/** Every candidate, in the order raised: its two sides, always in the one order; what joined them (`join_key`, `null`
 *  where a member put them side by side); the label given, `null` with no key; where in each side the words gone by
 *  stand; and what was told of it last: whether each side was held (`held_a`, `held_b`) and where it stood (`told`),
 *  `looked` being when that was looked at. `pair` is a digest of the two sides, which no answer tells. `hides` says that
 *  a run over a hidden project judged it and no member has acted on it since, that project being in `RUN` alone;
 *  `in_part`, that a side was read only in part when it was raised; `gave_way`, that one everybody sees took its
 *  place. */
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
/** The question, project, document or norm each side of a candidate is of: each row goes with a purge of its own. */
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
 *  the one that states a rule. */
export const SIDE = table(
  "side",
  (t) => [
    sql`CREATE TABLE ${t} (candidate TEXT NOT NULL, side TEXT NOT NULL, side_key TEXT NOT NULL, kind TEXT NOT NULL, question TEXT, version TEXT, project TEXT, document TEXT, address TEXT, norm TEXT, fact TEXT, PRIMARY KEY (candidate, side))`,
    sql`CREATE INDEX ${t}_by_key ON ${t} (side_key)`,
    sql`CREATE INDEX ${t}_by_question ON ${t} (question)`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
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
 *  goes with, `null` for what is of neither. */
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
/** The questions that explored one respect for a question a candidate was taken up as. Each goes with its own purge,
 *  and with the question it was explored for. */
export const EXPLORED = table(
  "explored",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, question TEXT NOT NULL, respect TEXT NOT NULL, child TEXT NOT NULL UNIQUE)`,
    sql`CREATE INDEX ${t}_by_question ON ${t} (question, respect)`,
  ],
  { bundle: "child" },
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
export const RESPONSE_WORDS = table(
  "response_words",
  (t) => [
    sql`CREATE TABLE ${t} (response TEXT PRIMARY KEY, candidate TEXT NOT NULL, project TEXT NOT NULL, words TEXT NOT NULL, cover TEXT, reach TEXT)`,
    sql`CREATE INDEX ${t}_by_candidate ON ${t} (candidate)`,
  ],
  { key: ["response", "candidate"], bundle: "project" },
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
/** What was expunged while a litigation hold stood or could not be asked. */
export const UNDER_HOLD = table("under_hold", (t) => [
  sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY, candidate TEXT NOT NULL, ground TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, hold TEXT NOT NULL)`,
]);

/** The documents expunged of which something may be left here, on what ground and by whom, until it is removed. */
export const GONE = table(
  "gone",
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT PRIMARY KEY, ground TEXT NOT NULL, by_actor TEXT NOT NULL, due INTEGER NOT NULL)`,
  ],
  { exportClass: "never" },
);

// ---- what pairs are formed from ----

const INQUIRY = "@civicsmith/slice-inquiry";
const held = (name: string, bundle: string | null, from: string, create: (table: Creating) => readonly Statement[]) =>
  table(name, create, { derivedFrom: [from], ...(bundle === null ? {} : { bundle }) });

/** The claims held: of every accepted version that states one, `words` being a digest two alike share. */
export const HELD_CLAIM = held("held_claim", "question", INQUIRY, (t) => [
  sql`CREATE TABLE ${t} (question TEXT NOT NULL, version TEXT NOT NULL, words TEXT NOT NULL, PRIMARY KEY (question, version))`,
]);
/** What each question is about, of the registry. */
export const HELD_ABOUT = held("held_about", "question", INQUIRY, (t) => [
  sql`CREATE TABLE ${t} (question TEXT NOT NULL, entity TEXT NOT NULL, PRIMARY KEY (question, entity))`,
  sql`CREATE INDEX ${t}_by_entity ON ${t} (entity)`,
]);
/** The legs of live bases, their `version` empty, and of accepted versions, that name a passage or a norm. A hunch is
 *  none. */
export const HELD_LEG = held("held_leg", "question", INQUIRY, (t) => [
  sql`CREATE TABLE ${t} (question TEXT NOT NULL, version TEXT NOT NULL, leg TEXT NOT NULL, kind TEXT NOT NULL, target TEXT NOT NULL, place TEXT NOT NULL, role TEXT NOT NULL, PRIMARY KEY (question, version, leg))`,
  sql`CREATE INDEX ${t}_by_target ON ${t} (target, place)`,
]);
/** The conclusions projects stand on. */
export const HELD_CONCLUSION = held("held_conclusion", "question", INQUIRY, (t) => [
  sql`CREATE TABLE ${t} (question TEXT NOT NULL, project TEXT NOT NULL, version TEXT NOT NULL, digest TEXT NOT NULL, words TEXT NOT NULL, PRIMARY KEY (question, project))`,
]);
/** The entities each cited document concerns by a resolution that is established. */
export const HELD_CONCERN = held("held_concern", "document", "@civicsmith/substrate-entities", (t) => [
  sql`CREATE TABLE ${t} (document TEXT NOT NULL, entity TEXT NOT NULL, PRIMARY KEY (document, entity))`,
  sql`CREATE INDEX ${t}_by_entity ON ${t} (entity)`,
]);
/** The money facts that name both a payer and a payee. `swept` is the sweep that last found each. */
export const HELD_AMOUNT = held("held_amount", null, "@civicsmith/substrate-money", (t) => [
  sql`CREATE TABLE ${t} (fact TEXT PRIMARY KEY, alike TEXT NOT NULL, swept INTEGER NOT NULL)`,
  sql`CREATE INDEX ${t}_by_alike ON ${t} (alike)`,
]);

/** How far each feed was read, the last position each feed of this package's gave, and where the sweep of what has no
 *  feed stands. It never leaves, so a copy put back reads every feed from its start. */
export const REACHED = table("reached", (t) => [sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value TEXT NOT NULL)`], {
  exportClass: "never",
});
/** The secret positions are sealed under, which no answer tells. */
export const SECRET = table("secret", (t) => [sql`CREATE TABLE ${t} (one INTEGER PRIMARY KEY, secret TEXT NOT NULL)`], {
  exportClass: "never",
});

/** The tables whose rows are one candidate's and go with it, each by its column `candidate`. */
export const OF_ONE: readonly TableDeclaration[] = Object.freeze([
  ...[STANDS_ON, SIDE, RUN, ACT, WORDS, EVIDENCE, TAKEN, RECOMMENDATION, REASONS],
  ...[ASKING, ASKED_WORDS, NAMED, RESPONSE, RESPONSE_WORDS, CHANGED, CANDIDATE],
]);
/** The tables made from what other packages hold. */
export const MADE: readonly TableDeclaration[] = Object.freeze([
  ...[HELD_CLAIM, HELD_ABOUT, HELD_LEG, HELD_CONCLUSION, HELD_CONCERN, HELD_AMOUNT],
]);
export const TABLES: readonly TableDeclaration[] = Object.freeze([
  ...OF_ONE,
  EXPLORED,
  UNDER_HOLD,
  GONE,
  ...MADE,
  REACHED,
  SECRET,
]);
