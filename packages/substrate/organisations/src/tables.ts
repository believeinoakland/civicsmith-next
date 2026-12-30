// Organisations' tables in the meaning scope, under no project. Every row is team data a whole-store purge clears. A
// line is never changed in place but by its withdrawal, kept beside it; the tables an expunging reaches declare the key
// it names, so its tombstone holds no content. Once a document is expunged, the lines read from it go and what else cites
// it is taken out of its row (`src/expunged.ts`), and a column that comes to hold any joins there. A line belongs to no
// bundle, so a purge of its document leaves it, seen by nobody, and every mark made of the lines stands.
import { declareExpungedTables } from "@civicsmith/kernel-passages";
import { declareTable, type ExportClass, type Migration, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";

/** A table's migrations: the statements that made it, then each later change to its shape, in the order made. */
// canon:h6t7f0 — Every change to a package's tables ships with its migration
const created = (...steps: readonly Migration["statements"][]): readonly Migration[] =>
  steps.map((statements, at) => ({ step: at + 1, statements }));

const table = (
  name: string,
  exportClass: ExportClass,
  mode: "mutable" | "append-only",
  key: readonly string[],
  migrations: readonly Migration[],
  bundleColumn: string | null = null,
) =>
  must(declareTable({ name, mode, key, purge: "clear", exportClass, bundleColumn, migrations }), `the table ${name}`);

/** Every line but a member's declared tie, in the order recorded (`seq`, the position pages read after): its id, kind
 *  and the entities at its ends; role, capacity and title; validity (as JSON) with the events bounding it; its basis
 *  (as JSON) with its form, the document its passage lies in and the source row's key; its grade in two parts (as
 *  JSON); whether a rule wrote it; who recorded it and when; and which of those events its document states too (as JSON,
 *  `null` where that isn't known), by which it is told who saw it once they went together. */
// canon:8b4704 — Line
// canon:8wq35e — A line holds no amount; money given is a money fact
export const LINE = table(
  "line",
  "exported",
  "mutable",
  ["id"],
  created(
    (t) => [
      sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, id TEXT NOT NULL UNIQUE, kind TEXT NOT NULL, from_entity TEXT NOT NULL, to_entity TEXT NOT NULL, role TEXT, capacity TEXT, title TEXT, valid TEXT NOT NULL, from_event TEXT, to_event TEXT, basis TEXT NOT NULL, basis_form TEXT NOT NULL, document TEXT, source_key TEXT, assertion TEXT NOT NULL, ends TEXT, machine INTEGER NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
      sql`CREATE INDEX ${t}_by_from ON ${t} (from_entity, kind)`,
      sql`CREATE INDEX ${t}_by_to ON ${t} (to_entity, kind)`,
      sql`CREATE INDEX ${t}_by_source ON ${t} (source_key)`,
    ],
    (t) => [
      sql`CREATE INDEX ${t}_by_made ON ${t} (made_at, id)`,
      sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
    ],
    (t) => [sql`ALTER TABLE ${t} ADD COLUMN events_within TEXT`],
  ),
);

/** Each line that a source's row given under a caller's mark was written as (`wrote` 1), or was found held by, with the
 *  mark, which no read tells. It goes when the line is expunged. */
export const LINE_GIVEN = table(
  "line_given",
  "exported",
  "mutable",
  [],
  created((t) => [
    sql`CREATE TABLE ${t} (line TEXT NOT NULL, mark TEXT NOT NULL, wrote INTEGER NOT NULL, PRIMARY KEY (line, mark))`,
  ]),
);

/** Each line's withdrawal: who, when and why, and, for one that its source's later row corrected, no reason but the line
 *  that took its place. The line itself stays. */
export const LINE_WITHDRAWAL = table(
  "line_withdrawal",
  "exported",
  "append-only",
  ["line"],
  created(
    (t) => [
      sql`CREATE TABLE ${t} (line TEXT NOT NULL, reason TEXT NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
    ],
    (t) => [sql`ALTER TABLE ${t} ADD COLUMN replaced_by TEXT`],
  ),
);

/** What is kept of each line expunged, but a declared tie, beside its tombstone: an opaque id of its own, the line's id,
 *  which the tombstone's key holds, the entity the line led from, whether it cited a document (one purged by then has no row of its own beside it), and the events (as JSON)
 *  that bound it; whether it went with its document (`along`); and of one from a source's row a digest of the row's system
 *  and key under the secret of `SOURCE_KEY`, by which the machine doesn't write it again. Which entity it led to is not kept: with both, the row would say the line. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const LINE_REMOVED = table(
  "line_removed",
  "administrators_only",
  "append-only",
  ["id"],
  created(
    (t) => [
      sql`CREATE TABLE ${t} (id TEXT NOT NULL, line TEXT NOT NULL, entity TEXT NOT NULL, cited INTEGER NOT NULL, events TEXT NOT NULL, source TEXT)`,
      sql`CREATE INDEX ${t}_by_line ON ${t} (line)`,
      sql`CREATE INDEX ${t}_by_source ON ${t} (source)`,
      sql`CREATE INDEX ${t}_by_entity ON ${t} (entity)`,
    ],
    (t) => [sql`ALTER TABLE ${t} ADD COLUMN along INTEGER`],
  ),
);

/** How many lines that led from an entity went with a file that gave way, the document staying: all that is kept of them,
 *  so that no mark of the lines above a body comes again (`linesAboveMark`). It is told to nobody. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export const LINES_WENT = table(
  "lines_went",
  "administrators_only",
  "mutable",
  [],
  created((t) => [sql`CREATE TABLE ${t} (entity TEXT PRIMARY KEY, went INTEGER NOT NULL)`]),
);

/** The secret that those digests are made under, drawn at the first of them, which no answer, log or refusal tells. It
 *  goes wherever they go, in the team's own copy and marked for administrators as they are, or a copy put back would take
 *  such a row for new. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
export const SOURCE_KEY = table(
  "source_key",
  "administrators_only",
  "mutable",
  [],
  created((t) => [sql`CREATE TABLE ${t} (one INTEGER PRIMARY KEY CHECK (one = 1), secret TEXT NOT NULL)`]),
);

/** The document that each of them cited, which a purge of the document takes with it: so one that cited a document with
 *  none here is told to be seen by nobody, in a copy put back too, where nothing else says that anything was purged. */
// canon:arfayn — Purging one record item leaves its observations, withheld from every member
export const LINE_REMOVED_DOCUMENT = table(
  "line_removed_document",
  "administrators_only",
  "append-only",
  ["line"],
  created((t) => [sql`CREATE TABLE ${t} (line TEXT NOT NULL, document TEXT NOT NULL)`]),
  "document",
);

/** Each document of a line's that a team's copy put back brought expunged, without anything that tells who could see it:
 *  it may have been limited and then purged, which a copy doesn't say. It never leaves, since each copy finds its own
 *  (`src/rebuild.ts`). */
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export const BROUGHT = table(
  "brought",
  "never",
  "mutable",
  [],
  created((t) => [sql`CREATE TABLE ${t} (document TEXT PRIMARY KEY)`]),
);

/** Every tie a member declared, in the order recorded: a line whose `from` is the member's handle, sourced to their own
 *  words, so it names no event, document or source row; with the attribution they chose. Apart from every other line,
 *  since none of these rows ever leaves. */
// canon:h7483f — A member's declared tie is an ordinary tie on their handle, sourced to their own declaration
// canon:ttfbje — A member's ties are seen by that member and by administrators
// canon:j328nb — This dimension's sensitive tables carry export classes, a design constraint against a dossier
export const MEMBER_TIE = table(
  "member_tie",
  "never",
  "mutable",
  ["id"],
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, id TEXT NOT NULL UNIQUE, kind TEXT NOT NULL, from_member TEXT NOT NULL, to_entity TEXT NOT NULL, capacity TEXT, valid TEXT NOT NULL, basis TEXT NOT NULL, assertion TEXT NOT NULL, attribution TEXT NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_member ON ${t} (from_member, seq)`,
  ]),
);

/** Each declared tie's withdrawal: who, when and why. The tie itself stays. */
// canon:ttfbje — A member's ties are seen by that member and by administrators
export const MEMBER_TIE_WITHDRAWAL = table(
  "member_tie_withdrawal",
  "never",
  "append-only",
  ["line"],
  created((t) => [
    sql`CREATE TABLE ${t} (line TEXT NOT NULL, reason TEXT NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
  ]),
);

/** Every act setting an organisation's sector, in the order made; the latest governs, every earlier one kept. */
// canon:kk7x03 — Every organization carries a sector from a closed list
export const SECTOR = table(
  "sector",
  "exported",
  "mutable",
  [],
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, entity TEXT NOT NULL, sector TEXT NOT NULL, basis TEXT, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_entity ON ${t} (entity, seq)`,
  ]),
);

/** Every office seeded from a profile, keyed by the profile and its entry, which keeps seeding idempotent: claimed
 *  before its entity is created (`office` null, the first claim's time in `made_at`), then filled with the entity. */
// canon:qq5zxc — At setup, each office a profile names is created as a machine-written office entity
export const SEEDED_OFFICE = table(
  "seeded_office",
  "exported",
  "mutable",
  [],
  created((t) => [
    sql`CREATE TABLE ${t} (profile TEXT NOT NULL, entry TEXT NOT NULL, office TEXT, made_at TEXT NOT NULL, PRIMARY KEY (profile, entry))`,
    sql`CREATE INDEX ${t}_by_office ON ${t} (office)`,
  ]),
);

/** Every act of an administrator on an office, in the order made: it is confirmed as it stands (`corrected_to` null), or
 *  is really another. The latest governs, every earlier one kept. */
// canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
export const OFFICE_ACT = table(
  "office_act",
  "exported",
  "mutable",
  [],
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, office TEXT NOT NULL, corrected_to TEXT, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_office ON ${t} (office, seq)`,
  ]),
);

/** Each member's latest attestation for a work product: the entities it names (as JSON) and when. */
// canon:ebenw9 — Before publication, each publishing member attests that they have no undeclared tie
export const TIE_ATTESTATION = table(
  "tie_attestation",
  "administrators_only",
  "mutable",
  [],
  created((t) => [
    sql`CREATE TABLE ${t} (work TEXT NOT NULL, member TEXT NOT NULL, entities TEXT NOT NULL, made_at TEXT NOT NULL, PRIMARY KEY (work, member))`,
  ]),
);

/** Each disclosure of a declared tie to a project, one per tie and project: the attribution, the cover shown where
 *  it is "cover", the member and when. */
// canon:g8h2z0 — A member may disclose a declared tie to a project that concerns the tied entity, before publication, at the attribution level they choose
export const TIE_DISCLOSURE = table(
  "tie_disclosure",
  "never",
  "mutable",
  ["tie", "project"],
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, tie TEXT NOT NULL, project TEXT NOT NULL, attribution TEXT NOT NULL, cover TEXT, author TEXT NOT NULL, made_at TEXT NOT NULL, UNIQUE (tie, project))`,
    sql`CREATE INDEX ${t}_by_project ON ${t} (project, seq)`,
  ]),
);

/** For each project a tie was ever disclosed to, the mark of the ties disclosed to it: an id drawn at random at each
 *  disclosure, and at each withdrawal or expunging of a tie disclosed, so that it is never one it was before. It can't
 *  be worked out from the rest, since of a disclosure expunged nothing held says to which project it was. It tells of no
 *  tie and no member, and never leaves, as the disclosures don't. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:ttfbje — A member's ties are seen by that member and by administrators
export const TIES_MARK = table(
  "ties_mark",
  "never",
  "mutable",
  [],
  created((t) => [sql`CREATE TABLE ${t} (project TEXT PRIMARY KEY, mark TEXT NOT NULL)`]),
);

/** What the machine noticed matching a declared tie against a project, held apart: one row per tie, project and way
 *  the project names the entity (`through`, as JSON), with when it was first noticed and the pass that last raised it.
 *  What it was made against is counted at each read, as the reader may see it, so no number is held. */
// canon:h98657 — A check's results go to their own table, never stored on the person
// canon:g14nxg — The machine checks a member's declared ties against a project's entities and vendors; only the member and administrators see the result
export const TIE_NOTICED = table(
  "tie_noticed",
  "never",
  "mutable",
  ["tie"],
  created(
    (t) => [
      sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, match_key TEXT NOT NULL UNIQUE, tie TEXT NOT NULL, project TEXT NOT NULL, member TEXT NOT NULL, entity TEXT NOT NULL, through TEXT NOT NULL, denominator TEXT NOT NULL, made_at TEXT NOT NULL, pass INTEGER NOT NULL)`,
      sql`CREATE INDEX ${t}_by_member ON ${t} (member, seq)`,
    ],
    (t) => [sql`ALTER TABLE ${t} DROP COLUMN denominator`],
  ),
);

/** The key of the item that tells of a member's ties to an entity that a project concerns, drawn at random when the first
 *  match is noticed: what is kept elsewhere of a mute then tells of no tie, as a digest of the tie's id would to whoever
 *  has the id. It stays when the match goes, so that one that comes back is the same item, and goes with the last tie of
 *  the member's to the entity to be expunged. */
// canon:ttfbje — A member's ties are seen by that member and by administrators
export const TIE_ITEM = table(
  "tie_item",
  "never",
  "mutable",
  [],
  created((t) => [
    sql`CREATE TABLE ${t} (id TEXT PRIMARY KEY, member TEXT NOT NULL, project TEXT NOT NULL, entity TEXT NOT NULL, UNIQUE (member, entity, project))`,
  ]),
);

/** How many times a line was recorded, corrected, withdrawn or expunged, or a sector set, in one row: told to the
 *  scheduled runs above as a mark. No declared tie moves it. It never leaves: a copy holding none begins again, and so do
 *  the runs that read it. */
// canon:ttfbje — A member's ties are seen by that member and by administrators
export const LINES_MARK = table(
  "lines_mark",
  "never",
  "mutable",
  [],
  created((t) => [sql`CREATE TABLE ${t} (one INTEGER PRIMARY KEY CHECK (one = 1), moves INTEGER NOT NULL)`]),
);

/** When each of the machine's periodic runs last finished a pass, whether one is due at once (a change since), the
 *  pass under way (its number, and the last unit it finished, `null` between passes). It never leaves: the row of the
 *  ties' matching is written as a member declares a tie and so tells of one, and a copy holding no row runs at once. */
// canon:ttfbje — A member's ties are seen by that member and by administrators
// canon:j328nb — This dimension's sensitive tables carry export classes, a design constraint against a dossier
export const RUN = table(
  "run",
  "never",
  "mutable",
  [],
  created((t) => [
    sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, last_ms INTEGER NOT NULL, due INTEGER NOT NULL, pass INTEGER NOT NULL DEFAULT 0, cursor TEXT)`,
  ]),
);

/** Every proposal received from the work route, held apart under its own id until a member takes it up or sets it
 *  aside: the request it answers (`null` for none), the proposal (as JSON), who proposed it, whether as machine work,
 *  and when, and how it was taken up, by whom, when and what it made, or who set it aside, when and why; or both; and
 *  the project that the assistant's run was over, which alone is told of it, `null` for any other. It holds what the
 *  line made of it says, so it goes when that line is expunged. A match names its fields alone. */
// canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
export const PROPOSAL = table(
  "proposal",
  "exported",
  "mutable",
  ["id", "seq"],
  created(
    (t) => [
      sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, id TEXT NOT NULL UNIQUE, request TEXT, proposal TEXT NOT NULL, proposer TEXT NOT NULL, machine INTEGER NOT NULL, made_at TEXT NOT NULL, uptake TEXT, taken_by TEXT, taken_at TEXT, made TEXT, aside_by TEXT, aside_at TEXT, aside_reason TEXT)`,
    ],
    // A match held with what each field said keeps the fields' names.
    (t) => [
      sql`UPDATE ${t} SET proposal = json_set(proposal, '$.match.candidate.fields', json((SELECT json_group_array(value ->> 'field') FROM json_each(proposal, '$.match.candidate.fields') WHERE value ->> 'field' IN ('identifiers', 'names', 'posts', 'dates')))) WHERE json_type(proposal, '$.match') IS NOT NULL`,
      sql`UPDATE ${t} SET uptake = json_set(uptake, '$.content.match.candidate.fields', json((SELECT json_group_array(value ->> 'field') FROM json_each(uptake, '$.content.match.candidate.fields') WHERE value ->> 'field' IN ('identifiers', 'names', 'posts', 'dates')))) WHERE json_type(uptake, '$.content.match') IS NOT NULL`,
    ],
    (t) => [sql`ALTER TABLE ${t} ADD COLUMN project TEXT`],
  ),
);

/** How far the record's feed was read, each document something is held of that was expunged, and each file likewise that
 *  gave way while its document stays. */
export const EXPUNGED = declareExpungedTables();
export const GONE = EXPUNGED.gone;

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  LINE,
  LINE_GIVEN,
  LINE_WITHDRAWAL,
  LINE_REMOVED,
  LINES_WENT,
  SOURCE_KEY,
  LINE_REMOVED_DOCUMENT,
  BROUGHT,
  MEMBER_TIE,
  MEMBER_TIE_WITHDRAWAL,
  SECTOR,
  SEEDED_OFFICE,
  OFFICE_ACT,
  TIE_ATTESTATION,
  TIE_DISCLOSURE,
  TIES_MARK,
  TIE_NOTICED,
  TIE_ITEM,
  LINES_MARK,
  RUN,
  PROPOSAL,
  EXPUNGED.read,
  GONE,
  EXPUNGED.gaveWay,
  EXPUNGED.notes,
]);
