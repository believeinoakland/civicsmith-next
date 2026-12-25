// Calendar's tables in the meaning scope, under no project: each is team data a whole-store purge clears, and none is
// keyed to a document. A withdrawal is written beside what it ends, never in its place.
import { declareTable, type ExportClass, type Migration, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";

const created = (statements: Migration["statements"]): readonly Migration[] => [{ step: 1, statements }];

const table = (
  name: string,
  exportClass: ExportClass,
  mode: "mutable" | "append-only",
  key: readonly string[],
  bundleColumn: string | null,
  migrations: readonly Migration[],
  derivedFrom: readonly string[] = [],
): TableDeclaration =>
  must(
    declareTable({ name, mode, key, purge: "clear", exportClass, derivedFrom, bundleColumn, migrations }),
    `the table ${name}`,
  );

/** Every version of every progression's definition: its key, version, name, the kinds it follows, its stages and
 *  basis (as JSON), who wrote it and when. */
// canon:1re6ad — A revision writes a new version with author, date and basis, and is refused without both parts of the basis
export const DEFINITION = table(
  "definition",
  "exported",
  "append-only",
  ["progression", "version"],
  null,
  created((t) => [
    sql`CREATE TABLE ${t} (progression TEXT NOT NULL, version INTEGER NOT NULL, name TEXT NOT NULL, follows TEXT NOT NULL, stages TEXT NOT NULL, basis TEXT NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
  ]),
);

/** Every item that stands in a stage of an instance: an event or a document, who placed it, when and why. One taken out
 *  again is moved whole to `taken_out`, so that whatever counts over this table counts only what stands. */
// canon:1t7tht — An instance is assembled by following one entity
export const PLACEMENT = table(
  "placement",
  "exported",
  "mutable",
  [],
  null,
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, progression TEXT NOT NULL, entity TEXT NOT NULL, stage TEXT NOT NULL, item TEXT NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL, UNIQUE (progression, entity, stage, item))`,
    sql`CREATE INDEX ${t}_by_item ON ${t} (item)`,
    sql`CREATE INDEX ${t}_by_entity ON ${t} (entity, progression)`,
  ]).concat({ step: 2, statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN reason TEXT`] }),
);

/** Every placing taken out of its stage again, as it stood in `placement`, with who took it out, when and why. The two
 *  tables share one line of numbers (`seq`), in the order placed. */
// canon:vh3ss6 — Each stage states what it presupposes, how many documents it holds, when its absence is overdue, and whether it is required
export const TAKEN_OUT = table(
  "taken_out",
  "exported",
  "append-only",
  ["seq"],
  null,
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER NOT NULL, progression TEXT NOT NULL, entity TEXT NOT NULL, stage TEXT NOT NULL, item TEXT NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL, reason TEXT, taken_by TEXT NOT NULL, taken_at TEXT NOT NULL, taken_reason TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_entity ON ${t} (entity, progression)`,
  ]),
);

/** Every exception document that discharges a stage's skip, with the bound its passage went unchecked at, or `null`,
 *  and its reason. */
// canon:7t12ha — A skipped stage is a finding only without an exception document
export const DISCHARGE = table(
  "discharge",
  "exported",
  "mutable",
  [],
  null,
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, progression TEXT NOT NULL, entity TEXT NOT NULL, stage TEXT NOT NULL, document TEXT NOT NULL, unchecked TEXT, reason TEXT NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
  ]),
);

/** Every decision on a derived question, gathered per progression and stage, with the version the member saw. */
// canon:drcy2j — Derived questions are gathered one per progression and stage
export const DECISION = table(
  "decision",
  "exported",
  "mutable",
  [],
  null,
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, progression TEXT NOT NULL, stage TEXT NOT NULL, version INTEGER NOT NULL, decision TEXT NOT NULL, reason TEXT NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
  ]),
);

/** Every member's act on a local fact, in the order made: its path, the act, the value (as JSON), how they checked,
 *  who and when. */
// canon:c5aw5h — Each member's confirmation, correction or dispute of a local fact is recorded, and only a member confirms
export const FACT_ACT = table(
  "fact_act",
  "exported",
  "mutable",
  [],
  null,
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, path TEXT NOT NULL, act TEXT NOT NULL, value TEXT NOT NULL, how TEXT NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_path ON ${t} (path, seq)`,
  ]),
);

/** Every body's recurrence held: its id, body, rule, start, zone, where it comes from (as JSON, with the bound its
 *  passage went unchecked at, or `null`), who held it and when, and its withdrawal. */
// canon:960hvr — A shipped profile names bodies by its own names, and a recurrence observed on a copy resolves to that copy's entity
export const RECURRENCE = table(
  "recurrence",
  "exported",
  "mutable",
  [],
  null,
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, id TEXT NOT NULL UNIQUE, body TEXT NOT NULL, rule TEXT NOT NULL, start TEXT NOT NULL, zone TEXT NOT NULL, origin TEXT NOT NULL, unchecked TEXT, author TEXT NOT NULL, made_at TEXT NOT NULL, withdrawn_by TEXT, withdrawn_at TEXT, withdrawn_reason TEXT)`,
    sql`CREATE INDEX ${t}_by_body ON ${t} (body, seq)`,
  ]),
);

/** Every stage the overdue scan raised, once each while it has not ended: by its instance and stage, and by what it was
 *  counted from and to (`counted`, as JSON: the item, its when, and the due day), so that one held on another day is
 *  raised anew though the same day is due. What was raised ends (`ended`, when) once what it was counted from is taken
 *  out of its stage, or the scan reads it otherwise; `counted` is then its own number, so that the same may be raised
 *  again, by a row that names the ended one (`follows`). Where the end came of an event's status, `ended_by` is the
 *  attestation stating it, whose sight the end keeps; it is `null` for an end that whoever sees the item can tell. With it is the attestation that gave that when (`governing`; `null` where it was timed from
 *  a document, or raised before this was held and its event given another when since). Its id is drawn at random and
 *  says nothing of its place among them; one raised before this table had ids has none until the scan's next run
 *  gives it one, since a migration is given no randomness and no ledger of ids. */
// canon:dcw5xt — An id carries no count and is never issued again
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
export const RAISED = table(
  "overdue_raised",
  "exported",
  "mutable",
  [],
  null,
  created((t) => [
    sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY, progression TEXT NOT NULL, entity TEXT NOT NULL, stage TEXT NOT NULL, due TEXT NOT NULL, day TEXT NOT NULL, derivation TEXT NOT NULL, UNIQUE (progression, entity, stage, due))`,
  ])
    .concat({
      step: 2,
      statements: (t) => [
        sql`ALTER TABLE ${t} RENAME COLUMN due TO counted`,
        sql`UPDATE ${t} SET counted = json_array(json_extract(derivation, '$.from'), json_extract(derivation, '$.fromWhen'), counted)`,
      ],
    })
    .concat({
      step: 3,
      statements: (t) => [
        sql`ALTER TABLE ${t} ADD COLUMN id TEXT`,
        sql`ALTER TABLE ${t} ADD COLUMN governing TEXT`,
        sql`CREATE UNIQUE INDEX ${t}_by_id ON ${t} (id)`,
      ],
    })
    .concat({
      step: 4,
      statements: (t) => [
        sql`ALTER TABLE ${t} ADD COLUMN ended TEXT`,
        sql`ALTER TABLE ${t} ADD COLUMN ended_by TEXT`,
        sql`ALTER TABLE ${t} ADD COLUMN follows TEXT`,
        sql`CREATE UNIQUE INDEX ${t}_by_follows ON ${t} (follows)`,
      ],
    }),
);

/** Each stage of an instance that, at the last scan, nobody could read overdue: it, or one after it, holds something
 *  open to the whole team, or a document that excuses it is recorded; with the definition's version it was judged by. A
 *  read of what is overdue passes over them, so what was met long ago costs it nothing; the next scan judges each
 *  afresh. */
// canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
export const SETTLED = table(
  "settled_stage",
  "exported",
  "mutable",
  [],
  null,
  created((t) => [
    sql`CREATE TABLE ${t} (progression TEXT NOT NULL, stage TEXT NOT NULL, entity TEXT NOT NULL, version INTEGER NOT NULL, PRIMARY KEY (progression, stage, entity))`,
  ]),
  ["definition", "placement", "discharge"],
);

/** The local days the overdue scan has read, one row each. */
export const SCANNED = table(
  "scanned",
  "exported",
  "mutable",
  [],
  null,
  created((t) => [sql`CREATE TABLE ${t} (day TEXT PRIMARY KEY)`]),
);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  DEFINITION,
  PLACEMENT,
  TAKEN_OUT,
  DISCHARGE,
  DECISION,
  FACT_ACT,
  RECURRENCE,
  RAISED,
  SETTLED,
  SCANNED,
]);
