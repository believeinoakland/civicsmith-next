// The tables of what a breach did and of what cured it. No statement applies a call's sight, so every read does
// (`eyes.ts`).
//
// Each row goes, in a purge and before an expunging's litigation hold, with the bundle whose own act wrote it: a part of a
// harm, with what was said of it; or, of a cure, the determination of the breach. Words, and a person named as harmed,
// stand in tables of their own, so that they can be expunged and what was done stays.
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

/** One act on one record: `did` is a key of `TELLS` (`acts.ts`); `on_bundle`, the determination or the part it is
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
/** A cure is named by the act that linked it. What cured the breach is one of two: `curing`, the determination of the later
 *  act; or `undone_document` and `undone_address`, the piece of the office's own document, with the dated fact that gave
 *  that document's day (`dated`) and the event by which the record told that it is the office's (`shown_in`). The address
 *  is empty once the document is gone. */
export const CURE = table(
  "cure",
  (t) => [
    sql`CREATE TABLE ${t} (cure TEXT PRIMARY KEY, breach TEXT NOT NULL, norm TEXT NOT NULL, portion TEXT, cured_by TEXT NOT NULL, ended TEXT)`,
    sql`CREATE INDEX ${t}_of ON ${t} (breach)`,
    sql`CREATE INDEX ${t}_by ON ${t} (cured_by)`,
  ],
  "breach",
  "exported",
  [],
  [
    {
      step: 2,
      statements: (t) => [
        sql`ALTER TABLE ${t} ADD COLUMN curing TEXT`,
        sql`UPDATE ${t} SET curing = cured_by`,
        sql`DROP INDEX ${t}_by`,
        sql`ALTER TABLE ${t} DROP COLUMN cured_by`,
        sql`ALTER TABLE ${t} ADD COLUMN undone_document TEXT`,
        sql`ALTER TABLE ${t} ADD COLUMN undone_address TEXT`,
        sql`ALTER TABLE ${t} ADD COLUMN dated TEXT`,
        sql`ALTER TABLE ${t} ADD COLUMN shown_in TEXT`,
        sql`CREATE INDEX ${t}_by_act ON ${t} (curing)`,
      ],
    },
  ],
);
/** Whether a cure stood when that was last told, so that whatever moves it is told once. How it stands is worked out. */
export const CURE_TOLD = table(
  "cure_told",
  (t) => [sql`CREATE TABLE ${t} (cure TEXT PRIMARY KEY, breach TEXT NOT NULL, stands INTEGER NOT NULL)`],
  "breach",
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

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  ACT,
  WORDS,
  STOOD,
  CONSEQUENCE,
  HARMED,
  STATEMENT,
  CURE,
  CURE_TOLD,
  IN_COPY,
]);
