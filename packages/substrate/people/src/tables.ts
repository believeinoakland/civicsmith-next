// People's tables in the meaning scope, under no project. Every row is team data a whole-store purge clears, but for
// what says that a source link was expunged. A claim and a person fact are never changed in place but by their
// withdrawal, kept with them; the tables an expunging reaches declare the key it names, so its tombstone holds no
// content. Once a document is expunged, the person facts read from it go, and a claim that rests on it says nothing more
// (`src/expunged.ts`), where a column that comes to hold a document's words joins. Neither belongs to a bundle, so a purge
// of the document leaves them, seen by nobody.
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
  purge: "clear" | "exempt" = "clear",
) => must(declareTable({ name, mode, key, purge, exportClass, bundleColumn, migrations }), `the table ${name}`);

/** Every identity claim, in the order made (`seq`; its id is opaque): its two records, kind, basis and grade (as JSON),
 *  note, derived validity (as JSON), the documents it cites and the lines it rests on (as JSON), who made it and when,
 *  its withdrawal, and, for one that rests on an identifier, what stated that of each record that held it (as JSON, by
 *  the record's id: each document it was read from, `null` for a member's word), and when that was last worked out anew
 *  (`stated_at`), `null` while it is as when the claim was made; for one that names two lines, whether they corroborated
 *  the names as it was made; and whether each passage was found to have a name of its record (`null` where that can't be
 *  told, as of every claim made before it was asked). */
// canon:fr0bs2 — Identity claim
// canon:dk21v7 — Identity claims link records and never merge them
export const IDENTITY_CLAIM = table(
  "identity_claim",
  "exported",
  "mutable",
  ["id"],
  created(
    (t) => [
      sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, id TEXT NOT NULL UNIQUE, a TEXT NOT NULL, b TEXT NOT NULL, kind TEXT NOT NULL, basis TEXT NOT NULL, grade TEXT NOT NULL, note TEXT NOT NULL, valid TEXT NOT NULL, documents TEXT NOT NULL, lines TEXT NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL, withdrawn_by TEXT, withdrawn_at TEXT, withdrawn_reason TEXT)`,
      sql`CREATE INDEX ${t}_by_a ON ${t} (a)`,
      sql`CREATE INDEX ${t}_by_b ON ${t} (b)`,
      sql`CREATE INDEX ${t}_by_made ON ${t} (made_at, id)`,
    ],
    (t) => [sql`ALTER TABLE ${t} ADD COLUMN stated_in TEXT`],
    (t) => [sql`ALTER TABLE ${t} ADD COLUMN stated_at TEXT`],
    (t) => [
      sql`ALTER TABLE ${t} ADD COLUMN corroborated INTEGER`,
      sql`ALTER TABLE ${t} ADD COLUMN a_in_text INTEGER`,
      sql`ALTER TABLE ${t} ADD COLUMN b_in_text INTEGER`,
    ],
  ),
);

/** The shape of a table of person facts, in the order recorded (`seq`; its id is opaque): the person, kind and value as
 *  the document states it, its validity and citation (as JSON) with the cited document, who recorded it and when, and
 *  its withdrawal; and whether its passage was found to have the value (`null` as for a claim). */
const factTable = (name: string, exportClass: ExportClass) =>
  table(
    name,
    exportClass,
    "mutable",
    ["id"],
    created(
      (t) => [
        sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, id TEXT NOT NULL UNIQUE, person TEXT NOT NULL, kind TEXT NOT NULL, value TEXT NOT NULL, valid TEXT NOT NULL, cites TEXT NOT NULL, document TEXT NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL, withdrawn_by TEXT, withdrawn_at TEXT, withdrawn_reason TEXT)`,
        sql`CREATE INDEX ${t}_by_person ON ${t} (person, seq)`,
        sql`CREATE INDEX ${t}_by_made ON ${t} (made_at, id)`,
        sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
      ],
      (t) => [sql`ALTER TABLE ${t} ADD COLUMN in_text INTEGER`],
    ),
  );

/** Every person fact but a contact. */
// canon:b9k6ym — Person fact
// canon:gmza1f — Each fact about a person travels to another team with its citation
export const PERSON_FACT = factTable("person_fact", "exported");

/** Every contact a document states of a person. Apart from every other fact, since none of these rows ever
 *  leaves. */
// canon:n9s455 — Person facts are dated names, birth, death, locality down to the neighborhood, and a contact other than a phone number
// canon:j328nb — This dimension's sensitive tables carry export classes, a design constraint against a dossier
export const CONTACT = factTable("contact", "never");

/** The two tables person facts are held in. */
export const PERSON_FACTS: readonly TableDeclaration[] = Object.freeze([PERSON_FACT, CONTACT]);

/** The governing link from each source to a person: an opaque id of its own (`version`), by which a part of a copy
 *  tells it apart; the pair's (`link`), which every link of the pair has here and by which they are expunged, so that
 *  the tombstone names neither end, and which no part holds; its evidence, the members who may read it (as JSON), who
 *  linked it and when. */
// canon:3jyfzs — The link from a source to a person the record examines is protected, at its own narrowest visibility
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const SOURCE_LINK = table(
  "source_link",
  "leaves_locked",
  "mutable",
  ["link"],
  created((t) => [
    sql`CREATE TABLE ${t} (version TEXT NOT NULL UNIQUE, link TEXT NOT NULL UNIQUE, source TEXT NOT NULL, person TEXT NOT NULL, evidence TEXT NOT NULL, sight TEXT NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL, PRIMARY KEY (source, person))`,
    sql`CREATE INDEX ${t}_by_person ON ${t} (person)`,
  ]),
);

/** The links that a later one of the same pair stands over, as they stood; answered to no call but as a part of a copy
 *  is made (`seenLocked`). `under` holds the ids of the links known to have replaced it (as JSON), by an act here or by
 *  what an opened part says; none, where it only came later by an opened part, and may govern again. Mutable, since
 *  what a part brought is taken out again where another part says that it was expunged. */
// canon:3jyfzs — The link from a source to a person the record examines is protected, at its own narrowest visibility
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
export const SOURCE_LINK_REPLACED = table(
  "source_link_replaced",
  "leaves_locked",
  "mutable",
  ["link"],
  created((t) => [
    sql`CREATE TABLE ${t} (version TEXT PRIMARY KEY, link TEXT NOT NULL, source TEXT NOT NULL, person TEXT NOT NULL, evidence TEXT NOT NULL, sight TEXT NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL, under TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_pair ON ${t} (source, person)`,
    sql`CREATE INDEX ${t}_by_link ON ${t} (link)`,
  ]),
);

/** The links that were expunged, here or as an opened part of a copy says: the link's own opaque id, the members it
 *  named (as JSON), whose parts of a later copy say so, when it was made, and a fingerprint of the source and the
 *  person (`print`), made under a key of that row's own (`src/fingerprint.ts`). That key stands beside it `sealed` under
 *  the installation's, which is never in the store, so the rows alone test no pair; `sealed_under` marks that one, so
 *  that a row whose key it doesn't open any more is known, and leaves in no part. The three are `null` where a part
 *  brought no fingerprint. Mutable, since such a row takes the one that a later part, or the link itself, brings. The
 *  tombstone travels in no copy. Like one the row outlives a purge, so that no part opened later brings the link
 *  back. */
// canon:3jyfzs — The link from a source to a person the record examines is protected, at its own narrowest visibility
// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
export const SOURCE_LINK_REMOVED = table(
  "source_link_removed",
  "leaves_locked",
  "mutable",
  ["version"],
  created((t) => [
    sql`CREATE TABLE ${t} (version TEXT PRIMARY KEY, sight TEXT NOT NULL, made_at TEXT NOT NULL, print TEXT, sealed TEXT, sealed_under TEXT)`,
  ]),
  null,
  "exempt",
);

/** Each time a member was shown whom a link joins and what shows it: an opaque id of its own, the pair's id here (`link`),
 *  by which it goes with the links and which no part holds, the link that was read, who read it and when. */
// canon:zy2aav — A stored detail names who may read it, and every read is logged
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
export const SOURCE_LINK_READ = table(
  "source_link_read",
  "leaves_locked",
  "mutable",
  ["link"],
  created((t) => [
    sql`CREATE TABLE ${t} (read TEXT PRIMARY KEY, link TEXT NOT NULL, version TEXT NOT NULL, by_member TEXT NOT NULL, at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_link ON ${t} (link)`,
  ]),
);

/** The shape of a table of what is kept of things removed for good, each beside its tombstone: an opaque id of its own,
 *  the id the tombstone's key holds, what kind of thing it was, the person it is told of, how many documents it was
 *  seen by, and the events (as JSON). Who removed it, when and on what ground is the tombstone's to say; whom else it
 *  named, or which lines corroborated it, is not kept. */
const removedTable = (name: string, exportClass: ExportClass) =>
  table(
    name,
    exportClass,
    "append-only",
    ["id"],
    created((t) => [
      sql`CREATE TABLE ${t} (id TEXT NOT NULL, item TEXT NOT NULL, what TEXT NOT NULL, person TEXT NOT NULL, documents INTEGER NOT NULL, events TEXT NOT NULL)`,
      sql`CREATE INDEX ${t}_by_person ON ${t} (person)`,
    ]),
  );

/** The shape of a table of the documents that each of those (`kept`, its id) was seen by, a row for each. A purge of a
 *  document takes its rows, so one with fewer than were counted is told to nobody, in a copy put back too, where nothing
 *  else says that anything was purged. */
// canon:arfayn — Purging one record item leaves its observations, withheld from every member
const removedDocuments = (name: string, exportClass: ExportClass) =>
  table(
    name,
    exportClass,
    "append-only",
    ["kept", "document"],
    created((t) => [sql`CREATE TABLE ${t} (kept TEXT NOT NULL, document TEXT NOT NULL)`]),
    "document",
  );

/** What is kept of each identity claim and person fact removed, but a contact. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const PERSON_REMOVED = removedTable("person_removed", "administrators_only");
export const PERSON_REMOVED_DOCUMENT = removedDocuments("person_removed_document", "administrators_only");

/** Each document of a person fact's that a team's copy put back brought expunged, without anything that tells who could
 *  see it: it may have been limited and then purged, which a copy doesn't say. It never leaves, since each copy finds its
 *  own (`src/rebuild.ts`). */
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export const BROUGHT = table(
  "brought",
  "never",
  "mutable",
  [],
  created((t) => [sql`CREATE TABLE ${t} (document TEXT PRIMARY KEY)`]),
);

/** What is kept of each contact removed: apart, since no row about a contact ever leaves, its tombstone included. */
// canon:j328nb — This dimension's sensitive tables carry export classes, a design constraint against a dossier
export const CONTACT_REMOVED = removedTable("contact_removed", "never");
export const CONTACT_REMOVED_DOCUMENT = removedDocuments("contact_removed_document", "never");

/** How far the record's feed was read, each document something is held of that was expunged, and each file likewise that
 *  gave way while its document stays. */
export const EXPUNGED = declareExpungedTables();
export const GONE = EXPUNGED.gone;

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  IDENTITY_CLAIM,
  PERSON_FACT,
  CONTACT,
  SOURCE_LINK,
  SOURCE_LINK_REPLACED,
  SOURCE_LINK_REMOVED,
  SOURCE_LINK_READ,
  PERSON_REMOVED,
  PERSON_REMOVED_DOCUMENT,
  CONTACT_REMOVED,
  CONTACT_REMOVED_DOCUMENT,
  BROUGHT,
  EXPUNGED.read,
  GONE,
  EXPUNGED.gaveWay,
  EXPUNGED.notes,
]);
