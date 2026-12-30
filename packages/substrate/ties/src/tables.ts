// Ties' tables in the meaning scope, under no project. A withdrawal is written beside what it withdraws, never in its
// place. A connection joins two ends and so names no one bundle: a single document's purge leaves its rows, which no
// read answers once the record no longer holds that document; a whole-store purge clears them. A placement names the
// document its target lies in, so that document's purge takes it. What any row holds of a document's words, or where they
// stood, is taken out once that is expunged, or stays while its file gives way (`src/expunged.ts`), and a column that
// comes to hold any joins there.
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
  purge: "clear" | "exempt" = "clear",
): TableDeclaration =>
  must(declareTable({ name, mode, key, purge, exportClass, bundleColumn, migrations }), `the table ${name}`);

/** Every connection ties holds: its id, kind and two ends; who asserted it (the author's kind, the member, or the rule
 *  and its version); its grade (as JSON) and that grade's rank; for one through an entity, the entity, each end's grade
 *  (as JSON) and the reference that determined each side; the member's basis; the passages it cites (as JSON), and the
 *  bound one of them went unchecked at, or `null`; whether it is machine work graded as inferred; a derived one's
 *  method and as-of date; the declared relation a step source backs; the key the act that writes it again finds it by,
 *  `null` for a derived one that was set aside as its pair was derived anew, whose id then says so (`<id>~<seq>`);
 *  whose call wrote it; when it was made; its withdrawal; and, for an inferred membership a later reading no longer
 *  gave, when that was marked. */
// canon:8va9ez — Entities, resolutions and connections belong to the shared record, not to a project
// canon:w669qr — A connection records who asserted it: the source, the system on a member-editable rule, or a member
// canon:9rb81p — A connection keeps the reference that determined it on each side
export const CONNECTION = table(
  "connection",
  "exported",
  "mutable",
  [],
  null,
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, id TEXT NOT NULL UNIQUE, kind TEXT NOT NULL, from_id TEXT NOT NULL, to_id TEXT NOT NULL, author_kind TEXT NOT NULL, author TEXT, rule TEXT, rule_version INTEGER, grade TEXT NOT NULL, rank INTEGER NOT NULL, through TEXT, ends TEXT, ref_from TEXT, ref_to TEXT, basis TEXT, cites TEXT NOT NULL, unchecked TEXT, inferred INTEGER NOT NULL, method TEXT, as_of TEXT, relation TEXT, pair_key TEXT, recorded_by TEXT NOT NULL, made_at TEXT NOT NULL, withdrawn_by TEXT, withdrawn_at TEXT, withdrawn_reason TEXT, stale TEXT)`,
    sql`CREATE INDEX ${t}_by_from ON ${t} (from_id, kind)`,
    sql`CREATE INDEX ${t}_by_to ON ${t} (to_id, kind)`,
    sql`CREATE INDEX ${t}_by_through ON ${t} (through, kind)`,
    sql`CREATE INDEX ${t}_by_relation ON ${t} (relation)`,
    sql`CREATE INDEX ${t}_by_pair ON ${t} (kind, pair_key)`,
  ]),
);

/** Every member's choice of the mention on one end of a derived connection, named by the connection's pair, with the
 *  grade the mention held when chosen, the bound its passage went unchecked at, or `null`, who chose it and when; a later
 *  choice on that end supersedes it, and both are kept. Whether one has lapsed is worked out at each read. */
// canon:gkmjxa — The machine's pair of mentions is the strongest-graded; which mention is on point is a member's choice
export const CHOICE = table(
  "choice",
  "exported",
  "mutable",
  [],
  null,
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, pair_key TEXT NOT NULL, side TEXT NOT NULL, reference TEXT NOT NULL, grade TEXT NOT NULL, unchecked TEXT, author TEXT NOT NULL, made_at TEXT NOT NULL, superseded_at TEXT)`,
    sql`CREATE INDEX ${t}_by_pair ON ${t} (pair_key, side)`,
  ]),
);

/** Every version of a system rule a member wrote after the shipped one: whether the system asserts on it, the pair
 *  bound, who wrote it, when and why. */
// canon:w669qr — A connection records who asserted it: the source, the system on a member-editable rule, or a member
export const RULE = table(
  "rule",
  "exported",
  "append-only",
  ["rule", "version"],
  null,
  created((t) => [
    sql`CREATE TABLE ${t} (rule TEXT NOT NULL, version INTEGER NOT NULL, enabled INTEGER NOT NULL, pair_bound INTEGER, author TEXT NOT NULL, made_at TEXT NOT NULL, reason TEXT NOT NULL)`,
  ]),
);

/** Every shared-identifier judgment held: the space, the two ends and the judgment (as JSON), the connection it made,
 *  who asked and when. */
// canon:r5ex3z — Grade is improvable
export const SHARED = table(
  "shared",
  "exported",
  "mutable",
  [],
  null,
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, space TEXT NOT NULL, first TEXT NOT NULL, second TEXT NOT NULL, judgment TEXT NOT NULL, connection TEXT, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
  ]),
);

/** Every member's judgment of an inferred file membership, numbered per connection in the order made. */
// canon:ypddrk — An agenda item's membership in a file derived from positional text is labeled machine work and graded as inferred
export const FILE_JUDGMENT = table(
  "file_judgment",
  "exported",
  "append-only",
  ["connection", "n"],
  null,
  created((t) => [
    sql`CREATE TABLE ${t} (connection TEXT NOT NULL, n INTEGER NOT NULL, verdict TEXT NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL, reason TEXT NOT NULL)`,
  ]),
);

/** Every theme as declared, never rewritten: its id, name and test, the two folded for a search, its declarer and
 *  when. */
// canon:gq7zq1 — A theme carries its test, and cannot be declared without one
export const THEME = table(
  "theme",
  "exported",
  "append-only",
  ["id"],
  null,
  created((t) => [
    sql`CREATE TABLE ${t} (id TEXT NOT NULL, name TEXT NOT NULL, test TEXT NOT NULL, fold TEXT NOT NULL, declarer TEXT NOT NULL, made_at TEXT NOT NULL)`,
  ]),
);

/** Every placement in a theme: its target (as JSON, with its key and document, and the bound it went unchecked at, or
 *  `null`), whether it stands as membership or a hunch, who placed it and who proposed it with their notes, the
 *  proposal it was held as a hunch under with the request that answered (both `null` where there was none) and how it
 *  was taken up, and how it ended (withdrawn, rejected, or, for a hunch whose content a member placed elsewhere, taken
 *  up) with who, when and, for the first two, why, or `null` where a hunch was set aside with no reason given; and the
 *  project that the assistant's run was over, which alone is told of the hunch, `null` for any other. Of a hunch that
 *  was rejected: `place_key`, the key of its target but for the document, and `text_mark`, the digest of the document's
 *  text as it was then, `null` where none was told, as of one rejected before these were kept; and once it is taken up,
 *  how it ended before (`aside`, as JSON: by whom, when and why). At most one membership stands per theme and target,
 *  and one hunch of each project, or of none (`placed.ts`). */
// canon:k29zr9 — Placing material in a theme is an attributed member's act, graded as any connection is
// canon:zkyqpz — A machine's proposed placement is a hunch until a member confirms it, never membership
export const PLACEMENT = table(
  "placement",
  "exported",
  "mutable",
  ["proposal"],
  "document",
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, theme TEXT NOT NULL, target_key TEXT NOT NULL, target TEXT NOT NULL, document TEXT NOT NULL, unchecked TEXT, standing TEXT NOT NULL, placed_by TEXT, placed_at TEXT, note TEXT, proposed_by TEXT, proposed_at TEXT, proposal_note TEXT, proposal TEXT, request TEXT, uptake TEXT, ended TEXT, ended_by TEXT, ended_at TEXT, ended_reason TEXT)`,
    sql`CREATE INDEX ${t}_by_theme ON ${t} (theme, standing, seq)`,
    sql`CREATE INDEX ${t}_by_target ON ${t} (theme, target_key)`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
    sql`CREATE UNIQUE INDEX ${t}_by_proposal ON ${t} (proposal)`,
  ]).concat(
    { step: 2, statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN project TEXT`] },
    {
      step: 3,
      statements: (t) => [
        sql`ALTER TABLE ${t} ADD COLUMN aside TEXT`,
        sql`ALTER TABLE ${t} ADD COLUMN place_key TEXT`,
        sql`ALTER TABLE ${t} ADD COLUMN text_mark TEXT`,
        sql`CREATE INDEX ${t}_by_place ON ${t} (theme, place_key)`,
      ],
    },
    {
      // Whether a machine proposed it. Of one held before that was kept, the name tells: no member's handle has a colon.
      step: 4,
      statements: (t) => [
        sql`ALTER TABLE ${t} ADD COLUMN machine INTEGER`,
        sql`UPDATE ${t} SET machine = instr(proposed_by, ':') > 0 WHERE proposal IS NOT NULL`,
      ],
    },
  ),
);

/** The last derivation through each entity, under the sight of the call that made it: how many documents and pairs,
 *  the bound applied, whether it cut the set, and when. A read judges a cut under its own sight from the bound alone
 *  (`derivationCut`); the counts and the flag are that one call's. */
// canon:3hshqg — Pairwise derivation is bounded at 500 pairs by default and 5,000 at most
export const DERIVATION = table(
  "derivation",
  "exported",
  "mutable",
  [],
  null,
  created((t) => [
    sql`CREATE TABLE ${t} (entity TEXT PRIMARY KEY, documents INTEGER NOT NULL, pairs INTEGER NOT NULL, bound INTEGER NOT NULL, truncated INTEGER NOT NULL, made_at TEXT NOT NULL)`,
  ]),
);

/** Every derivation through an entity, in the order made (`position`: the instant in milliseconds, or one past the
 *  last; its number in the order in a row an earlier release wrote), one that found no pair included: whose call made
 *  it, of what class and for which run (`null` for none); the documents it considered (as JSON), strongest first; the
 *  pairs and the bound; whether the bound or a document not in use cut it; the strongest connection found with its two
 *  ends (as JSON, `null` where it found none); and when. It names documents and no text of theirs, so a document's
 *  purge leaves it; once a document at an end of the strongest is expunged, the row stands without that. */
// canon:arfq6z — What each level's looks record
export const DERIVATION_MADE = table(
  "derivation_made",
  "exported",
  "append-only",
  ["position"],
  null,
  created((t) => [
    sql`CREATE TABLE ${t} (position INTEGER NOT NULL, entity TEXT NOT NULL, made_by TEXT NOT NULL, class TEXT NOT NULL, run TEXT, documents TEXT NOT NULL, pairs INTEGER NOT NULL, bound INTEGER NOT NULL, over_bound INTEGER NOT NULL, not_in_use INTEGER NOT NULL, strongest TEXT, made_at TEXT NOT NULL)`,
  ]),
);

/** Each document that a derivation through an entity left a pair out for, since it was not released for use, and when
 *  the consumer last asked whether it is: the record tells nobody of a release, so it is asked again until the pairs
 *  are made. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export const AWAITING_USE = table(
  "awaiting_use",
  "exported",
  "mutable",
  [],
  "document",
  created((t) => [
    sql`CREATE TABLE ${t} (entity TEXT NOT NULL, document TEXT NOT NULL, asked_ms INTEGER NOT NULL, PRIMARY KEY (entity, document))`,
  ]),
);

/** How far the consumer has read entities' feed of changed resolutions. */
export const FEED = table(
  "feed",
  "exported",
  "mutable",
  [],
  null,
  created((t) => [sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, position INTEGER NOT NULL)`]),
);

/** The last position given in the order of derivations made, as one row. It holds no content and outlives a purge of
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

/** How far the record's feed was read, each document something is held of that was expunged, each file that gave way
 *  something is held of, and the marks of what went from a document that stays. */
export const EXPUNGED = declareExpungedTables();
export const GONE = EXPUNGED.gone;

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  CONNECTION,
  CHOICE,
  RULE,
  SHARED,
  FILE_JUDGMENT,
  THEME,
  PLACEMENT,
  DERIVATION,
  DERIVATION_MADE,
  AWAITING_USE,
  FEED,
  LAST_POSITION,
  EXPUNGED.read,
  GONE,
  EXPUNGED.gaveWay,
  EXPUNGED.notes,
]);
