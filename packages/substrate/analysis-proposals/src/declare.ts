// What this package declares: its package, its work kinds, and its ops with the parsers their arguments enter by from
// outside. A parser checks only each argument's type; what each holds is judged by the op.
import { type FieldType, fieldTypes, figureStandings } from "@civicsmith/found-calc";
import { civilPeriodUnits } from "@civicsmith/found-civil-time";
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
  declareOp,
  type LookNature,
  type Op,
  type ProposeNature,
  type Weight,
} from "@civicsmith/kernel-ops";
import type { MeaningScope, PackageDeclaration } from "@civicsmith/kernel-store";
import {
  declareWorkKind,
  type FreeWords,
  freeWordsOf,
  type OpenProposal,
  type ProposalsAsked,
  type Proposed,
  parseAcceptance,
  parseProposalsAsked,
  parseProposed,
  parseSettingAside,
  type WorkKind,
  type WorkProposalId,
} from "@civicsmith/kernel-work";
import { LINT_KINDS, type PassageUnknown, RECIPE_SHAPE, type WorkbookUnknown } from "@civicsmith/substrate-analysis";
import {
  type ArgumentsMalformed,
  type CaptureUnknown,
  COLUMN_ROLES,
  type Column,
  type DocumentNotInUse,
  type FigureLocale,
  type TableUnknown,
  type TextMalformed,
} from "@civicsmith/substrate-datasets";
import type { Page, PositionMalformed } from "@civicsmith/substrate-entities";
import type { ContactInText } from "@civicsmith/substrate-money";
import type * as C from "../contract.ts";
import { modelUses } from "./model-uses.ts";
import { named, PACKAGE_NAME } from "./name.ts";
import { must } from "./outcome.ts";
import { isObject, keysAre, oneOf, shaKey } from "./shapes.ts";
import { TABLES } from "./tables.ts";

export const ANALYSIS_PROPOSALS_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([]),
  dependsOn: Object.freeze([
    named("@civicsmith/kernel-grammar"),
    named("@civicsmith/kernel-store"),
    named("@civicsmith/kernel-ops"),
    named("@civicsmith/kernel-record"),
    named("@civicsmith/kernel-scheduler"),
    named("@civicsmith/kernel-work"),
    named("@civicsmith/substrate-datasets"),
    named("@civicsmith/substrate-analysis"),
  ]),
}) as PackageDeclaration<MeaningScope>;

/** The locales a column may state its figures in, as `substrate/datasets` lists them. */
const FIGURE_LOCALES: readonly FigureLocale[] = Object.freeze(["decimal_point", "decimal_comma"]);

const MODEL_USES = modelUses({
  recipe: RECIPE_SHAPE,
  columnRoles: COLUMN_ROLES,
  figureLocales: FIGURE_LOCALES,
  lintKinds: LINT_KINDS,
  standings: figureStandings,
  periodUnits: civilPeriodUnits.filter((one) => one !== "fiscal_year"),
});

/** An act to which no rung is assigned. */
// canon:bw2r6f — An act whose rung is not yet assigned is treated as reasoned
const REASONED: Weight = { rung: "reasoned", neverUndone: false, effectOutside: false };
/** What can be undone: a request, which nothing was done on yet. */
const REVERSIBLE: Weight = { rung: "reversible", neverUndone: false, effectOutside: false };
/** Declares an authored op, admitted to a member's own session. */
function authoredOp<A, T extends JsonValue, Codes extends string>(
  name: string,
  parse: (input: unknown) => Outcome<A, Codes>,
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
      parse,
    }),
    `the op ${name}`,
  );
}

type Args<O> = O extends Op<infer A, JsonValue, string, AuthoredNature> ? A : never;

// canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
export const proposeToAnalysis: typeof C.proposeToAnalysis = must(
  declareOp<
    Proposed<C.AnalysisProposal>,
    "one",
    { readonly proposal: WorkProposalId },
    | ArgumentsMalformed
    | TextMalformed
    | ContactInText
    | C.SuggestionsOff
    | TableUnknown
    | CaptureUnknown
    | PassageUnknown
    | DocumentNotInUse
    | WorkbookUnknown,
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

export const openAnalysisProposals: typeof C.openAnalysisProposals = must(
  declareOp<
    ProposalsAsked,
    "one",
    Page<OpenProposal<C.AnalysisProposal>>,
    ArgumentsMalformed | PositionMalformed,
    LookNature
  >({
    owner: PACKAGE_NAME,
    name: "open_analysis_proposals",
    classes: ["interface", "assistant"],
    applies: "one",
    target: null,
    dryRun: false,
    nature: "look",
    parse: parseProposalsAsked,
    model: MODEL_USES.open_analysis_proposals,
  }),
  "the op open_analysis_proposals",
);

/** Reads an acceptance, and the member's reason beside it. */
export function parseAcceptAnalysisProposal(
  input: unknown,
): Outcome<Args<typeof C.acceptAnalysisProposal>, ArgumentsMalformed> {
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

/** Where a machine's own words stand in what it proposes: all of a recipe, a table's structure and an explanation, and the
 *  columns of its types, whose names are held to no table here. The table is looked up. */
export const ANALYSIS_FREE_WORDS: FreeWords = freeWordsOf<
  C.AnalysisProposal,
  "recipe" | "types.columns.*" | "structure" | "lint"
>({ recipe: "whole", "types.table": null, "types.columns.*": "whole", structure: "whole", lint: "whole" });

/** The three kinds of work asked for here, each received by `proposeToAnalysis`. */
export const ANALYSIS_WORK_KINDS: readonly [
  WorkKind<JsonValue, C.AnalysisProposal>,
  WorkKind<JsonValue, C.AnalysisProposal>,
  WorkKind<JsonValue, C.AnalysisProposal>,
] = Object.freeze([
  must(declareWorkKind<JsonValue, C.AnalysisProposal>("analysis_recipe", proposeToAnalysis, false), "a work kind"),
  must(declareWorkKind<JsonValue, C.AnalysisProposal>("analysis_table", proposeToAnalysis, false), "a work kind"),
  must(declareWorkKind<JsonValue, C.AnalysisProposal>("analysis_lint", proposeToAnalysis, false), "a work kind"),
]) as never;

// ---- what is asked for ----

type Loose = Readonly<Record<string, unknown>>;
/** Whether what is asked has the form of one of the four. */
function isAsked(value: Loose): boolean {
  const [[is, of] = [], ...others] = Object.entries(value);
  if (others.length > 0 || !isObject(of)) return false;
  const part = of;
  const has = (...names: readonly string[]) => keysAre(part, names);
  const listed = (name: string, one: (value: unknown) => boolean) => Array.isArray(part[name]) && part[name].every(one);
  const isText = (one: unknown) => typeof one === "string" && one !== "";
  const isKey = (one: unknown) => shaKey(one) !== null;
  switch (is) {
    case "recipe":
      return (
        has("question", "tables", "documents", "facts", "calculations") &&
        typeof part.question === "string" &&
        listed("tables", isKey) &&
        ["documents", "facts", "calculations"].every((name) => listed(name, isText))
      );
    case "types":
      return has("table") && isKey(part.table);
    case "structure":
      return has("capture") && isKey(part.capture);
    case "lint":
      return (
        has("calculation", "kind", "sheet", "cell") &&
        oneOf(LINT_KINDS, part.kind) &&
        [part.calculation, part.sheet, part.cell].every(isText)
      );
    default:
      return false;
  }
}

/** Reads what is asked for, and for which project. */
export function parseAskForAnalysis(input: unknown): Outcome<Args<typeof C.askForAnalysis>, ArgumentsMalformed> {
  const isOne =
    isObject(input) &&
    keysAre(input, ["project", "ask"]) &&
    (input.project === null || (typeof input.project === "string" && input.project !== "")) &&
    isObject(input.ask) &&
    isAsked(input.ask);
  return isOne
    ? { ok: true, value: input as Args<typeof C.askForAnalysis> }
    : { ok: false, code: "arguments_malformed" };
}
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export const askForAnalysis: typeof C.askForAnalysis = authoredOp("ask_for_analysis", parseAskForAnalysis, REVERSIBLE);

// ---- the columns proposed ----

/** Whether a value from outside is a column with every part of its type. Whether it fits its table is for the act that
 *  declares the table to judge. */
export const isColumn = (one: unknown): one is Column =>
  isObject(one) &&
  keysAre(one, ["name", "type", "role", "resolves", "unit", "combinedMeasure", "locale"]) &&
  typeof one.name === "string" &&
  oneOf<FieldType>(fieldTypes, one.type) &&
  (one.role === null || oneOf(COLUMN_ROLES, one.role)) &&
  (one.resolves === null ||
    (isObject(one.resolves) &&
      ((keysAre(one.resolves, ["space"]) && typeof one.resolves.space === "string") ||
        (keysAre(one.resolves, ["crosswalk"]) && shaKey(one.resolves.crosswalk) !== null)))) &&
  (one.unit === null || typeof one.unit === "string") &&
  typeof one.combinedMeasure === "boolean" &&
  (one.locale === null || oneOf(FIGURE_LOCALES, one.locale));
