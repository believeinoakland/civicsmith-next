// Inquiry's tables in the meaning scope. A question's words, its legs and its versions are its document's; here stands
// what is read across questions, what may not stand in a document every member may read, and what each consumer keeps.
// No statement applies a call's sight, so every read does. A purge of a question's bundle clears every row of it.
import { declareTable, type ExportClass, type Statement, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";

type Creating = Parameters<Parameters<typeof declareTable>[0]["migrations"][number]["statements"]>[0];

const table = (
  name: string,
  bundleColumn: string | null,
  create: (table: Creating) => readonly Statement[],
  more: { readonly key?: readonly string[]; readonly exportClass?: ExportClass } = {},
): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: more.key === undefined ? "mutable" : "append-only",
      key: more.key ?? [],
      purge: "clear",
      exportClass: more.exportClass ?? "exported",
      bundleColumn,
      migrations: [{ step: 1, statements: create }],
    }),
    `the table ${name}`,
  );

/** Every question by the order it was made in, with what a list and a consumer pick it by: its state, whether it is
 *  limited, the requirement it asks about, and since when it waits for a member, `null` once one acted. */
export const QUESTION = table("question", "question", (t) => [
  sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, question TEXT NOT NULL UNIQUE, state TEXT NOT NULL, limited INTEGER NOT NULL, made_at TEXT NOT NULL, norm TEXT, portion TEXT, waits_since INTEGER, words TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_norm ON ${t} (norm)`,
  sql`CREATE INDEX ${t}_by_wait ON ${t} (waits_since)`,
]);

/** The project a question was asked in, or the one a run that surfaced it was over; it is told only to whoever may
 *  learn of that project, so no document holds it and no export carries it. */
// canon:ws55pr — The question, its legs and its versions are team-wide; a project's stance names the project as its focus
export const ASKED_IN = table(
  "asked_in",
  "question",
  (t) => [
    sql`CREATE TABLE ${t} (question TEXT PRIMARY KEY, project TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_project ON ${t} (project)`,
  ],
  { exportClass: "never" },
);

/** Why the machine surfaced a question and in which run, with the key its words are known again by. `fenced` says that
 *  the run was over a hidden project, so that where the project is not held here nobody is told of the run. */
export const SURFACED = table("surfaced", "question", (t) => [
  sql`CREATE TABLE ${t} (question TEXT PRIMARY KEY, words_key TEXT NOT NULL, run TEXT, fenced INTEGER NOT NULL, why TEXT)`,
  sql`CREATE INDEX ${t}_by_words ON ${t} (words_key)`,
]);
/** What a surfaced question rose from, in the order given. */
export const INSTANCE = table("instance", "question", (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, question TEXT NOT NULL, instance TEXT NOT NULL, UNIQUE (question, instance))`,
]);
/** The questions a package opened, by its own name for what each is about. */
export const OPENED = table("opened", "question", (t) => [
  sql`CREATE TABLE ${t} (question TEXT PRIMARY KEY, owner TEXT NOT NULL, about TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_about ON ${t} (owner, about)`,
]);

/** What each question is about, an entity or a document. */
export const SUBJECT = table("subject", "question", (t) => [
  sql`CREATE TABLE ${t} (question TEXT NOT NULL, subject TEXT NOT NULL, PRIMARY KEY (question, subject))`,
  sql`CREATE INDEX ${t}_by_subject ON ${t} (subject)`,
]);

/** Every leg by what it rests on: of the live basis (`version` is empty), withdrawn from it, or of a version, with where
 *  that version stands. `address` is a passage's; `edition` a published or another team's. */
export const LEG = table("leg", "question", (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, question TEXT NOT NULL, version TEXT NOT NULL, leg TEXT NOT NULL, place INTEGER NOT NULL, kind TEXT NOT NULL, target TEXT NOT NULL, address TEXT, edition INTEGER, role TEXT NOT NULL, stands TEXT NOT NULL, UNIQUE (question, version, leg))`,
  sql`CREATE INDEX ${t}_by_target ON ${t} (target, address)`,
]);
/** How what a leg names stood when the leg was written, by which a later reading tells what became of it. */
// canon:zj8j2j — The obligation is derived on read from facts about the target
export const STOOD = table("stood", "question", (t) => [
  sql`CREATE TABLE ${t} (question TEXT NOT NULL, version TEXT NOT NULL, leg TEXT NOT NULL, stood TEXT NOT NULL, PRIMARY KEY (question, version, leg))`,
]);

/** What was done to each question. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export const ACT = table(
  "act",
  "question",
  (t) => [
    sql`CREATE TABLE ${t} (question TEXT NOT NULL, n INTEGER NOT NULL, did TEXT NOT NULL, by_actor TEXT, at TEXT NOT NULL, reason TEXT, leg TEXT, target TEXT, event TEXT, version TEXT, words TEXT, wait TEXT, proposal TEXT)`,
  ],
  { key: ["question", "n"] },
);

export const WAIT = table("wait", "question", (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, wait TEXT NOT NULL UNIQUE, question TEXT NOT NULL, what TEXT NOT NULL, from_whom TEXT, by_day TEXT NOT NULL, set_by TEXT NOT NULL, set_in TEXT, looked_by TEXT, looked_at TEXT, looked_note TEXT, answered INTEGER NOT NULL, ended INTEGER NOT NULL)`,
  sql`CREATE INDEX ${t}_by_question ON ${t} (question)`,
  sql`CREATE INDEX ${t}_by_setter ON ${t} (set_by, ended)`,
]);
/** Each member's own reminder of a wait, which nobody else is told of. */
// canon:sfza3r — A wait on a question is seen wherever the question is; a reminder only by the member who asked for it
export const REMINDER = table(
  "reminder",
  "question",
  (t) => [
    sql`CREATE TABLE ${t} (question TEXT NOT NULL, wait TEXT NOT NULL, member TEXT NOT NULL, on_day TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (wait, member))`,
    sql`CREATE INDEX ${t}_by_member ON ${t} (member)`,
  ],
  { exportClass: "never" },
);

/** The latest each project told of what it makes of each question. */
// canon:pksm4g — Anything that gathers across scopes is a read model fed by the change feed, never a join
export const DRAWING = table(
  "drawing",
  "question",
  (t) => [
    sql`CREATE TABLE ${t} (question TEXT NOT NULL, project TEXT NOT NULL, told INTEGER NOT NULL, draws INTEGER NOT NULL, since TEXT NOT NULL, drawing TEXT NOT NULL, PRIMARY KEY (question, project))`,
    sql`CREATE INDEX ${t}_by_project ON ${t} (project, draws)`,
  ],
  { exportClass: "never" },
);

/** What changed on questions, for the packages whose own records stand on them. */
export const CHANGED = table("changed", "question", (t) => [
  sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY, question TEXT NOT NULL, what TEXT NOT NULL, version TEXT, at TEXT NOT NULL)`,
]);
/** The questions of which some project came to make something else, never which project. */
export const DRAWING_MOVED = table(
  "drawing_moved",
  "question",
  (t) => [sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY, question TEXT NOT NULL, at TEXT NOT NULL)`],
  { exportClass: "never" },
);
/** What was expunged of a question while a litigation hold covered it, or could not be asked. */
export const UNDER_HOLD = table("under_hold", "question", (t) => [
  sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY, question TEXT NOT NULL, ground TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, hold TEXT NOT NULL)`,
]);

/** A version as the machine proposed it, apart from the question's document until a member decides. `fenced` is as
 *  `SURFACED` has it. */
// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
export const SUGGESTION = table("suggestion", "question", (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, proposal TEXT NOT NULL UNIQUE, question TEXT NOT NULL, request TEXT, proposed TEXT NOT NULL, legs TEXT NOT NULL, by_actor TEXT NOT NULL, machine INTEGER NOT NULL, run TEXT, fenced INTEGER NOT NULL, at TEXT NOT NULL, uptake TEXT, version TEXT, decided_by TEXT, decided_at TEXT, reason TEXT)`,
  sql`CREATE INDEX ${t}_by_question ON ${t} (question)`,
]);
/** The project the run of a suggestion was over. */
export const SUGGESTED_IN = table(
  "suggested_in",
  "question",
  (t) => [sql`CREATE TABLE ${t} (question TEXT NOT NULL, proposal TEXT PRIMARY KEY, project TEXT NOT NULL)`],
  { exportClass: "never" },
);

/** Each pairing of a leg on a passage with a newer copy of its document, or its document read again: whether its holder
 *  is told, since when, and who answered it and how. How the passage stands there is never kept. */
// canon:07z04q — One notice goes to each holder for each pairing of a reference and a newer capture
export const PAIRING = table("pairing", "question", (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, question TEXT NOT NULL, version TEXT NOT NULL, leg TEXT NOT NULL, document TEXT NOT NULL, reading TEXT NOT NULL, told INTEGER NOT NULL, at TEXT NOT NULL, closed TEXT, UNIQUE (question, version, leg, document, reading))`,
  sql`CREATE INDEX ${t}_by_open ON ${t} (told, closed)`,
]);

/** The parts newly cited that `intake/interpretation` has still to be asked to interpret. */
export const CITED_OWED = table("cited_owed", "question", (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, question TEXT NOT NULL, document TEXT NOT NULL, address TEXT NOT NULL, since INTEGER NOT NULL, tries INTEGER NOT NULL, due INTEGER NOT NULL, UNIQUE (question, document, address))`,
  sql`CREATE INDEX ${t}_by_due ON ${t} (due)`,
]);

/** Each move of a published edition a cascade was set off here for, in that order, which an edge cannot say. */
export const EDITION_MOVED = table("edition_moved", null, (t) => [
  sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, case_id TEXT NOT NULL, edition INTEGER NOT NULL, became TEXT NOT NULL, at TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_case ON ${t} (case_id, n)`,
]);

/** A question's strength as last worked out, for a search alone; how often it went stale after, and `since` when. */
// canon:xndp3h — Strength is derived, never stated
export const LETTER = table(
  "letter",
  "question",
  (t) => [
    sql`CREATE TABLE ${t} (question TEXT PRIMARY KEY, capture TEXT NOT NULL, connection TEXT NOT NULL, stale INTEGER NOT NULL, since INTEGER, at TEXT)`,
  ],
  { exportClass: "never" },
);

/** How far each consumer has read each feed, and the last position each feed of this package's gave. */
export const REACHED = table(
  "reached",
  null,
  (t) => [sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value TEXT NOT NULL)`],
  { exportClass: "administrators_only" },
);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  QUESTION,
  ASKED_IN,
  SURFACED,
  INSTANCE,
  OPENED,
  SUBJECT,
  LEG,
  STOOD,
  ACT,
  WAIT,
  REMINDER,
  DRAWING,
  CHANGED,
  DRAWING_MOVED,
  UNDER_HOLD,
  SUGGESTION,
  SUGGESTED_IN,
  PAIRING,
  CITED_OWED,
  EDITION_MOVED,
  LETTER,
  REACHED,
]);
