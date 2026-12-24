// Time's tables in the meaning scope, under no project. Dated facts name the document they were read from as their
// bundle column, so purging that document takes them (the whens resting on them are then rebuilt by `when-rebuild`);
// every other row is team data a whole-store purge clears. A withdrawal or a correction is written beside what it ends,
// never in its place, save a source's row: it stands for the row as the source now publishes it, so a re-import writes
// the date the row now states over the one it stated, the earlier date kept in the event's history.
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
  derivedFrom: readonly string[] = [],
): TableDeclaration =>
  must(
    declareTable({ name, mode, key, purge: "clear", exportClass, derivedFrom, bundleColumn, migrations }),
    `the table ${name}`,
  );

/** Every dated fact: its id, the document and the passage (as JSON), its kind, its value with precision and zone, how
 *  it was read, its grade (as JSON), the bound its passage went unchecked at, or
 *  `null`, who drew it and when. */
// canon:5w9vtw — A document's own date and the happening it may attest are never held as one thing
export const DATED_FACT = table(
  "dated_fact",
  "exported",
  "append-only",
  ["id"],
  "document",
  created((t) => [
    sql`CREATE TABLE ${t} (id TEXT NOT NULL, document TEXT NOT NULL, passage TEXT NOT NULL, kind TEXT NOT NULL, value TEXT NOT NULL, precision TEXT NOT NULL, zone TEXT NOT NULL, method TEXT NOT NULL, grade TEXT NOT NULL, unchecked TEXT, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document, id)`,
  ]),
);

/** Each dated fact that a later reading of its document no longer gave, and when that was marked; removed once a
 *  reading gives it again. */
// canon:h9qzv4 — Reading a capture again replaces its units, and content resting on it is marked stale and still resolves
export const STALE = table(
  "stale_fact",
  "exported",
  "mutable",
  [],
  "document",
  created((t) => [sql`CREATE TABLE ${t} (fact TEXT PRIMARY KEY, document TEXT NOT NULL, marked_at TEXT NOT NULL)`]),
);

/** Everything a dated fact was drawn for, once each: a request or a finding of the record, or the proposal whose taking
 *  up made it; who drew it then, and when. */
// canon:f49wsh — A dated fact is drawn out only for a capture a member cites or requests
export const DRAWN_FOR = table(
  "drawn_for",
  "exported",
  "append-only",
  ["fact", "asked_by"],
  "document",
  created((t) => [
    sql`CREATE TABLE ${t} (fact TEXT NOT NULL, document TEXT NOT NULL, asked_by TEXT NOT NULL, proposal INTEGER NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
  ]),
);

/** Every event: its id, kind, the event it is within and the attestation that states it (both `null` for none), the
 *  event it was absorbed into (`null` while it stands), who held it and when. Its status and where are statements
 *  (`STATED`), its when derived. */
// canon:kf1hnz — An event holds its kind, status, when, where, participants, what it concerns, the larger event it is within, and its attestations
export const EVENT = table(
  "event",
  "exported",
  "mutable",
  [],
  null,
  created((t) => [
    sql`CREATE TABLE ${t} (id TEXT PRIMARY KEY, kind TEXT NOT NULL, within TEXT, within_by TEXT, absorbed_into TEXT, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_within ON ${t} (within)`,
  ]).concat({
    step: 2,
    // Every read of an event asks for those absorbed into it, which without an index reads them all.
    statements: (t) => [sql`CREATE INDEX ${t}_by_absorbed ON ${t} (absorbed_into) WHERE absorbed_into IS NOT NULL`],
  }),
);

/** Every attestation, numbered in the order held: the event it attests (or, for a relation's citation, `null`), its
 *  form (`dated_fact`, `source_row` or `testimony`), the dated fact and the passage stating the happening (as JSON),
 *  the source's system and key, the testimony's author and basis, the date a source row or a testimony states (value,
 *  precision, zone; a dated fact's date is read from the fact, never copied), its directness and grade (as JSON),
 *  the bound its passage went unchecked at, or `null`, who held it and when. */
// canon:a864g2 — An attestation from a captured document cites the dated fact and never copies the date
export const ATTESTATION = table(
  "attestation",
  "exported",
  "mutable",
  [],
  null,
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, id TEXT NOT NULL UNIQUE, event TEXT, form TEXT NOT NULL, dated_fact TEXT, passage TEXT, system TEXT, source_key TEXT, testifier TEXT, basis TEXT, value TEXT, precision TEXT, zone TEXT, directness TEXT NOT NULL, grade TEXT NOT NULL, unchecked TEXT, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_event ON ${t} (event, seq)`,
    sql`CREATE INDEX ${t}_by_source ON ${t} (system, source_key)`,
    sql`CREATE INDEX ${t}_by_dated_fact ON ${t} (dated_fact)`,
  ]).concat({
    step: 2,
    statements: (t) => [
      sql`ALTER TABLE ${t} ADD COLUMN in_team_zone INTEGER NOT NULL DEFAULT 0`,
      sql`UPDATE ${t} SET in_team_zone = 1 WHERE form = 'source_row' AND precision <> 'edtf' AND zone <> 'UTC'`,
    ],
  }),
);

/** Every choice of an event's governing attestation, in the order made, with its reason; the latest still on the
 *  event governs. */
export const CHOICE = table(
  "choice",
  "exported",
  "mutable",
  [],
  null,
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, event TEXT NOT NULL, attestation TEXT NOT NULL, reason TEXT NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_event ON ${t} (event, seq)`,
  ]),
);

/** Each event's when, rebuilt from its governing attestation in the transaction of every change to it: the governing
 *  attestation and the when (as JSON), both `null` where none states a date. */
// canon:rxzg3q — An event's "when" is derived from its governing attestation, rebuilt with every change to its attestations, and refused when stale
export const WHEN = table(
  "event_when",
  "exported",
  "mutable",
  [],
  null,
  created((t) => [sql`CREATE TABLE ${t} (event TEXT PRIMARY KEY, governing TEXT, value TEXT)`]),
  ["attestation", "choice", "dated_fact"],
);

/** What each event concerns, an entity or another event, and the attestation stating it, whose sight it keeps. A
 *  concern held before the attestation was named takes the event's first attestation, the one it was held from. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const CONCERN = table(
  "concern",
  "exported",
  "mutable",
  [],
  null,
  created((t) => [
    sql`CREATE TABLE ${t} (event TEXT NOT NULL, target TEXT NOT NULL, PRIMARY KEY (event, target))`,
    sql`CREATE INDEX ${t}_by_target ON ${t} (target, event)`,
  ]).concat({
    step: 2,
    statements: (t) => [
      sql`ALTER TABLE ${t} ADD COLUMN attestation TEXT`,
      sql`UPDATE ${t} SET attestation = (SELECT a.id FROM ${ATTESTATION} a WHERE a.event = ${t}.event ORDER BY a.seq LIMIT 1)`,
    ],
  }),
);

/** Every statement of an event's status or where, numbered in the order made: which of the two (`status` or
 *  `place`), its value (as JSON, `null` for a where not known), the attestation stating it, whose sight it keeps,
 *  who recorded it and when. The latest a call may see is what it reads. A source's row states one status and one
 *  place (`by_row`), brought to what it now states; what a member states citing the row is their own. A status that
 *  puts the event off keeps what gave the day it was put off from (`PutOffFrom`, as JSON), `null` where it held
 *  none; one made before that was kept takes what gives the event's day as this step runs. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
export const STATED = table(
  "event_stated",
  "exported",
  "mutable",
  [],
  null,
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, event TEXT NOT NULL, part TEXT NOT NULL, value TEXT NOT NULL, attestation TEXT NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_event ON ${t} (event, part, seq)`,
  ])
    .concat({
      step: 2,
      statements: (t) => [
        sql`ALTER TABLE ${t} ADD COLUMN put_off_from TEXT`,
        sql`UPDATE ${t} SET put_off_from = (SELECT json_object('by', a.id, 'row', CASE a.form WHEN 'source_row' THEN json(w.value) END) FROM ${WHEN} w JOIN ${ATTESTATION} a ON a.id = w.governing WHERE w.event = ${t}.event) WHERE part = 'status' AND value IN ('"postponed"', '"rescheduled"')`,
      ],
    })
    .concat({
      step: 3,
      statements: (t) => [
        sql`ALTER TABLE ${t} ADD COLUMN by_row INTEGER NOT NULL DEFAULT 0`,
        sql`UPDATE ${t} SET by_row = 1 WHERE attestation IN (SELECT id FROM ${ATTESTATION} WHERE form = 'source_row') AND seq = (SELECT MIN(o.seq) FROM ${t} o WHERE o.event = ${t}.event AND o.part = ${t}.part AND o.attestation = ${t}.attestation)`,
      ],
    }),
);

/** Every participant: its id, event, entity, role, the attestation stating it, a vote's value, who added it and when,
 *  and, once corrected, the participant that replaced it with who, when and why (no reason where the source's own later
 *  row did). `stated` is whom its attestation names there, which a member's correction leaves as it was: a source's
 *  later row is matched by it. */
// canon:vydbpq — A participant resolved again to a different entity is corrected forward, and what depended on it is noticed
export const PARTICIPANT = table(
  "participant",
  "exported",
  "mutable",
  [],
  null,
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, id TEXT NOT NULL UNIQUE, event TEXT NOT NULL, entity TEXT NOT NULL, role TEXT NOT NULL, attestation TEXT NOT NULL, vote TEXT, author TEXT NOT NULL, made_at TEXT NOT NULL, replaced_by TEXT, replaced_author TEXT, replaced_at TEXT, replaced_reason TEXT)`,
    sql`CREATE INDEX ${t}_by_event ON ${t} (event, seq)`,
    sql`CREATE INDEX ${t}_by_entity ON ${t} (entity, event)`,
  ]).concat({
    step: 2,
    statements: (t) => [
      sql`ALTER TABLE ${t} ADD COLUMN stated TEXT NOT NULL DEFAULT ''`,
      // Until this step a member alone corrected a participant, so each one's attestation names the first of its line.
      sql`WITH RECURSIVE line (id, stated) AS (SELECT id, entity FROM ${t} WHERE id NOT IN (SELECT replaced_by FROM ${t} WHERE replaced_by IS NOT NULL) UNION ALL SELECT p.replaced_by, line.stated FROM line JOIN ${t} p ON p.id = line.id WHERE p.replaced_by IS NOT NULL) UPDATE ${t} SET stated = (SELECT line.stated FROM line WHERE line.id = ${t}.id)`,
      sql`CREATE INDEX ${t}_by_attestation ON ${t} (attestation, role)`,
    ],
  }),
);

/** Every relation between events: its id, kind, ends, the attestation it rests on, who related them and when, and
 *  its withdrawal. */
// canon:cjj2j1 — Relations between events are a closed, cited list, with no generic "related"
export const RELATION = table(
  "relation",
  "exported",
  "mutable",
  [],
  null,
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, id TEXT NOT NULL UNIQUE, kind TEXT NOT NULL, from_event TEXT NOT NULL, to_event TEXT NOT NULL, attestation TEXT NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL, withdrawn_by TEXT, withdrawn_at TEXT, withdrawn_reason TEXT)`,
    sql`CREATE INDEX ${t}_by_from ON ${t} (from_event, seq)`,
    sql`CREATE INDEX ${t}_by_to ON ${t} (to_event, seq)`,
  ]),
);

/** Every old identifier of an act held as an alias of an event. */
// canon:ca7gvc — The act a determination judges is an event
export const ALIAS = table(
  "act_alias",
  "exported",
  "mutable",
  [],
  null,
  created((t) => [
    sql`CREATE TABLE ${t} (act TEXT PRIMARY KEY, event TEXT NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_event ON ${t} (event)`,
  ]),
);

/** Every merge, split and other change to an event, in the order made, with its reason. */
export const CHANGE = table(
  "event_change",
  "exported",
  "mutable",
  [],
  null,
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, event TEXT NOT NULL, kind TEXT NOT NULL, other TEXT, reason TEXT NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
  ]),
);

/** Every version of every progression's definition: its key, version, name, the kinds it follows, its stages and
 *  basis (as JSON), who wrote it and when. */
// canon:1re6ad — A revision writes a new version with author, date and basis, and is refused without both parts of the basis
export const DEFINITION = table(
  "definition",
  "exported",
  "append-only",
  ["progression", "version"],
  null,
  created((t) => [
    sql`CREATE TABLE ${t} (progression TEXT NOT NULL, version INTEGER NOT NULL, name TEXT NOT NULL, follows TEXT NOT NULL, stages TEXT NOT NULL, basis TEXT NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
  ]),
);

/** Every placement of an event or a document in a stage of an instance, with its grade (as JSON) as placed. */
// canon:1t7tht — An instance is assembled by following one entity
export const PLACEMENT = table(
  "placement",
  "exported",
  "mutable",
  [],
  null,
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, progression TEXT NOT NULL, entity TEXT NOT NULL, stage TEXT NOT NULL, item TEXT NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL, UNIQUE (progression, entity, stage, item))`,
    sql`CREATE INDEX ${t}_by_item ON ${t} (item)`,
    sql`CREATE INDEX ${t}_by_entity ON ${t} (entity, progression)`,
  ]).concat({ step: 2, statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN reason TEXT`] }),
);

/** Every exception document that discharges a stage's skip, with the bound its passage went unchecked at, or `null`,
 *  and its reason. */
// canon:7t12ha — A skipped stage is a finding only without an exception document
export const DISCHARGE = table(
  "discharge",
  "exported",
  "mutable",
  [],
  null,
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, progression TEXT NOT NULL, entity TEXT NOT NULL, stage TEXT NOT NULL, document TEXT NOT NULL, unchecked TEXT, reason TEXT NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
  ]),
);

/** Every decision on a derived question, gathered per progression and stage, with the version the member saw. */
// canon:drcy2j — Derived questions are gathered one per progression and stage
export const DECISION = table(
  "decision",
  "exported",
  "mutable",
  [],
  null,
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, progression TEXT NOT NULL, stage TEXT NOT NULL, version INTEGER NOT NULL, decision TEXT NOT NULL, reason TEXT NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
  ]),
);

/** Every member's act on a local fact, in the order made: its path, the act, the value (as JSON), how they checked,
 *  who and when. */
// canon:c5aw5h — Each member's confirmation, correction or dispute of a local fact is recorded, and only a member confirms
export const FACT_ACT = table(
  "fact_act",
  "exported",
  "mutable",
  [],
  null,
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, path TEXT NOT NULL, act TEXT NOT NULL, value TEXT NOT NULL, how TEXT NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_path ON ${t} (path, seq)`,
  ]),
);

/** Every body's recurrence held: its id, body, rule, start, zone, where it comes from (as JSON, with the bound its
 *  passage went unchecked at, or `null`), who held it and when, and its withdrawal. */
// canon:960hvr — A shipped profile names bodies by its own names, and a recurrence observed on a copy resolves to that copy's entity
export const RECURRENCE = table(
  "recurrence",
  "exported",
  "mutable",
  [],
  null,
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, id TEXT NOT NULL UNIQUE, body TEXT NOT NULL, rule TEXT NOT NULL, start TEXT NOT NULL, zone TEXT NOT NULL, origin TEXT NOT NULL, unchecked TEXT, author TEXT NOT NULL, made_at TEXT NOT NULL, withdrawn_by TEXT, withdrawn_at TEXT, withdrawn_reason TEXT)`,
    sql`CREATE INDEX ${t}_by_body ON ${t} (body, seq)`,
  ]),
);

/** Every proposal received, held apart under its own id until a member takes it up or sets it aside; the request it
 *  answers (`null` for none); who proposed it and whether as machine work; its uptake; and who set it aside, when and
 *  why. */
// canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
export const PROPOSAL = table(
  "proposal",
  "exported",
  "mutable",
  [],
  null,
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, id TEXT NOT NULL UNIQUE, request TEXT, proposal TEXT NOT NULL, proposer TEXT NOT NULL, machine INTEGER NOT NULL, unchecked TEXT, made_at TEXT NOT NULL, uptake TEXT, taken_by TEXT, taken_at TEXT, made TEXT, aside_by TEXT, aside_at TEXT, aside_reason TEXT)`,
  ]),
);

/** Every stage the overdue scan raised, once each: by its instance and stage, and by what it was counted from and to
 *  (`counted`, as JSON: the item, its when, and the due day), so that one held on another day is raised anew though
 *  the same day is due. With it is the attestation that gave that when (`governing`; `null` where it was timed from
 *  a document, or raised before this was held and its event given another when since). Its id is drawn at random and
 *  says nothing of its place among them; one raised before this table had ids has none until the scan's next run
 *  gives it one, since a migration is given no randomness and no ledger of ids. */
// canon:dcw5xt — An id carries no count and is never issued again
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
export const RAISED = table(
  "overdue_raised",
  "exported",
  "mutable",
  [],
  null,
  created((t) => [
    sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY, progression TEXT NOT NULL, entity TEXT NOT NULL, stage TEXT NOT NULL, due TEXT NOT NULL, day TEXT NOT NULL, derivation TEXT NOT NULL, UNIQUE (progression, entity, stage, due))`,
  ])
    .concat({
      step: 2,
      statements: (t) => [
        sql`ALTER TABLE ${t} RENAME COLUMN due TO counted`,
        sql`UPDATE ${t} SET counted = json_array(json_extract(derivation, '$.from'), json_extract(derivation, '$.fromWhen'), counted)`,
      ],
    })
    .concat({
      step: 3,
      statements: (t) => [
        sql`ALTER TABLE ${t} ADD COLUMN id TEXT`,
        sql`ALTER TABLE ${t} ADD COLUMN governing TEXT`,
        sql`CREATE UNIQUE INDEX ${t}_by_id ON ${t} (id)`,
      ],
    }),
);

/** Each stage of an instance that, at the last scan, nobody could read overdue: it, or one after it, holds something
 *  open to the whole team, or a document that excuses it is recorded; with the definition's version it was judged by. A
 *  read of what is overdue passes over them, so what was met long ago costs it nothing; the next scan judges each
 *  afresh. */
// canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
export const SETTLED = table(
  "settled_stage",
  "exported",
  "mutable",
  [],
  null,
  created((t) => [
    sql`CREATE TABLE ${t} (progression TEXT NOT NULL, stage TEXT NOT NULL, entity TEXT NOT NULL, version INTEGER NOT NULL, PRIMARY KEY (progression, stage, entity))`,
  ]),
  ["definition", "placement", "discharge"],
);

/** The local days the overdue scan has read, one row each. */
export const SCANNED = table(
  "scanned",
  "exported",
  "mutable",
  [],
  null,
  created((t) => [sql`CREATE TABLE ${t} (day TEXT PRIMARY KEY)`]),
);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  DATED_FACT,
  DRAWN_FOR,
  STALE,
  EVENT,
  ATTESTATION,
  CHOICE,
  WHEN,
  CONCERN,
  STATED,
  PARTICIPANT,
  RELATION,
  ALIAS,
  CHANGE,
  DEFINITION,
  PLACEMENT,
  DISCHARGE,
  DECISION,
  FACT_ACT,
  RECURRENCE,
  PROPOSAL,
  RAISED,
  SETTLED,
  SCANNED,
]);
