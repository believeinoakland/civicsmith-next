// Calendar's tables in the meaning scope, under no project: each is team data a whole-store purge clears. A recurrence
// observed in a document has that as its bundle column, so purging or expunging the document takes it; what the other
// rows read out of one is taken out of them once it is expunged (`src/expunged.ts`), and a table or a column that comes
// to hold any joins there. A withdrawal is written beside what it ends, never in its place.
import { declareExpungedTables } from "@civicsmith/kernel-passages";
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
 *  basis (as JSON), who wrote it and when. A version whose basis cited a document since expunged stands with a basis that
 *  is withheld, as does one whose basis was read in a file that its document has no more, whose note (`src/removed.ts`) says so. */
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
 *  again is moved whole to `taken_out`, so that whatever counts over this table counts only what stands. An item may
 *  stand in a stage by two rows, where whoever placed the second isn't told of the first: so `counted`, which was the item,
 *  is the row's own number since, and the table's UNIQUE, which names it, strikes nowhere. */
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
  ])
    .concat({ step: 2, statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN reason TEXT`] })
    .concat({
      step: 3,
      statements: (t) => [
        sql`DROP INDEX ${t}_by_item`,
        sql`ALTER TABLE ${t} RENAME COLUMN item TO counted`,
        sql`ALTER TABLE ${t} ADD COLUMN item TEXT`,
        sql`UPDATE ${t} SET item = counted, counted = seq`,
        sql`CREATE INDEX ${t}_by_item ON ${t} (item)`,
      ],
    }),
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

/** Every exception document that discharges a stage's skip (as JSON: a passage, or the document's id where none was
 *  cited or the document was expunged since), with the bound its passage went unchecked at, or `null`,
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

/** What was done to the stages of instances and to the flows they follow, for the packages above: a row for each placing,
 *  each taking out and each discharge, with its entity and its stage, and for each version of a flow declared (`null`
 *  for both), by its position in the feed (`feed.ts`), and when. It says neither what was placed nor by whom, so nothing
 *  of it goes when a document is expunged. It travels in an export with what it tells of. */
export const STAGE_CHANGE = table(
  "stage_change",
  "exported",
  "append-only",
  ["position"],
  null,
  created((t) => [
    sql`CREATE TABLE ${t} (position INTEGER NOT NULL, progression TEXT NOT NULL, entity TEXT, stage TEXT, did TEXT NOT NULL, at TEXT NOT NULL)`,
    sql`CREATE UNIQUE INDEX ${t}_by_position ON ${t} (position)`,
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
 *  passage went unchecked at, or `null`), the document it was observed in, who held it and when, and its withdrawal. */
// canon:960hvr — A shipped profile names bodies by its own names, and a recurrence observed on a copy resolves to that copy's entity
export const RECURRENCE = table(
  "recurrence",
  "exported",
  "mutable",
  [],
  "document",
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, id TEXT NOT NULL UNIQUE, body TEXT NOT NULL, rule TEXT NOT NULL, start TEXT NOT NULL, zone TEXT NOT NULL, origin TEXT NOT NULL, unchecked TEXT, author TEXT NOT NULL, made_at TEXT NOT NULL, withdrawn_by TEXT, withdrawn_at TEXT, withdrawn_reason TEXT)`,
    sql`CREATE INDEX ${t}_by_body ON ${t} (body, seq)`,
  ]).concat({
    step: 2,
    statements: (t) => [
      sql`ALTER TABLE ${t} ADD COLUMN document TEXT`,
      sql`UPDATE ${t} SET document = json_extract(origin, '$.observed.document')`,
    ],
  }),
);

/** What the overdue scan found of each stage that has come overdue to anyone, a row whenever that changed (`observed`,
 *  as JSON: what the stage may be timed from, what stands against it, and who could see each), with the
 *  day it was found. The rows of a stage, read in order under one sight, say what was raised for that sight and what of
 *  it has ended, so neither is held here. An act that takes out what a stage was timed from adds a row too. With each is
 *  how the stage read overdue to a sight that sees everything (`derivation`; JSON's `null` where it did not).
 *  A row raised before `observed` was held, which the next scan gives it, has only that derivation, what it was counted from and to (`counted`; in a
 *  later row its own id), and the attestation that gave the when it was counted from (`governing`; `null` where its
 *  event was given another when before that was held). Once a document is expunged that gave a day the stage was counted
 *  from, the row stands without it: `derivation` is JSON's `null`, `counted` its own id, and `day` empty, unless another
 *  event left in it can still tell the stage by that day. A row is added for each event whose due day has passed, so
 *  that a day left tells of none that went (`apart`). Each event's day is there with when a scan read it, by which a
 *  day read in a file that its document has no more is told from one read in the copy (`Anchor.read`).
 *  A row's id is drawn at random and says nothing of its place among them; one raised before this table had ids has none
 *  until the scan's next run gives it one, since a migration is given no randomness and no ledger of ids. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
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
      statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN observed TEXT`],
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

/** How calendar follows the documents that are expunged, and those whose file gives way. */
export const EXPUNGED = declareExpungedTables();

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  DEFINITION,
  PLACEMENT,
  TAKEN_OUT,
  DISCHARGE,
  STAGE_CHANGE,
  DECISION,
  FACT_ACT,
  RECURRENCE,
  RAISED,
  SETTLED,
  SCANNED,
  EXPUNGED.read,
  EXPUNGED.gone,
  EXPUNGED.gaveWay,
  EXPUNGED.notes,
]);
