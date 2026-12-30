// This package's tables in the meaning scope: what pairs are formed from, made from what other packages hold, by ids and
// digests; and the questions that explored a respect. A row's bundle column names the question or document it goes with
// when that is purged.

import { declareExpungedTables, type ExpungedTables } from "@civicsmith/kernel-passages";
import { declareTable, type ExportClass, type Statement, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";

type Creating = Parameters<Parameters<typeof declareTable>[0]["migrations"][number]["statements"]>[0];
type More = { readonly bundle?: string; readonly exportClass?: ExportClass; readonly derivedFrom?: readonly string[] };

const table = (name: string, create: (table: Creating) => readonly Statement[], more: More = {}): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "mutable",
      key: [],
      purge: "clear",
      exportClass: more.exportClass ?? "exported",
      derivedFrom: more.derivedFrom ?? [],
      bundleColumn: more.bundle ?? null,
      migrations: [{ step: 1, statements: create }],
    }),
    `the table ${name}`,
  );

// ---- what was explored ----

/** Each time that a respect was explored for a question a candidate was taken up as. The question that explored it
 *  stands apart, so that a purge of either takes every row that names it. */
// canon:a19qth — Purge clears declared tables only, and names the store it clears
export const EXPLORED = table(
  "explored",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, question TEXT NOT NULL, respect TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_question ON ${t} (question, respect)`,
  ],
  { bundle: "question" },
);
/** The question that explored it, by the number of the row above. */
export const EXPLORED_BY = table(
  "explored_by",
  (t) => [sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, child TEXT NOT NULL UNIQUE)`],
  { bundle: "child" },
);

// ---- what pairs are formed from ----

const INQUIRY = "@civicsmith/slice-inquiry";
const held = (name: string, bundle: string, from: string, create: (table: Creating) => readonly Statement[]) =>
  table(name, create, { derivedFrom: [from], bundle });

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
/** The questions whose claim a project stands on, by the digest of its words. */
export const HELD_CONCLUSION = held("held_conclusion", "question", INQUIRY, (t) => [
  sql`CREATE TABLE ${t} (question TEXT NOT NULL, project TEXT NOT NULL, words TEXT NOT NULL, PRIMARY KEY (question, project))`,
]);
/** The entities each cited document concerns by a resolution that is established. */
export const HELD_CONCERN = held("held_concern", "document", "@civicsmith/substrate-entities", (t) => [
  sql`CREATE TABLE ${t} (document TEXT NOT NULL, entity TEXT NOT NULL, PRIMARY KEY (document, entity))`,
  sql`CREATE INDEX ${t}_by_entity ON ${t} (entity)`,
]);
/** The money facts that name both a payer and a payee, `alike` being what two for one payment share; and the document
 *  each was read from, `null` for one in a table's row. */
export const HELD_AMOUNT = held("held_amount", "document", "@civicsmith/substrate-money", (t) => [
  sql`CREATE TABLE ${t} (fact TEXT PRIMARY KEY, alike TEXT NOT NULL, document TEXT)`,
  sql`CREATE INDEX ${t}_by_alike ON ${t} (alike)`,
  sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
]);

/** How far each feed was read. It never leaves, so a copy put back reads every feed from its start. */
export const REACHED = table("reached", (t) => [sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value TEXT NOT NULL)`], {
  exportClass: "never",
});

/** The tables by which this package follows documents whose file gave way (`filesGone` of `src/consumer.ts`). It leaves no note
 *  in the last: a pair is judged as it is asked for, and says itself what went. */
export const EXPUNGED: ExpungedTables = declareExpungedTables();

/** The tables made from what other packages hold. */
export const MADE: readonly TableDeclaration[] = Object.freeze([
  ...[HELD_CLAIM, HELD_ABOUT, HELD_LEG, HELD_CONCLUSION, HELD_CONCERN, HELD_AMOUNT],
]);
export const TABLES: readonly TableDeclaration[] = Object.freeze([
  EXPLORED,
  EXPLORED_BY,
  ...MADE,
  REACHED,
  EXPUNGED.read,
  EXPUNGED.gone,
  EXPUNGED.gaveWay,
  EXPUNGED.notes,
]);
