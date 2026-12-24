// Money's tables in the meaning scope, under no project. Every row is team data a whole-store purge clears; a fact is
// never updated in place but by the position of its withdrawal in the feed; the withdrawal and the attestations are
// written beside it. A fact keeps the document whose sight it follows (its passage's, or the root of the facts it rests
// on), so a read applies that sight at each call.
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
 *  recorded while asking; who recorded it and when; whether the machine wrote it; and the positions of its recording
 *  and of its withdrawal in the feed (`feed.ts`), where the facts held before there was one stand in the order of what
 *  was done, before any position the clock gives. */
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
      sql`UPDATE ${t} SET position = done.n FROM (SELECT fact, w, row_number() OVER (ORDER BY made_at, w, fact) AS n FROM (SELECT id AS fact, 0 AS w, made_at FROM ${t} UNION ALL SELECT fact, 1, made_at FROM ${WITHDRAWAL})) AS done WHERE done.fact = ${t}.id AND done.w = 0`,
      sql`UPDATE ${t} SET withdrawn_position = done.n FROM (SELECT fact, w, row_number() OVER (ORDER BY made_at, w, fact) AS n FROM (SELECT id AS fact, 0 AS w, made_at FROM ${t} UNION ALL SELECT fact, 1, made_at FROM ${WITHDRAWAL})) AS done WHERE done.fact = ${t}.id AND done.w = 1`,
      sql`CREATE INDEX ${t}_by_position ON ${t} (position)`,
      sql`CREATE INDEX ${t}_by_withdrawn_position ON ${t} (withdrawn_position)`,
    ],
  ),
);

/** What each fact concerns: one row per event, entity or line named. */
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

/** Every statement of a check's parameter, numbered in the order made: its value and citation (as JSON), and the
 *  contract it is stated for (`''` for every contract). The latest for a contract governs, else the latest for all. */
// canon:g5cxf1 — A check's threshold or share is a cited parameter of its definition, never a default
export const CHECK_PARAMETER = table(
  "check_parameter",
  "exported",
  "mutable",
  [],
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, check_name TEXT NOT NULL, name TEXT NOT NULL, value TEXT NOT NULL, cites TEXT NOT NULL, contract TEXT NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_check ON ${t} (check_name, name, contract, seq)`,
  ]),
);

/** Every detector's version, never changed: its label, population, condition and parameters (as JSON), denominator,
 *  derivation, whether the machine ships it, who defined it and when. */
// canon:7078en — A detector is data-defined and carries its denominator and its cited derivation
export const DETECTOR_VERSION = table(
  "detector_version",
  "exported",
  "append-only",
  ["detector", "version"],
  created((t) => [
    sql`CREATE TABLE ${t} (detector TEXT NOT NULL, version INTEGER NOT NULL, label TEXT NOT NULL, population TEXT NOT NULL, condition TEXT NOT NULL, parameters TEXT NOT NULL, denominator TEXT NOT NULL, derivation TEXT NOT NULL, shipped INTEGER NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
  ]),
);

/** Every switch of a detector for a project, numbered in the order made; the latest for a project governs. */
// canon:tzr9r5 — A joined participant who holds contribute switches a detector, pattern or interest check off or on for a project
export const DETECTOR_SWITCH = table(
  "detector_switch",
  "exported",
  "mutable",
  [],
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, detector TEXT NOT NULL, project TEXT NOT NULL, switched_on INTEGER NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_detector ON ${t} (detector, project, seq)`,
  ]),
);

/** Every gate recorded for a detector's version, numbered in the order made; the latest governs. */
// canon:4ehffh — A detector version's results are shown only where its measured false-alarm rate is at most 20%
export const DETECTOR_GATE = table(
  "detector_gate",
  "exported",
  "mutable",
  [],
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, detector TEXT NOT NULL, version INTEGER NOT NULL, gold_set TEXT NOT NULL, rate REAL NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_version ON ${t} (detector, version, seq)`,
  ]),
);

/** What the detectors noticed, held apart: one row per detector version and subject, keyed by both and the inputs read,
 *  so a run over unchanged inputs writes nothing; the result as answered (as JSON) but for its version and when it was
 *  found, which are the columns `version` and `made_at`; and why it is undetermined, `null` where it is noticed. A
 *  result whose subject no longer raises it is removed by the next run. */
// canon:9pp8x7 — A detector's results are held apart and reach members only as "Noticed", the machine's, as a hypothesis
export const DETECTOR_RESULT = table(
  "detector_result",
  "administrators_only",
  "mutable",
  [],
  created((t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, result_key TEXT NOT NULL UNIQUE, detector TEXT NOT NULL, version INTEGER NOT NULL, subject TEXT NOT NULL, noticed TEXT NOT NULL, undetermined TEXT, made_at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_detector ON ${t} (detector, version, subject)`,
  ]),
);

/** Whether the detectors must run again: a row while any fact, set act, detector or switch changed since the last run. */
export const DETECTORS_DUE = table(
  "detectors_due",
  "exported",
  "mutable",
  [],
  created((t) => [sql`CREATE TABLE ${t} (one INTEGER PRIMARY KEY CHECK (one = 1), since TEXT NOT NULL)`]),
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
  created(
    (t) => [
      sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, id TEXT NOT NULL UNIQUE, request TEXT, proposal TEXT NOT NULL, money_set TEXT, fact TEXT, proposer TEXT NOT NULL, machine INTEGER NOT NULL, made_at TEXT NOT NULL, uptake TEXT, taken_by TEXT, taken_at TEXT, made TEXT, aside_by TEXT, aside_at TEXT, aside_reason TEXT)`,
      sql`CREATE INDEX ${t}_by_set ON ${t} (money_set, fact)`,
    ],
    (t) => [sql`ALTER TABLE ${t} ADD COLUMN taken_reason TEXT`],
  ),
);

/** The withdrawals come first, since a step of the facts' table reads them. */
export const TABLES: readonly TableDeclaration[] = Object.freeze([
  WITHDRAWAL,
  FACT,
  CONCERN,
  ATTESTATION,
  MONEY_SET,
  SET_ACT,
  FUND_TYPE,
  CHECK_PARAMETER,
  DETECTOR_VERSION,
  DETECTOR_SWITCH,
  DETECTOR_GATE,
  DETECTOR_RESULT,
  DETECTORS_DUE,
  PROPOSAL,
]);
