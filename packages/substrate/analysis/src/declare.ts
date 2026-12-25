// What analysis declares: its package and id kind, its closed lists, its work kinds, and its ops with the parsers their
// arguments enter by from outside. A parser checks only each argument's type; what each holds is judged by the op.
import { declareIdKind, type IdKind, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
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
  type Proposed,
  parseAcceptance,
  parseOpenProposalsAsked,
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

export const PACKAGE_NAME = named("@civicsmith/substrate-analysis");

/** The version every write names as its producer. */
// canon:m86wyg — A write names the version of the component that produced it
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

// canon:jqkcph — A calculation is one record object, with recipes and workbooks as its two engines
// canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
export const CALCULATION_ID: IdKind<"CALC"> = must(
  declareIdKind("CALC", "opaque", "sequential", false),
  "the calculation id kind",
);

/** A staling's id: opaque, so a position in the feed tells nothing of how many were marked, withheld ones included. */
// canon:m3nb22 — A count is a disclosure
export const STALING_ID: IdKind<"STL"> = must(declareIdKind("STL", "opaque", null, false), "the staling id kind");

// canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
export const ANALYSIS_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([CALCULATION_ID, STALING_ID]),
  dependsOn: Object.freeze([
    named("@civicsmith/kernel-grammar"),
    named("@civicsmith/kernel-store"),
    named("@civicsmith/kernel-ops"),
    named("@civicsmith/kernel-record"),
    named("@civicsmith/kernel-authority"),
    named("@civicsmith/kernel-dimension"),
    named("@civicsmith/kernel-scheduler"),
    named("@civicsmith/kernel-work"),
    named("@civicsmith/substrate-entities"),
    named("@civicsmith/substrate-time"),
    named("@civicsmith/substrate-money"),
    named("@civicsmith/substrate-organisations"),
    named("@civicsmith/substrate-obligations"),
    named("@civicsmith/substrate-norms"),
    named("@civicsmith/substrate-norm-binding"),
    named("@civicsmith/substrate-policies"),
  ]),
}) as PackageDeclaration<MeaningScope>;

// ---- closed lists ----

// canon:6nfen5 — Role, of a column
export const COLUMN_ROLES: readonly C.ColumnRole[] = Object.freeze([
  "amount",
  "payer",
  "payee",
  "fund",
  "account",
  "period",
  "kind",
  "phase",
  "stage",
  "basis",
  "currency",
  "person_key",
  "entity_key",
  "roster_organisation",
  "roster_person",
  "roster_post",
  "roster_period",
  "crosswalk_from",
  "crosswalk_to",
]);

/** The locales a column may state its figures in. */
export const FIGURE_LOCALES: readonly C.FigureLocale[] = Object.freeze(["decimal_point", "decimal_comma"]);

/** The roles whose values name an entity, so their columns say how they resolve. */
// canon:ygwm1a — A join runs only through an identifier space or a captured crosswalk, never on a name alone
export const RESOLVED_ROLES: readonly C.ColumnRole[] = Object.freeze([
  "payer",
  "payee",
  "fund",
  "account",
  "person_key",
  "entity_key",
  "roster_organisation",
  "roster_person",
]);

// canon:pn8y9a — A calculation records its question, terms, period, inputs, engine, recipe, kind, method and focus
// canon:9pqt3j — What is measured over uses of powers: outcome shares, consistency, change after a norm changed, reasons missing or repeated, waivers
export const CALCULATION_KINDS: readonly C.CalculationKind[] = Object.freeze([
  "count",
  "total",
  "share",
  "ratio",
  "difference",
  "comparison",
  "span",
  "unit_cost",
  "budget_against_actuals",
  "ranking",
  "estimate",
  "target",
  "outcome_share",
  "consistency",
  "before_after",
  "reasons_missing",
  "reasons_repeated",
  "waiver_share",
]);

/** The kinds that compose a default recipe when none is given. */
// canon:xx49fh — Checking a claim: terms and period first, a table, a recipe, a result with its denominator, then acceptance
export const BUILT_IN_KINDS: readonly C.CalculationKind[] = Object.freeze([
  "count",
  "total",
  "share",
  "ratio",
  "difference",
]);

/** The measures over uses of powers. */
// canon:k1agqy — Every measure over uses of powers states its denominator, its population and its derivation
export const USES_KINDS: readonly C.CalculationKind[] = Object.freeze([
  "outcome_share",
  "consistency",
  "before_after",
  "reasons_missing",
  "reasons_repeated",
  "waiver_share",
]);

export const FINDINGS: readonly C.Finding[] = Object.freeze(["yes", "no", "could_not_tell"]);

// canon:e6px83 — Lint
export const LINT_KINDS: readonly C.LintKind[] = Object.freeze([
  "range_short",
  "constant_in_formula",
  "hidden_input",
  "number_as_text",
  "error_value",
  "totals_not_cross_footed",
  "formula_unread",
]);

export const CHECK_OUTCOMES: readonly C.SecondCheck["outcome"][] = Object.freeze([
  "agrees",
  "disagrees",
  "could_not_check",
]);

/** Whether a value is one of a closed list. */
export const oneOf = <T extends string>(list: readonly T[], value: unknown): value is T =>
  typeof value === "string" && (list as readonly string[]).includes(value);

// ---- parsers ----

/** How one argument is typed: text, a list of texts, either of those or `null`, a number, a boolean, a list of
 *  anything, or anything (an absent nullable or `unknown` argument reads `null`). */
type FieldType = "text" | "texts" | "text?" | "number" | "number?" | "boolean" | "list" | "any";

function fieldOk(value: unknown, type: FieldType): boolean {
  switch (type) {
    case "text":
      return typeof value === "string";
    case "texts":
      return Array.isArray(value) && value.every((item) => typeof item === "string");
    case "text?":
      return value === null || typeof value === "string";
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
  calculationKinds: CALCULATION_KINDS,
  columnRoles: COLUMN_ROLES,
  figureLocales: FIGURE_LOCALES,
  lintKinds: LINT_KINDS,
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

// ---- tables ----

export const parseDeclareTable = parser<Args<typeof C.declareTable>>({
  capture: "text",
  extent: "any",
  columns: "list",
  header: "texts",
  vintage: "any",
  focus: "text?",
});
export const declareTable: typeof C.declareTable = authoredOp("declare_table", parseDeclareTable, OBSERVATION);

export const parseReadTable = parser<Args<typeof C.readTable>>({ table: "text", after: "text?", limit: "number" });
export const readTable: typeof C.readTable = lookOp("read_table", parseReadTable);

export const parseValidOn = parser<Args<typeof C.tableValidOn>>({ vintage: "text", at: "text" });
export const tableValidOn: typeof C.tableValidOn = lookOp("table_valid_on", parseValidOn);

// ---- money from tables ----

export const parseAdoptBinding = parser<Args<typeof C.adoptBinding>>({ table: "text", roles: "any", reason: "text" });
export const adoptBinding: typeof C.adoptBinding = authoredOp("adopt_money_binding", parseAdoptBinding);

const parseWriteFields = parser<{
  readonly binding: string;
  readonly rows: readonly number[] | null;
  readonly reason: string | null;
}>({ binding: "text", rows: "any", reason: "text?" });
export function parseWriteMoney(input: unknown): Outcome<Args<typeof C.writeMoneyFromTable>, C.ArgumentsMalformed> {
  const args = parseWriteFields(input);
  if (!args.ok) return args;
  const rows = args.value.rows;
  if (rows !== null && !(Array.isArray(rows) && rows.every((row) => Number.isInteger(row))))
    return { ok: false, code: "arguments_malformed" };
  return args;
}
export const writeMoneyFromTable: typeof C.writeMoneyFromTable = authoredOp(
  "write_money_from_table_rows",
  parseWriteMoney,
);

export const parseReadIngest = parser<Args<typeof C.readMoneyIngest>>({
  ingest: "text",
  after: "text?",
  limit: "number",
});
export const readMoneyIngest: typeof C.readMoneyIngest = lookOp("read_money_ingest", parseReadIngest);

// ---- calculations ----

export const parseTrial = parser<Args<typeof C.trialEvaluation>>({
  question: "text",
  terms: "any",
  period: "any",
  kind: "text",
  inputs: "list",
  recipe: "any",
  threshold: "any",
});
export const parseCreate = parser<Args<typeof C.createCalculation>>({
  question: "text",
  terms: "any",
  period: "any",
  kind: "text",
  inputs: "list",
  recipe: "any",
  threshold: "any",
  methodNote: "text?",
  evidenceOf: "list",
  focus: "text?",
});
export const createCalculation: typeof C.createCalculation = authoredOp("create_calculation", parseCreate);
export const trialEvaluation: typeof C.trialEvaluation = lookOp("trial_evaluation", parseTrial);

export const parseCalculation = parser<{ readonly calculation: string }>({ calculation: "text" });
export const parseAcceptCalculation = parser<Args<typeof C.acceptCalculation>>({ calculation: "text", reason: "text" });
export const acceptCalculation: typeof C.acceptCalculation = authoredOp("accept_calculation", parseAcceptCalculation);
export const readCalculation: typeof C.readCalculation = lookOp("read_calculation", parseCalculation);
export const exportCalculation: typeof C.exportCalculation = lookOp("export_calculation", parseCalculation);

export const parseCalculationsOf = parser<Args<typeof C.calculationsOf>>({
  focus: "text?",
  input: "text?",
  after: "text?",
  limit: "number",
});
export const calculationsOf: typeof C.calculationsOf = lookOp("calculations_of", parseCalculationsOf);

// ---- frozen sets, draws and visits ----

export const parseFreezeSet = parser<Args<typeof C.freezeSet>>({ query: "text", ids: "texts", focus: "text?" });
export const freezeSet: typeof C.freezeSet = authoredOp("freeze_set", parseFreezeSet, OBSERVATION);

export const parseRecordDraw = parser<Args<typeof C.recordDraw>>({
  set: "text",
  n: "number",
  seed: "text",
  question: "text?",
  focus: "text?",
});
export const recordDraw: typeof C.recordDraw = authoredOp("record_draw", parseRecordDraw, OBSERVATION);

export const parseRecordVisit = parser<Args<typeof C.recordVisit>>({
  draw: "text",
  item: "text",
  testimony: "text",
  finding: "text",
  exhibits: "texts",
  observedAt: "any",
});
export const recordVisit: typeof C.recordVisit = authoredOp("record_visit", parseRecordVisit);

export const parseSpotCheck = parser<Args<typeof C.spotCheck>>({ draw: "text", confidence: "text?" });
export const spotCheck: typeof C.spotCheck = lookOp("spot_check", parseSpotCheck);

export const parseFreezeUses = parser<Args<typeof C.freezeUses>>({
  office: "text?",
  from: "text?",
  to: "text?",
  focus: "text?",
});
export const freezeUses: typeof C.freezeUses = authoredOp("freeze_uses", parseFreezeUses, OBSERVATION);

// ---- patterns ----

/** Reads arguments that hold nothing: whatever is given, nothing is read from it. */
export const parseNothing = (_input: unknown): Outcome<Record<never, never>, never> => ({ ok: true, value: {} });
export const patterns: typeof C.patterns = lookOp("patterns", parseNothing);

export const parseRecordGate = parser<Args<typeof C.recordPatternGate>>({
  pattern: "text",
  goldSet: "text",
  falseAlarmRate: "text",
});
export const recordPatternGate: typeof C.recordPatternGate = authoredOp(
  "record_pattern_gate",
  parseRecordGate,
  OBSERVATION,
);

export const parseSwitchPattern = parser<Args<typeof C.switchPattern>>({
  pattern: "text",
  project: "text",
  on: "boolean",
});
export const switchPattern: typeof C.switchPattern = authoredOp("switch_pattern", parseSwitchPattern, REVERSIBLE);

export const parsePatternResults = parser<Args<typeof C.patternResults>>({
  project: "text",
  pattern: "text?",
  after: "text?",
  limit: "number",
});
export const patternResults: typeof C.patternResults = lookOp("pattern_results", parsePatternResults);

// ---- workbooks ----

export const parseAddWorkbook = parser<Args<typeof C.addWorkbook>>({
  capture: "text",
  question: "text",
  period: "any",
  focus: "text?",
});
export const addWorkbook: typeof C.addWorkbook = authoredOp("add_workbook", parseAddWorkbook, OBSERVATION);

export const parseBindInput = parser<Args<typeof C.bindWorkbookInput>>({
  calculation: "text",
  sheet: "text",
  range: "text",
  source: "any",
});
export const bindWorkbookInput: typeof C.bindWorkbookInput = authoredOp(
  "bind_workbook_input",
  parseBindInput,
  REVERSIBLE,
);

export const parseUnbindInput = parser<Args<typeof C.unbindWorkbookInput>>({
  calculation: "text",
  binding: "text",
  reason: "text",
});
export const unbindWorkbookInput: typeof C.unbindWorkbookInput = authoredOp("unbind_workbook_input", parseUnbindInput);

export const recomputeWorkbook: typeof C.recomputeWorkbook = authoredOp(
  "recompute_workbook",
  parseCalculation,
  OBSERVATION,
);
export const readWorkbook: typeof C.readWorkbook = lookOp("read_workbook", parseCalculation);

export const parseNoteLint = parser<Args<typeof C.noteLint>>({
  calculation: "text",
  kind: "text",
  sheet: "text",
  cell: "text",
  note: "text",
});
export const noteLint: typeof C.noteLint = authoredOp("note_lint", parseNoteLint);

export const parseMethodNote = parser<Args<typeof C.recordMethodNote>>({
  calculation: "text",
  purpose: "text",
  sources: "text",
  steps: "text",
  limitations: "text",
});
export const recordMethodNote: typeof C.recordMethodNote = authoredOp("record_method_note", parseMethodNote);

export const parseSecondCheck = parser<Args<typeof C.recordSecondCheck>>({
  calculation: "text",
  outcome: "text",
  note: "text?",
});
export const recordSecondCheck: typeof C.recordSecondCheck = authoredOp("record_second_check", parseSecondCheck);

// ---- what the assistant proposes ----

// canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
export const proposeToAnalysis: typeof C.proposeToAnalysis = must(
  declareOp<
    Proposed<C.AnalysisProposal>,
    "one",
    { readonly proposal: WorkProposalId },
    | C.ArgumentsMalformed
    | C.SuggestionsOff
    | C.TableUnknown
    | C.CaptureUnknown
    | C.DocumentNotInUse
    | C.WorkbookUnknown,
    ProposeNature
  >({
    owner: PACKAGE_NAME,
    name: "propose_to_analysis",
    classes: ["interface", "assistant"],
    applies: "one",
    target: null,
    dryRun: false,
    nature: "propose",
    parse: parseProposed,
    model: MODEL_USES.propose_to_analysis,
  }),
  "the op propose_to_analysis",
);

export const openAnalysisProposals: typeof C.openAnalysisProposals = lookOp(
  "open_analysis_proposals",
  parseOpenProposalsAsked,
);

/** Reads an acceptance, and the member's reason beside it. */
export function parseAcceptAnalysisProposal(
  input: unknown,
): Outcome<Args<typeof C.acceptAnalysisProposal>, C.ArgumentsMalformed> {
  if (!isObject(input) || typeof input.reason !== "string") return { ok: false, code: "arguments_malformed" };
  const { reason, ...rest } = input;
  const read = parseAcceptance<C.AnalysisProposal>(rest);
  return read.ok ? { ok: true, value: { ...read.value, reason } } : read;
}
export const acceptAnalysisProposal: typeof C.acceptAnalysisProposal = authoredOp(
  "accept_analysis_proposal",
  parseAcceptAnalysisProposal,
);

// canon:3c03sk — Proposal
export const setAsideAnalysisProposal: typeof C.setAsideAnalysisProposal = authoredOp(
  "set_aside_analysis_proposal",
  parseSettingAside,
);

/** The three kinds of work analysis asks for, each received by `proposeToAnalysis`. */
export const ANALYSIS_WORK_KINDS: readonly [
  WorkKind<JsonValue, C.AnalysisProposal>,
  WorkKind<JsonValue, C.AnalysisProposal>,
  WorkKind<JsonValue, C.AnalysisProposal>,
] = Object.freeze([
  must(declareWorkKind<JsonValue, C.AnalysisProposal>("analysis_recipe", proposeToAnalysis, false), "a work kind"),
  must(declareWorkKind<JsonValue, C.AnalysisProposal>("analysis_table", proposeToAnalysis, false), "a work kind"),
  must(declareWorkKind<JsonValue, C.AnalysisProposal>("analysis_lint", proposeToAnalysis, false), "a work kind"),
]) as never;
