// The core's tables, in the meaning scope under no project. A norm's declaration is its bundle in `kernel/record`; the
// norm table holds the same declaration's shared shape in named columns, and its kind's detail as one value, so the
// reads need not open each bundle. Every fact about norms is a row of its own table, keyed by its `NRF` id and indexed
// in the fact table; a withdrawal is a row beside it, never an edit. What was done to each is told in one feed. Wherever
// a passage stands, one in a document since expunged, or read in a file that gave way, is that document's id with no
// extent (`src/expunged.ts`).
import { declareExpungedTables } from "@civicsmith/kernel-passages";
import { declareTable, type ExportClass, type Migration, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";

/** The place in which a row was written, for a table whose rows are answered in that order: `NULL` but for a row added
 *  again without what an expunged document said, which keeps the place it had (`placeOf`). */
const placed: Migration = { step: 2, statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN place INTEGER`] };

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

/** One row per norm, written with its bundle and never changed: the shared shape in named columns, structured values
 *  (issuer, source, held state, copy, period, version basis, detail) as canonical JSON, and the version of each text
 *  passage's document it was declared from. `corrects` is 1 for a correction of the norm superseded, 0 for one that
 *  follows it, and `NULL` where nobody said, as of every norm declared before step 4. */
// canon:vnn0g9 — The records about norms are append-only, and a wrong one is withdrawn with a reason
export const NORM = table(
  "norm",
  "exported",
  "append-only",
  ["id"],
  created((t) => [
    sql`CREATE TABLE ${t} (id TEXT NOT NULL, kind TEXT NOT NULL, citation TEXT NOT NULL, issuer TEXT NOT NULL, issuer_entity TEXT, source TEXT NOT NULL, held_state TEXT NOT NULL, held TEXT NOT NULL, text_versions TEXT NOT NULL, instrument TEXT, undetermined TEXT, copy TEXT NOT NULL, period TEXT NOT NULL, basis TEXT, supersedes TEXT, declared_by TEXT NOT NULL, declared_at TEXT NOT NULL, reason TEXT NOT NULL, proposal TEXT, inquiry TEXT, restricted INTEGER NOT NULL, detail TEXT NOT NULL)`,
    sql`CREATE UNIQUE INDEX ${t}_by_id ON ${t} (id)`,
    sql`CREATE UNIQUE INDEX ${t}_by_supersedes ON ${t} (supersedes)`,
    sql`CREATE INDEX ${t}_by_instrument ON ${t} (instrument)`,
    sql`CREATE INDEX ${t}_by_kind ON ${t} (kind, id)`,
  ])
    .concat(placed, {
      step: 3,
      statements: (t) => [sql`CREATE INDEX ${t}_by_place ON ${t} (place) WHERE place IS NOT NULL`],
    })
    .concat({ step: 4, statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN corrects INTEGER`] }),
);

/** Every fact's id, its kind (`portion`, `force`, `relation`, `override`, `known_through`, `limit_read`) and the norm it is about, so a fact is found by its id alone. */
export const FACT = table(
  "fact",
  "exported",
  "append-only",
  ["id"],
  created((t) => [
    sql`CREATE TABLE ${t} (id TEXT NOT NULL, kind TEXT NOT NULL, norm TEXT NOT NULL)`,
    sql`CREATE UNIQUE INDEX ${t}_by_id ON ${t} (id)`,
  ]),
);

/** A norm's portions: its path, the passage it points at, its requirements as quoted passages, who held it and
 *  when (`NULL` for one held before step 2, whose rows an append-only table never fills in). One path has more than one
 *  once the passage of the first is gone, or it was withdrawn and entered again, and of those one at most stands
 *  (`portionRow`). */
// canon:7vq4xv — What a portion requires is held as quoted passages of its text, never as a paraphrase
export const PORTION = table(
  "portion",
  "exported",
  "append-only",
  ["id"],
  created((t) => [
    sql`CREATE TABLE ${t} (id TEXT NOT NULL, norm TEXT NOT NULL, path TEXT NOT NULL, passage TEXT NOT NULL, requires TEXT NOT NULL)`,
    sql`CREATE UNIQUE INDEX ${t}_by_path ON ${t} (norm, path)`,
  ]).concat(
    {
      step: 2,
      statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN by TEXT`, sql`ALTER TABLE ${t} ADD COLUMN at TEXT`],
    },
    {
      step: 3,
      statements: (t) => [sql`DROP INDEX ${t}_by_path`, sql`CREATE INDEX ${t}_at_path ON ${t} (norm, path)`],
    },
  ),
);

/** Confirmed forces, one provision each. */
// canon:kmy17w — Force is held per provision, never as one flag for a whole document
export const FORCE = table(
  "force",
  "exported",
  "append-only",
  ["id"],
  created((t) => [
    sql`CREATE TABLE ${t} (id TEXT NOT NULL, norm TEXT NOT NULL, path TEXT NOT NULL, force TEXT NOT NULL, cites TEXT NOT NULL, detail TEXT NOT NULL, proposal TEXT, by TEXT NOT NULL, at TEXT NOT NULL, reason TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_norm ON ${t} (norm, path)`,
  ]).concat(placed),
);

/** Relations between norms, of every set: the core's two and the layers' own, each kept apart by its set. */
// canon:y2yw7h — Relations between norms are of two closed sets, never mixed in one list or one read
export const RELATION = table(
  "relation",
  "exported",
  "append-only",
  ["id"],
  created((t) => [
    sql`CREATE TABLE ${t} (id TEXT NOT NULL, kind TEXT NOT NULL, set_name TEXT NOT NULL, from_norm TEXT NOT NULL, from_path TEXT, to_norm TEXT NOT NULL, to_path TEXT, cites TEXT NOT NULL, effective TEXT, detail TEXT NOT NULL, proposal TEXT, by TEXT NOT NULL, at TEXT NOT NULL, reason TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_from ON ${t} (from_norm, set_name)`,
    sql`CREATE INDEX ${t}_by_to ON ${t} (to_norm, set_name)`,
  ]).concat(placed),
);

/** Overrides of one norm's portion by another's. */
// canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
export const OVERRIDE = table(
  "override",
  "exported",
  "append-only",
  ["id"],
  created((t) => [
    sql`CREATE TABLE ${t} (id TEXT NOT NULL, by_norm TEXT NOT NULL, by_path TEXT NOT NULL, target_norm TEXT NOT NULL, target_path TEXT NOT NULL, until TEXT NOT NULL, cites TEXT NOT NULL, author TEXT NOT NULL, at TEXT NOT NULL, reason TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_target ON ${t} (target_norm, target_path)`,
  ]),
);

/** Members' records that a held version is known in force through a date. */
// canon:zpzwpr — A member may record that a held version is known to be in force through a date
export const KNOWN = table(
  "known_through",
  "exported",
  "append-only",
  ["id"],
  created((t) => [
    sql`CREATE TABLE ${t} (id TEXT NOT NULL, norm TEXT NOT NULL, through TEXT NOT NULL, source TEXT NOT NULL, as_kind TEXT NOT NULL, by TEXT NOT NULL, at TEXT NOT NULL, reason TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_norm ON ${t} (norm)`,
  ]),
);

/** Members' readings of a target's limit at the passage cited for it, where it couldn't be told whether that has it. */
// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
export const LIMIT_READ = table(
  "limit_read",
  "exported",
  "append-only",
  ["id"],
  created((t) => [
    sql`CREATE TABLE ${t} (id TEXT NOT NULL, norm TEXT NOT NULL, cites TEXT NOT NULL, by TEXT NOT NULL, at TEXT NOT NULL, reason TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_norm ON ${t} (norm)`,
  ]),
);

/** The parts of a norm's, a force's or a relation's detail that name passages or events (`subject` the norm's, the
 *  force's or the relation's id), held only for a detail that names any. */
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export const DETAIL_NAMES = table(
  "detail_names",
  "exported",
  "append-only",
  ["subject"],
  created((t) => [
    sql`CREATE TABLE ${t} (subject TEXT NOT NULL, names TEXT NOT NULL)`,
    sql`CREATE UNIQUE INDEX ${t}_by_subject ON ${t} (subject)`,
  ]),
);

/** The passages of a norm or a fact (`subject` its id) whose place in their document could not be told when
 *  it was recorded, held only where there are any. */
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
export const PLACE_UNDETERMINED = table(
  "place_undetermined",
  "exported",
  "append-only",
  ["subject"],
  created((t) => [
    sql`CREATE TABLE ${t} (subject TEXT NOT NULL, passages TEXT NOT NULL)`,
    sql`CREATE UNIQUE INDEX ${t}_by_subject ON ${t} (subject)`,
  ]),
);

/** Withdrawals, one per fact, kept with who, when and why. */
// canon:vnn0g9 — The records about norms are append-only, and a wrong one is withdrawn with a reason
export const WITHDRAWAL = table(
  "withdrawal",
  "exported",
  "append-only",
  ["fact"],
  created((t) => [
    sql`CREATE TABLE ${t} (fact TEXT NOT NULL, by TEXT NOT NULL, at TEXT NOT NULL, reason TEXT NOT NULL)`,
    sql`CREATE UNIQUE INDEX ${t}_by_fact ON ${t} (fact)`,
  ]),
);

/** What was done to norms and to the facts beside them, in order: the subject's id, what it is (`NULL` for a norm), the
 *  norms a fact names, what was done and when; and, of what went with documents expunged, their ids. */
export const CHANGE = table(
  "change",
  "exported",
  "append-only",
  ["position"],
  [
    ...created((t) => [
      sql`CREATE TABLE ${t} (position INTEGER NOT NULL, subject TEXT NOT NULL, fact_kind TEXT, norms TEXT, did TEXT NOT NULL, at TEXT NOT NULL)`,
      sql`CREATE UNIQUE INDEX ${t}_by_position ON ${t} (position)`,
    ]),
    {
      step: 2,
      statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN expunged TEXT`],
    },
  ],
);

/** What tells the text of a norm's document again, kept once the document is expunged (`src/marks.ts`): by document, each
 *  mark of its kind, a digest or an address keyed by the secret of `TEXT_KEY`; `under` says which that was. Beside a mark
 *  of the text stands that of the reading it was made of; and `norm`, where it is of what one norm names there, with the
 *  numbers of some runs of that text's letters, sealed by the secret (`src/likeness.ts`): in all rows together no two
 *  of one document have a letter in common, and so only the last reading's stay. Each is `''` in any other row. An
 *  expunging of the document leaves its rows. They leave for administrators alone, in the team's own copy, since beside
 *  the secret they tell whoever has a file whether the team had held it. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
// canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
export const TEXT_MARK = table(
  "text_mark",
  "administrators_only",
  "mutable",
  ["document", "norm", "kind", "mark", "reading"],
  created((t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, norm TEXT NOT NULL, kind TEXT NOT NULL, mark TEXT NOT NULL, reading TEXT NOT NULL, runs TEXT NOT NULL, under TEXT NOT NULL)`,
    sql`CREATE UNIQUE INDEX ${t}_by_document ON ${t} (document, norm, kind, mark, reading)`,
  ]),
);

/** The secret that those marks are keyed by, drawn at the first of them. It goes wherever they go, in the team's own copy,
 *  or they would tell nothing there; and no read, no log and no refusal gives it. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
export const TEXT_KEY = table(
  "text_key",
  "administrators_only",
  "mutable",
  ["one"],
  created((t) => [sql`CREATE TABLE ${t} (one INTEGER PRIMARY KEY, secret TEXT NOT NULL)`]),
);

/** The document after which the marks are next looked over, where one firing doesn't reach them all; no row else. */
export const MARKED_TO = table(
  "marked_to",
  "never",
  "mutable",
  ["one"],
  created((t) => [sql`CREATE TABLE ${t} (one INTEGER PRIMARY KEY, document TEXT NOT NULL)`]),
);

/** How norms follow the documents that are expunged, and those whose file gave way. */
export const EXPUNGED = declareExpungedTables();

/** The bundles that are to be written anew without what they read from a document expunged. A row goes with the act that
 *  does it, by what the hold on the bundle answers, and its tombstone tells that answer to the package that keeps the
 *  holds. */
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
  NORM,
  FACT,
  PORTION,
  FORCE,
  RELATION,
  OVERRIDE,
  KNOWN,
  LIMIT_READ,
  WITHDRAWAL,
  DETAIL_NAMES,
  PLACE_UNDETERMINED,
  CHANGE,
  TEXT_MARK,
  TEXT_KEY,
  MARKED_TO,
  EXPUNGED.read,
  EXPUNGED.gone,
  EXPUNGED.gaveWay,
  EXPUNGED.notes,
  REWRITING,
]);
