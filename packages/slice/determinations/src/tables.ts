// The tables of every section. No statement applies a call's sight, so every read does (`eyes.ts`).
//
// Each row goes, in a purge and before an expunging's litigation hold, with the bundle whose own act wrote it: a
// determination (with its looks and the cures of its breach), or one part of a harm (with what was said of it). What
// is of a comparison goes with its project. Words, and a person named as harmed, stand in tables of their own, so that
// they can be expunged and what was done stays.
import { declareTable, type ExportClass, type Statement, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./values.ts";

type Migration = Parameters<typeof declareTable>[0]["migrations"][number];
type Creating = Parameters<Migration["statements"]>[0];
const table = (
  name: string,
  create: (table: Creating) => readonly Statement[],
  bundleColumn: string | null,
  exportClass: ExportClass,
  key: readonly string[] = [],
  since: readonly Migration[] = [],
): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "mutable",
      key,
      purge: "clear",
      exportClass,
      derivedFrom: [],
      bundleColumn,
      // A change to a merged table is a step more (`since`), never another first step.
      migrations: [{ step: 1, statements: create }, ...since],
    }),
    `the table ${name}`,
  );

// ---- acts and their words ----

/** One act on one record: `did` is a key of `EFFECTS` (`effects.ts`); `on_bundle`, the determination or the part it is
 *  on; and `slots`, each text it wrote, by its slot, with the draft's mark. A slot named here with no row in `words`
 *  was expunged. */
export const ACT = table(
  "act",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, act TEXT NOT NULL UNIQUE, did TEXT NOT NULL, project TEXT NOT NULL, on_bundle TEXT, by_actor TEXT NOT NULL, at TEXT NOT NULL, slots TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_on ON ${t} (on_bundle, n)`,
  ],
  "on_bundle",
  "exported",
);
/** The only copy that anything reads of what a member wrote. A bundle's document is written from it (`bundles.ts`). */
export const WORDS = table(
  "words",
  (t) => [
    sql`CREATE TABLE ${t} (act TEXT NOT NULL, slot TEXT NOT NULL, on_bundle TEXT NOT NULL, words TEXT NOT NULL, PRIMARY KEY (act, slot))`,
    sql`CREATE INDEX ${t}_on ON ${t} (on_bundle)`,
  ],
  "on_bundle",
  "exported",
  ["act", "slot"],
);

// ---- determinations ----

/** `line` is the first determination of its line. Which one took its place is read from `supersedes`, which no two
 *  can share. */
export const DETERMINATION = table(
  "determination",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, determination TEXT NOT NULL UNIQUE, line TEXT NOT NULL, supersedes TEXT UNIQUE, project TEXT NOT NULL, event TEXT NOT NULL, office TEXT NOT NULL, shown_by TEXT NOT NULL, cause_shown_by TEXT, comparison TEXT, act TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_line ON ${t} (line, n)`,
    sql`CREATE INDEX ${t}_by_project ON ${t} (project, n)`,
    sql`CREATE INDEX ${t}_by_event ON ${t} (event, n)`,
    sql`CREATE INDEX ${t}_by_office ON ${t} (office, n)`,
  ],
  "determination",
  "exported",
);
/** One norm of a determination, as the member found it, with its rows and its open questions. */
export const JUDGED = table(
  "judged",
  (t) => [
    sql`CREATE TABLE ${t} (determination TEXT NOT NULL, place INTEGER NOT NULL, norm TEXT NOT NULL, portion TEXT, outcome TEXT NOT NULL, rows TEXT NOT NULL, questions TEXT NOT NULL, PRIMARY KEY (determination, place))`,
    sql`CREATE INDEX ${t}_by_norm ON ${t} (norm)`,
  ],
  "determination",
  "exported",
);
/** A finding a determination rests on, pinned at one look (`act`): those of the latest look are the ones it rests on
 *  now. `work` and `finding` name it by its arm (`spelling.ts`). */
export const RESTS = table(
  "rests",
  (t) => [
    sql`CREATE TABLE ${t} (act TEXT NOT NULL, place INTEGER NOT NULL, determination TEXT NOT NULL, arm TEXT NOT NULL, work TEXT NOT NULL, finding TEXT NOT NULL, pin TEXT NOT NULL, PRIMARY KEY (act, place))`,
    sql`CREATE INDEX ${t}_of ON ${t} (determination)`,
    sql`CREATE INDEX ${t}_by_finding ON ${t} (finding)`,
    sql`CREATE INDEX ${t}_by_work ON ${t} (work)`,
  ],
  "determination",
  "exported",
);
/** What else stood at one look: `what` it is (`StoodWhat` of `kept.ts`), `name`, which of them, and what stood of it.
 *  `about` is the determination or the part of its harm that names it. */
export const STOOD = table(
  "stood",
  (t) => [
    sql`CREATE TABLE ${t} (act TEXT NOT NULL, about TEXT NOT NULL, what TEXT NOT NULL, name TEXT NOT NULL, pin TEXT NOT NULL, PRIMARY KEY (act, about, what, name))`,
    sql`CREATE INDEX ${t}_about ON ${t} (about)`,
    sql`CREATE INDEX ${t}_by_name ON ${t} (what, name)`,
  ],
  "about",
  "exported",
);
/** That a norm fell since the look `act`, by its place: it goes on until a member looks, though the norm was put back,
 *  and so it leaves with a copy, where what else the consumer noted does not. */
export const NORM_FELL = table(
  "norm_fell",
  (t) => [
    sql`CREATE TABLE ${t} (determination TEXT NOT NULL, act TEXT NOT NULL, place INTEGER NOT NULL, at TEXT NOT NULL, PRIMARY KEY (act, place))`,
    sql`CREATE INDEX ${t}_of ON ${t} (determination)`,
  ],
  "determination",
  "exported",
);

// ---- what a breach did, and what cured it ----

/** One part of a harm, under the determination it was recorded on; under which it is read now is worked out from the
 *  line. `replaces` is unique, so a part is replaced once. `entity` is of any arm but a person, who stands in
 *  `harmed`. */
export const CONSEQUENCE = table(
  "consequence",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, consequence TEXT NOT NULL UNIQUE, determination TEXT NOT NULL, norm TEXT NOT NULL, portion TEXT, affected TEXT NOT NULL, entity TEXT, measure TEXT NOT NULL, extent TEXT NOT NULL, period_from TEXT, period_to TEXT, question TEXT, answer TEXT, replaces TEXT UNIQUE, act TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_of ON ${t} (determination, n)`,
    sql`CREATE INDEX ${t}_by_question ON ${t} (question)`,
  ],
  "consequence",
  "exported",
);
export const HARMED = table(
  "harmed",
  (t) => [
    sql`CREATE TABLE ${t} (consequence TEXT PRIMARY KEY, entity TEXT NOT NULL, document TEXT NOT NULL, address TEXT NOT NULL)`,
  ],
  "consequence",
  "exported",
  ["consequence"],
);
export const STATEMENT = table(
  "statement",
  (t) => [
    sql`CREATE TABLE ${t} (act TEXT PRIMARY KEY, consequence TEXT NOT NULL, addressed INTEGER NOT NULL, how TEXT, shown_by TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_of ON ${t} (consequence)`,
  ],
  "consequence",
  "exported",
);
/** A cure is named by the act that linked it. */
export const CURE = table(
  "cure",
  (t) => [
    sql`CREATE TABLE ${t} (cure TEXT PRIMARY KEY, breach TEXT NOT NULL, norm TEXT NOT NULL, portion TEXT, cured_by TEXT NOT NULL, ended TEXT)`,
    sql`CREATE INDEX ${t}_of ON ${t} (breach)`,
    sql`CREATE INDEX ${t}_by ON ${t} (cured_by)`,
  ],
  "breach",
  "exported",
);
/** Whether a cure stood when that was last told, so that whatever moves it is told once. How it stands is worked out. */
export const CURE_TOLD = table(
  "cure_told",
  (t) => [sql`CREATE TABLE ${t} (cure TEXT PRIMARY KEY, breach TEXT NOT NULL, stands INTEGER NOT NULL)`],
  "breach",
  "never",
);

// ---- comparisons ----

/** One held apart: open, or set aside for good. What was sent, and why it was set aside, stand in `comparison_words`. */
export const COMPARISON = table(
  "comparison",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, proposal TEXT NOT NULL UNIQUE, project TEXT NOT NULL, event TEXT NOT NULL, office TEXT NOT NULL, request TEXT, machine INTEGER NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, state TEXT NOT NULL, aside TEXT)`,
    sql`CREATE INDEX ${t}_by_project ON ${t} (project, n)`,
  ],
  "project",
  "never",
);
export const COMPARISON_WORDS = table(
  "comparison_words",
  (t) => [
    sql`CREATE TABLE ${t} (proposal TEXT PRIMARY KEY, project TEXT NOT NULL, content TEXT NOT NULL, reason TEXT)`,
  ],
  "project",
  "never",
  ["proposal"],
);
/** One a determination drew on, which leaves `comparison` as it is drawn on. Which determinations did is on them. */
export const COMPARISON_USED = table(
  "comparison_used",
  (t) => [
    sql`CREATE TABLE ${t} (proposal TEXT PRIMARY KEY, project TEXT NOT NULL, event TEXT NOT NULL, office TEXT NOT NULL, machine INTEGER NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL)`,
  ],
  "project",
  "exported",
);
export const COMPARISON_CONTENT = table(
  "comparison_content",
  (t) => [sql`CREATE TABLE ${t} (proposal TEXT PRIMARY KEY, project TEXT NOT NULL, content TEXT NOT NULL)`],
  "project",
  "exported",
  ["proposal"],
);

// ---- what is told, and what the consumer keeps ----

/** `unpublished` is whether the determination rested, from the change on, on a held finding not yet published: `NULL` of a
 *  change told before that was kept. */
export const CHANGED = table(
  "changed",
  (t) => [
    sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY, determination TEXT NOT NULL, project TEXT NOT NULL, did TEXT NOT NULL, at TEXT NOT NULL)`,
  ],
  "determination",
  "never",
  [],
  [{ step: 2, statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN unpublished INTEGER`] }],
);
/** An expunging that went on while a hold stood, or could not be asked. */
export const UNDER_HOLD = table(
  "under_hold",
  (t) => [
    sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY, project TEXT NOT NULL, over TEXT NOT NULL, ground TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, hold TEXT NOT NULL)`,
  ],
  null,
  "never",
);
/** The note of a fall, one for each determination while it goes on: the look it fell since, and every cause found. */
export const NOTED = table(
  "noted",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, determination TEXT NOT NULL UNIQUE, act TEXT NOT NULL, causes TEXT NOT NULL, at TEXT NOT NULL)`,
  ],
  "determination",
  "never",
);
/** Whether a piece still stands in a newer copy of its document, asked once for each pairing; and anew while it can't be
 *  told (`stands` is `NULL`) for a reason that passes. */
export const IN_COPY = table(
  "in_copy",
  (t) => [
    sql`CREATE TABLE ${t} (about TEXT NOT NULL, document TEXT NOT NULL, address TEXT NOT NULL, copy TEXT NOT NULL, stands INTEGER, at TEXT NOT NULL, PRIMARY KEY (about, document, address, copy))`,
  ],
  "about",
  "never",
);
/** What the feeds beneath told that moved, by the thing it is about and when, as far as the consumer or a look read each
 *  (`moves.ts`). */
export const MOVED = table(
  "moved",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, feed TEXT NOT NULL, thing TEXT NOT NULL, position INTEGER NOT NULL, at TEXT NOT NULL, UNIQUE (feed, thing, position))`,
    sql`CREATE INDEX ${t}_by_feed ON ${t} (feed, n)`,
  ],
  null,
  "never",
);
/** How far each feed was read, the last position given in one here, and the secret that positions and
 *  `DeterminationSeen` are made under. */
export const KEPT = table(
  "kept",
  (t) => [sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value TEXT NOT NULL)`],
  null,
  "never",
);

/** The secret by which a figure's pin holds what was said of its standing. It goes wherever the pins go, for
 *  administrators alone, or a copy put back could compare none of them; and no read, log or refusal gives it. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
export const PIN_KEY = table(
  "pin_key",
  (t) => [sql`CREATE TABLE ${t} (one INTEGER PRIMARY KEY CHECK (one = 1), secret TEXT NOT NULL)`],
  null,
  "administrators_only",
);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  ACT,
  WORDS,
  DETERMINATION,
  JUDGED,
  RESTS,
  STOOD,
  NORM_FELL,
  CONSEQUENCE,
  HARMED,
  STATEMENT,
  CURE,
  CURE_TOLD,
  COMPARISON,
  COMPARISON_WORDS,
  COMPARISON_USED,
  COMPARISON_CONTENT,
  CHANGED,
  UNDER_HOLD,
  NOTED,
  IN_COPY,
  MOVED,
  KEPT,
  PIN_KEY,
]);
