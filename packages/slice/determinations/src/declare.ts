// What determinations declares: its package, its ops with the parsers their arguments enter by from outside, and its
// kind of work. A parser checks only what each argument is; what it holds is judged by the act itself.
import type { ArgumentsMalformed } from "@civicsmith/kernel-authority";
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
  type CallerClass,
  declareOp,
  type LookNature,
  type Op,
  type ProposeNature,
  type Rung,
  type Weight,
} from "@civicsmith/kernel-ops";
import { type MeaningScope, type PackageDeclaration, parsePackageName } from "@civicsmith/kernel-store";
import { declareWorkKind, parseOpenProposalsAsked, parseProposed, parseSettingAside } from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { CONSEQUENCE_ID, DETERMINATION_ID, SUCCESS_ID } from "./ids.ts";
import { modelUse } from "./model-uses.ts";
import { PACKAGE_NAME } from "./names.ts";
import { accept, must, refuse } from "./outcome.ts";
import * as S from "./shapes.ts";
import { parser } from "./shapes.ts";
import { TABLES } from "./tables.ts";

const DEPENDENCIES = [
  ...["grammar", "store", "ops", "record", "authority", "scheduler", "work", "notice", "dimension"].map(
    (name) => `kernel-${name}`,
  ),
  "intake-file-safety",
  ...["inquiry", "publication", "import", "contradiction", "content", "find", "case-document", "projects"].map(
    (name) => `slice-${name}`,
  ),
  ...["norms", "time", "entities", "analysis", "money"].map((name) => `substrate-${name}`),
];

// canon:p61btm — Action's records live in a team-wide scope, each naming its project, and who sees the project sees them
export const DETERMINATIONS_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([DETERMINATION_ID, CONSEQUENCE_ID, SUCCESS_ID]),
  dependsOn: Object.freeze(DEPENDENCIES.map((name) => must(parsePackageName(`@civicsmith/${name}`), name))),
}) as PackageDeclaration<MeaningScope>;

// ---- the ops ----

type Parser<A> = (input: unknown) => Outcome<A, ArgumentsMalformed>;
type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;

const LOOKERS: readonly CallerClass[] = ["interface", "assistant"];
const SESSION: readonly CallerClass[] = ["interface"];
const rung = (one: Rung, neverUndone = false): Weight => ({ rung: one, neverUndone, effectOutside: false });
const base = (name: string) => ({ owner: PACKAGE_NAME, name, applies: "one", target: null, dryRun: false }) as const;

// canon:6yerxn — A member takes every act that commits the team
function authored<A, T extends JsonValue, Codes extends string>(
  name: string,
  parse: Parser<A>,
  weight: Weight = rung("reversible"),
  asksPassword?: boolean,
): Op<A, T, Codes, AuthoredNature> {
  return must(
    declareOp<A, "one", T, Codes, AuthoredNature>({
      ...base(name),
      classes: SESSION,
      nature: "authored",
      weight,
      asksPassword,
      parse: parse as (input: unknown) => Outcome<A, Codes>,
    }),
    `the op ${name}`,
  );
}
function look<A, T extends JsonValue, Codes extends string>(
  name: string,
  parse: Parser<A>,
): Op<A, T, Codes, LookNature> {
  return must(
    declareOp<A, "one", T, Codes, LookNature>({
      ...base(name),
      classes: LOOKERS,
      nature: "look",
      parse: parse as (input: unknown) => Outcome<A, Codes>,
      model: modelUse(name),
    }),
    `the op ${name}`,
  );
}

const { text, flag, orNull, word, number, wording } = S;
const page = { after: orNull(text), limit: number };
const stated = { act: S.act, findings: S.findings, norms: S.norms, cause: S.cause, comparison: orNull(text) };

/** The parser of each op's arguments, by the op. */
export const PARSE = {
  determine: parser<ArgsOf<typeof C.determine>>({ project: text, ...stated }),
  supersede: parser<ArgsOf<typeof C.supersede>>({ determination: text, by: S.record(stated), reason: wording }),
  reevaluate: parser<ArgsOf<typeof C.reevaluate>>({
    determination: text,
    seen: text,
    findings: orNull(S.findings),
    reason: wording,
  }),
  readDetermination: parser<ArgsOf<typeof C.readDetermination>>({ determination: text }),
  determinations: parser<ArgsOf<typeof C.determinations>>({
    project: orNull(text),
    event: orNull(text),
    office: orNull(text),
    norm: orNull(text),
    finding: orNull(text),
    outcome: orNull(S.outcome),
    superseded: flag,
    ...page,
  }),
  askForComparison: parser<ArgsOf<typeof C.askForComparison>>({
    project: text,
    event: text,
    office: text,
    norms: S.normsNamed,
  }),
  proposeComparison: (input: unknown): Outcome<ArgsOf<typeof C.proposeComparison>, ArgumentsMalformed> => {
    const read = parseProposed<C.ComparisonProposal>(input);
    if (!read.ok) return read;
    return S.parseComparison(read.value.proposal) ? accept(read.value) : refuse("arguments_malformed");
  },
  openComparisons: parseOpenProposalsAsked,
  setComparisonAside: parseSettingAside,
  comparisonFrom: parser<ArgsOf<typeof C.comparisonFrom>>({ question: text, standard: word("a", "b") }),
  recordConsequence: parser<ArgsOf<typeof C.recordConsequence>>({ determination: text, states: S.consequence }),
  reviseConsequence: parser<ArgsOf<typeof C.reviseConsequence>>({
    consequence: text,
    states: S.consequence,
    reason: wording,
  }),
  stateAddressed: parser<ArgsOf<typeof C.stateAddressed>>({
    consequence: text,
    addressed: flag,
    how: S.putRight,
    why: wording,
    shownBy: S.evidence,
  }),
  consequencesOf: parser<ArgsOf<typeof C.consequencesOf>>({ determination: text }),
  linkCure: parser<ArgsOf<typeof C.linkCure>>({
    breach: text,
    norm: text,
    portion: orNull(text),
    by: text,
    why: orNull(wording),
  }),
  endCure: parser<ArgsOf<typeof C.endCure>>({ cure: text, why: wording }),
  recordSuccess: parser<ArgsOf<typeof C.recordSuccess>>({
    project: text,
    matter: S.matter,
    says: wording,
    on: text,
    shownBy: S.evidence,
    figures: S.figures,
    sequence: orNull(wording),
    cause: S.cause,
    replaces: S.replaces,
  }),
  successRecords: parser<ArgsOf<typeof C.successRecords>>({ project: orNull(text), about: orNull(text), ...page }),
  readSuccess: parser<ArgsOf<typeof C.readSuccess>>({ success: text }),
  carryOutcome: parser<ArgsOf<typeof C.carryOutcome>>({ what: S.outcomeCarried, case: text, says: wording }),
  withdrawCarried: parser<ArgsOf<typeof C.withdrawCarried>>({ carried: text }),
  outcomesCarried: parser<ArgsOf<typeof C.outcomesCarried>>({ case: text }),
  expungeFromDeterminations: parser<ArgsOf<typeof C.expungeFromDeterminations>>({
    what: S.removed,
    ground: S.ground,
    reason: text,
  }),
};

export const determine: typeof C.determine = authored("determine", PARSE.determine, rung("reasoned"));
export const supersede: typeof C.supersede = authored("supersede_determination", PARSE.supersede, rung("reasoned"));
export const reevaluate: typeof C.reevaluate = authored(
  "look_again_at_determination",
  PARSE.reevaluate,
  rung("reasoned"),
);
export const readDetermination: typeof C.readDetermination = look("read_determination", PARSE.readDetermination);
export const determinations: typeof C.determinations = look("determinations", PARSE.determinations);
export const askForComparison: typeof C.askForComparison = authored("ask_for_comparison", PARSE.askForComparison);
export const proposeComparison: typeof C.proposeComparison = must(
  declareOp<ArgsOf<typeof C.proposeComparison>, "one", never, never, ProposeNature>({
    ...base("propose_comparison"),
    classes: LOOKERS,
    nature: "propose",
    parse: PARSE.proposeComparison as never,
    model: modelUse("propose_comparison"),
  }),
  "the op propose_comparison",
) as unknown as typeof C.proposeComparison;
export const openComparisons: typeof C.openComparisons = look("open_comparisons", PARSE.openComparisons);
export const setComparisonAside: typeof C.setComparisonAside = authored(
  "set_comparison_aside",
  PARSE.setComparisonAside,
  rung("terminal"),
);
export const comparisonFrom: typeof C.comparisonFrom = look("comparison_from", PARSE.comparisonFrom);
export const recordConsequence: typeof C.recordConsequence = authored("record_consequence", PARSE.recordConsequence);
export const reviseConsequence: typeof C.reviseConsequence = authored(
  "revise_consequence",
  PARSE.reviseConsequence,
  rung("reasoned"),
);
export const stateAddressed: typeof C.stateAddressed = authored(
  "state_addressed",
  PARSE.stateAddressed,
  rung("reasoned"),
);
export const consequencesOf: typeof C.consequencesOf = look("consequences_of", PARSE.consequencesOf);
export const linkCure: typeof C.linkCure = authored("link_cure", PARSE.linkCure);
export const endCure: typeof C.endCure = authored("end_cure", PARSE.endCure, rung("reasoned"));
export const recordSuccess: typeof C.recordSuccess = authored("record_success", PARSE.recordSuccess);
export const successRecords: typeof C.successRecords = look("success_records", PARSE.successRecords);
export const readSuccess: typeof C.readSuccess = look("read_success", PARSE.readSuccess);
export const carryOutcome: typeof C.carryOutcome = authored("carry_outcome", PARSE.carryOutcome);
export const withdrawCarried: typeof C.withdrawCarried = authored("withdraw_carried", PARSE.withdrawCarried);
export const outcomesCarried: typeof C.outcomesCarried = look("outcomes_carried", PARSE.outcomesCarried);
// canon:jzwjqt — An act that can never be undone shows the Irreversible weight, and opens the full dialog where it is not a publication
export const expungeFromDeterminations: typeof C.expungeFromDeterminations = authored(
  "expunge_from_determinations",
  PARSE.expungeFromDeterminations,
  rung("terminal", true),
  true,
);

// canon:n6hchy — Reaching a determination: a machine comparison, a member's outcome per norm
export const COMPARISON_WORK: typeof C.COMPARISON_WORK = must(
  declareWorkKind<Parameters<(ask: ArgsOf<typeof C.askForComparison>) => void>[0], C.ComparisonProposal>(
    "comparison_with_norms",
    proposeComparison,
    false,
  ),
  "the kind of work",
);
