// The tables of every section. No statement applies a call's sight, so every read does (`eyes.ts`).
//
// Each row goes, in a purge and before an expunging's litigation hold, with the determination whose own act
// wrote it, its looks among them. What is of a comparison goes with its project. Words stand in a table of their own, so
// that they can be expunged and what was done stays.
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

/** One act on one record: `did` is a key of `EFFECTS` (`effects.ts`); `on_bundle`, the determination it is on; and
 *  `slots`, each text it wrote, by its slot, with the draft's mark. A slot named here with no row in `words` was
 *  expunged. */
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
/** One norm set beside the act, with its rows. What the evidence shows of it is `slice/norm-answers`' alone. */
export const JUDGED = table(
  "judged",
  (t) => [
    sql`CREATE TABLE ${t} (determination TEXT NOT NULL, place INTEGER NOT NULL, norm TEXT NOT NULL, portion TEXT, outcome TEXT NOT NULL, rows TEXT NOT NULL, questions TEXT NOT NULL, PRIMARY KEY (determination, place))`,
    sql`CREATE INDEX ${t}_by_norm ON ${t} (norm)`,
  ],
  "determination",
  "exported",
  [],
  [
    {
      step: 2,
      statements: (t) => [
        sql`UPDATE ${t} SET rows = (SELECT json_group_array(json_remove(value, '$.reading')) FROM json_each(${t}.rows))`,
        sql`ALTER TABLE ${t} DROP COLUMN outcome`,
        sql`ALTER TABLE ${t} DROP COLUMN questions`,
      ],
    },
  ],
);
/** Why the act fell short, each time it was said after the determination was made: the act that said it, and what shows it,
 *  `NULL` where what was said was taken back. The newest holds, and before any what the making of it said. */
export const CAUSE = table(
  "cause",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, act TEXT NOT NULL UNIQUE, determination TEXT NOT NULL, shown_by TEXT)`,
    sql`CREATE INDEX ${t}_of ON ${t} (determination, n)`,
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
 *  `about` is the determination that names it. */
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
/** Each time a determination read undetermined: since which look (`act`), from when until when, `NULL` while it does, and
 *  by which causes, each with what it is about (`CauseNoted` of `falls.ts`). */
export const FELL = table(
  "determination_fell",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, determination TEXT NOT NULL, act TEXT NOT NULL, from_at TEXT NOT NULL, until_at TEXT, causes TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_of ON ${t} (determination, n)`,
  ],
  "determination",
  "exported",
);

// ---- comparisons ----

/** One held apart: open, or set aside, by whom and when as JSON, until a determination draws on it. What was sent, and why
 *  it was set aside, stand in `comparison_words`. */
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
/** One a determination drew on, which leaves `comparison` as it is drawn on. Which determinations did is on them. Of one
 *  that had been set aside there is besides: its place among those held apart, its request, and by whom and when it was
 *  set aside and then drawn on, as JSON, with why in `comparison_content`. */
export const COMPARISON_USED = table(
  "comparison_used",
  (t) => [
    sql`CREATE TABLE ${t} (proposal TEXT PRIMARY KEY, project TEXT NOT NULL, event TEXT NOT NULL, office TEXT NOT NULL, machine INTEGER NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL)`,
  ],
  "project",
  "exported",
  [],
  [
    {
      step: 2,
      statements: (t) => [
        sql`ALTER TABLE ${t} ADD COLUMN n INTEGER`,
        sql`ALTER TABLE ${t} ADD COLUMN request TEXT`,
        sql`ALTER TABLE ${t} ADD COLUMN aside TEXT`,
        sql`ALTER TABLE ${t} ADD COLUMN taken TEXT`,
      ],
    },
  ],
);
export const COMPARISON_CONTENT = table(
  "comparison_content",
  (t) => [sql`CREATE TABLE ${t} (proposal TEXT PRIMARY KEY, project TEXT NOT NULL, content TEXT NOT NULL)`],
  "project",
  "exported",
  ["proposal"],
  [{ step: 2, statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN reason TEXT`] }],
);

// ---- what is told, and what the consumer keeps ----

/** `unpublished` is whether the determination rested, from the change on, on a held finding not yet published: `NULL` of a
 *  change told before that was kept. `causes` is the acts that `causes` of `DeterminationsChanged` has, as JSON. */
export const CHANGED = table(
  "changed",
  (t) => [
    sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY, determination TEXT NOT NULL, project TEXT NOT NULL, did TEXT NOT NULL, at TEXT NOT NULL)`,
  ],
  "determination",
  "never",
  [],
  [
    { step: 2, statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN unpublished INTEGER`] },
    { step: 3, statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN causes TEXT`] },
  ],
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
/** Each time the outcome of a norm of a determination came to be another since the look `act`, as the feed of
 *  `slice/norm-answers` told it: the norm (`normKey`), the outcome it had, `NULL` for none; the part of
 *  the norm that one spoke of, `NULL` for all of it; and whose act it was. */
export const RESTATED = table(
  "restated",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, determination TEXT NOT NULL, act TEXT NOT NULL, norm TEXT NOT NULL, had TEXT, part TEXT, by_actor TEXT, at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_of ON ${t} (determination, n)`,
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
/** How far each feed was read, the last position given in one here, and the secret that positions,
 *  `DeterminationSeen` and what a figure's pin holds of its standing are made under. */
export const KEPT = table(
  "kept",
  (t) => [sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value TEXT NOT NULL)`],
  null,
  "never",
);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  ACT,
  WORDS,
  DETERMINATION,
  JUDGED,
  CAUSE,
  RESTS,
  STOOD,
  FELL,
  COMPARISON,
  COMPARISON_WORDS,
  COMPARISON_USED,
  COMPARISON_CONTENT,
  CHANGED,
  UNDER_HOLD,
  RESTATED,
  IN_COPY,
  MOVED,
  KEPT,
]);
