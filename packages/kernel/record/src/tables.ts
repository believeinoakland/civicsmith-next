// The record's one set of tables, kept by the store in every scope. Every row names the project its bundle is recorded
// under (`null` for a team-wide scope), so that statements through a project's handle read only that project's rows.
import {
  declareTable,
  type EveryScopeDeclaration,
  parsePackageName,
  sql,
  type TableDeclaration,
} from "@civicsmith/kernel-store";

function table(declared: Parameters<typeof declareTable>[0]): TableDeclaration {
  const outcome = declareTable(declared);
  if (!outcome.ok) throw new TypeError(`record: a table of its own is refused (${outcome.code})`);
  return outcome.value;
}

/** The live record: one row per bundle not deleted, naming its live version, the producing team its creation wrote,
 *  whether a member has authored any live version of it, its pending annotations as its last write left them, and its
 *  re-evaluation flag; and, once notes of its edges were cut (`cutEdgeNotes`), which edges mechanical writes alone had
 *  made by then, which the versions no longer tell: by their places in the version live at the cut, as JSON. */
export const BUNDLES = table({
  name: "bundles",
  mode: "mutable",
  key: ["id"],
  purge: "clear",
  exportClass: "exported",
  bundleColumn: "id",
  migrations: [
    {
      step: 1,
      statements: (t) => [
        sql`CREATE TABLE ${t} (id TEXT PRIMARY KEY, project TEXT, owner TEXT NOT NULL, type TEXT NOT NULL, stamp INTEGER NOT NULL, state TEXT NOT NULL, version TEXT NOT NULL, versions INTEGER NOT NULL, team TEXT, member_authored INTEGER NOT NULL, open_annotations INTEGER NOT NULL, flag_at TEXT, flag_cause TEXT, flag_source TEXT)`,
        sql`CREATE INDEX ${t}_by_project ON ${t} (project, id)`,
        sql`CREATE INDEX ${t}_by_flag ON ${t} (project, flag_at)`,
        // A bundle leaves the live record by a gated deletion, which writes `REMOVED` first, or by a purge.
        // canon:0c6kn6 — Purge
        sql`CREATE TRIGGER ${t}_purged AFTER DELETE ON ${t} WHEN NOT EXISTS (SELECT 1 FROM ${REMOVED} AS r WHERE r.bundle = OLD.id) BEGIN INSERT INTO ${PURGED} (bundle, project) VALUES (OLD.id, OLD.project); END`,
      ],
    },
    { step: 2, statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN machine_edges TEXT`] },
  ],
});

/** Every version a bundle has had, live or kept as a diverged branch, in the order written: its base, how and by whom
 *  it was written, its instant and stamp, its files (path, how held, digest and size, as JSON), the path of the one
 *  stated to be the captured original, the branches it resolved, and a re-evaluation's note. Its place is `seq`, never
 *  `write_order`: a version of which a note was cut stands again as a row added later. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export const VERSIONS = table({
  name: "versions",
  mode: "append-only",
  key: ["bundle", "version"],
  purge: "clear",
  exportClass: "exported",
  bundleColumn: "bundle",
  migrations: [
    {
      step: 1,
      statements: (t) => [
        sql`CREATE TABLE ${t} (bundle TEXT NOT NULL, project TEXT, version TEXT NOT NULL, seq INTEGER NOT NULL, base TEXT, kind TEXT NOT NULL, live INTEGER NOT NULL, writer TEXT NOT NULL, operation TEXT, by_actor TEXT NOT NULL, class TEXT NOT NULL, at TEXT NOT NULL, stamp INTEGER NOT NULL, files TEXT NOT NULL, capture TEXT, resolves TEXT NOT NULL, note TEXT)`,
      ],
    },
  ],
});

/** The text of every inline file a bundle's versions hold, once per digest. */
export const TEXTS = table({
  name: "texts",
  mode: "append-only",
  key: ["bundle", "sha256"],
  purge: "clear",
  exportClass: "exported",
  bundleColumn: "bundle",
  migrations: [
    {
      step: 1,
      statements: (t) => [sql`CREATE TABLE ${t} (bundle TEXT NOT NULL, sha256 TEXT NOT NULL, text TEXT NOT NULL)`],
    },
  ],
});

/** The edges every live bundle's front matter holds, kept beside it so the reverse direction is read, never written by
 *  hand: rewritten from the document at each of its source's writes. */
// canon:qa6me6 — An edge is written on the object that depends on its target
export const EDGES = table({
  name: "edges",
  mode: "mutable",
  key: ["source", "position"],
  purge: "clear",
  exportClass: "exported",
  derivedFrom: ["bundles", "versions", "texts"],
  bundleColumn: "source",
  migrations: [
    {
      step: 1,
      statements: (t) => [
        sql`CREATE TABLE ${t} (source TEXT NOT NULL, position INTEGER NOT NULL, project TEXT, target TEXT NOT NULL, kind TEXT NOT NULL, status TEXT NOT NULL, note TEXT NOT NULL, PRIMARY KEY (source, position))`,
        sql`CREATE INDEX ${t}_by_target ON ${t} (target)`,
      ],
    },
  ],
});

/** The annotations bundles hold, never edited or deleted. */
// canon:ddrzt8 — An annotation is never edited or deleted
export const ANNOTATIONS = table({
  name: "annotations",
  mode: "append-only",
  key: ["id"],
  purge: "clear",
  exportClass: "exported",
  bundleColumn: "bundle",
  migrations: [
    {
      step: 1,
      statements: (t) => [
        sql`CREATE TABLE ${t} (id TEXT NOT NULL, bundle TEXT NOT NULL, project TEXT, by_actor TEXT NOT NULL, at TEXT NOT NULL, text TEXT NOT NULL)`,
        sql`CREATE INDEX ${t}_by_bundle ON ${t} (bundle)`,
      ],
    },
  ],
});

/** How each addressed annotation was answered, beside it: one row per annotation, never replaced. */
// canon:jzbc4v — Addressing an annotation records the response, when and by whom
export const ADDRESSINGS = table({
  name: "addressings",
  mode: "append-only",
  key: ["annotation"],
  purge: "clear",
  exportClass: "exported",
  bundleColumn: "bundle",
  migrations: [
    {
      step: 1,
      statements: (t) => [
        sql`CREATE TABLE ${t} (annotation TEXT NOT NULL, bundle TEXT NOT NULL, project TEXT, response TEXT NOT NULL, substantive INTEGER NOT NULL, at TEXT NOT NULL, by_actor TEXT NOT NULL)`,
      ],
    },
  ],
});

/** The append-only deletion record: one entry per gated deletion. */
// canon:vts0jw — A deletion needs a reason, preservation and a cascade
export const DELETIONS = table({
  name: "deletions",
  mode: "append-only",
  key: ["bundle"],
  purge: "clear",
  exportClass: "exported",
  bundleColumn: "bundle",
  migrations: [
    {
      step: 1,
      statements: (t) => [
        sql`CREATE TABLE ${t} (bundle TEXT NOT NULL, project TEXT, owner TEXT NOT NULL, type TEXT NOT NULL, version TEXT NOT NULL, at TEXT NOT NULL, by_actor TEXT NOT NULL, reason TEXT NOT NULL)`,
      ],
    },
    // Read once in a call for every bundle deleted where the call is (`bundlesGaveWay`), by the two columns alone.
    { step: 2, statements: (t) => [sql`CREATE INDEX ${t}_by_project ON ${t} (project, bundle)`] },
  ],
});

/** The bundles a gated deletion removed and no purge has cleared. The store's purge clears tables without telling their
 *  owner, so the triggers on this table and on the live record see one, whatever order it clears them in: a bundle has
 *  a row in one of the two until it is purged. The deletion record cannot carry the trigger, being append-only. */
// canon:0c6kn6 — Purge
export const REMOVED = table({
  name: "removed",
  mode: "mutable",
  key: ["bundle"],
  purge: "clear",
  exportClass: "exported",
  derivedFrom: ["deletions"],
  bundleColumn: "bundle",
  migrations: [
    {
      step: 1,
      statements: (t) => [
        sql`CREATE TABLE ${t} (bundle TEXT PRIMARY KEY, project TEXT)`,
        sql`CREATE TRIGGER ${t}_purged AFTER DELETE ON ${t} BEGIN INSERT INTO ${PURGED} (bundle, project) VALUES (OLD.bundle, OLD.project); END`,
      ],
    },
  ],
});

/** The projects a team-wide bundle's sight is restricted to, as a JSON list: one row for each time it was restricted,
 *  numbered by `turn` and never changed. One made with the bundle names nobody, since the bundle's first version does;
 *  one made of a bundle already held names the member, the instant and the reason. A row that widened the one before it
 *  holds the whole list as it was then, and in `added` what of it is new; `added` is empty in every other row. The last
 *  row stands until the release of its turn, and no earlier one does (`STANDS` in rows.ts). A bundle with none standing
 *  is seen as its scope is. */
// canon:hkb7fs — The one exception to a norm's team-wide sight is a policy captured from confidential material
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export const RESTRICTIONS = table({
  name: "restrictions",
  mode: "append-only",
  key: ["bundle", "turn"],
  purge: "clear",
  exportClass: "exported",
  bundleColumn: "bundle",
  migrations: [
    {
      step: 1,
      statements: (t) => [sql`CREATE TABLE ${t} (bundle TEXT NOT NULL, project TEXT, projects TEXT NOT NULL)`],
    },
    {
      step: 2,
      statements: (t) => [
        sql`ALTER TABLE ${t} ADD COLUMN turn INTEGER NOT NULL DEFAULT 1`,
        sql`ALTER TABLE ${t} ADD COLUMN by_actor TEXT`,
        sql`ALTER TABLE ${t} ADD COLUMN at TEXT`,
        sql`ALTER TABLE ${t} ADD COLUMN reason TEXT`,
      ],
    },
    // Null in every row held before it: none of them widened another.
    { step: 3, statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN added TEXT`] },
  ],
});

/** A restricted bundle's release to the team: one row for each, never removed, with the turn of the restriction that
 *  stood. It names the project the releasing owner owns (the empty text where its type's judge let the member release it), the member, the
 *  instant and the reason. */
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export const RELEASES = table({
  name: "releases",
  mode: "append-only",
  key: ["bundle", "turn"],
  purge: "clear",
  exportClass: "exported",
  bundleColumn: "bundle",
  migrations: [
    {
      step: 1,
      statements: (t) => [
        sql`CREATE TABLE ${t} (bundle TEXT NOT NULL, project TEXT, owner_of TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, reason TEXT NOT NULL)`,
      ],
    },
    { step: 2, statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN turn INTEGER NOT NULL DEFAULT 1`] },
  ],
});

/** The change feed: one row per change, written in the change's own commit, with how it was written (`null` for a flag,
 *  which no write makes), kept here since the version it wrote may be expunged. Its position follows the last one its
 *  project's feed gave (`FEED_KEYS`), never the rows left: a purge or an expunging may have removed the newest, whose
 *  position, and whose `write_order`, would then be given again. */
// canon:3w8gyg — A write commits in the scope that owns the record, with an outbox row saying what changed
// canon:g38qjw — The change feed is emitted from the first version
export const FEED = table({
  name: "feed",
  mode: "append-only",
  key: ["bundle", "change", "entry"],
  purge: "clear",
  exportClass: "exported",
  bundleColumn: "bundle",
  migrations: [
    {
      step: 1,
      statements: (t) => [
        sql`CREATE TABLE ${t} (position INTEGER NOT NULL, bundle TEXT NOT NULL, project TEXT, type TEXT NOT NULL, change TEXT NOT NULL, entry TEXT NOT NULL, version TEXT NOT NULL, writer TEXT, operation TEXT, by_actor TEXT NOT NULL, class TEXT NOT NULL, at TEXT NOT NULL)`,
        sql`CREATE INDEX ${t}_by_position ON ${t} (project, position)`,
      ],
    },
  ],
});

/** The cascades set off in a team-wide scope, in the order they committed, for the owners of what other scopes hold to
 *  replay there; a project's keeps none. A position follows the last one its scope's feed gave (`FEED_KEYS`), so none
 *  is given again after a purge. A row names its source and holds nothing of it, so a purge of the source leaves it:
 *  what rests on the source elsewhere is still to be flagged. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:3w8gyg — A write commits in the scope that owns the record, with an outbox row saying what changed
export const CASCADES = table({
  name: "cascades",
  mode: "append-only",
  key: ["position"],
  purge: "clear",
  exportClass: "exported",
  bundleColumn: null,
  migrations: [
    {
      step: 1,
      statements: (t) => [
        sql`CREATE TABLE ${t} (position INTEGER NOT NULL, cause TEXT NOT NULL, source TEXT NOT NULL, at TEXT NOT NULL)`,
      ],
    },
  ],
});

/** The bundles a purge cleared, in the order cleared: each id with its project. Written only by the triggers on
 *  `BUNDLES` and `REMOVED`, in the purge's own commit; it holds no content, and no purge clears it. An expunging of a
 *  row of those tables is noted here too, and told apart where this is read: the bundle still has its versions. */
// canon:0c6kn6 — Purge
// canon:a19qth — Purge clears declared tables only, and names the store it clears
export const PURGED = table({
  name: "purged",
  mode: "mutable",
  key: ["position"],
  purge: "exempt",
  exportClass: "never",
  bundleColumn: null,
  migrations: [
    {
      step: 1,
      statements: (t) => [
        sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY AUTOINCREMENT, bundle TEXT NOT NULL, project TEXT)`,
        sql`CREATE INDEX ${t}_by_project ON ${t} (project, position)`,
        sql`CREATE INDEX ${t}_by_bundle ON ${t} (bundle)`,
      ],
    },
  ],
});

/** Each version that went as another file took the place of its bundle's captured original (`replaceOriginal`), and when,
 *  one instant for all that went in one call, and later than that of any call before. Its tombstone states the act that expunged another bundle, which a reader
 *  of this one isn't told. A row names its bundle and holds nothing of it, so a purge of the bundle leaves it, as it
 *  leaves the cascades: what was read out of the file elsewhere is still to go. */
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export const REPLACED = table({
  name: "replaced",
  mode: "append-only",
  key: ["bundle", "version"],
  purge: "clear",
  exportClass: "exported",
  bundleColumn: null,
  migrations: [
    {
      step: 1,
      statements: (t) => [
        sql`CREATE TABLE ${t} (bundle TEXT NOT NULL, project TEXT, version TEXT NOT NULL, at TEXT NOT NULL)`,
        sql`CREATE INDEX ${t}_by_project ON ${t} (project, bundle)`,
      ],
    },
  ],
});

/** The key a scope's feed positions are read under a context with: one random key per project's rows (`null` for a
 *  team-wide scope), made at the first change or cascade the scope records, so a position read under a context is
 *  opaque and tells nothing of the changes between two it shows; and the last position given, to a change or to a
 *  cascade. It holds no content and outlives a purge, so a position a reader kept across one still reads and none is
 *  given again; it declares no key, so no expunging reaches it. An export carries it for administrators only: what a
 *  consumer keeps of its place in a feed travels too, and in a copy put back it is read as it was. */
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export const FEED_KEYS = table({
  name: "feed_keys",
  mode: "mutable",
  key: [],
  purge: "exempt",
  exportClass: "administrators_only",
  bundleColumn: null,
  migrations: [
    {
      step: 1,
      statements: (t) => [sql`CREATE TABLE ${t} (project TEXT, key TEXT NOT NULL, last INTEGER NOT NULL)`],
    },
  ],
});

const NAME = parsePackageName("@civicsmith/kernel-record");
if (!NAME.ok) throw new TypeError("record: its own name is refused");

// canon:s12nnt — The record keeps one set of bundle tables in each scope
export const RECORD_PACKAGE: EveryScopeDeclaration = Object.freeze({
  name: NAME.value,
  tables: Object.freeze([
    PURGED,
    BUNDLES,
    VERSIONS,
    TEXTS,
    EDGES,
    ANNOTATIONS,
    ADDRESSINGS,
    DELETIONS,
    REMOVED,
    FEED,
    CASCADES,
    RESTRICTIONS,
    RELEASES,
    REPLACED,
    FEED_KEYS,
  ]),
  idKinds: Object.freeze([]),
  dependsOn: Object.freeze([]),
});
