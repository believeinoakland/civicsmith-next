// What bias declares: its package, its bundle type, its kind of work, and its ops with the parsers their arguments
// enter by from outside. A parser checks only each argument's type; what each holds is judged by the op itself.
import type { PositionCode } from "@civicsmith/kernel-authority";
import { type JsonValue, type Outcome, parseObjectTypeName } from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
  type CallerClass,
  declareOp,
  type LookNature,
  type Op,
  type ProposeNature,
  type Weight,
} from "@civicsmith/kernel-ops";
import { type BundleType, declareBundleType } from "@civicsmith/kernel-record";
import {
  type MeaningScope,
  type PackageDeclaration,
  type PackageName,
  parsePackageName,
} from "@civicsmith/kernel-store";
import {
  declareWorkKind,
  parseAcceptance,
  parseProposalsAsked,
  parseProposed,
  parseSettingAside,
  type WorkKind,
  type WorkProposalId,
} from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { BIAS_SET_ID, SET_STATES } from "./limits.ts";
import { modelUse } from "./model-uses.ts";
import { MOVES } from "./moves.ts";
import { must } from "./outcome.ts";
import { isObject, isText } from "./shapes.ts";
import { TABLES } from "./tables.ts";

export * from "./limits.ts";

const named = (name: string): PackageName => must(parsePackageName(name), `the package name ${name}`);

export const PACKAGE_NAME = named("@civicsmith/slice-bias");

/** The version every write names as its producer. */
// canon:m86wyg — A write names the version of the component that produced it
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

/** The bias set's bundle type's name. */
export const BIAS_TYPE = must(parseObjectTypeName("bias"), "the bundle type's name");

/** The states only a member's own act enters. */
// canon:97q32s — A member authors every transition that binds
const BINDING: readonly C.SetState[] = ["adopted", "retired"];

// canon:8ja166 — A bias set moves only along its permitted states
export const BIAS_BUNDLE: BundleType = must(
  declareBundleType(
    BIAS_TYPE,
    BIAS_SET_ID,
    [
      {
        version: 1,
        headings: [],
        machine: {
          states: SET_STATES,
          legacyStates: [],
          transitions: SET_STATES.flatMap((from) =>
            MOVES[from].map((to) => ({ from, to, binds: BINDING.includes(to) })),
          ),
          retired: ["retired"],
          lowest: "draft",
        },
      },
    ],
    "own_work",
  ),
  "the bundle type",
);

export const BIAS_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([BIAS_SET_ID]),
  dependsOn: Object.freeze([
    named("@civicsmith/kernel-grammar"),
    named("@civicsmith/kernel-store"),
    named("@civicsmith/kernel-ops"),
    named("@civicsmith/kernel-record"),
    named("@civicsmith/kernel-authority"),
    named("@civicsmith/kernel-scheduler"),
    named("@civicsmith/kernel-work"),
    named("@civicsmith/substrate-entities"),
  ]),
}) as PackageDeclaration<MeaningScope>;

// ---- parsers ----

/** How one argument is typed: text whole in Unicode, such text or `null`, a number, a number or `null`, a truth value,
 *  or anything. An absent argument that may be `null` reads `null`. */
type FieldType = "text" | "text?" | "number" | "number?" | "boolean" | "any";

function fieldOk(value: unknown, type: FieldType): boolean {
  switch (type) {
    case "text":
      return isText(value);
    case "text?":
      return value === null || isText(value);
    case "number":
      return typeof value === "number" && Number.isFinite(value);
    case "number?":
      return value === null || (typeof value === "number" && Number.isFinite(value));
    case "boolean":
      return typeof value === "boolean";
    case "any":
      return true;
  }
}

type Parser<A> = (input: unknown) => Outcome<A, C.ArgumentsMalformed>;

/** A parser for arguments of the given fields: an object holding each, of its type, and nothing else. */
function parser<A>(fields: Readonly<Record<string, FieldType>>): Parser<A> {
  return (input) => {
    if (!isObject(input) || Object.keys(input).some((key) => !Object.hasOwn(fields, key)))
      return { ok: false, code: "arguments_malformed" };
    const out: Record<string, unknown> = {};
    for (const [key, type] of Object.entries(fields)) {
      const given = input[key] === undefined && (type.endsWith("?") || type === "any") ? null : input[key];
      if (!fieldOk(given, type)) return { ok: false, code: "arguments_malformed" };
      out[key] = given;
    }
    return { ok: true, value: out as A };
  };
}

/** Reads an acceptance, and the member's reason beside it. */
function parseAcceptStatements(input: unknown): Outcome<ArgsOf<typeof C.acceptStatements>, C.ArgumentsMalformed> {
  if (!isObject(input) || !isText(input.reason)) return { ok: false, code: "arguments_malformed" };
  const { reason, ...rest } = input;
  const read = parseAcceptance<C.StatementsTaken>(rest);
  return read.ok ? { ok: true, value: { ...read.value, reason } } : read;
}

// ---- the ops ----

/** An act whose rung no entry assigns, which is treated as reasoned; each takes a reason. */
// canon:bw2r6f — An act whose rung is not yet assigned is treated as reasoned
const REASONED: Weight = { rung: "reasoned", neverUndone: false, effectOutside: false };
/** An act of this package takes the result back: a set that was made is retired by `moveBiasSet`, and what a reading
 *  brings is set aside by `setAsideStatements`. */
// canon:21ce86 — The rungs, in order: reversible, reasoned, terminal, attested, irreversible
// canon:2044b9 — A rung is read off what the system enforces, and the system assigns and publishes it
const REVERSIBLE: Weight = { rung: "reversible", neverUndone: false, effectOutside: false };

/** An authored op, admitted to a member's own session alone. */
// canon:kyqjd5 — No machine credential adopts
function authored<A, T extends JsonValue, Codes extends string>(
  name: string,
  parse: Parser<A>,
  weight: Weight = REASONED,
): Op<A, T, Codes, AuthoredNature> {
  return must(
    declareOp<A, "one", T, Codes, AuthoredNature>({
      owner: PACKAGE_NAME,
      name,
      classes: ["interface"],
      applies: "one",
      target: null,
      dryRun: false,
      nature: "authored",
      weight,
      parse: parse as (input: unknown) => Outcome<A, Codes>,
    }),
    `the op ${name}`,
  );
}

const LOOKERS: readonly CallerClass[] = ["interface", "assistant"];

/** A look, admitted to a member's session and the assistant unless said otherwise. */
function look<A, T extends JsonValue, Codes extends string>(
  name: string,
  parse: Parser<A>,
  classes: readonly CallerClass[] = LOOKERS,
): Op<A, T, Codes, LookNature> {
  return must(
    declareOp<A, "one", T, Codes, LookNature>({
      owner: PACKAGE_NAME,
      name,
      classes,
      applies: "one",
      target: null,
      dryRun: false,
      nature: "look",
      parse: parse as (input: unknown) => Outcome<A, Codes>,
      model: modelUse(name),
    }),
    `the op ${name}`,
  );
}

type ArgsOf<O> = O extends Op<infer A, infer _T, infer _Codes, infer _N> ? A : never;

/** The parser of each op's arguments, by the op. */
export const PARSE = {
  checkBiasSet: parser<ArgsOf<typeof C.checkBiasSet>>({
    set: "text?",
    project: "text?",
    content: "any",
    standsAt: "text",
  }),
  createBiasSet: parser<ArgsOf<typeof C.createBiasSet>>({ project: "text?", content: "any", standsAt: "text" }),
  reviseBiasSet: parser<ArgsOf<typeof C.reviseBiasSet>>({
    set: "text",
    from: "number",
    content: "any",
    standsAt: "text",
    reason: "text?",
  }),
  moveBiasSet: parser<ArgsOf<typeof C.moveBiasSet>>({ set: "text", revision: "number", to: "text", reason: "text" }),
  readBiasSet: parser<ArgsOf<typeof C.readBiasSet>>({ set: "text", revision: "number?" }),
  biasSets: parser<ArgsOf<typeof C.biasSets>>({ project: "text?", after: "text?", limit: "number" }),
  biasSetHistory: parser<ArgsOf<typeof C.biasSetHistory>>({ set: "text", after: "text?", limit: "number" }),
  biasOpeningText: parser<ArgsOf<typeof C.biasOpeningText>>({}),
  adoptBiasSet: parser<ArgsOf<typeof C.adoptBiasSet>>({
    set: "text",
    revision: "number",
    project: "text?",
    reason: "text",
  }),
  withdrawBiasAdoption: parser<ArgsOf<typeof C.withdrawBiasAdoption>>({
    set: "text",
    project: "text?",
    reason: "text",
  }),
  readLens: parser<ArgsOf<typeof C.readLens>>({ project: "text?", after: "text?", limit: "number" }),
  readStatementStanding: parser<ArgsOf<typeof C.readStatementStanding>>({
    project: "text?",
    set: "text",
    statement: "text",
  }),
  readBiasDebt: parser<ArgsOf<typeof C.readBiasDebt>>({ kind: "text", id: "text" }),
  biasDebtSettlements: parser<ArgsOf<typeof C.biasDebtSettlements>>({
    kind: "text",
    id: "text",
    after: "text?",
    limit: "number",
  }),
  biasDebts: parser<ArgsOf<typeof C.biasDebts>>({ project: "text?", open: "boolean", after: "text?", limit: "number" }),
  resolveBiasDebt: parser<ArgsOf<typeof C.resolveBiasDebt>>({ kind: "text", id: "text", now: "text?", reason: "text" }),
  statementEvidence: parser<ArgsOf<typeof C.statementEvidence>>({
    set: "text",
    statement: "text",
    after: "text?",
    limit: "number",
  }),
  keepStatement: parser<ArgsOf<typeof C.keepStatement>>({
    set: "text",
    statement: "text",
    seen: "text",
    reason: "text",
  }),
  readPolicy: parser<ArgsOf<typeof C.readPolicy>>({ text: "text", after: "text?", limit: "number" }),
  askForPolicyReading: parser<ArgsOf<typeof C.askForPolicyReading>>({ text: "text", source: "any", project: "text?" }),
  proposeStatements: parseProposed<C.StatementsProposed>,
  openStatementProposals: parseProposalsAsked,
  acceptStatements: parseAcceptStatements,
  setAsideStatements: parseSettingAside,
};

export const checkBiasSet: typeof C.checkBiasSet = look("check_bias_set", PARSE.checkBiasSet, ["interface"]);
export const createBiasSet: typeof C.createBiasSet = authored("create_bias_set", PARSE.createBiasSet, REVERSIBLE);
export const reviseBiasSet: typeof C.reviseBiasSet = authored("revise_bias_set", PARSE.reviseBiasSet);
export const moveBiasSet: typeof C.moveBiasSet = authored("move_bias_set", PARSE.moveBiasSet);
export const readBiasSet: typeof C.readBiasSet = look("read_bias_set", PARSE.readBiasSet);
export const biasSets: typeof C.biasSets = look("bias_sets", PARSE.biasSets);
export const biasSetHistory: typeof C.biasSetHistory = look("bias_set_history", PARSE.biasSetHistory);
export const biasOpeningText: typeof C.biasOpeningText = look("bias_opening_text", PARSE.biasOpeningText, [
  "interface",
]);
export const adoptBiasSet: typeof C.adoptBiasSet = authored("adopt_bias_set", PARSE.adoptBiasSet);
export const withdrawBiasAdoption: typeof C.withdrawBiasAdoption = authored(
  "withdraw_bias_adoption",
  PARSE.withdrawBiasAdoption,
);
export const readLens: typeof C.readLens = look("read_lens", PARSE.readLens);
export const readStatementStanding: typeof C.readStatementStanding = look(
  "read_statement_standing",
  PARSE.readStatementStanding,
);
export const readBiasDebt: typeof C.readBiasDebt = look("read_bias_debt", PARSE.readBiasDebt);
export const biasDebtSettlements: typeof C.biasDebtSettlements = look(
  "bias_debt_settlements",
  PARSE.biasDebtSettlements,
);
export const biasDebts: typeof C.biasDebts = look("bias_debts", PARSE.biasDebts);
export const resolveBiasDebt: typeof C.resolveBiasDebt = authored("resolve_bias_debt", PARSE.resolveBiasDebt);
export const statementEvidence: typeof C.statementEvidence = look("statement_evidence", PARSE.statementEvidence);
export const keepStatement: typeof C.keepStatement = authored("keep_statement", PARSE.keepStatement);
export const readPolicy: typeof C.readPolicy = look("read_policy_sentences", PARSE.readPolicy);
export const proposeStatements: typeof C.proposeStatements = must(
  declareOp<
    ArgsOf<typeof C.proposeStatements>,
    "one",
    { readonly proposal: WorkProposalId },
    C.ArgumentsMalformed | C.StatementsRefused | PositionCode,
    ProposeNature
  >({
    owner: PACKAGE_NAME,
    name: "propose_statements",
    classes: LOOKERS,
    applies: "one",
    target: null,
    dryRun: false,
    nature: "propose",
    parse: PARSE.proposeStatements,
    model: modelUse("propose_statements"),
  }),
  "the op propose_statements",
);
export const askForPolicyReading: typeof C.askForPolicyReading = authored(
  "ask_for_policy_reading",
  PARSE.askForPolicyReading,
  REVERSIBLE,
);
export const openStatementProposals: typeof C.openStatementProposals = look(
  "open_statement_proposals",
  PARSE.openStatementProposals,
);
export const acceptStatements: typeof C.acceptStatements = authored("accept_statements", PARSE.acceptStatements);
export const setAsideStatements: typeof C.setAsideStatements = authored(
  "set_aside_statements",
  PARSE.setAsideStatements,
);

// canon:r3byxf — Reading an outside organization's policy produces a proposal only
export const POLICY_STATEMENTS_WORK: WorkKind<C.PolicyAsked, C.StatementsProposed> = must(
  declareWorkKind<C.PolicyAsked, C.StatementsProposed>("policy_statements", proposeStatements, false),
  "the kind of work",
);
