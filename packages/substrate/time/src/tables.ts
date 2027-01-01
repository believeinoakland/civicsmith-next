// Time's tables in the meaning scope, under no project. Dated facts name the document they were read from as their
// bundle column, so purging that document takes them (the whens resting on them are then rebuilt by `when-rebuild`), and
// `when-expunged` removes them once it is expunged; every other row is team data a whole-store purge clears. A withdrawal
// or a correction is written beside what it ends, never in its place, save a source's row: it stands for the row as the
// source now publishes it, so a re-import writes the date the row now states over the one it stated, the earlier date
// kept in the event's history.
import { declareExpungedTables } from "@civicsmith/kernel-passages";
import { RECORD_PACKAGE } from "@civicsmith/kernel-record";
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

/** The letter that a later reading gave a dated fact first held with none, as the grade it then has (as JSON), with how
 *  that reading was made, by whom and when; once, since a grade once determined stands. */
// canon:ez06sk — Dated fact
export const EARNED = table(
  "earned_grade",
  "exported",
  "append-only",
  ["fact"],
  "document",
  created((t) => [
    sql`CREATE TABLE ${t} (fact TEXT NOT NULL, document TEXT NOT NULL, grade TEXT NOT NULL, method TEXT NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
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

/** Whether the passage of a dated fact gives its day, by the last time the fact was given and that could be told; no row
 *  where it never could. */
// canon:8ghvb1 — Undetermined is a first-class answer
export const IN_TEXT = table(
  "day_in_text",
  "exported",
  "mutable",
  [],
  "document",
  created((t) => [sql`CREATE TABLE ${t} (fact TEXT PRIMARY KEY, document TEXT NOT NULL, in_text INTEGER NOT NULL)`]),
);

/** Everything a dated fact was drawn for, once each: a request, a finding or an event of the record; the proposal whose
 *  taking up made it (`proposal`); or the member who only asked for it (`member`, `asked_by` then naming them); who drew
 *  it then, and when. */
// canon:f49wsh — A dated fact is drawn out only for a capture a member cites or requests
export const DRAWN_FOR = table(
  "drawn_for",
  "exported",
  "append-only",
  ["fact", "asked_by"],
  "document",
  created((t) => [
    sql`CREATE TABLE ${t} (fact TEXT NOT NULL, document TEXT NOT NULL, asked_by TEXT NOT NULL, proposal INTEGER NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
  ]).concat({
    step: 2,
    statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN member INTEGER NOT NULL DEFAULT 0`],
  }),
);

/** Every event: its id, the kind it was held as, the event it was absorbed into (`null` while it stands), who held it and
 *  when. Its kind as a call reads it, its status and where are statements (`STATED`), and so is what it is within
 *  (`WITHIN`); its when is derived. */
// canon:kf1hnz — An event holds its kind, status, when, where, participants, what it concerns, the larger event it is within, and its attestations
export const EVENT = table(
  "event",
  "exported",
  "mutable",
  [],
  null,
  created((t) => [
    sql`CREATE TABLE ${t} (id TEXT PRIMARY KEY, kind TEXT NOT NULL, absorbed_into TEXT, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
    // Every read of an event asks for those absorbed into it, which without an index reads them all.
    sql`CREATE INDEX ${t}_by_absorbed ON ${t} (absorbed_into) WHERE absorbed_into IS NOT NULL`,
  ]),
);

/** Every attestation, numbered in the order held: the event it attests (or, for a relation's citation, `null`), its
 *  form (`dated_fact`, `source_row`, `testimony` or, of a relation alone, `passage`: who sees one of any other form is
 *  told by `documentsNamed`), the dated fact and the passage stating the happening (as JSON),
 *  the source's system and key, the testimony's author and basis, the date a source row or a testimony states (value,
 *  precision, zone; a dated fact's date is read from the fact, never copied), its directness and grade (as JSON),
 *  the document it was read from, its dated fact's or a passage's alone, which stays when a purge takes the fact (`null` where it did before that
 *  was kept) or an expunging does, which leaves neither the fact's id nor more of the passage than its document, the bound its passage went unchecked at, or `null`, who held it and when; and whether what a purge or an
 *  expunging of what it rests on moved, or the going of a file it was read in, has been told (`gone_told`), from when it
 *  gives no day, so that a copy put back tells of what hasn't been and of nothing twice. And, where it was withdrawn as recorded by
 *  mistake, by whom, when and why, until it is brought back: whatever reads an attestation for `attestationSeen` reads
 *  `withdrawn_at` too, and one read without it is seen by nobody. Never of one that a source's row or a relation has. And, of an
 *  event's, whom each of its documents was limited to (`limits`, as JSON: the projects by the document's id, or `null` where it was
 *  limited to none), as its event last had a paper added or was joined while that was held (`keepLimits`); `null` where
 *  that wasn't kept yet. */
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
  ])
    .concat({
      step: 2,
      statements: (t) => [
        sql`ALTER TABLE ${t} ADD COLUMN in_team_zone INTEGER NOT NULL DEFAULT 0`,
        sql`UPDATE ${t} SET in_team_zone = 1 WHERE form = 'source_row' AND precision <> 'edtf' AND zone <> 'UTC'`,
      ],
    })
    .concat({
      step: 3,
      // What a document attests is asked of one document after another, which without an index reads every attestation.
      statements: (t) => [
        sql`CREATE INDEX ${t}_by_passage ON ${t} (json_extract(passage, '$.document')) WHERE passage IS NOT NULL`,
      ],
    })
    .concat({
      step: 4,
      statements: (t) => [
        sql`ALTER TABLE ${t} ADD COLUMN fact_from TEXT`,
        sql`UPDATE ${t} SET fact_from = (SELECT f.document FROM ${DATED_FACT} f WHERE f.id = ${t}.dated_fact) WHERE dated_fact IS NOT NULL`,
      ],
    })
    .concat({
      step: 5,
      statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN gone_told INTEGER NOT NULL DEFAULT 0`],
    })
    .concat({
      step: 6,
      statements: (t) => [
        sql`ALTER TABLE ${t} ADD COLUMN withdrawn_by TEXT`,
        sql`ALTER TABLE ${t} ADD COLUMN withdrawn_at TEXT`,
        sql`ALTER TABLE ${t} ADD COLUMN withdrawn_reason TEXT`,
      ],
    })
    .concat({
      step: 7,
      statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN limits TEXT`],
    }),
);

/** Each attestation of an event that names a passage, under the document of that passage, whose purge takes the row: an attestation
 *  left without its row is one that nobody may see any more, though its dated fact stands in another document. It is
 *  derived from the attestations whose passage's document the record holds. */
// canon:tnxf4b — The removal of cited material is never silent
export const PASSAGE_ON = table(
  "attested_passage",
  "exported",
  "mutable",
  [],
  "document",
  created((t) => [
    sql`CREATE TABLE ${t} (attestation TEXT PRIMARY KEY, document TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
    sql`INSERT INTO ${t} (attestation, document) SELECT id, json_extract(passage, '$.document') FROM ${ATTESTATION} WHERE passage IS NOT NULL AND event IS NOT NULL`,
  ]),
  ["attestation", RECORD_PACKAGE.name],
);

/** How time follows the documents that are expunged (`declareExpungedTables` of `kernel/passages`). */
export const EXPUNGED = declareExpungedTables();

/** Each document the record holds no more by an expunging, while time's rows of it stand: what rests on it counts for
 *  nobody, as though a purge had taken it, and what that moved has been told. */
// canon:tnxf4b — The removal of cited material is never silent
export const GONE = EXPUNGED.gone;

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
 *  attestation and the when (as JSON), both `null` where none states a date; `days`, every day its attestations give (as
 *  JSON), in the order in which they govern, the first by one a call may see being its when; and the first and the last
 *  day that any of those covers, each in its own zone (`daysCovered`), both `null` where none states a date, by which a
 *  read of some days passes over the events that lie in none of them for anybody. */
// canon:rxzg3q — An event's "when" is derived from its governing attestation, rebuilt with every change to its attestations, and refused when stale
// canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
export const WHEN = table(
  "event_when",
  "exported",
  "mutable",
  [],
  null,
  created((t) => [
    sql`CREATE TABLE ${t} (event TEXT PRIMARY KEY, governing TEXT, value TEXT NOT NULL, days TEXT NOT NULL, first_day TEXT, last_day TEXT)`,
  ]),
  ["attestation", "choice", "dated_fact"],
);

/** Every statement of what an event concerns: the event, an entity or another event, and the attestation stating it,
 *  whose sight it keeps. Two attestations that state the same are two statements. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const CONCERN = table(
  "concern",
  "exported",
  "mutable",
  [],
  null,
  created((t) => [
    sql`CREATE TABLE ${t} (event TEXT NOT NULL, target TEXT NOT NULL, attestation TEXT NOT NULL, PRIMARY KEY (event, target, attestation))`,
    sql`CREATE INDEX ${t}_by_target ON ${t} (target, event)`,
  ]),
);

/** Every statement of the larger event an event is within: one an attestation, whose sight it keeps. The first in number
 *  that a call may see is what it reads. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const WITHIN = table(
  "within",
  "exported",
  "mutable",
  [],
  null,
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, event TEXT NOT NULL, larger TEXT NOT NULL, attestation TEXT NOT NULL, UNIQUE (event, attestation))`,
    sql`CREATE INDEX ${t}_by_larger ON ${t} (larger)`,
  ]),
);

/** Every statement of an event's kind, status or where, numbered in the order made: which of them (`kind`, `status` or
 *  `place`), its value (as JSON, `null` for a where not known), the attestation stating it, whose sight it keeps,
 *  who recorded it and when. The latest a call may see is what it reads. A source's row states one status and one
 *  place (`by_row`), brought to what it now states; what a member states citing the row is their own. A status that
 *  puts the event off keeps what gave its day, in the order they governed, and the statuses before it (`PutOff`, as
 *  JSON), `null` where there is neither; one made before that was kept takes what gives the event's day as the step
 *  runs, and one that kept a single day's giver takes after it, in that order, the others held when it was made. */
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
    })
    .concat({
      step: 4,
      statements: (t) => [
        // What governed before is kept beside the one held, for a call that may not see that one.
        sql`UPDATE ${t} SET put_off_from = json_object('after', json('[]'), 'said', json('{}'), 'days', json((SELECT json_group_array(json(o.day)) FROM (SELECT CASE WHEN a.id = json_extract(${t}.put_off_from, '$.by') THEN ${t}.put_off_from ELSE json_object('by', a.id, 'row', CASE a.form WHEN 'source_row' THEN json_object('precision', a.precision, 'value', a.value, 'zone', a.zone) END) END AS day FROM ${ATTESTATION} a LEFT JOIN ${DATED_FACT} f ON f.id = a.dated_fact WHERE a.id = json_extract(${t}.put_off_from, '$.by') OR (a.event = ${t}.event AND coalesce(a.value, f.value) IS NOT NULL AND (a.made_at < ${t}.made_at OR (a.made_at = ${t}.made_at AND a.id <> ${t}.attestation))) ORDER BY a.id <> json_extract(${t}.put_off_from, '$.by'), a.id = ${t}.attestation, (SELECT max(c.seq) FROM ${CHOICE} c WHERE c.event = ${t}.event AND c.attestation = a.id AND c.made_at <= ${t}.made_at) DESC NULLS LAST, a.seq) o))) WHERE put_off_from IS NOT NULL`,
      ],
    })
    .concat({
      step: 5,
      statements: (t) => [
        sql`INSERT INTO ${t} (event, part, value, attestation, author, made_at) SELECT a.event, 'kind', json_quote(e.kind), a.id, a.author, a.made_at FROM ${ATTESTATION} a JOIN ${EVENT} e ON e.id = a.event ORDER BY a.seq DESC`,
      ],
    }),
);

/** Every participant: its id, event, entity, role, the attestation stating it, a vote's value, who added it and when,
 *  and, once corrected, the participant that replaced it with who, when and why (no reason where the source's own later
 *  row did); once withdrawn, as having taken no part, the same with no participant named (`''`), so that whatever reads
 *  the standing ones, by `replaced_by IS NULL`, leaves it out. `stated` is whom its attestation names there, which a member's correction leaves as it was: a source's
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

/** What each import of a source's rows did under its caller's mark, one row for each mark and each source's row given
 *  under it, which its attestation names: a digest of what the row stated as it was last given, and whether its event
 *  was written, moved or kept out of the larger one stated, or somebody who took part corrected. The attestation goes with the event through a merge or a split, and so
 *  does this. The mark is the caller's own, and no read tells it. */
export const ROW_DONE = table(
  "source_row_done",
  "exported",
  "mutable",
  [],
  null,
  created((t) => [
    sql`CREATE TABLE ${t} (mark TEXT NOT NULL, attestation TEXT NOT NULL, said TEXT NOT NULL, written INTEGER NOT NULL, moved INTEGER NOT NULL, corrected INTEGER NOT NULL, kept_out INTEGER NOT NULL, PRIMARY KEY (mark, attestation))`,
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

/** What each joining took from the event it absorbed (`event`), by which the two can be parted again: ids and numbers
 *  alone, kept in the joining's transaction (`keepPieces`) and gone once they are parted, but for `concern`,
 *  `within` and `seen_by`. `what` says of what a row is:
 *  - `mark` and `relation_mark`: the last attestation and the last relation held then (`n`); `id` is the event kept.
 *  - `attestation` and `alias`: one of its own, by id.
 *  - `stated`: a statement of its kind, its status or its place, by its number, which a later joining changes here too.
 *  - `concern` and `within`: a statement, by its attestation (`id`), of what an event concerns or lies within, with its two
 *    ends as they were stated (`event` and `other`) and its place among those of its event (`n`). Those at either end of
 *    both events are kept, since a joining drops what has an event concern or lie within itself, and stay once parted
 *    (`links.ts`).
 *  - `stated_kept`: a statement the kept event had by an attestation of the absorbed one, as after a split, which stays
 *    with it.
 *  - `relation`: one at it, withdrawn or not, with the end that was its (`other`), `from` or `to`; `both` where this
 *    joining withdrew it, until a parting has it stand again.
 *  - `seen_by`: an attestation that one of two events had once they were parted, with the number of the other's change
 *    that tells of it (`n`). */
// canon:rxzg3q — An event's "when" is derived from its governing attestation, rebuilt with every change to its attestations, and refused when stale
export const PIECE = table(
  "joined_piece",
  "exported",
  "mutable",
  [],
  null,
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, event TEXT NOT NULL, what TEXT NOT NULL, id TEXT NOT NULL, other TEXT, n INTEGER NOT NULL, both INTEGER NOT NULL)`,
    sql`CREATE INDEX ${t}_by_event ON ${t} (event, what)`,
    sql`CREATE INDEX ${t}_by_id ON ${t} (what, id)`,
  ]),
);

/** That a relation between events was recorded or withdrawn, in the order done, each at a position of its own, with when.
 *  Its kind, its ends and what it rests on are the relation's own row's, which stays once withdrawn. */
export const RELATION_CHANGE = table(
  "relation_change",
  "exported",
  "append-only",
  ["position"],
  null,
  created((t) => [
    sql`CREATE TABLE ${t} (position INTEGER NOT NULL, relation TEXT NOT NULL, did TEXT NOT NULL, at TEXT NOT NULL)`,
    sql`CREATE UNIQUE INDEX ${t}_by_position ON ${t} (position)`,
  ]),
);

/** Whom each cascade that time set off is told to: the event or the participant it was set off over; two instants that
 *  enclose the cascade's; and whom (`Readers`, as JSON), by the documents they see, each by its id, with those by whose
 *  going it was set off. It holds no day and no word. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const MOVED_FOR = table(
  "moved_for",
  "exported",
  "mutable",
  [],
  null,
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, source TEXT NOT NULL, since TEXT NOT NULL, until TEXT NOT NULL, readers TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_source ON ${t} (source, since)`,
  ]),
);

/** Every proposal received, held apart under its own id until a member takes it up or sets it aside; the request it
 *  answers (`null` for none); who proposed it and whether as machine work; its uptake; who set it aside, when and why;
 *  and the project that the assistant's run was over, which alone is told of it, `null` for any other. */
// canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
export const PROPOSAL = table(
  "proposal",
  "exported",
  "mutable",
  [],
  null,
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, id TEXT NOT NULL UNIQUE, request TEXT, proposal TEXT NOT NULL, proposer TEXT NOT NULL, machine INTEGER NOT NULL, unchecked TEXT, made_at TEXT NOT NULL, uptake TEXT, taken_by TEXT, taken_at TEXT, made TEXT, aside_by TEXT, aside_at TEXT, aside_reason TEXT)`,
  ]).concat({ step: 2, statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN project TEXT`] }),
);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  DATED_FACT,
  EARNED,
  DRAWN_FOR,
  STALE,
  IN_TEXT,
  EVENT,
  ATTESTATION,
  PASSAGE_ON,
  GONE,
  EXPUNGED.gaveWay,
  EXPUNGED.notes,
  EXPUNGED.read,
  CHOICE,
  WHEN,
  CONCERN,
  WITHIN,
  STATED,
  PARTICIPANT,
  RELATION,
  ALIAS,
  CHANGE,
  PROPOSAL,
  ROW_DONE,
  MOVED_FOR,
  RELATION_CHANGE,
  PIECE,
]);
