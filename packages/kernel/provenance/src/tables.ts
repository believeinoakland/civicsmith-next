// Provenance's tables in the corpus, the declaration the composition root binds, and the name its writes are produced
// under. Every table but the receipts' counter is append-only, names the document each row concerns as its bundle
// column, so a purge of that document takes its rows, and names the project the document is recorded under, so each
// read applies sight; the register, the receipts and the determinations also name the projects a team-wide document is
// restricted to.
import {
  type Actor,
  type CorpusScope,
  declareTable,
  type ExportClass,
  type Migration,
  type PackageDeclaration,
  parseActor,
  parsePackageName,
  sql,
  type TableDeclaration,
} from "@civicsmith/kernel-store";
import { must } from "./kernel.ts";

const created = (statements: Migration["statements"]): readonly Migration[] => [{ step: 1, statements }];

// The second step: the projects a team-wide document's sight is restricted to, as JSON, or `null` when it is not.
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
const restricted = (first: readonly Migration[]): readonly Migration[] => [
  ...first,
  { step: 2, statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN restricted_to TEXT`] },
];

const table = (
  name: string,
  exportClass: ExportClass,
  key: readonly string[],
  migrations: readonly Migration[],
  mode: "append-only" | "mutable" = "append-only",
): TableDeclaration =>
  must(
    declareTable({ name, mode, key, purge: "clear", exportClass, bundleColumn: "document", migrations }),
    `the table ${name}`,
  );

export const PACKAGE_NAME = must(parsePackageName("@civicsmith/kernel-provenance"), "the package's name");

/** The version every write names as its producer. */
// canon:m86wyg — A write names the version of the component that produced it
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

/** The actor a content authority assigned or marked at capture is recorded under: the system, named by this package,
 *  which no member's handle can spell. */
// canon:z9awmb — Authority is assigned at capture where it can be; otherwise marked for a person to determine
export const SYSTEM: Actor = must(parseActor(PACKAGE_NAME), "the system's name");

/** The register: one row for each home of a byte sequence, keyed by its digest and the document that is the home. A
 *  home limited to projects names the member who brought the bytes in, as each such member has a home of their own; a
 *  row written before the third step names none, and `broughtIn` reads it from the home's receipt. `covered` is 1 where a
 *  stand-in, the digest of no file, took the capture's place (`coverFile`), and `null` else. */
// canon:jar177 — The register is keyed by the bytes, and a capture has one home for each circle of readers
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
// canon:h8jrre — A grade upgrade in a provenance register is an accretive add
export const REGISTER = table(
  "register",
  "exported",
  ["capture", "document"],
  [
    ...restricted(
      created((t) => [
        sql`CREATE TABLE ${t} (capture TEXT NOT NULL, document TEXT NOT NULL, project TEXT, at TEXT NOT NULL)`,
        sql`CREATE INDEX ${t}_by_document ON ${t} (document, capture)`,
      ]),
    ),
    {
      step: 3,
      statements: (t) => [
        sql`ALTER TABLE ${t} ADD COLUMN brought_by TEXT`,
        sql`CREATE INDEX ${t}_by_capture ON ${t} (capture)`,
      ],
    },
    { step: 4, statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN covered INTEGER`] },
  ],
);

/** Each list of parts a home of a capture stated, numbered in the order stated over all the capture's homes, the list
 *  as canonical JSON (empty for bytes held whole): a home's last is the list read of it. A list is appended only when
 *  it differs from that home's last, and a part is no home: two wholes may name a byte-equal part. */
export const PARTS = table(
  "parts",
  "exported",
  ["capture", "listing"],
  created((t) => [
    sql`CREATE TABLE ${t} (capture TEXT NOT NULL, listing INTEGER NOT NULL, parts TEXT NOT NULL, document TEXT NOT NULL)`,
  ]),
);

/** Every arrival of a capture, numbered in the order recorded: its route, whether it was fetched, the hops the system
 *  built (as JSON), how it was fetched and where received material came from (each as JSON, or `null`), the instant,
 *  the actor and its class, the kind of evidence, the content authority assigned at capture (as JSON, its status apart
 *  for reading), the address of the document it captures (`null` for one held in hand, and once it was cut back, when the
 *  hops state the shorter one), how many containers it lies inside, and the
 *  documents of those containers, as a JSON list from the innermost out (or `null` for none; a row written before the
 *  third step, or cut from what such a row holds, lists fewer than its depth), and the document of the page whose fetch
 *  it states, for a page's part and what was cut from one (`null` for none, and in a row written before the fourth
 *  step), and the number of its container's receipt whose chain it repeats (`null` for a capture that lies inside
 *  none, and in a row written before the fifth step), and the number of the receipt whose giver it repeats, the first
 *  of its containers' that repeats none (`null` for the same, and in a row written before the sixth step), by which a
 *  giver put back finds the files cut before it came, whatever was removed in between, and the documents it was made
 *  from, as a JSON list from the innermost out: its containers, and what the outermost, or it itself, is a redacted copy
 *  of, came with as a page's part, or was kept from as rows of a register (empty for none; `null` in a row written before
 *  the seventh step, whose hops hold their digests). The hops state no digest of theirs: each is in `SOURCE_DIGEST`. So that it can be exported, it
 *  says that a giver, the words on a record made or obtained in person, or a directing act is withheld and never
 *  which: the first two are in `GIVERS`, and the act in `DIRECTIONS`. */
// canon:pspvfz — Provenance
// canon:xvmk0h — A source's records are exempt from purge and never leak
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
export const RECEIPTS = table(
  "receipts",
  "exported",
  ["seq"],
  [
    ...restricted(
      created((t) => [
        sql`CREATE TABLE ${t} (seq INTEGER NOT NULL, capture TEXT NOT NULL, document TEXT NOT NULL, project TEXT, route TEXT NOT NULL, fetched INTEGER NOT NULL, fetch TEXT, source TEXT, hops TEXT NOT NULL, at TEXT NOT NULL, by_actor TEXT NOT NULL, class TEXT NOT NULL, evidence TEXT NOT NULL, authority TEXT NOT NULL, authority_status TEXT NOT NULL, address TEXT, depth INTEGER NOT NULL)`,
        sql`CREATE INDEX ${t}_by_capture ON ${t} (capture, seq)`,
        sql`CREATE INDEX ${t}_by_address ON ${t} (address, seq)`,
        sql`CREATE INDEX ${t}_by_status ON ${t} (authority_status, seq)`,
      ]),
    ),
    { step: 3, statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN cut_from TEXT`] },
    { step: 4, statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN page_document TEXT`] },
    {
      step: 5,
      statements: (t) => [
        sql`ALTER TABLE ${t} ADD COLUMN container_receipt INTEGER`,
        sql`CREATE INDEX ${t}_by_container ON ${t} (container_receipt)`,
      ],
    },
    {
      step: 6,
      statements: (t) => [
        sql`ALTER TABLE ${t} ADD COLUMN giver_receipt INTEGER`,
        sql`CREATE INDEX ${t}_by_giver ON ${t} (giver_receipt)`,
      ],
    },
    { step: 7, statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN made_from TEXT`] },
  ],
);

/** What a receipt holds that may name whoever gave the material, by the receipt's number, each `null` when it has none:
 *  the giver as stated or the knock's receipt; the custody notes of material held in hand, whoever brought it; and, of
 *  a record made or obtained in person, the evidence that holds the member's own words on its setting and their
 *  attestation. A file cut from a container has a row of its own. In a copy put back a receipt has none until a part
 *  that holds it is opened. */
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
export const GIVERS = table(
  "givers",
  "leaves_locked",
  ["seq"],
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER NOT NULL, document TEXT NOT NULL, name TEXT, custody TEXT, attested TEXT)`,
  ]),
);

/** The act that directed a receipt's fetch, by the receipt's number: its kind and its id; and, where a run made the
 *  address from one it had found, from which and what it changed, as JSON (`null` for any other, for one whose address
 *  was cut back since, and in a row written before the second step). A fetch no act directed has no row. An export
 *  carries it for administrators only. */
// canon:y1p6hn — Each document a sweep brings in records the sweep that matched it and the actor that fetched it
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
export const DIRECTIONS = table(
  "directions",
  "administrators_only",
  ["seq"],
  [
    ...created((t) => [
      sql`CREATE TABLE ${t} (seq INTEGER NOT NULL, document TEXT NOT NULL, kind TEXT NOT NULL, act TEXT NOT NULL)`,
    ]),
    { step: 2, statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN varied TEXT`] },
  ],
);

/** The digest of each document that a receipt says its capture was made from, by the receipt's number and that document's
 *  place among them (`made_from`). A row is that other document's, and goes with it: by its purge, its expunging, or the
 *  giving way of that file. It leaves no tombstone, which would travel, and tell of a document removed as confidential
 *  that something was made from it. The receipt says still which document it was, and the record what became of that. An
 *  export carries it for administrators only, since it ties a receipt to a document that its readers may not see. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export const SOURCE_DIGEST = table(
  "source_digest",
  "administrators_only",
  ["receipt", "nth"],
  created((t) => [
    sql`CREATE TABLE ${t} (receipt INTEGER NOT NULL, nth INTEGER NOT NULL, document TEXT NOT NULL, sha256 TEXT NOT NULL, PRIMARY KEY (receipt, nth))`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
  ]),
  "mutable",
);

// The last number given of one kind, which no purge clears and, declaring no key, no expunging reaches. It travels, for
// administrators only, since what a number was given to may be gone and a copy put back is to give none again.
const counter = (name: string): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "mutable",
      key: [],
      purge: "exempt",
      exportClass: "administrators_only",
      bundleColumn: null,
      migrations: created((t) => [
        sql`CREATE TABLE ${t} (only INTEGER PRIMARY KEY CHECK (only = 1), last INTEGER NOT NULL)`,
      ]),
    }),
    `the table ${name}`,
  );

/** The number the last receipt was given: a number is given to one receipt only, whatever rows were removed since, so a
 *  reader that kept its place misses none. */
export const RECEIPT_COUNT = counter("receipt_count");

/** The number the last removal was given: one kept beside a removal whose rows are gone never finds a later one's. */
export const REMOVAL_COUNT = counter("removal_count");

/** Each member's determination of a captured document's content authority, numbered in the order made, with the
 *  number of the last receipt recorded before it, which orders it against the receipts. */
// canon:svqks2 — Content authority is determined or undetermined, with a dated basis
export const DETERMINATIONS = table(
  "determinations",
  "exported",
  ["seq"],
  restricted(
    created((t) => [
      sql`CREATE TABLE ${t} (seq INTEGER NOT NULL, capture TEXT NOT NULL, document TEXT NOT NULL, project TEXT, status TEXT NOT NULL, issuer TEXT, other_origins TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, after_receipt INTEGER NOT NULL)`,
      sql`CREATE INDEX ${t}_by_capture ON ${t} (capture, document, after_receipt)`,
    ]),
  ),
);

/** The feed of undetermined authorities raised at capture, one row per receipt that raised one, at the receipt's
 *  number. */
// canon:y0cd3w — An undetermined authority raises a task
export const RAISED = table(
  "raised",
  "exported",
  ["position"],
  created((t) => [
    sql`CREATE TABLE ${t} (position INTEGER NOT NULL, capture TEXT NOT NULL, document TEXT NOT NULL, project TEXT, at TEXT NOT NULL)`,
  ]),
);

/** That bytes were expunged as confidential from one home while others held them: a row for each home left, at the
 *  removal's number, with the day. It names the home that is told, so its own purge or expunging takes the row, and
 *  never the one removed. `limited_to` holds the projects the removed document was limited to, as JSON, by which it is
 *  judged who could see it (`null` for one open to the team). An export would show them, and that the bytes were a
 *  confidence, so none carries the table. A row on another ground, written before `REMOVALS_TOLD` was, is read here. */
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export const REMOVALS = table(
  "removals",
  "never",
  ["removal", "document"],
  created((t) => [
    sql`CREATE TABLE ${t} (removal INTEGER NOT NULL, document TEXT NOT NULL, capture TEXT NOT NULL, ground TEXT NOT NULL, day TEXT NOT NULL, limited_to TEXT)`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document, removal)`,
  ]),
);

/** The same of bytes expunged on any other ground, which everyone who sees a home left is told: it says that ground,
 *  without its order or demand, and the day, and nothing else of the document removed. So an export carries it, for
 *  administrators only, and in a copy put back what may not be held still stands beside each home that holds it. A row
 *  goes with its home without a tombstone of its own, which would travel too and tell, of a home removed as
 *  confidential, that it had held those bytes; the home's own tombstone stands in the register. */
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export const REMOVALS_TOLD = table(
  "removals_told",
  "administrators_only",
  ["removal", "document"],
  created((t) => [
    sql`CREATE TABLE ${t} (removal INTEGER NOT NULL, document TEXT NOT NULL, capture TEXT NOT NULL, ground TEXT NOT NULL, day TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document, removal)`,
  ]),
  "mutable",
);

/** What provenance declares to the store, to ops and to the record: its name, the corpus, its tables, no id kind, and
 *  no package whose ops or exposures it reaches. */
// canon:kgdkx4 — The corpus: captures, their text and the text index, team-wide and append-only
export const PROVENANCE_PACKAGE: PackageDeclaration<CorpusScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "corpus",
  tables: Object.freeze([
    REGISTER,
    PARTS,
    RECEIPTS,
    GIVERS,
    DIRECTIONS,
    SOURCE_DIGEST,
    RECEIPT_COUNT,
    DETERMINATIONS,
    RAISED,
    REMOVALS,
    REMOVALS_TOLD,
    REMOVAL_COUNT,
  ]),
  idKinds: Object.freeze([]),
  dependsOn: Object.freeze([]),
}) as PackageDeclaration<CorpusScope>;
