// Money's tables in the meaning scope, under no project. Every row is team data a whole-store purge clears; a fact is
// never updated in place but by the position of its withdrawal in the feed; the withdrawal and the attestations are
// written beside it. A fact keeps the document whose sight it follows (its passage's, or the root of the facts it rests
// on), so a read applies that sight at each call. What any row holds of a document's words, or where they stood, is taken
// out once that is expunged, or its file gives way (`src/expunged.ts`), and a column that comes to hold any joins there;
// no fact goes, since what else names one can't be told.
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
) =>
  must(
    declareTable({ name, mode, key, purge: "clear", exportClass, bundleColumn: null, migrations }),
    `the table ${name}`,
  );

/** Every money fact: its id; its figure (as JSON, with its currency and the text it was read from); its axes; the fact
 *  it adjusts; its period (as JSON) with the first instant it covers and the first after it, and its fiscal label and
 *  body; its debt part; each party (as JSON) with the entity, fund and account it names for lookups; its balance
 *  class; what it buys (as JSON); its source (as JSON) with the document whose sight it follows, or the table and
 *  binding whose sight it follows, and the row's key for a fact from a table; how it was read; the inquiry it was
 *  recorded while asking; who recorded it and when; whether the machine wrote it; the positions of its recording and of
 *  its withdrawal in the feed (`feed.ts`), `null` for what was done before there was one, which the feed places as it is
 *  read; and the standing it was recorded with (`standing.ts`): its name, why it is undetermined, the source's words, and
 *  their passage (as JSON), all `null` where nobody said, so that a fact from a table asks the table's at each read. One
 *  whose document was expunged, or whose file gave way, holds a figure of `null`, no parties, and that document alone as
 *  its source and sight; the
 *  position of its withdrawal is then that of its removal, which the feed doesn't tell. A fact from a table holds the
 *  document that its binding named as it was written (`table_document`), by which it is known to be gone though the
 *  binding is answered no more: `null` where none was named, or that wasn't kept. `in_text` is what was found of the
 *  amount and the period in the passage that it cites (`FigureInText`), `null` where nobody asked. */
// canon:m6baa1 — Money fact
// canon:1cztmj — The team's money is never marked as the team's, and there is no separate ledger of it
export const FACT = table(
  "fact",
  "exported",
  "mutable",
  [],
  created(
    (t) => [
      sql`CREATE TABLE ${t} (id TEXT PRIMARY KEY, figure TEXT NOT NULL, currency TEXT NOT NULL, kind TEXT NOT NULL, phase TEXT NOT NULL, stage TEXT, adjusts TEXT, basis TEXT NOT NULL, period TEXT NOT NULL, period_start TEXT, period_end TEXT, fiscal_label TEXT, fiscal_body TEXT, debt_part TEXT, payer TEXT NOT NULL, payee TEXT NOT NULL, payer_entity TEXT, payer_fund TEXT, payer_account TEXT, payee_entity TEXT, payee_fund TEXT, payee_account TEXT, balance_class TEXT, buys TEXT, source TEXT NOT NULL, source_document TEXT, source_fact TEXT, sight_document TEXT, sight_table TEXT, sight_binding TEXT, row_key TEXT, payer_matched INTEGER NOT NULL, payee_matched INTEGER NOT NULL, method TEXT NOT NULL, inquiry TEXT, author TEXT NOT NULL, made_at TEXT NOT NULL, machine INTEGER NOT NULL)`,
      sql`CREATE INDEX ${t}_by_payer ON ${t} (payer_entity)`,
      sql`CREATE INDEX ${t}_by_payee ON ${t} (payee_entity)`,
      sql`CREATE INDEX ${t}_by_payer_fund ON ${t} (payer_fund)`,
      sql`CREATE INDEX ${t}_by_payee_fund ON ${t} (payee_fund)`,
      sql`CREATE INDEX ${t}_by_adjusts ON ${t} (adjusts)`,
      sql`CREATE INDEX ${t}_by_document ON ${t} (source_document)`,
      sql`CREATE INDEX ${t}_by_row ON ${t} (row_key)`,
    ],
    (t) => [sql`CREATE INDEX ${t}_by_made ON ${t} (made_at, id)`],
    (t) => [
      sql`ALTER TABLE ${t} ADD COLUMN position INTEGER`,
      sql`ALTER TABLE ${t} ADD COLUMN withdrawn_position INTEGER`,
      sql`CREATE INDEX ${t}_by_position ON ${t} (position)`,
      sql`CREATE INDEX ${t}_by_withdrawn_position ON ${t} (withdrawn_position)`,
    ],
    (t) => [
      sql`ALTER TABLE ${t} ADD COLUMN standing TEXT`,
      sql`ALTER TABLE ${t} ADD COLUMN standing_why TEXT`,
      sql`ALTER TABLE ${t} ADD COLUMN standing_words TEXT`,
      sql`ALTER TABLE ${t} ADD COLUMN standing_passage TEXT`,
    ],
    (t) => [sql`ALTER TABLE ${t} ADD COLUMN table_document TEXT`],
    (t) => [sql`ALTER TABLE ${t} ADD COLUMN in_text TEXT`],
  ),
);

/** What each fact was recorded as concerning: one row per event, entity or line named. */
export const CONCERN = table(
  "concern",
  "exported",
  "append-only",
  ["fact", "target"],
  created((t) => [
    sql`CREATE TABLE ${t} (fact TEXT NOT NULL, target TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_target ON ${t} (target, fact)`,
  ]),
);

/** Every act by which a member tied a fact to an event (`tied` is 1) or took that back, an event named as the fact was
 *  recorded too, each at its place in the feed; the latest on the two governs, before what `CONCERN` holds. */
// canon:w1n2k5 — The period is the accounting period only; the date a payment happened is the event's
export const EVENT_TIE = table(
  "event_tie",
  "exported",
  "mutable",
  [],
  created((t) => [
    sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY, fact TEXT NOT NULL, event TEXT NOT NULL, tied INTEGER NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_fact ON ${t} (fact, event, position)`,
    sql`CREATE INDEX ${t}_by_event ON ${t} (event, fact, position)`,
  ]),
);

/** Each fact's withdrawal: who, when and why. The fact itself stays. */
// canon:mhm35y — Withdrawing a money fact deletes nothing, and a withdrawn fact is never counted
export const WITHDRAWAL = table(
  "withdrawal",
  "exported",
  "append-only",
  ["fact"],
  created((t) => [
    sql`CREATE TABLE ${t} (fact TEXT NOT NULL, reason TEXT NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
  ]),
);

/** Every second member's attestation of a typed figure. */
export const ATTESTATION = table(
  "attestation",
  "exported",
  "append-only",
  ["fact", "author"],
  created((t) => [sql`CREATE TABLE ${t} (fact TEXT NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL)`]),
);

/** Every statement a member made of a held fact's standing, numbered in the order made, in the columns the fact's own is
 *  held in; the latest whose passage a reader may see governs. */
// canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
export const STANDING_SAID = table(
  "standing_said",
  "exported",
  "mutable",
  [],
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, fact TEXT NOT NULL, standing TEXT NOT NULL, standing_why TEXT, standing_words TEXT, standing_passage TEXT, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_fact ON ${t} (fact, seq)`,
  ]),
);

/** Every act by which a member said whether facts state one figure (`same` is 1) or each its own, numbered in the order
 *  made, with the reason; the latest on two facts governs. */
// canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
export const SAME_SAID = table(
  "same_said",
  "exported",
  "mutable",
  [],
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, same INTEGER NOT NULL, reason TEXT NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
  ]),
);

/** The facts each of those acts names, one row a fact, in the order given. */
export const SAME_FACT = table(
  "same_fact",
  "exported",
  "append-only",
  ["said", "fact"],
  created((t) => [
    sql`CREATE TABLE ${t} (said INTEGER NOT NULL, fact TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_fact ON ${t} (fact, said)`,
  ]),
);

/** Every money set: its id, purpose, label, what it concerns, its focus, who made it and when, and why, `null` for one
 *  made before the reason was asked. */
export const MONEY_SET = table(
  "money_set",
  "exported",
  "mutable",
  [],
  created(
    (t) => [
      sql`CREATE TABLE ${t} (id TEXT PRIMARY KEY, purpose TEXT NOT NULL, label TEXT NOT NULL, concerns TEXT, focus TEXT, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
      sql`CREATE INDEX ${t}_by_concerns ON ${t} (concerns, id)`,
      sql`CREATE INDEX ${t}_by_focus ON ${t} (focus, id)`,
    ],
    (t) => [sql`ALTER TABLE ${t} ADD COLUMN reason TEXT`],
  ),
);

/** Every act on a fact in a set, numbered in the order made; the latest on a fact governs. */
// canon:0htwma — Each payment counted toward a contract, or left out, is a member's act with a reason, and the latest act on a fact governs
export const SET_ACT = table(
  "set_act",
  "exported",
  "mutable",
  [],
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, money_set TEXT NOT NULL, fact TEXT NOT NULL, act TEXT NOT NULL, reason TEXT NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_set ON ${t} (money_set, fact, seq)`,
  ]),
);

/** Every act setting a fund's type, numbered in the order made; the latest governs. */
// canon:44bnqh — A fund's type is held by the money dimension, set by a member's act
export const FUND_TYPE = table(
  "fund_type",
  "exported",
  "mutable",
  [],
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, fund TEXT NOT NULL, type TEXT NOT NULL, basis TEXT NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_fund ON ${t} (fund, seq)`,
  ]),
);

/** Every proposal received from the work route, held apart under its own id until a member takes it up or sets it
 *  aside: the request it answers (`null` for none), the proposal (as JSON), who proposed it, whether as machine work,
 *  and when, and how it was taken up, by whom, when and what it made, or who set it aside, when and why; or both. */
// canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
export const PROPOSAL = table(
  "proposal",
  "exported",
  "mutable",
  ["id"],
  created(
    (t) => [
      sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, id TEXT NOT NULL UNIQUE, request TEXT, proposal TEXT NOT NULL, money_set TEXT, fact TEXT, proposer TEXT NOT NULL, machine INTEGER NOT NULL, made_at TEXT NOT NULL, uptake TEXT, taken_by TEXT, taken_at TEXT, made TEXT, aside_by TEXT, aside_at TEXT, aside_reason TEXT)`,
      sql`CREATE INDEX ${t}_by_set ON ${t} (money_set, fact)`,
    ],
    (t) => [sql`ALTER TABLE ${t} ADD COLUMN taken_reason TEXT`],
    // The project that the assistant's run was over, which alone is told of the proposal; `NULL` for any other.
    (t) => [sql`ALTER TABLE ${t} ADD COLUMN project TEXT`],
  ),
);

/** How far the record's feed was read, each document something is held of that was expunged, each file that gave way
 *  something is held of, and the marks of what went from a document that stays. */
export const EXPUNGED = declareExpungedTables();
export const GONE = EXPUNGED.gone;

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  FACT,
  CONCERN,
  EVENT_TIE,
  WITHDRAWAL,
  ATTESTATION,
  STANDING_SAID,
  SAME_SAID,
  SAME_FACT,
  MONEY_SET,
  SET_ACT,
  FUND_TYPE,
  PROPOSAL,
  EXPUNGED.read,
  GONE,
  EXPUNGED.gaveWay,
  EXPUNGED.notes,
]);
