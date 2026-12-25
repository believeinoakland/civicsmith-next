// People's tables in the meaning scope, under no project. Every row is team data a whole-store purge clears. A claim and
// a person fact are never changed in place but by their withdrawal, kept with them; the tables an expunging reaches
// declare the key it names, so its tombstone holds no content.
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

/** Every identity claim, in the order made (`seq`; its id is opaque): its two records, kind, basis and grade (as JSON),
 *  note, derived validity (as JSON), the documents it cites and the lines it rests on (as JSON), who made it and when,
 *  and its withdrawal. */
// canon:fr0bs2 — Identity claim
// canon:dk21v7 — Identity claims link records and never merge them
export const IDENTITY_CLAIM = table(
  "identity_claim",
  "exported",
  "mutable",
  ["id"],
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, id TEXT NOT NULL UNIQUE, a TEXT NOT NULL, b TEXT NOT NULL, kind TEXT NOT NULL, basis TEXT NOT NULL, grade TEXT NOT NULL, note TEXT NOT NULL, valid TEXT NOT NULL, documents TEXT NOT NULL, lines TEXT NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL, withdrawn_by TEXT, withdrawn_at TEXT, withdrawn_reason TEXT)`,
    sql`CREATE INDEX ${t}_by_a ON ${t} (a)`,
    sql`CREATE INDEX ${t}_by_b ON ${t} (b)`,
    sql`CREATE INDEX ${t}_by_made ON ${t} (made_at, id)`,
  ]),
);

/** The shape of a table of person facts, in the order recorded (`seq`; its id is opaque): the person, kind and value as
 *  the document states it, its validity and citation (as JSON) with the cited document, who recorded it and when, and
 *  its withdrawal. */
const factTable = (name: string, exportClass: ExportClass) =>
  table(
    name,
    exportClass,
    "mutable",
    ["id"],
    created((t) => [
      sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, id TEXT NOT NULL UNIQUE, person TEXT NOT NULL, kind TEXT NOT NULL, value TEXT NOT NULL, valid TEXT NOT NULL, cites TEXT NOT NULL, document TEXT NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL, withdrawn_by TEXT, withdrawn_at TEXT, withdrawn_reason TEXT)`,
      sql`CREATE INDEX ${t}_by_person ON ${t} (person, seq)`,
      sql`CREATE INDEX ${t}_by_made ON ${t} (made_at, id)`,
      sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
    ]),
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

/** The governing link from each source to a person: the link's own opaque id, which every later link of the pair keeps
 *  and by which it is expunged, so that its tombstone names neither end; its evidence, the members who may read it (as
 *  JSON), who linked it and when. */
// canon:3jyfzs — The link from a source to a person the record examines is protected, at its own narrowest visibility
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const SOURCE_LINK = table(
  "source_link",
  "never",
  "mutable",
  ["link"],
  created((t) => [
    sql`CREATE TABLE ${t} (link TEXT NOT NULL UNIQUE, source TEXT NOT NULL, person TEXT NOT NULL, evidence TEXT NOT NULL, sight TEXT NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL, PRIMARY KEY (source, person))`,
    sql`CREATE INDEX ${t}_by_person ON ${t} (person)`,
  ]),
);

/** The links a later link of the same pair replaced, each at its place among them (`place`), kept with who replaced
 *  them and when; read by no one. */
export const SOURCE_LINK_REPLACED = table(
  "source_link_replaced",
  "never",
  "append-only",
  ["link", "place"],
  created((t) => [
    sql`CREATE TABLE ${t} (link TEXT NOT NULL, place INTEGER NOT NULL, source TEXT NOT NULL, person TEXT NOT NULL, evidence TEXT NOT NULL, sight TEXT NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL, replaced_by TEXT NOT NULL, replaced_at TEXT NOT NULL)`,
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

/** What is kept of each contact removed: apart, since no row about a contact ever leaves, its tombstone included. */
// canon:j328nb — This dimension's sensitive tables carry export classes, a design constraint against a dossier
export const CONTACT_REMOVED = removedTable("contact_removed", "never");
export const CONTACT_REMOVED_DOCUMENT = removedDocuments("contact_removed_document", "never");

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  IDENTITY_CLAIM,
  PERSON_FACT,
  CONTACT,
  SOURCE_LINK,
  SOURCE_LINK_REPLACED,
  PERSON_REMOVED,
  PERSON_REMOVED_DOCUMENT,
  CONTACT_REMOVED,
  CONTACT_REMOVED_DOCUMENT,
]);
