// Organisations' tables in the meaning scope, under no project. Every row is team data a whole-store purge clears. A
// line, a claim and a person fact are never changed in place but by their withdrawal, kept beside them; the tables an
// expunging reaches declare the key it names, so its tombstone holds no content.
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
) =>
  must(
    declareTable({ name, mode, key, purge: "clear", exportClass, bundleColumn: null, migrations }),
    `the table ${name}`,
  );

/** Every line but a member's declared tie, in the order recorded (`seq`, the position pages read after): its id, kind
 *  and the entities at its ends; role, capacity and title; validity (as JSON) with the events bounding it; its basis
 *  (as JSON) with its form, the document its passage lies in and the source row's key; its grade in two parts (as
 *  JSON); whether a rule wrote it; who recorded it and when. */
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
  ),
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
 *  before its entity is created (`office` null, the claim's time in `made_at`), then filled with the entity. */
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

/** Every identity claim, in the order made (`seq`; its id is opaque): its two records, kind, basis and grade (as JSON), note, derived validity (as JSON), who made
 *  it and when, and its withdrawal. */
// canon:fr0bs2 — Identity claim
// canon:dk21v7 — Identity claims link records and never merge them
export const IDENTITY_CLAIM = table(
  "identity_claim",
  "exported",
  "mutable",
  ["id"],
  created(
    (t) => [
      sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, id TEXT NOT NULL UNIQUE, a TEXT NOT NULL, b TEXT NOT NULL, kind TEXT NOT NULL, basis TEXT NOT NULL, grade TEXT NOT NULL, note TEXT NOT NULL, valid TEXT NOT NULL, documents TEXT NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL, withdrawn_by TEXT, withdrawn_at TEXT, withdrawn_reason TEXT)`,
      sql`CREATE INDEX ${t}_by_a ON ${t} (a)`,
      sql`CREATE INDEX ${t}_by_b ON ${t} (b)`,
    ],
    (t) => [sql`CREATE INDEX ${t}_by_made ON ${t} (made_at, id)`],
  ),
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
    created(
      (t) => [
        sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, id TEXT NOT NULL UNIQUE, person TEXT NOT NULL, kind TEXT NOT NULL, value TEXT NOT NULL, valid TEXT NOT NULL, cites TEXT NOT NULL, document TEXT NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL, withdrawn_by TEXT, withdrawn_at TEXT, withdrawn_reason TEXT)`,
        sql`CREATE INDEX ${t}_by_person ON ${t} (person, seq)`,
      ],
      (t) => [
        sql`CREATE INDEX ${t}_by_made ON ${t} (made_at, id)`,
        sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
      ],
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

/** The governing link from each source to a person: its evidence, the members who may read it (as JSON), who linked
 *  it and when. No counter: it is keyed by its two ends. */
// canon:3jyfzs — The link from a source to a person the record examines is protected, at its own narrowest visibility
export const SOURCE_LINK = table(
  "source_link",
  "never",
  "mutable",
  ["source", "person"],
  created((t) => [
    sql`CREATE TABLE ${t} (source TEXT NOT NULL, person TEXT NOT NULL, evidence TEXT NOT NULL, sight TEXT NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL, PRIMARY KEY (source, person))`,
    sql`CREATE INDEX ${t}_by_person ON ${t} (person)`,
  ]),
);

/** The links a later link of the same pair replaced, kept with who replaced them and when; read by no one. */
export const SOURCE_LINK_REPLACED = table(
  "source_link_replaced",
  "never",
  "append-only",
  ["source", "person"],
  created((t) => [
    sql`CREATE TABLE ${t} (source TEXT NOT NULL, person TEXT NOT NULL, evidence TEXT NOT NULL, sight TEXT NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL, replaced_by TEXT NOT NULL, replaced_at TEXT NOT NULL)`,
  ]),
);

/** Every interest check's version, never changed: its name, condition (as JSON), denominator, whether the machine
 *  ships it, who defined it and when. */
// canon:k5rxdp — Interest check
export const CHECK_VERSION = table(
  "check_version",
  "administrators_only",
  "append-only",
  ["check_id", "version"],
  created(
    (t) => [
      sql`CREATE TABLE ${t} (check_id TEXT NOT NULL, version INTEGER NOT NULL, name TEXT NOT NULL, condition TEXT NOT NULL, denominator TEXT NOT NULL, shipped INTEGER NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
    ],
    (t) => [sql`ALTER TABLE ${t} ADD COLUMN reason TEXT`],
  ),
);

/** Every switch of a check for a project, in the order made; the latest for a project governs. */
// canon:tzr9r5 — A joined participant who holds contribute switches a detector, pattern or interest check off or on for a project
export const CHECK_SWITCH = table(
  "check_switch",
  "administrators_only",
  "mutable",
  [],
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, check_id TEXT NOT NULL, project TEXT NOT NULL, switched_on INTEGER NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_check ON ${t} (check_id, project, seq)`,
  ]),
);

/** Every gate recorded for a check's version, in the order made; the latest governs, the earlier kept. */
// canon:1y88pg — No check is shown before its false-alarm rate is measured on a known set
export const CHECK_GATE = table(
  "check_gate",
  "administrators_only",
  "mutable",
  [],
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, check_id TEXT NOT NULL, version INTEGER NOT NULL, gold_set TEXT NOT NULL, rate REAL NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_version ON ${t} (check_id, version, seq)`,
  ]),
);

/** What the checks noticed, held apart: one row per check version and derivation (keyed by both, so a run over
 *  unchanged inputs adds nothing; pages read in the key's order), the derivation with each input's owner and the
 *  documents the sector read rests on (as JSON), when it was first noticed and the pass that last raised it. A result
 *  no pass raises again is removed when that pass ends. */
// canon:h98657 — A check's results go to their own table, never stored on the person
export const CHECK_RESULT = table(
  "check_result",
  "administrators_only",
  "mutable",
  [],
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, result_key TEXT NOT NULL UNIQUE, check_id TEXT NOT NULL, version INTEGER NOT NULL, derivation TEXT NOT NULL, made_at TEXT NOT NULL, pass INTEGER NOT NULL)`,
    sql`CREATE INDEX ${t}_by_check ON ${t} (check_id, version)`,
  ]),
);

/** Each person a check version's denominator counts, with the facts that put them in it (as JSON): `facts` as the last
 *  completed pass held them (`null` for one no completed pass counted) and `found` as the pass under way did (`null`
 *  for one it has not reached). A reader's count is of the people it may see so counted, so no number is held. A
 *  number held before that is let go, and the next pass counts. */
// canon:m3nb22 — A count is a disclosure
export const CHECK_COUNT = table(
  "check_count",
  "administrators_only",
  "mutable",
  [],
  created(
    (t) => [
      sql`CREATE TABLE ${t} (check_id TEXT NOT NULL, version INTEGER NOT NULL, counted INTEGER, counting INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (check_id, version))`,
    ],
    (t) => [
      sql`DROP TABLE ${t}`,
      sql`CREATE TABLE ${t} (check_id TEXT NOT NULL, version INTEGER NOT NULL, person TEXT NOT NULL, facts TEXT, found TEXT, PRIMARY KEY (check_id, version, person))`,
    ],
  ),
);

/** Each read of an entity's facts that a check version's pass cut at the most it reads, as JSON (whose, and which
 *  facts), with the person whose unit of the pass made it: what led there is walked again in a reader's own sight.
 *  `held` says that the last completed pass found it so, and `found` that the one under way has, apart until it
 *  ends. */
// canon:8ghvb1 — Undetermined is a first-class answer
export const CHECK_CUT = table(
  "check_cut",
  "administrators_only",
  "mutable",
  [],
  created((t) => [
    sql`CREATE TABLE ${t} (check_id TEXT NOT NULL, version INTEGER NOT NULL, cut TEXT NOT NULL, person TEXT NOT NULL, held INTEGER NOT NULL, found INTEGER NOT NULL, PRIMARY KEY (check_id, version, cut, person))`,
  ]),
);

/** Every proposal received from the work route, held apart under its own id until a member takes it up or sets it
 *  aside: the request it answers (`null` for none), the proposal (as JSON), who proposed it, whether as machine work,
 *  and when, and how it was taken up, by whom, when and what it made, or who set it aside, when and why. */
// canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
export const PROPOSAL = table(
  "proposal",
  "exported",
  "mutable",
  [],
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, id TEXT NOT NULL UNIQUE, request TEXT, proposal TEXT NOT NULL, proposer TEXT NOT NULL, machine INTEGER NOT NULL, made_at TEXT NOT NULL, uptake TEXT, taken_by TEXT, taken_at TEXT, made TEXT, aside_by TEXT, aside_at TEXT, aside_reason TEXT)`,
  ]),
);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  LINE,
  LINE_WITHDRAWAL,
  MEMBER_TIE,
  MEMBER_TIE_WITHDRAWAL,
  SECTOR,
  SEEDED_OFFICE,
  TIE_ATTESTATION,
  TIE_DISCLOSURE,
  TIE_NOTICED,
  RUN,
  IDENTITY_CLAIM,
  PERSON_FACT,
  CONTACT,
  SOURCE_LINK,
  SOURCE_LINK_REPLACED,
  CHECK_VERSION,
  CHECK_SWITCH,
  CHECK_GATE,
  CHECK_RESULT,
  CHECK_COUNT,
  CHECK_CUT,
  PROPOSAL,
]);
