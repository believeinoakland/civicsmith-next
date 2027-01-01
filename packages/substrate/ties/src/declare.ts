// What ties declares: its package and id kind, its bounds, its ops with the parsers their arguments enter by from
// outside, and its kind of work. A parser checks only each argument's type; what each holds is judged by the op.
import { declareIdKind, type IdKind, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
  type CallerClass,
  declareOp,
  type ForeignCode,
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
  type Acceptance,
  declareWorkKind,
  type FreeWords,
  freeWordsOf,
  type ProposalSetAside,
  type ProposalsAsked,
  type Proposed,
  parseAcceptance,
  parseProposalsAsked,
  parseProposed,
  parseSettingAside,
  type SettingAside,
  type WorkKind,
} from "@civicsmith/kernel-work";
import type { CitationRefused, Page, PositionMalformed, Removed } from "@civicsmith/substrate-entities";
import type {
  ArgumentsMalformed,
  BoundMalformed,
  Connection,
  ConnectionSelf,
  ConnectionUnknown,
  Derived,
  DocumentNotInUse,
  EndNotInSpace,
  EndUnknown,
  HypothesesUnreadable,
  HypothesisCited,
  MembershipJudgment,
  MentionUnknown,
  NotAMember,
  NotTheAuthor,
  NotThePlacer,
  OpenThemeProposal,
  Overlap,
  PassageUnknown,
  Placement,
  PlacementAbsent,
  ProposalAside,
  ProposalUnknown,
  RelationUnknown,
  RuleUnknown,
  RuleVersionStale,
  SharedJudged,
  StepStated,
  SystemRule,
  TakenOut,
  TextMalformed,
  TextsUnreadable,
  TextUnread,
  Theme,
  ThemeAsk,
  ThemeId,
  ThemeProposal,
  ThemeUnknown,
  ValueNotCaptured,
  VerdictUnknown,
} from "../contract.ts";
import { modelUses } from "./model-uses.ts";
import { must } from "./outcome.ts";
import { isObject } from "./shapes.ts";
import { TABLES } from "./tables.ts";

const named = (name: string): PackageName => must(parsePackageName(name), `the package name ${name}`);

export const PACKAGE_NAME = named("@civicsmith/substrate-ties");

/** The version every write names as its producer. */
// canon:m86wyg — A write names the version of the component that produced it
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

// canon:qqtdmh — A theme is not an entity; the entity kinds stay named things
export const THEME_ID: IdKind<"THEME"> = must(declareIdKind("THEME", "sequential", null, false), "the theme id kind");

/** The id kind of a connection held under no id of its own making. A connection may be between documents some calls may
 *  not see, so it carries no count; one in the earlier form, `tie-` and a number, is read as it is held and never
 *  made. */
// canon:dcw5xt — An id carries no count and is never issued again
export const CONNECTION_ID: IdKind<"CNX"> = must(declareIdKind("CNX", "opaque", null, false), "the connection id kind");

// canon:8va9ez — Entities, resolutions and connections belong to the shared record, not to a project
export const TIES_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([THEME_ID, CONNECTION_ID]),
  dependsOn: Object.freeze([
    named("@civicsmith/kernel-grammar"),
    named("@civicsmith/kernel-store"),
    named("@civicsmith/kernel-ops"),
    named("@civicsmith/kernel-record"),
    named("@civicsmith/kernel-dimension"),
    named("@civicsmith/kernel-scheduler"),
    named("@civicsmith/kernel-work"),
    named("@civicsmith/substrate-entities"),
    named("@civicsmith/substrate-traverse"),
  ]),
}) as PackageDeclaration<MeaningScope>;

// canon:3hshqg — Pairwise derivation is bounded at 500 pairs by default and 5,000 at most
export const PAIRS_DEFAULT = 500 as const;
// canon:3hshqg — Pairwise derivation is bounded at 500 pairs by default and 5,000 at most
export const PAIRS_MAX = 5000 as const;

/** The most ids one look for the sources of declared steps takes, and the most sources it tells of one relation. */
export const STEPS_ASKED_MAX = 500 as const;
export const STEP_SOURCES_TOLD = 10 as const;

// ---- parsers ----

/** How one argument is typed: text, text or `null`, a number, a number or `null`, a boolean, a list, or anything (an
 *  absent nullable or `unknown` argument reads `null`). */
type FieldType = "text" | "text?" | "number" | "number?" | "boolean" | "list" | "any";

function fieldOk(value: unknown, type: FieldType): boolean {
  switch (type) {
    case "text":
      return typeof value === "string";
    case "text?":
      return value === null || typeof value === "string";
    case "number":
      return typeof value === "number";
    case "number?":
      return value === null || typeof value === "number";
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
): (input: unknown) => Outcome<A, ArgumentsMalformed> {
  return (input) => {
    if (!isObject(input)) return { ok: false, code: "arguments_malformed" };
    if (Object.keys(input).some((key) => !(key in fields))) return { ok: false, code: "arguments_malformed" };
    const out: Record<string, unknown> = {};
    for (const [key, type] of Object.entries(fields)) {
      const optional = type === "text?" || type === "number?" || type === "any";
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
/** An act that another act of this package, or the same one again, takes back; or that adds to the record and ends
 *  nothing. */
// canon:21ce86 — The rungs, in order: reversible, reasoned, terminal, attested, irreversible
const REVERSIBLE: Weight = { rung: "reversible", neverUndone: false, effectOutside: false };
/** An act that records what was observed, and that no act takes back. */
// canon:fxwaxk — An act with no rung states one of four grounds: machinery, who may act, your own settings, or an observation
const OBSERVATION: Weight = { rung: null, ground: "observation", neverUndone: false, effectOutside: false };
/** An act by which a decided one lands, and no decision of its own. */
// canon:fxwaxk — An act with no rung states one of four grounds: machinery, who may act, your own settings, or an observation
const MACHINERY: Weight = { rung: null, ground: "machinery", neverUndone: false, effectOutside: false };

/** A member's acts admit the operator's class too, so that the act itself refuses it as no member (`not_a_member`);
 *  the assistant is fenced from every authored op by ops before the act runs. */
const MEMBER_ACT: readonly CallerClass[] = ["interface", "operator"];

function authoredOp<A, T extends JsonValue, C extends string>(
  name: string,
  parse: (input: unknown) => Outcome<A, C>,
  weight: Weight = REASONED,
  classes: readonly CallerClass[] = MEMBER_ACT,
): Op<A, T, C, AuthoredNature> {
  return must(
    declareOp<A, "one", T, C, AuthoredNature>({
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

function lookOp<A, T extends JsonValue, C extends string>(
  name: string,
  parse: (input: unknown) => Outcome<A, C>,
  classes: readonly CallerClass[] = ["interface", "assistant"],
): Op<A, T, C, LookNature> {
  return must(
    declareOp<A, "one", T, C, LookNature>({
      owner: PACKAGE_NAME,
      name,
      classes,
      applies: "one",
      target: null,
      dryRun: false,
      nature: "look",
      parse,
      model: modelUses[name],
    }),
    `the op ${name}`,
  );
}

// ---- the ops' arguments ----

export type AssertArgs = {
  readonly from: string;
  readonly to: string;
  readonly nature: string;
  readonly basis: string;
};
export type WithdrawArgs = { readonly connection: string; readonly reason: string };
export type DeriveArgs = { readonly entity: string; readonly bound: number | null };
export type ChooseArgs = { readonly connection: string; readonly end: string; readonly reference: unknown };
export type EditRuleArgs = {
  readonly rule: string;
  readonly enabled: boolean;
  readonly pairBound: number | null;
  readonly revises: number;
  readonly reason: string;
};
export type JudgeSharedArgs = {
  readonly space: string;
  readonly first: unknown;
  readonly second: unknown;
  readonly reading: string | null;
};
export type AttachArgs = { readonly relation: string; readonly entity: string; readonly passage: unknown };
export type StepSourcesArgs = { readonly of: readonly string[] };
export type FileMembershipsArgs = { readonly memberships: readonly unknown[] };
export type JudgeFileArgs = { readonly connection: string; readonly verdict: string; readonly reason: string };
export type DeclareThemeArgs = { readonly name: string; readonly test: string };
export type PlaceArgs = { readonly theme: string; readonly target: unknown; readonly note: string | null };
export type WithdrawPlacementArgs = { readonly theme: string; readonly target: unknown; readonly reason: string };
export type ThemesArgs = { readonly words: string | null; readonly after: string | null; readonly limit: number };
export type ReadThemeArgs = { readonly theme: string; readonly limit: number };
export type ThemesOfArgs = { readonly document: string };
export type ConnectionsOfArgs = { readonly of: string; readonly after: string | null; readonly limit: number };
export type AssertedArgs = { readonly document: string; readonly limit: number };
export type OverlapsArgs = { readonly a: string; readonly b: string; readonly at: string };

export const parseAssert = parser<AssertArgs>({ from: "text", to: "text", nature: "text", basis: "text" });
export const parseWithdraw = parser<WithdrawArgs>({ connection: "text", reason: "text" });
export const parseDerive = parser<DeriveArgs>({ entity: "text", bound: "number?" });
export const parseChoose = parser<ChooseArgs>({ connection: "text", end: "text", reference: "any" });
export const parseRules = parser<Record<string, never>>({});
export const parseEditRule = parser<EditRuleArgs>({
  rule: "text",
  enabled: "boolean",
  pairBound: "number?",
  revises: "number",
  reason: "text",
});
export const parseJudgeShared = parser<JudgeSharedArgs>({
  space: "text",
  first: "any",
  second: "any",
  reading: "text?",
});
export const parseAttach = parser<AttachArgs>({ relation: "text", entity: "text", passage: "any" });
export const parseStepSources = parser<StepSourcesArgs>({ of: "list" });
export const parseFileMemberships = parser<FileMembershipsArgs>({ memberships: "list" });
export const parseJudgeFile = parser<JudgeFileArgs>({ connection: "text", verdict: "text", reason: "text" });
export const parseDeclareTheme = parser<DeclareThemeArgs>({ name: "text", test: "text" });
export const parsePlace = parser<PlaceArgs>({ theme: "text", target: "any", note: "text?" });
export const parseWithdrawPlacement = parser<WithdrawPlacementArgs>({ theme: "text", target: "any", reason: "text" });
export const parseThemes = parser<ThemesArgs>({ words: "text?", after: "text?", limit: "number" });
export const parseReadTheme = parser<ReadThemeArgs>({ theme: "text", limit: "number" });
export const parseThemesOf = parser<ThemesOfArgs>({ document: "text" });
export const parseConnectionsOf = parser<ConnectionsOfArgs>({ of: "text", after: "text?", limit: "number" });
export const parseAsserted = parser<AssertedArgs>({ document: "text", limit: "number" });
export const parseOverlaps = parser<OverlapsArgs>({ a: "text", b: "text", at: "text" });

// ---- the ops ----

// canon:w669qr — A connection records who asserted it: the source, the system on a member-editable rule, or a member
// canon:rqwfmm — What grade D lacks is a captured document, not a basis
export const assertConnection: Op<
  AssertArgs,
  Connection,
  | ArgumentsMalformed
  | NotAMember
  | EndUnknown
  | DocumentNotInUse
  | ConnectionSelf
  | TextMalformed
  | HypothesisCited
  | HypothesesUnreadable,
  "authored"
> = authoredOp("assert_connection", parseAssert);

export const withdrawConnection: Op<
  WithdrawArgs,
  { readonly connection: Connection["id"] },
  ArgumentsMalformed | NotAMember | ConnectionUnknown | NotTheAuthor | TextMalformed,
  "authored"
> = authoredOp("withdraw_connection", parseWithdraw);

// canon:zzsjev — Two captured documents that resolve to the same entity are connected
export const deriveThrough: Op<DeriveArgs, Derived, ArgumentsMalformed | BoundMalformed | ForeignCode, "authored"> =
  authoredOp("derive_connections_through", parseDerive, MACHINERY, ["interface", "operator"]);

// canon:9rb81p — A connection keeps the reference that determined it on each side
export const chooseMention: Op<
  ChooseArgs,
  Connection,
  ArgumentsMalformed | CitationRefused | NotAMember | ConnectionUnknown | MentionUnknown,
  "authored"
> = authoredOp("choose_mention", parseChoose, REVERSIBLE);

// canon:w669qr — A connection records who asserted it: the source, the system on a member-editable rule, or a member
export const systemRules: Op<Record<string, never>, readonly SystemRule[], ArgumentsMalformed, "look"> = lookOp(
  "connection_rules",
  parseRules,
);

// canon:w669qr — A connection records who asserted it: the source, the system on a member-editable rule, or a member
export const editSystemRule: Op<
  EditRuleArgs,
  SystemRule,
  ArgumentsMalformed | NotAMember | RuleUnknown | BoundMalformed | RuleVersionStale | TextMalformed,
  "authored"
> = authoredOp("edit_connection_rule", parseEditRule);

// canon:r5ex3z — Grade is improvable
export const judgeSharedIdentifier: Op<
  JudgeSharedArgs,
  SharedJudged,
  ArgumentsMalformed | EndUnknown | DocumentNotInUse | EndNotInSpace | ValueNotCaptured | TextUnread | TextsUnreadable,
  "authored"
> = authoredOp("judge_shared_identifier", parseJudgeShared, OBSERVATION, ["interface"]);

// canon:tehk02 — A declared relation without a source carries no grade and resolves no reference
export const attachStepSource: Op<
  AttachArgs,
  Connection,
  ArgumentsMalformed | CitationRefused | NotAMember | RelationUnknown | PassageUnknown,
  "authored"
> = authoredOp("attach_step_source", parseAttach, REVERSIBLE);

export const withdrawStepSource: Op<
  WithdrawArgs,
  { readonly connection: Connection["id"] },
  ArgumentsMalformed | NotAMember | ConnectionUnknown | NotTheAuthor | TextMalformed,
  "authored"
> = authoredOp("withdraw_step_source", parseWithdraw);

// canon:tehk02 — A declared relation without a source carries no grade and resolves no reference
export const stepSources: Op<
  StepSourcesArgs,
  { readonly steps: readonly StepStated[] },
  ArgumentsMalformed | EndUnknown,
  "look"
> = lookOp("step_sources", parseStepSources, ["interface"]);

// The scheduler's class is admitted as well: the slice that reads documents reads what a member asked for in the
// background.
// canon:ypddrk — An agenda item's membership in a file derived from positional text is labeled machine work and graded as inferred
export const recordFileMemberships: Op<
  FileMembershipsArgs,
  readonly Connection[],
  ArgumentsMalformed | CitationRefused | EndUnknown,
  "authored"
> = authoredOp("record_file_memberships", parseFileMemberships, MACHINERY, ["interface", "scheduler"]);

// canon:h9qzv4 — Reading a capture again replaces its units, and content resting on it is marked stale and still resolves
export const markFileMembershipsStale: Op<
  FileMembershipsArgs,
  { readonly marked: number },
  ArgumentsMalformed,
  "authored"
> = authoredOp("mark_file_memberships_stale", parseFileMemberships, MACHINERY, ["interface", "scheduler"]);

// canon:ypddrk — An agenda item's membership in a file derived from positional text is labeled machine work and graded as inferred
export const judgeFileMembership: Op<
  JudgeFileArgs,
  MembershipJudgment,
  ArgumentsMalformed | NotAMember | ConnectionUnknown | VerdictUnknown | TextMalformed,
  "authored"
> = authoredOp("judge_file_membership", parseJudgeFile);

// canon:xwvn6w — A theme is declared by a member, never by a machine, and is never anonymous
export const declareTheme: Op<DeclareThemeArgs, Theme, ArgumentsMalformed | NotAMember | TextMalformed, "authored"> =
  authoredOp("declare_theme", parseDeclareTheme, REVERSIBLE);

// canon:k29zr9 — Placing material in a theme is an attributed member's act, graded as any connection is
export const placeInTheme: Op<
  PlaceArgs,
  Placement,
  ArgumentsMalformed | CitationRefused | NotAMember | ThemeUnknown | PassageUnknown | TextMalformed,
  "authored"
> = authoredOp("place_in_theme", parsePlace, REVERSIBLE);

// canon:zkyqpz — A machine's proposed placement is a hunch until a member confirms it, never membership
export const proposeForTheme: Op<
  Proposed<ThemeProposal>,
  Placement,
  ArgumentsMalformed | CitationRefused | ThemeUnknown | PassageUnknown | TextMalformed | ProposalAside,
  "propose"
> = must(
  declareOp<
    Proposed<ThemeProposal>,
    "one",
    Placement,
    ArgumentsMalformed | CitationRefused | ThemeUnknown | PassageUnknown | TextMalformed | ProposalAside,
    ProposeNature
  >({
    owner: PACKAGE_NAME,
    name: "propose_for_theme",
    classes: ["interface", "assistant"],
    applies: "one",
    target: null,
    dryRun: false,
    nature: "propose",
    parse: parseProposed,
    model: modelUses.propose_for_theme,
  }),
  "the op propose_for_theme",
);

// canon:zkyqpz — A machine's proposed placement is a hunch until a member confirms it, never membership
export const acceptThemeProposal: Op<
  Acceptance<ThemeProposal>,
  Placement,
  | ArgumentsMalformed
  | CitationRefused
  | NotAMember
  | ThemeUnknown
  | PassageUnknown
  | TextMalformed
  | ProposalUnknown
  | ForeignCode,
  "authored"
> = authoredOp("accept_theme_proposal", parseAcceptance<ThemeProposal>, REVERSIBLE);

// canon:zkyqpz — A machine's proposed placement is a hunch until a member confirms it, never membership
export const setAsideThemeProposal: Op<
  SettingAside,
  ProposalSetAside,
  ArgumentsMalformed | NotAMember | TextMalformed | ProposalUnknown,
  "authored"
> = authoredOp("set_aside_theme_proposal", parseSettingAside);

// canon:k29zr9 — Placing material in a theme is an attributed member's act, graded as any connection is
// canon:zkyqpz — A machine's proposed placement is a hunch until a member confirms it, never membership
export const withdrawFromTheme: Op<
  WithdrawPlacementArgs,
  { readonly theme: ThemeId },
  ArgumentsMalformed | NotAMember | ThemeUnknown | PlacementAbsent | NotThePlacer | TextMalformed,
  "authored"
> = authoredOp("withdraw_from_theme", parseWithdrawPlacement);

// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
export const openThemeProposals: Op<
  ProposalsAsked,
  Page<OpenThemeProposal>,
  ArgumentsMalformed | PositionMalformed,
  "look"
> = lookOp("open_theme_proposals", parseProposalsAsked);

/** Where a machine's own words stand in a placement it proposes: its note. Its theme is looked up. */
export const THEME_FREE_WORDS: FreeWords = freeWordsOf<ThemeProposal>({ theme: null, target: null, note: "beside" });

export const themes: Op<ThemesArgs, Page<Theme>, ArgumentsMalformed | PositionMalformed, "look"> = lookOp(
  "themes",
  parseThemes,
);

// canon:zkyqpz — A machine's proposed placement is a hunch until a member confirms it, never membership
export const readTheme: Op<
  ReadThemeArgs,
  {
    readonly theme: Theme;
    readonly members: readonly Placement[];
    readonly hunches: readonly Placement[];
    readonly truncated: boolean;
    readonly takenOut: { readonly placements: readonly TakenOut[]; readonly truncated: boolean };
  } & Removed,
  ArgumentsMalformed | ThemeUnknown,
  "look"
> = lookOp("read_theme", parseReadTheme);

export const themesOf: Op<
  ThemesOfArgs,
  { readonly themes: readonly ThemeId[] },
  ArgumentsMalformed | EndUnknown,
  "look"
> = lookOp("themes_of", parseThemesOf, ["interface"]);

// The scheduler's class is admitted as well: a package that reads the same for everybody reads by its context.
export const connectionsOf: Op<
  ConnectionsOfArgs,
  Page<Connection> & Removed & { readonly truncated: boolean; readonly membersOnly?: true },
  ArgumentsMalformed | EndUnknown | PositionMalformed,
  "look"
> = lookOp("connections_of", parseConnectionsOf, ["interface", "assistant", "scheduler"]);

// canon:w669qr — A connection records who asserted it: the source, the system on a member-editable rule, or a member
export const asserted: Op<
  AssertedArgs,
  {
    readonly member: readonly Connection[];
    readonly source: readonly Connection[];
    readonly containment: readonly Connection[];
  },
  ArgumentsMalformed | EndUnknown,
  "look"
> = lookOp("asserted_connections", parseAsserted);

// canon:np6r98 — An overlap is derived on read, as of a date, as a preset of the one exploration, and never stored
export const overlaps: Op<
  OverlapsArgs,
  {
    readonly overlaps: readonly Overlap[];
    readonly hubs: readonly {
      readonly node: Overlap["shared"];
      readonly kind: Overlap["kind"];
      readonly setSize: number;
    }[];
  } & Removed,
  ArgumentsMalformed | EndUnknown | ForeignCode,
  "look"
> = lookOp("overlaps", parseOverlaps);

// canon:zkyqpz — A machine's proposed placement is a hunch until a member confirms it, never membership
export const THEME_PLACEMENT_WORK: WorkKind<ThemeAsk, ThemeProposal> = must(
  declareWorkKind<ThemeAsk, ThemeProposal>("theme_placement", proposeForTheme, false),
  "the work kind theme_placement",
);
