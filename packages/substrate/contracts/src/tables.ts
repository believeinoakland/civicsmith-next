// Contracts' tables in the meaning scope, under no project. The contract's own record is its bundle in `kernel/record`;
// these tables index it (which bundle holds each contract's record, its kind and its instrument), date each version of
// its terms, and hold the subcontract joins, whose withdrawal is written beside them, never in their place. Wherever a
// passage stands, here or in a bundle, one in a document since expunged, or read in a file it has no more, is that
// document's id with no extent (`src/expunged.ts`); so what went is told from the row that held it (`src/removed.ts`),
// and where a period is set anew, what had stated each bound is kept beside it.
import { declareExpungedTables } from "@civicsmith/kernel-passages";
import { declareTable, type ExportClass, type Migration, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";

const created = (statements: Migration["statements"]): readonly Migration[] => [{ step: 1, statements }];

const table = (
  name: string,
  exportClass: ExportClass,
  mode: "mutable" | "append-only",
  key: readonly string[],
  migrations: readonly Migration[],
): TableDeclaration =>
  must(
    declareTable({ name, mode, key, purge: "clear", exportClass, bundleColumn: null, migrations }),
    `the table ${name}`,
  );

/** One row per contract entity with a record: the bundle that holds it, its kind, and, once terms are held, its
 *  instrument's key, or (`unpublished` 1, the key `NULL`) the instrument whose key reads unpublished at source, which
 *  the contract's entity names; and why it was recorded, `null` for one recorded before that was asked. An instrument is the terms of one contract only. */
// canon:zhr87p — A contract's own record is one per contract entity, keyed by that entity, with its kind
// canon:rv8nb9 — A contract is identified by its entity, and its record has no identity of its own
// canon:dfzs9q — A contract whose body publishes no number is held from its captured text
export const CONTRACT = table(
  "contract",
  "exported",
  "mutable",
  [],
  [
    {
      step: 1,
      statements: (t) => [
        sql`CREATE TABLE ${t} (entity TEXT PRIMARY KEY, bundle TEXT NOT NULL UNIQUE, kind TEXT NOT NULL, instrument TEXT UNIQUE)`,
        sql`CREATE INDEX ${t}_by_kind ON ${t} (kind, entity)`,
      ],
    },
    { step: 2, statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN unpublished INTEGER NOT NULL DEFAULT 0`] },
    { step: 3, statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN reason TEXT`] },
  ],
);

/** Who held each version of a contract's terms and when, as the record stamped the write that held it. */
// canon:76z2ny — An amendment to a contract's text is a new version of its instrument
export const VERSION = table(
  "version",
  "exported",
  "append-only",
  ["entity", "version"],
  created((t) => [
    sql`CREATE TABLE ${t} (entity TEXT NOT NULL, version INTEGER NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
  ]),
);

/** Every join of a subcontract to its contract, with the passage that states it (as JSON), its author and when it was
 *  made (`null` for one made before that was kept, so before any document's file could give way), and its withdrawal
 *  with its author and reason, whose instant is its receipt's. */
// canon:p0bxjx — A contract needs no recorded party, and a subcontract is joined to its contract by a relationship from contract to contract
export const SUBCONTRACT = table(
  "subcontract",
  "exported",
  "mutable",
  [],
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, subcontract TEXT NOT NULL, contract TEXT NOT NULL, cites TEXT NOT NULL, author TEXT NOT NULL, withdrawn_by TEXT, withdrawn_reason TEXT)`,
    sql`CREATE INDEX ${t}_by_subcontract ON ${t} (subcontract, seq)`,
    sql`CREATE INDEX ${t}_by_contract ON ${t} (contract, seq)`,
  ]).concat({ step: 2, statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN made_at TEXT`] }),
);

/** Each stated bound that a period set anew replaced, in their order: the document whose clause stated it, when that was
 *  read, and whether it had gone by then with a file that its document has no more (`went`). It says neither the value nor
 *  the clause. */
// canon:tnxf4b — The removal of cited material is never silent
export const BOUND_REPLACED = table(
  "bound_replaced",
  "exported",
  "mutable",
  [],
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, contract TEXT NOT NULL, bound TEXT NOT NULL, document TEXT NOT NULL, read_at TEXT NOT NULL, went INTEGER NOT NULL)`,
    sql`CREATE INDEX ${t}_by_contract ON ${t} (contract, bound, seq)`,
  ]),
);

/** How contracts follow the documents that are expunged. */
export const EXPUNGED = declareExpungedTables();

/** The bundles that are to be written anew without what they read from a document expunged, or from its file that gave
 *  way. A row goes with the act that
 *  does it, by what the hold on the bundle answers, and its tombstone tells that answer to the package that keeps the
 *  holds; it is written again while a later file of the document, or its own expunging, waits with more of the bundle. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const REWRITING = must(
  declareTable({
    ...{ name: "rewriting", mode: "mutable", key: ["document"], purge: "clear", exportClass: "exported" },
    bundleColumn: "bundle",
    migrations: created((t) => [
      sql`CREATE TABLE ${t} (document TEXT NOT NULL, bundle TEXT NOT NULL, PRIMARY KEY (document, bundle))`,
    ]),
  }),
  "the table rewriting",
);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  CONTRACT,
  VERSION,
  SUBCONTRACT,
  BOUND_REPLACED,
  EXPUNGED.read,
  EXPUNGED.gone,
  EXPUNGED.gaveWay,
  EXPUNGED.notes,
  REWRITING,
]);
