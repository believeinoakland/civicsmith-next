// Entities' tables in the meaning scope, under no project. The registry (entities, aliases, declared relations, scheme
// identifiers) is team data a whole-store purge clears; every reference, resolution and report names the document it
// was read in as its bundle column, so purging or expunging that document takes them. An identifier belongs to its
// entity, and a purge leaves it; once the document it was read from is expunged, or stays while its file gives way, it
// goes, and what a relation cites of that is taken out of it (`src/expunged.ts`). A table that comes to hold what a document says joins there. A
// withdrawal is written beside what it withdraws, never in its place.
import { declareExpungedTables } from "@civicsmith/kernel-passages";
import { declareTable, type ExportClass, type Migration, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";
import { plainLettersJson } from "./shapes.ts";

const created = (statements: Migration["statements"]): readonly Migration[] => [{ step: 1, statements }];

const table = (
  name: string,
  exportClass: ExportClass,
  mode: "mutable" | "append-only",
  key: readonly string[],
  bundleColumn: string | null,
  migrations: readonly Migration[],
  purge: "clear" | "exempt" = "clear",
): TableDeclaration =>
  must(declareTable({ name, mode, key, purge, exportClass, bundleColumn, migrations }), `the table ${name}`);

/** Every entity: its id, kind and label, the label folded, who registered it and when. An entity is never changed or
 *  removed. */
// canon:8va9ez — Entities, resolutions and connections belong to the shared record, not to a project
export const ENTITY = table(
  "entity",
  "exported",
  "append-only",
  ["id"],
  null,
  created((t) => [
    sql`CREATE TABLE ${t} (id TEXT NOT NULL, kind TEXT NOT NULL, label TEXT NOT NULL, label_fold TEXT NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_kind ON ${t} (kind, id)`,
  ])
    .concat({
      step: 2,
      // The directory reads a page of each kind, newest first; without this a page reads every entity of the kind.
      statements: (t) => [
        sql`CREATE INDEX ${t}_by_made ON ${t} (kind, made_at, id)`,
        sql`CREATE INDEX ${t}_by_name ON ${t} (kind, label_fold, id)`,
      ],
    })
    .concat({
      step: 3,
      // The order by name is read from the aliases, where each label's plain form is kept.
      statements: (t) => [sql`DROP INDEX ${t}_by_name`],
    }),
);

/** Every alias an entity was given, in the order given, folded for comparison, and its withdrawal when withdrawn. The
 *  first of an entity is its label, and that row alone, withdrawn or not, holds the entity's kind and the label's plain
 *  form, which the directory puts names in order by: it stands here and not with the entity because the columns of an
 *  append-only table never change. It is in the name's own row, so it goes and comes back with the name. */
// canon:me5rsg — Registry entries carry aliases and authored, justified relations
// canon:3j471j — People
export const ALIAS = table(
  "alias",
  "exported",
  "mutable",
  [],
  null,
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, entity TEXT NOT NULL, alias TEXT NOT NULL, fold TEXT NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL, withdrawn_by TEXT, withdrawn_at TEXT, withdrawn_reason TEXT)`,
    sql`CREATE INDEX ${t}_by_fold ON ${t} (fold, entity)`,
    sql`CREATE INDEX ${t}_by_entity ON ${t} (entity, seq)`,
  ]).concat({
    step: 2,
    // A label of plain letters alone is its own plain form; the letters of the others are changed one by one. The
    // index holds whether a label is its own plain form, so that those which are come first of the names alike.
    statements: (t) => [
      sql`ALTER TABLE ${t} ADD COLUMN label_kind TEXT`,
      sql`ALTER TABLE ${t} ADD COLUMN label_plain TEXT`,
      sql`UPDATE ${t} SET label_plain = fold, label_kind = (SELECT kind FROM ${ENTITY} e WHERE e.id = entity) WHERE seq IN (SELECT min(seq) FROM ${t} GROUP BY entity)`,
      sql`WITH RECURSIVE place (seq, fold, n) AS (SELECT seq, fold, 1 FROM ${t} WHERE label_kind IS NOT NULL AND fold GLOB '*[^ -~]*' UNION ALL SELECT seq, fold, n + 1 FROM place WHERE n < length(fold)), letter AS MATERIALIZED (SELECT key, value FROM json_each(${plainLettersJson()})), made AS (SELECT seq, group_concat(coalesce(letter.value, substr(fold, n, 1)), '' ORDER BY n) AS plain FROM place LEFT JOIN letter ON letter.key = substr(fold, n, 1) GROUP BY seq) UPDATE ${t} SET label_plain = made.plain FROM made WHERE made.seq = ${t}.seq`,
      sql`CREATE INDEX ${t}_by_name ON ${t} (label_kind, label_plain, fold <> label_plain, fold, entity) WHERE label_kind IS NOT NULL`,
    ],
  }),
);

/** Every declared relation, with its author, justification and citation (as JSON, or `null`, with the bound it
 *  went unchecked at, or `null`), and its withdrawal. There is no column for a grade. */
// canon:pmmj9c — A relation the team declares between two entities is constitutive, not evidentiary
export const RELATION = table(
  "relation",
  "exported",
  "mutable",
  [],
  null,
  created((t) => [
    sql`CREATE TABLE ${t} (id TEXT PRIMARY KEY, from_entity TEXT NOT NULL, to_entity TEXT NOT NULL, kind TEXT NOT NULL, justification TEXT NOT NULL, cites TEXT, unchecked TEXT, author TEXT NOT NULL, made_at TEXT NOT NULL, withdrawn_by TEXT, withdrawn_at TEXT, withdrawn_reason TEXT)`,
    sql`CREATE INDEX ${t}_by_from ON ${t} (from_entity, id)`,
    sql`CREATE INDEX ${t}_by_to ON ${t} (to_entity, id)`,
  ]),
);

/** Every scheme identifier an entity was given, a row for each document that states it and one for a member's word
 *  without any, of which the first that stands is read: its space and form, the value as written and in normal form, the
 *  period (as JSON, or `null`), the passage it was read from (as JSON, or `null`, with the bound it went unchecked at,
 *  or `null`) with that one's document, and its withdrawal. */
export const IDENTIFIER = table(
  "identifier",
  "exported",
  "mutable",
  [],
  null,
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, entity TEXT NOT NULL, space TEXT NOT NULL, form TEXT NOT NULL, value TEXT NOT NULL, normal TEXT NOT NULL, valid TEXT, basis TEXT, unchecked TEXT, author TEXT NOT NULL, made_at TEXT NOT NULL, withdrawn_by TEXT, withdrawn_at TEXT, withdrawn_reason TEXT)`,
    sql`CREATE INDEX ${t}_by_value ON ${t} (space, normal, form)`,
    sql`CREATE INDEX ${t}_by_entity ON ${t} (entity, seq)`,
  ]).concat({
    step: 2,
    statements: (t) => [
      sql`ALTER TABLE ${t} ADD COLUMN document TEXT`,
      sql`UPDATE ${t} SET document = json_extract(basis, '$.document')`,
      sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
    ],
  }),
);

/** Every reference a reading of a document carried, keyed by its digest (`referenceKey`), as JSON, with its text, key
 *  and name folded, the bound its passage went unchecked at when first cited, or `null`, and when it was first read, in
 *  the order first pushed. What was resolved, marked and reported of a reference is as old as it is. One held before
 *  `read_at` was kept says `null`: it was read before any document's file could give way. */
// canon:9h9mg8 — From readings to entities
export const REFERENCE = table(
  "reference",
  "exported",
  "append-only",
  ["document", "ref_key"],
  "document",
  created((t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, ref_key TEXT NOT NULL, body TEXT NOT NULL, text_fold TEXT NOT NULL, key_fold TEXT, name_fold TEXT, unchecked TEXT)`,
    sql`CREATE INDEX ${t}_by_text ON ${t} (text_fold, document)`,
    sql`CREATE INDEX ${t}_by_name ON ${t} (name_fold, document)`,
  ]).concat({ step: 2, statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN read_at TEXT`] }),
);

/** Each reference that a later reading of its document no longer gave, and when that was marked; removed once a reading
 *  gives it again. */
// canon:h9qzv4 — Reading a capture again replaces its units, and content resting on it is marked stale and still resolves
export const STALE = table(
  "stale_reference",
  "exported",
  "mutable",
  [],
  "document",
  created((t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, ref_key TEXT NOT NULL, marked_at TEXT NOT NULL, PRIMARY KEY (document, ref_key))`,
  ]),
);

/** Every resolution, one per reference and entity, or for testimony one per reference, entity and member who testified
 *  (`testifier`, empty for the recognizer's): its method and the rank of the grade it earns (raised in place, never
 *  lowered), the testimony's author and stated basis, the text that matched, when it was made, and when the reference
 *  was first resolved to the entity (`first_at`), which a stronger one takes over from those it takes the place of. */
// canon:r5ex3z — Grade is improvable
export const RESOLUTION = table(
  "resolution",
  "exported",
  "mutable",
  [],
  "document",
  created((t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, ref_key TEXT NOT NULL, entity TEXT NOT NULL, method TEXT NOT NULL, rank INTEGER NOT NULL, author TEXT, matched TEXT NOT NULL, basis TEXT, made_at TEXT NOT NULL, testifier TEXT NOT NULL, PRIMARY KEY (document, ref_key, entity, testifier))`,
    sql`CREATE INDEX ${t}_by_entity ON ${t} (entity, document, rank)`,
  ]).concat({
    step: 2,
    statements: (t) => [
      sql`ALTER TABLE ${t} ADD COLUMN first_at TEXT`,
      sql`UPDATE ${t} SET first_at = (SELECT min(o.made_at) FROM ${t} o WHERE o.document = ${t}.document AND o.ref_key = ${t}.ref_key AND o.entity = ${t}.entity)`,
    ],
  }),
);

/** The entities that a document ever named: one a reference resolved to, or whose identifier or relation cites a
 *  document. It names no document, so it stays when the document is purged. Those named before it was held are read
 *  from what is held as this step runs. */
// canon:jkjtqp — A row of the log is shown only when the viewer may see every document it names, and rows about things mentioned are fenced alike
export const NAMED = table(
  "named",
  "exported",
  "mutable",
  [],
  null,
  created((t) => [
    sql`CREATE TABLE ${t} (entity TEXT PRIMARY KEY)`,
    sql`INSERT INTO ${t} (entity) SELECT entity FROM ${RESOLUTION} UNION SELECT entity FROM ${IDENTIFIER} WHERE basis IS NOT NULL UNION SELECT from_entity FROM ${RELATION} WHERE cites IS NOT NULL UNION SELECT to_entity FROM ${RELATION} WHERE cites IS NOT NULL`,
  ]),
);

/** Every report that a resolution is wrong, numbered per resolution in the order made. */
// canon:dt7k55 — Resolving references is not a bias-bearing judgment, and is revised by improving a recognizer
export const DISPUTE = table(
  "dispute",
  "exported",
  "append-only",
  ["document", "ref_key", "entity", "n"],
  "document",
  created((t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, ref_key TEXT NOT NULL, entity TEXT NOT NULL, n INTEGER NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL, reason TEXT NOT NULL)`,
  ]),
);

/** The feed of entities whose resolutions changed, in the order changed: a position is the instant of the change in
 *  milliseconds, or one past the last; one written by an earlier release is its number in the order. */
export const CHANGE = table(
  "change",
  "exported",
  "append-only",
  ["position"],
  null,
  created((t) => [sql`CREATE TABLE ${t} (position INTEGER NOT NULL, entity TEXT NOT NULL)`]),
);

/** The last position given in the feed of changed resolutions, as one row. It holds no content and outlives a purge of
 *  the whole store, which clears the rows that hold positions, so none is given again; an export carries it, so that
 *  none is in a copy put back. */
// canon:dcw5xt — An id carries no count and is never issued again
export const LAST_POSITION = table(
  "last_position",
  "exported",
  "mutable",
  [],
  null,
  created((t) => [sql`CREATE TABLE ${t} (one INTEGER PRIMARY KEY CHECK (one = 1), position INTEGER NOT NULL)`]),
  "exempt",
);

/** Of each identifier read in a letter's file that gave way, or in a document that is gone, a mark of its number, by
 *  which whoever asks who holds that number is told that something which said so went: a digest under a secret
 *  (`NUMBER_KEY`), since the number was read of the document, with the document and when it was read there. It names no
 *  entity, is left as the identifier goes, and stays once a letter itself is expunged, of which it then tells. It leaves
 *  for administrators alone, in the team's own copy, since beside the secret it tells whoever has a number whether the
 *  team had held it. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
export const NUMBER_MARK = table(
  "number_mark",
  "administrators_only",
  "mutable",
  [],
  null,
  created((t) => [
    sql`CREATE TABLE ${t} (mark TEXT NOT NULL, document TEXT NOT NULL, read_at TEXT NOT NULL, PRIMARY KEY (mark, document, read_at))`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
  ]),
);

/** The secret that those marks are keyed by, drawn at the first of them, never as entities starts. It goes wherever they
 *  go, in the team's own copy, or they would tell nothing there; and no read, no log and no refusal gives it. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
export const NUMBER_KEY = table(
  "number_key",
  "administrators_only",
  "mutable",
  [],
  null,
  created((t) => [sql`CREATE TABLE ${t} (one INTEGER PRIMARY KEY CHECK (one = 1), secret TEXT NOT NULL)`]),
);

/** How far the record's feed was read, each document something is held of that was expunged, each file that gave way
 *  something is held of, and the marks of what went from a document that stays. */
export const EXPUNGED = declareExpungedTables();
export const GONE = EXPUNGED.gone;

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  ENTITY,
  ALIAS,
  RELATION,
  IDENTIFIER,
  REFERENCE,
  STALE,
  RESOLUTION,
  DISPUTE,
  CHANGE,
  LAST_POSITION,
  NAMED,
  NUMBER_MARK,
  NUMBER_KEY,
  EXPUNGED.read,
  GONE,
  EXPUNGED.gaveWay,
  EXPUNGED.notes,
]);
