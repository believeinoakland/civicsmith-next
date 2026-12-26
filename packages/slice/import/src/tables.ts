// Import's tables in the meaning scope. The edition itself and its files are `slice/import-keeping`'s. What belongs here
// to one edition has its id in the column `edition`, and goes with it. Every text a member or another team wrote stands in a table of
// texts, by what wrote it, so that it can be removed and what was done stays.
import { declareTable, type ExportClass, type Statement, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";

type Creating = Parameters<Parameters<typeof declareTable>[0]["migrations"][number]["statements"]>[0];
type More = {
  readonly key?: readonly string[];
  readonly exportClass?: ExportClass;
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
      bundleColumn: null,
      migrations: [{ step: 1, statements: create }],
    }),
    `the table ${name}`,
  );
const OF_EDITION = { key: ["edition"] } as const;
const NEVER = { exportClass: "never" } as const;

/** How often what an act judging an edition must have seen of it changed: by this it is told that it moved since. */
// canon:343836 — A write over a stale base is never silently applied
export const REV = table(
  "rev",
  (t) => [sql`CREATE TABLE ${t} (edition TEXT PRIMARY KEY, rev INTEGER NOT NULL)`],
  OF_EDITION,
);

// ---- members' acts ----

/** Every text written on an edition or a case, by the act that wrote it and what it is there. `home` is the edition's
 *  id. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const WORDS = table(
  "words",
  (t) => [
    sql`CREATE TABLE ${t} (home TEXT NOT NULL, act TEXT NOT NULL, kind TEXT NOT NULL, words TEXT NOT NULL, PRIMARY KEY (home, act, kind))`,
  ],
  { key: ["home", "act"] },
);
/** The acts whose words were expunged. */
export const GONE_WORDS = table(
  "gone_words",
  (t) => [
    sql`CREATE TABLE ${t} (home TEXT NOT NULL, act TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, ground TEXT NOT NULL, PRIMARY KEY (home, act))`,
  ],
  { key: ["home", "act"] },
);
/** The findings accepted, a row for each act that accepted one. `gaps` are the names of those stated for it, `kept` the
 *  acts that kept it, and `settled` the last move of the publisher's that an act on it has taken in. */
// canon:hb48e3 — A team accepts finding by finding or the whole case in one act, and never a finding that did not recreate
export const ACCEPTED = table(
  "accepted",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, edition TEXT NOT NULL, act TEXT NOT NULL, finding TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, credit TEXT NOT NULL, gaps TEXT NOT NULL, kept TEXT NOT NULL, settled INTEGER NOT NULL, stands_since TEXT NOT NULL, suspended TEXT, withdrawn TEXT, withdrawn_by TEXT, withdrawn_at TEXT)`,
    sql`CREATE INDEX ${t}_by_finding ON ${t} (edition, finding, n)`,
    sql`CREATE INDEX ${t}_by_act ON ${t} (act)`,
  ],
  OF_EDITION,
);
/** What an act stated of each gap: which statement of the act's, by its place, and what the gap was. */
export const STATED = table(
  "stated",
  (t) => [
    sql`CREATE TABLE ${t} (edition TEXT NOT NULL, act TEXT NOT NULL, gap TEXT NOT NULL, place INTEGER NOT NULL, said TEXT NOT NULL, PRIMARY KEY (edition, act, gap))`,
  ],
  OF_EDITION,
);
/** The acts by which acceptances were kept. */
export const KEPT = table(
  "kept",
  (t) => [
    sql`CREATE TABLE ${t} (act TEXT PRIMARY KEY, edition TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL)`,
  ],
  OF_EDITION,
);
export const FLAG = table(
  "flag",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, flag TEXT NOT NULL UNIQUE, edition TEXT NOT NULL, finding TEXT, by_actor TEXT NOT NULL, at TEXT NOT NULL, cleared_by TEXT, cleared_at TEXT)`,
    sql`CREATE INDEX ${t}_by_edition ON ${t} (edition, n)`,
  ],
  OF_EDITION,
);
/** What was done to each case, in order. `act` names the words written with it, `flag` the flag it is of, by which it is
 *  seen, and `move` what the publisher did. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export const DONE = table(
  "done",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY, imported TEXT NOT NULL, edition TEXT, number INTEGER, did TEXT NOT NULL, by_actor TEXT, at TEXT NOT NULL, said TEXT, act TEXT, flag TEXT, move INTEGER)`,
    sql`CREATE INDEX ${t}_by_imported ON ${t} (imported, n)`,
  ],
  { key: ["imported", "edition"] },
);

// ---- the feeds ----

/** What happened to an edition that work resting on it must hear of. */
export const CHANGE = table(
  "change",
  (t) => [
    sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY, imported TEXT NOT NULL, edition TEXT NOT NULL, number INTEGER NOT NULL, at TEXT NOT NULL, happened TEXT NOT NULL, findings TEXT, move INTEGER)`,
  ],
  { key: ["imported"] },
);
/** What was expunged while a litigation hold stood or could not be asked. */
export const UNDER_HOLD = table("under_hold", (t) => [
  sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY, imported TEXT NOT NULL, number INTEGER, ground TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, hold TEXT NOT NULL)`,
]);
// ---- what never leaves ----

/** How far each feed was read, and the last position each feed of this package's gave. */
export const REACHED = table(
  "reached",
  (t) => [sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value INTEGER NOT NULL)`],
  NEVER,
);
/** The secret positions are sealed under, which no answer tells. */
export const SECRET = table(
  "secret",
  (t) => [sql`CREATE TABLE ${t} (one INTEGER PRIMARY KEY, secret TEXT NOT NULL)`],
  NEVER,
);

/** The tables whose rows are one edition's and go with it, each by its column `edition`. */
export const OF_ONE: readonly TableDeclaration[] = Object.freeze([REV, ACCEPTED, STATED, KEPT, FLAG]);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  ...OF_ONE,
  WORDS,
  GONE_WORDS,
  DONE,
  CHANGE,
  UNDER_HOLD,
  REACHED,
  SECRET,
]);
