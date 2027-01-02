// What money declares: its package and id kinds, its closed lists, its work kinds, and its ops with the parsers their
// arguments enter by from outside. A parser checks only each argument's type; what each holds is judged by the op.
import { figureStandings } from "@civicsmith/found-calc";
import {
  declareIdKind,
  type IdKind,
  type JsonValue,
  type Outcome,
  parseObjectTypeName,
} from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
  type CallerClass,
  declareOp,
  type LookNature,
  type Op,
  type ProposeNature,
  type Weight,
} from "@civicsmith/kernel-ops";
import {
  type MeaningScope,
  type PackageDeclaration,
  type PackageName,
  parsePackageName,
} from "@civicsmith/kernel-store";
import {
  declareWorkKind,
  freeWordsOf,
  type ProposalsAsked,
  type Proposed,
  parseAcceptance,
  parseProposalsAsked,
  parseProposed,
  parseSettingAside,
  type WorkKind,
  type WorkProposalId,
} from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { modelUses } from "./model-uses.ts";
import { must } from "./outcome.ts";
import { isObject } from "./shapes.ts";
import { TABLES } from "./tables.ts";

const named = (name: string): PackageName => must(parsePackageName(name), `the package name ${name}`);

export const PACKAGE_NAME = named("@civicsmith/substrate-money");

/** The version every write names as its producer. */
// canon:m86wyg — A write names the version of the component that produced it
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

export const MONEY_FACT_ID: IdKind<"MNY"> = must(declareIdKind("MNY", "opaque", null, false), "the fact id kind");
/** The record type a fact is answered to a search as. */
export const MONEY_FACT_TYPE = must(parseObjectTypeName("money_fact"), "the fact's record type");
export const MONEY_SET_ID: IdKind<"MSR"> = must(declareIdKind("MSR", "opaque", "sequential", false), "the set id kind");

// canon:crd775 — Money facts carry no project
export const MONEY_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([MONEY_FACT_ID, MONEY_SET_ID]),
  dependsOn: Object.freeze([
    named("@civicsmith/kernel-grammar"),
    named("@civicsmith/kernel-store"),
    named("@civicsmith/kernel-ops"),
    named("@civicsmith/kernel-record"),
    named("@civicsmith/kernel-scheduler"),
    named("@civicsmith/kernel-dimension"),
    named("@civicsmith/kernel-work"),
    named("@civicsmith/substrate-entities"),
    named("@civicsmith/substrate-time"),
    named("@civicsmith/substrate-traverse"),
    named("@civicsmith/substrate-contracts"),
  ]),
}) as PackageDeclaration<MeaningScope>;

// ---- closed lists ----

// canon:v97h2v — The axes are separate, and each is a closed list
export const MONEY_KINDS: readonly C.MoneyKind[] = Object.freeze([
  "revenue",
  "expenditure",
  "transfer",
  "allocation",
  "payment",
  "contribution",
  "gift",
  "income",
  "behested",
  "settlement",
  "debt",
  "balance",
  "fee_charged",
  "other",
]);
export const PHASES: readonly C.Phase[] = Object.freeze(["proposed", "adopted", "adjusted", "actual"]);
export const BASES: readonly C.Basis[] = Object.freeze([
  "budgetary",
  "cash",
  "modified_accrual",
  "accrual",
  "undetermined",
]);
export const METHODS: readonly C.ReadingMethod[] = Object.freeze(["typed", "reader", "ocr", "table_binding"]);
export const DEBT_PARTS: readonly C.DebtPart[] = Object.freeze(["principal", "interest"]);
export const FUND_TYPES: readonly C.FundType[] = Object.freeze(["governmental", "proprietary", "fiduciary"]);
export const SET_PURPOSES: readonly C.SetPurpose[] = Object.freeze(["trail", "attribution"]);

const RECEIPT: readonly C.Stage[] = Object.freeze(["assessed", "collected"]);
const OUTLAY: readonly C.Stage[] = Object.freeze(["encumbered", "incurred", "paid"]);
const EITHER: readonly C.Stage[] = Object.freeze([...OUTLAY, ...RECEIPT]);

// canon:16881y — Which kinds take which stage family
export const STAGE_FAMILIES: Readonly<Record<C.MoneyKind, readonly C.Stage[]>> = Object.freeze({
  revenue: RECEIPT,
  fee_charged: RECEIPT,
  income: RECEIPT,
  expenditure: OUTLAY,
  payment: OUTLAY,
  transfer: OUTLAY,
  allocation: OUTLAY,
  settlement: OUTLAY,
  debt: OUTLAY,
  contribution: EITHER,
  gift: EITHER,
  behested: EITHER,
  balance: EITHER,
  other: EITHER,
});

const NET_POSITION: readonly C.BalanceClass[] = Object.freeze([
  "net_investment_in_capital_assets",
  "restricted",
  "unrestricted",
]);

// canon:bg0ks5 — A fund's balance uses the classes of its fund type's family
export const BALANCE_FAMILIES: Readonly<Record<C.FundType, readonly C.BalanceClass[]>> = Object.freeze({
  governmental: Object.freeze<C.BalanceClass[]>(["nonspendable", "restricted", "committed", "assigned", "unassigned"]),
  proprietary: NET_POSITION,
  fiduciary: NET_POSITION,
});

export const STAGES: readonly C.Stage[] = EITHER;
export const BALANCE_CLASSES: readonly C.BalanceClass[] = Object.freeze([
  ...(BALANCE_FAMILIES.governmental as C.BalanceClass[]),
  "net_investment_in_capital_assets",
  "unrestricted",
]);

/** Whether a value is one of a closed list. */
export const oneOf = <T extends string>(list: readonly T[], value: unknown): value is T =>
  typeof value === "string" && (list as readonly string[]).includes(value);

// ---- parsers ----

/** How one argument is typed: text, a list of texts, either of those or `null`, a number, a boolean, a list of
 *  anything, or anything (an absent nullable or `unknown` argument reads `null`). */
type FieldType = "text" | "texts" | "text?" | "texts?" | "number" | "number?" | "boolean" | "list" | "any";

function fieldOk(value: unknown, type: FieldType): boolean {
  switch (type) {
    case "text":
      return typeof value === "string";
    case "texts":
      return Array.isArray(value) && value.every((item) => typeof item === "string");
    case "text?":
      return value === null || typeof value === "string";
    case "texts?":
      return value === null || (Array.isArray(value) && value.every((item) => typeof item === "string"));
    case "number":
      return typeof value === "number" && Number.isFinite(value);
    case "number?":
      return value === null || (typeof value === "number" && Number.isFinite(value));
    case "boolean":
      return typeof value === "boolean";
    case "list":
      return Array.isArray(value);
    case "any":
      return true;
  }
}

/** A parser for arguments of the given fields: an object holding each, of its type, and nothing else. */
export function parser<A>(
  fields: Readonly<Record<string, FieldType>>,
): (input: unknown) => Outcome<A, C.ArgumentsMalformed> {
  return (input) => {
    if (!isObject(input)) return { ok: false, code: "arguments_malformed" };
    if (Object.keys(input).some((key) => !(key in fields))) return { ok: false, code: "arguments_malformed" };
    const out: Record<string, unknown> = {};
    for (const [key, type] of Object.entries(fields)) {
      const optional = type.endsWith("?") || type === "any";
      const given = input[key] === undefined && optional ? null : input[key];
      if (!fieldOk(given, type)) return { ok: false, code: "arguments_malformed" };
      out[key] = given;
    }
    return { ok: true, value: out as A };
  };
}

/** An act to which no rung is assigned. */
// canon:bw2r6f — An act whose rung is not yet assigned is treated as reasoned
const REASONED: Weight = { rung: "reasoned", neverUndone: false, effectOutside: false };
/** An act that another act of this package, or the same one again, takes back. */
// canon:21ce86 — The rungs, in order: reversible, reasoned, terminal, attested, irreversible
const REVERSIBLE: Weight = { rung: "reversible", neverUndone: false, effectOutside: false };
/** An act that records what was observed, and that no act takes back. */
// canon:fxwaxk — An act with no rung states one of four grounds: machinery, who may act, your own settings, or an observation
const OBSERVATION: Weight = { rung: null, ground: "observation", neverUndone: false, effectOutside: false };
/** An act by which a decided one lands, and no decision of its own. */
// canon:fxwaxk — An act with no rung states one of four grounds: machinery, who may act, your own settings, or an observation
const MACHINERY: Weight = { rung: null, ground: "machinery", neverUndone: false, effectOutside: false };

/** Declares an authored op, admitted to the classes given (a member's own session unless said otherwise). */
function authoredOp<A, T extends JsonValue, Codes extends string>(
  name: string,
  parse: (input: unknown) => Outcome<A, Codes>,
  weight: Weight = REASONED,
  classes: readonly CallerClass[] = ["interface"],
): Op<A, T, Codes, AuthoredNature> {
  return must(
    declareOp<A, "one", T, Codes, AuthoredNature>({
      owner: PACKAGE_NAME,
      name,
      classes,
      applies: "one",
      target: null,
      dryRun: false,
      nature: "authored",
      weight,
      parse,
    }),
    `the op ${name}`,
  );
}

const MODEL_USES = modelUses({
  kinds: MONEY_KINDS,
  phases: PHASES,
  stages: STAGES,
  bases: BASES,
  standings: figureStandings,
  purposes: SET_PURPOSES,
});

/** Declares a look, which members in their session and the assistant reach. */
function lookOp<A, T extends JsonValue, Codes extends string>(
  name: string,
  parse: (input: unknown) => Outcome<A, Codes>,
): Op<A, T, Codes, LookNature> {
  return must(
    declareOp<A, "one", T, Codes, LookNature>({
      owner: PACKAGE_NAME,
      name,
      classes: ["interface", "assistant"],
      applies: "one",
      target: null,
      dryRun: false,
      nature: "look",
      parse,
      model: MODEL_USES[name],
    }),
    `the op ${name}`,
  );
}

type Args<O> = O extends Op<infer A, JsonValue, string, "look" | "authored" | "propose"> ? A : never;

// ---- acts on facts ----

export const parseRecordFact = parser<Args<typeof C.recordFact>>({
  figure: "text",
  kind: "text",
  phase: "text",
  stage: "text?",
  adjusts: "text?",
  basis: "text",
  period: "any",
  standing: "any",
  debtPart: "text?",
  payer: "any",
  payee: "any",
  balanceClass: "text?",
  buys: "any",
  concerns: "texts",
  source: "any",
  method: "text",
  inquiry: "any",
});
export const recordFact: typeof C.recordFact = authoredOp("record_money_fact", parseRecordFact, REVERSIBLE);

export const parseWithdrawFact = parser<Args<typeof C.withdrawFact>>({ fact: "text", reason: "text" });
export const withdrawFact: typeof C.withdrawFact = authoredOp("withdraw_money_fact", parseWithdrawFact);

export const parseFactArgs = parser<Args<typeof C.attestFigure>>({ fact: "text" });
export const attestFigure: typeof C.attestFigure = authoredOp("attest_money_figure", parseFactArgs, OBSERVATION);

export const parseStateStanding = parser<Args<typeof C.stateStanding>>({ fact: "text", standing: "any" });
export const stateStanding: typeof C.stateStanding = authoredOp(
  "state_money_standing",
  parseStateStanding,
  OBSERVATION,
);

export const parseTieToEvent = parser<Args<typeof C.tieToEvent>>({ fact: "text", event: "text", tied: "boolean" });
export const tieToEvent: typeof C.tieToEvent = authoredOp("tie_money_to_event", parseTieToEvent, REVERSIBLE);

export const parseWriteFromTable = parser<Args<typeof C.writeFactsFromTable>>({
  table: "text",
  binding: "text",
  rows: "list",
});
// The scheduler's class is admitted as well: `substrate/datasets` writes a member's requested rows within its budget.
// canon:883tks — Money facts are written from a table only at a member's request, from adopted column roles, for rows whose payer and payee resolve
export const writeFactsFromTable: typeof C.writeFactsFromTable = authoredOp(
  "write_money_from_table",
  parseWriteFromTable,
  MACHINERY,
  ["interface", "scheduler"],
);

// ---- reads of facts ----

export const readFact: typeof C.readFact = lookOp("read_money_fact", parseFactArgs);

export const parseMoneyOf = parser<Args<typeof C.moneyOf>>({
  entity: "text",
  period: "any",
  kinds: "texts?",
  phases: "texts?",
  withdrawn: "boolean",
  after: "text?",
  limit: "number",
});
export const moneyOf: typeof C.moneyOf = lookOp("money_of", parseMoneyOf);

export const parseFactsFromPassage = parser<Args<typeof C.factsFromPassage>>({ passage: "any", limit: "number" });
export const factsFromPassage: typeof C.factsFromPassage = lookOp("money_facts_from_passage", parseFactsFromPassage);

export const parseFactsRemoved = parser<Args<typeof C.factsRemoved>>({ document: "text" });
export const factsRemoved: typeof C.factsRemoved = lookOp("money_facts_removed", parseFactsRemoved);

export const parseFactLabelsOf = parser<Args<typeof C.factLabelsOf>>({ ids: "texts" });
export const factLabelsOf: typeof C.factLabelsOf = lookOp("money_fact_labels", parseFactLabelsOf);

// ---- facts that state one figure ----

export const parseSayWhetherSame = parser<Args<typeof C.sayWhetherSame>>({
  facts: "texts",
  same: "boolean",
  reason: "text",
});
export const sayWhetherSame: typeof C.sayWhetherSame = authoredOp(
  "say_whether_money_is_same",
  parseSayWhetherSame,
  REVERSIBLE,
);

// ---- sets ----

export const parseCreateSet = parser<Args<typeof C.createSet>>({
  purpose: "text",
  label: "text",
  concerns: "text?",
  focus: "text?",
  reason: "text",
});
export const createSet: typeof C.createSet = authoredOp("create_money_set", parseCreateSet);

export const parseActInSet = parser<Args<typeof C.actInSet>>({
  set: "text",
  fact: "text",
  act: "text",
  reason: "text",
});
export const actInSet: typeof C.actInSet = authoredOp("act_in_money_set", parseActInSet);

export const parseReadSet = parser<Args<typeof C.readSet>>({ set: "text", at: "text?" });
export const readSet: typeof C.readSet = lookOp("read_money_set", parseReadSet);

export const parseSetsOf = parser<Args<typeof C.setsOf>>({
  concerns: "text?",
  focus: "text?",
  purpose: "text?",
  after: "text?",
  limit: "number",
});
export const setsOf: typeof C.setsOf = lookOp("money_sets_of", parseSetsOf);

export const parseFollowFlow = parser<Args<typeof C.followFlow>>({
  from: "text",
  to: "text?",
  at: "text",
  depth: "number?",
});
export const followFlow: typeof C.followFlow = lookOp("follow_flow", parseFollowFlow);

// ---- funds ----

export const parseSetFundType = parser<Args<typeof C.setFundType>>({ fund: "text", type: "text", basis: "any" });
export const setFundType: typeof C.setFundType = authoredOp("set_fund_type", parseSetFundType, OBSERVATION);

export const parseFundTypeOf = parser<Args<typeof C.fundTypeOf>>({ fund: "text" });
export const fundTypeOf: typeof C.fundTypeOf = lookOp("fund_type_of", parseFundTypeOf);

// ---- what the assistant proposes ----

// canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
export const proposeToMoney: typeof C.proposeToMoney = must(
  declareOp<
    Proposed<C.MoneyProposal>,
    "one",
    { readonly proposal: WorkProposalId },
    C.ArgumentsMalformed | C.TextMalformed | C.ContactInText | C.CitationRefused | C.SetUnknown | C.FactUnknown,
    ProposeNature
  >({
    owner: PACKAGE_NAME,
    name: "propose_to_money",
    classes: ["interface", "assistant"],
    applies: "one",
    target: null,
    dryRun: false,
    nature: "propose",
    parse: parseProposed,
    model: MODEL_USES.propose_to_money,
  }),
  "the op propose_to_money",
);

/** Reads what a page of proposals is asked, and the trail whose inclusions alone are asked for, `null` for all. */
export function parseOpen(
  input: unknown,
): Outcome<Required<ProposalsAsked> & { readonly of: string | null }, "arguments_malformed"> {
  if (!isObject(input)) return { ok: false, code: "arguments_malformed" };
  const { of = null, ...rest } = input;
  if (of !== null && typeof of !== "string") return { ok: false, code: "arguments_malformed" };
  const read = parseProposalsAsked(rest);
  return read.ok ? { ok: true, value: { ...read.value, of } } : read;
}
export const openMoneyProposals: typeof C.openMoneyProposals = lookOp("open_money_proposals", parseOpen);

/** Reads an acceptance, and the member's reason beside it. */
export function parseAcceptMoneyProposal(
  input: unknown,
): Outcome<Args<typeof C.acceptMoneyProposal>, C.ArgumentsMalformed> {
  if (!isObject(input) || typeof input.reason !== "string") return { ok: false, code: "arguments_malformed" };
  const { reason, ...rest } = input;
  const read = parseAcceptance<C.MoneyProposal>(rest);
  return read.ok ? { ok: true, value: { ...read.value, reason } } : read;
}
export const acceptMoneyProposal: typeof C.acceptMoneyProposal = authoredOp(
  "accept_money_proposal",
  parseAcceptMoneyProposal,
);

export const setAsideMoneyProposal: typeof C.setAsideMoneyProposal = authoredOp(
  "set_aside_money_proposal",
  parseSettingAside,
);

/** Where a machine's own words stand in what it proposes: a label is no more than a text while no year is read for it,
 *  and the words that say how settled a figure is are held to no document here. A figure, an axis and a date are read as
 *  such (`amountRefused`, `readStanding`), a body, a trail and a fact are looked up, and why a year is undetermined is this
 *  package's to say and refused from outside (`readPeriod`). */
// canon:3c03sk — Proposal
export const MONEY_FREE_WORDS: typeof C.MONEY_FREE_WORDS = freeWordsOf<C.MoneyProposal>({
  "fact.figure": null,
  "fact.kind": null,
  "fact.phase": null,
  "fact.stage": null,
  "fact.basis": null,
  "fact.period.period.value": null,
  "fact.period.period.precision": null,
  "fact.period.period.zone": null,
  "fact.period.fiscal.label": "whole",
  "fact.period.fiscal.body": null,
  "fact.period.undetermined.why": null,
  "fact.period.undetermined.years.*.body": null,
  "fact.period.undetermined.years.*.level": null,
  "fact.period.undetermined.years.*.start": null,
  "fact.period.undetermined.years.*.namedBy": null,
  "fact.period.undetermined.years.*.profiles.*": null,
  "fact.standing.standing": null,
  "fact.standing.why": null,
  "fact.standing.words": "beside",
  "fact.standing.passage": null,
  "fact.passage": null,
  "inclusion.set": null,
  "inclusion.fact": null,
  "inclusion.reason": "beside",
});

/** The two kinds of work money asks for, each received by `proposeToMoney`: a fact read from a passage, and a fact's
 *  inclusion in a trail. Taking one up never has a member vouch for a legal or authored statement. */
export const MONEY_WORK_KINDS: readonly [WorkKind<JsonValue, C.MoneyProposal>, WorkKind<JsonValue, C.MoneyProposal>] =
  Object.freeze([
    must(declareWorkKind<JsonValue, C.MoneyProposal>("money_fact_proposal", proposeToMoney, false), "a work kind"),
    must(declareWorkKind<JsonValue, C.MoneyProposal>("money_inclusion_proposal", proposeToMoney, false), "a work kind"),
  ]) as never;
