// What contracts declares: its package, the contract bundle's id kind and type, the closed list of kinds, and its ops
// with the parsers their arguments enter by from outside. A parser checks only each argument's type; what each holds is
// judged by the op itself.

import {
  declareIdKind,
  type IdKind,
  type JsonValue,
  type Outcome,
  parseObjectTypeName,
} from "@civicsmith/kernel-grammar";
import type { ForeignCode } from "@civicsmith/kernel-ops";
import { type AuthoredNature, declareOp, type LookNature, type Op, type Weight } from "@civicsmith/kernel-ops";
import { type BundleType, declareBundleType } from "@civicsmith/kernel-record";
import {
  type MeaningScope,
  type PackageDeclaration,
  type PackageName,
  parsePackageName,
} from "@civicsmith/kernel-store";
import type { EntityId } from "@civicsmith/substrate-entities";
import type {
  ArgumentsMalformed,
  ClauseHeld,
  ClauseNotInText,
  ClauseRef,
  ClauseUnknown,
  ContractInstrument,
  ContractKind,
  ContractMoney,
  ContractRead,
  ContractRecord,
  DebtService,
  InstrumentHeld,
  InstrumentKeyUnresolved,
  KindUnknown,
  MoneyChosenAsked,
  MoneyUnread,
  NotAContract,
  NotADebtInstrument,
  PassageUnknown,
  Period,
  PeriodInverted,
  RecordAbsent,
  RecordHeld,
  SubcontractAbsent,
  SubcontractHeld,
  SubcontractSelf,
  TextMalformed,
  VersionNumber,
  VersionStale,
  VersionUnknown,
} from "../contract.ts";
import { modelUses } from "./model-uses.ts";
import { must } from "./outcome.ts";
import { isObject } from "./passages.ts";
import { TABLES } from "./tables.ts";

const named = (name: string): PackageName => must(parsePackageName(name), `the package name ${name}`);

export const PACKAGE_NAME = named("@civicsmith/substrate-contracts");

/** The version every write names as its producer. */
// canon:m86wyg — A write names the version of the component that produced it
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

/** The contract bundle's id kind: never offered, since every item takes the contract's entity. */
// canon:rv8nb9 — A contract is identified by its entity, and its record has no identity of its own
export const CONTRACT_BUNDLE_ID: IdKind<"CTR"> = must(
  declareIdKind("CTR", "sequential", null, false),
  "the contract bundle's id kind",
);

/** The contract bundle's type name. */
export const CONTRACT_TYPE = must(parseObjectTypeName("contract"), "the contract bundle's type name");

/** The state every contract bundle is held in: its record has no lifecycle of its own. */
export const HELD_STATE = "held";

// canon:zhr87p — A contract's own record is one per contract entity, keyed by that entity, with its kind
export const CONTRACT_BUNDLE: BundleType = must(
  declareBundleType(CONTRACT_TYPE, CONTRACT_BUNDLE_ID, [
    {
      version: 1,
      headings: [],
      machine: { states: [HELD_STATE], legacyStates: [], transitions: [], retired: [], lowest: HELD_STATE },
    },
  ]),
  "the contract bundle type",
);

// canon:1wwb06 — Each fact about a contract lives in its owner's home
export const CONTRACTS_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([CONTRACT_BUNDLE_ID]),
  dependsOn: Object.freeze([
    named("@civicsmith/kernel-grammar"),
    named("@civicsmith/kernel-store"),
    named("@civicsmith/kernel-ops"),
    named("@civicsmith/kernel-record"),
    named("@civicsmith/kernel-dimension"),
    named("@civicsmith/kernel-scheduler"),
    named("@civicsmith/substrate-entities"),
  ]),
}) as PackageDeclaration<MeaningScope>;

// canon:x5bmt4 — Franchises, grants, memoranda of understanding and settlement agreements are contracts
// canon:r0sppm — A debt instrument is a contract; its authorization stays a norm
// canon:zhr87p — A contract's own record is one per contract entity, keyed by that entity, with its kind
export const CONTRACT_KINDS: readonly ContractKind[] = Object.freeze([
  "franchise",
  "grant",
  "memorandum_of_understanding",
  "settlement_agreement",
  "debt_instrument",
  "other_contract",
]);

export const isKind = (value: string): value is ContractKind => (CONTRACT_KINDS as readonly string[]).includes(value);

// ---- parsers ----

/** How one argument is typed: text, text or `null`, a whole number, a whole number or `null`, a list, or anything (an
 *  absent `unknown` argument reads `null`). */
type FieldType = "text" | "text?" | "whole" | "whole?" | "list" | "any";

function fieldOk(value: unknown, type: FieldType): boolean {
  switch (type) {
    case "text":
      return typeof value === "string";
    case "text?":
      return value === null || typeof value === "string";
    case "whole":
      return Number.isSafeInteger(value);
    case "whole?":
      return value === null || Number.isSafeInteger(value);
    case "list":
      return Array.isArray(value);
    case "any":
      return true;
  }
}

/** A parser for arguments of the given fields: an object holding each, of its type, and nothing else. */
function parser<A>(fields: Readonly<Record<string, FieldType>>): (input: unknown) => Outcome<A, ArgumentsMalformed> {
  return (input) => {
    if (!isObject(input)) return { ok: false, code: "arguments_malformed" };
    if (Object.keys(input).some((key) => !(key in fields))) return { ok: false, code: "arguments_malformed" };
    const out: Record<string, unknown> = {};
    for (const [key, type] of Object.entries(fields)) {
      const given = input[key] === undefined && type === "any" ? null : input[key];
      if (!fieldOk(given, type)) return { ok: false, code: "arguments_malformed" };
      out[key] = given;
    }
    return { ok: true, value: out as A };
  };
}

export type KindArgs = { readonly contract: string; readonly kind: string };
export type TermsArgs = {
  readonly contract: string;
  readonly citation: string;
  readonly text: readonly unknown[];
  readonly amendedBy: string | null;
  readonly follows: number | null;
};
export type ClauseArgs = {
  readonly contract: string;
  readonly version: number;
  readonly path: string;
  readonly passage: unknown;
  readonly requires: readonly unknown[];
};
export type PeriodArgs = {
  readonly contract: string;
  readonly start: unknown;
  readonly end: unknown;
  readonly longestExtension: unknown;
};
export type JoinArgs = { readonly subcontract: string; readonly contract: string; readonly cites: unknown };
export type WithdrawArgs = { readonly subcontract: string; readonly contract: string; readonly reason: string };
export type ContractArgs = { readonly contract: string };
export type MoneyArgs = ContractArgs & { readonly chosen: MoneyChosenAsked | null };
export type OfKindArgs = { readonly kind: string | null; readonly after: string | null; readonly limit: number };

export const parseKind = parser<KindArgs>({ contract: "text", kind: "text" });
export const parseRecordContract = parser<KindArgs & { readonly reason: string }>({
  contract: "text",
  kind: "text",
  reason: "text",
});
export const parseTerms = parser<TermsArgs>({
  contract: "text",
  citation: "text",
  text: "list",
  amendedBy: "text?",
  follows: "whole?",
});
export const parseClause = parser<ClauseArgs>({
  contract: "text",
  version: "whole",
  path: "text",
  passage: "any",
  requires: "list",
});
export const parsePeriod = parser<PeriodArgs>({
  contract: "text",
  start: "any",
  end: "any",
  longestExtension: "any",
});
export const parseJoin = parser<JoinArgs>({ subcontract: "text", contract: "text", cites: "any" });
export const parseWithdraw = parser<WithdrawArgs>({ subcontract: "text", contract: "text", reason: "text" });
export const parseContract = parser<ContractArgs>({ contract: "text" });
/** What was chosen is judged by the money reader, whose shape it is. */
export const parseMoney = parser<MoneyArgs>({ contract: "text", chosen: "any" });
export const parseOfKind = parser<OfKindArgs>({ kind: "text?", after: "text?", limit: "whole" });

// ---- the ops ----

/** An act to which no rung is assigned. */
// canon:bw2r6f — An act whose rung is not yet assigned is treated as reasoned
const REASONED: Weight = { rung: "reasoned", neverUndone: false, effectOutside: false };
/** An act that another act of this package, or the same one again, takes back. */
// canon:21ce86 — The rungs, in order: reversible, reasoned, terminal, attested, irreversible
const REVERSIBLE: Weight = { rung: "reversible", neverUndone: false, effectOutside: false };
/** An act that records what was observed, and that no act takes back. */
// canon:fxwaxk — An act with no rung states one of four grounds: machinery, who may act, your own settings, or an observation
const OBSERVATION: Weight = { rung: null, ground: "observation", neverUndone: false, effectOutside: false };

/** Declares an authored op, admitted to a member's own session only. */
function authoredOp<A, T extends JsonValue, C extends string>(
  name: string,
  parse: (input: unknown) => Outcome<A, C>,
  weight: Weight = REASONED,
): Op<A, T, C, AuthoredNature> {
  const op = declareOp<A, "one", T, C, AuthoredNature>({
    owner: PACKAGE_NAME,
    name,
    classes: ["interface"],
    applies: "one",
    target: null,
    dryRun: false,
    nature: "authored",
    weight,
    parse,
  });
  if (!op.ok) throw new TypeError(`contracts: the op ${name} breaks a fence (${op.code})`);
  return op.value;
}

const MODEL_USES = modelUses(CONTRACT_KINDS);

/** Declares a look, which members in their session and the assistant reach. */
function lookOp<A, T extends JsonValue, C extends string>(
  name: string,
  parse: (input: unknown) => Outcome<A, C>,
): Op<A, T, C, LookNature> {
  const op = declareOp<A, "one", T, C, LookNature>({
    owner: PACKAGE_NAME,
    name,
    classes: ["interface", "assistant"],
    applies: "one",
    target: null,
    dryRun: false,
    nature: "look",
    parse,
    model: MODEL_USES[name],
  });
  if (!op.ok) throw new TypeError(`contracts: the op ${name} breaks a fence (${op.code})`);
  return op.value;
}

// canon:zhr87p — A contract's own record is one per contract entity, keyed by that entity, with its kind
// canon:p0bxjx — A contract needs no recorded party, and a subcontract is joined to its contract by a relationship from contract to contract
export const recordContract: Op<
  KindArgs & { readonly reason: string },
  ContractRecord,
  ArgumentsMalformed | NotAContract | RecordHeld | KindUnknown | TextMalformed,
  "authored"
> = authoredOp("record_contract", parseRecordContract);

export const setKind: Op<
  KindArgs,
  ContractRecord,
  ArgumentsMalformed | NotAContract | RecordAbsent | KindUnknown,
  "authored"
> = authoredOp("set_contract_kind", parseKind, REVERSIBLE);

// canon:1feb1y — A contract's terms are its text held as an instrument: each held text a version, each clause a portion
// canon:76z2ny — An amendment to a contract's text is a new version of its instrument
export const holdTerms: Op<
  TermsArgs,
  { readonly instrument: ContractInstrument; readonly version: VersionNumber },
  | ArgumentsMalformed
  | NotAContract
  | RecordAbsent
  | PassageUnknown
  | InstrumentKeyUnresolved
  | InstrumentHeld
  | VersionUnknown
  | VersionStale,
  "authored"
> = authoredOp("hold_contract_terms", parseTerms, OBSERVATION);

// canon:awrcsv — A contract's clause is shaped like a norm's provision, and is never a norm
export const holdClause: Op<
  ClauseArgs,
  ClauseRef,
  ArgumentsMalformed | NotAContract | RecordAbsent | PassageUnknown | VersionUnknown | ClauseNotInText | ClauseHeld,
  "authored"
> = authoredOp("hold_contract_clause", parseClause, OBSERVATION);

// canon:dwgb6w — A contract's period is its start, its end and its longest extension, each citing its clause
export const setPeriod: Op<
  PeriodArgs,
  Period,
  ArgumentsMalformed | NotAContract | RecordAbsent | ClauseUnknown | PeriodInverted,
  "authored"
> = authoredOp("set_contract_period", parsePeriod, REVERSIBLE);

// canon:p0bxjx — A contract needs no recorded party, and a subcontract is joined to its contract by a relationship from contract to contract
export const joinSubcontract: Op<
  JoinArgs,
  { readonly subcontract: EntityId; readonly contract: EntityId },
  ArgumentsMalformed | NotAContract | PassageUnknown | SubcontractSelf | SubcontractHeld,
  "authored"
> = authoredOp("join_subcontract", parseJoin, REVERSIBLE);

export const withdrawSubcontract: Op<
  WithdrawArgs,
  { readonly subcontract: EntityId },
  ArgumentsMalformed | NotAContract | SubcontractAbsent | TextMalformed,
  "authored"
> = authoredOp("withdraw_subcontract", parseWithdraw);

// canon:p0bxjx — A contract needs no recorded party, and a subcontract is joined to its contract by a relationship from contract to contract
export const readContract: Op<ContractArgs, ContractRead, ArgumentsMalformed | NotAContract | RecordAbsent, "look"> =
  lookOp("read_contract", parseContract);

export const contractsOfKind: Op<
  OfKindArgs,
  { readonly items: readonly ContractRecord[]; readonly next: string | null },
  ArgumentsMalformed | KindUnknown,
  "look"
> = lookOp("contracts_of_kind", parseOfKind);

// canon:zdtd89 — Each side's sum is computed under the summation rule and never stored, and a refused sum is answered as the refusal
export const contractValue: Op<
  MoneyArgs,
  ContractMoney,
  ArgumentsMalformed | NotAContract | RecordAbsent | MoneyUnread | ForeignCode,
  "look"
> = lookOp("contract_value", parseMoney);

// canon:1h6fmx — A debt-service schedule is money facts read over its debt instrument
export const debtService: Op<
  MoneyArgs,
  DebtService,
  ArgumentsMalformed | NotAContract | RecordAbsent | NotADebtInstrument | MoneyUnread | ForeignCode,
  "look"
> = lookOp("debt_service", parseMoney);
