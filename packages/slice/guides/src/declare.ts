// What guides declares: its package and id kind, and its ops with the parsers their arguments enter by from outside. A
// parser checks each argument's type and answers it with its own fields alone; what each says is judged by the op.
import { declareIdKind, type IdKind, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
  declareOp,
  describeOp,
  type Ground,
  type LookNature,
  type ModelUse,
  type Op,
  type ProposeNature,
  type TargetKind,
  type Weight,
} from "@civicsmith/kernel-ops";
import {
  type Confidential,
  type CourtOrder,
  type ExpungeGround,
  type LawfulDemand,
  type MeaningScope,
  type PackageDeclaration,
  type PackageName,
  parsePackageName,
  type UnlawfulToHold,
} from "@civicsmith/kernel-store";
import {
  type DraftMarkMalformed,
  declareWorkKind,
  parseAcceptance,
  parseDraftMark,
  parseOpenProposalsAsked,
  parseProposed,
  parseSettingAside,
  type WorkKind,
  type WorkProposalId,
} from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { KINDS_MAX, PAGE_MAX } from "./limits.ts";
import { MODEL_USES } from "./model-uses.ts";
import { accept, must, refuse } from "./outcome.ts";
import { basisOf, documentKind, guideBody, guideProposal, isObject, keysAre, type Loose } from "./shapes.ts";
import { TABLES } from "./tables.ts";

const named = (name: string): PackageName => must(parsePackageName(name), `the package name ${name}`);

export const PACKAGE_NAME = named("@civicsmith/slice-guides");

/** The version every write names as its producer. */
// canon:m86wyg — A write names the version of the component that produced it
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

export const GUIDE_ID: IdKind<"GUD"> = must(declareIdKind("GUD", "opaque", "sequential", false), "the guide's id kind");

export const GUIDES_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([GUIDE_ID]),
  dependsOn: Object.freeze([
    named("@civicsmith/kernel-grammar"),
    named("@civicsmith/kernel-store"),
    named("@civicsmith/kernel-ops"),
    named("@civicsmith/kernel-work"),
    named("@civicsmith/kernel-credentials"),
  ]),
}) as PackageDeclaration<MeaningScope>;

// ---- parsers ----

type Args<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
type Parsed<A, Codes extends string = C.ArgumentsMalformed> = Outcome<A, Codes>;

/** A reader of one argument: its value, or `undefined` for one that is not of its type. */
type Field<T> = (value: unknown) => T | undefined;

const text: Field<string> = (value) => (typeof value === "string" ? value : undefined);
const flag: Field<boolean> = (value) => (typeof value === "boolean" ? value : undefined);
const limit: Field<number> = (value) =>
  typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= PAGE_MAX ? value : undefined;
const orNull =
  <T>(field: Field<T>): Field<T | null> =>
  (value) =>
    value === null ? null : field(value);
const body: Field<C.GuideBody> = (value) => guideBody(value) ?? undefined;
const document: Field<C.DocumentKind> = (value) => documentKind(value) ?? undefined;

const oneOf =
  <T extends string>(words: readonly T[]): Field<T> =>
  (value) =>
    words.find((word) => word === value);

function documents(value: unknown): readonly C.DocumentKind[] | undefined {
  if (!Array.isArray(value) || value.length < 1 || value.length > KINDS_MAX) return undefined;
  const read = value.map(documentKind);
  return read.every((one) => one !== null) ? read : undefined;
}

/** A parser for arguments of the given fields: an object holding each of them, of its type, and nothing else. */
function parser<A extends object>(fields: { readonly [K in keyof A]-?: Field<A[K]> }): (input: unknown) => Parsed<A> {
  return (input) => {
    if (!isObject(input) || !keysAre(input, Object.keys(fields))) return refuse("arguments_malformed");
    const out: { [key: string]: unknown } = {};
    for (const [key, field] of Object.entries<Field<unknown>>(fields)) {
      const value = field(input[key]);
      if (value === undefined) return refuse("arguments_malformed");
      out[key] = value;
    }
    return accept(out as A);
  };
}

function parseWrite(input: unknown): Parsed<Args<typeof C.writeGuide>, C.ArgumentsMalformed | DraftMarkMalformed> {
  if (!isObject(input)) return refuse("arguments_malformed");
  const { draft, ...rest }: Loose = input;
  const args = parser<Omit<Args<typeof C.writeGuide>, "draft">>({ body, basedOn: basisOf })(rest);
  if (!args.ok) return args;
  const mark = parseDraftMark(draft);
  return mark.ok ? accept({ ...args.value, draft: mark.value }) : mark;
}

function parseProposal(input: unknown): Parsed<Args<typeof C.proposeGuide>> {
  const sent = parseProposed<C.GuideProposal>(input);
  if (!sent.ok) return sent;
  const proposal = guideProposal(sent.value.proposal);
  return proposal === null ? refuse("arguments_malformed") : accept({ request: sent.value.request, proposal });
}

/** A number a review or an act of a guide may have. */
const numbered: Field<number> = (value) =>
  typeof value === "number" && Number.isSafeInteger(value) && value >= 1 ? value : undefined;

/** What an expunging names: an object of one of the four forms, with its own fields alone. */
function wordsItem(value: unknown): C.GuideWordsItem | undefined {
  const forms = [
    parser<{ readonly guide: string }>({ guide: text }),
    parser<{ readonly guide: string; readonly review: number }>({ guide: text, review: numbered }),
    parser<{ readonly guide: string; readonly act: number }>({ guide: text, act: numbered }),
    parser<{ readonly proposal: string }>({ proposal: text }),
  ];
  for (const form of forms) {
    const read = form(value);
    if (read.ok) return read.value;
  }
  return undefined;
}

/** A ground of one of the four forms, each with its own fields alone; whether an order or a demand is named in them is
 *  judged by the act. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
function expungeGround(value: unknown): ExpungeGround | undefined {
  const forms = [
    parser<UnlawfulToHold>({ ground: oneOf(["unlawful_to_hold"]) }),
    parser<Confidential>({ ground: oneOf(["confidential"]) }),
    parser<CourtOrder>({ ground: oneOf(["court_order"]), order: text }),
    parser<LawfulDemand>({
      ground: oneOf(["lawful_demand"]),
      demandKind: text,
      demand: text,
    }),
  ];
  for (const form of forms) {
    const read = form(value);
    if (read.ok) return read.value;
  }
  return undefined;
}

const pageOfOne = { guide: text, after: orNull(text), limit };

/** Each op's parser, by the op. The door parses what comes from outside, and each op again what another package gives
 *  it, so that no call passes a limit or a shape the door would refuse. */
export const PARSE = {
  writeGuide: parseWrite,
  checkGuide: parser<Args<typeof C.checkGuide>>({ body }),
  adoptGuide: parser<Args<typeof C.adoptGuide>>({ guide: text }),
  reviewGuide: parser<Args<typeof C.reviewGuide>>({ guide: text, words: text }),
  withdrawGuide: parser<Args<typeof C.withdrawGuide>>({ guide: text, reason: text }),
  retireGuide: parser<Args<typeof C.retireGuide>>({ guide: text, reason: text }),
  shareGuide: parser<Args<typeof C.shareGuide>>({
    guide: text,
    for: oneOf<C.SharedFor>(["another_team", "civicsmith"]),
    reason: text,
  }),
  takeInGuide: parser<Args<typeof C.takeInGuide>>({ file: text }),
  openGuideProposals: parseOpenProposalsAsked,
  acceptGuideProposal: parseAcceptance<C.GuideProposal>,
  setAsideGuideProposal: parseSettingAside,
  expungeGuideWords: parser<Args<typeof C.expungeGuideWords>>({ item: wordsItem, ground: expungeGround }),
  guidesInForce: parser<Args<typeof C.guidesInForce>>({ documents, own: flag }),
  readGuide: parser<Args<typeof C.readGuide>>({ guide: text }),
  listGuides: parser<Args<typeof C.listGuides>>({
    purpose: orNull(oneOf<C.GuidePurpose>(["reading", "procedure"])),
    document: orNull(document),
    action: orNull(text),
    state: orNull(oneOf<C.GuideStanding["state"]>(["library", "own", "copy", "team", "retired"])),
    after: orNull(text),
    limit,
  }),
  guideReviews: parser<Args<typeof C.guideReviews>>(pageOfOne),
  guideHistory: parser<Args<typeof C.guideHistory>>(pageOfOne),
  procedureGuides: parser<Args<typeof C.procedureGuides>>({ action: text, own: flag, after: orNull(text), limit }),
  proposeGuide: parseProposal,
};

// ---- ops ----

/** The kind of object an act on a guide names. */
const TARGET = "guide";

const rung = (
  of: "reversible" | "reasoned" | "terminal",
  { effectOutside = false, neverUndone = false }: Partial<Pick<Weight, "effectOutside" | "neverUndone">> = {},
): Weight => ({
  rung: of,
  neverUndone,
  effectOutside,
});
const none = (ground: Ground): Weight => ({ rung: null, ground, neverUndone: false, effectOutside: false });

/** Declares an act of a member's in their own session, with a dry run. */
function authoredOp<A, T extends JsonValue, Codes extends string>(
  name: string,
  weight: Weight,
  parse: (input: unknown) => Outcome<A, Codes>,
  target: typeof TARGET | null = null,
  asksPassword?: boolean,
): Op<A, T, Codes, AuthoredNature> {
  return must(
    declareOp<A, "one", T, Codes, AuthoredNature>({
      owner: PACKAGE_NAME,
      name,
      classes: ["interface"],
      applies: "one",
      target,
      dryRun: true,
      nature: "authored",
      weight,
      asksPassword,
      parse,
    }),
    `the op ${name}`,
  );
}

/** Declares a look: a member's alone, or the assistant's too where it is told how to use it. */
function lookOp<A, T extends JsonValue, Codes extends string>(
  name: string,
  parse: (input: unknown) => Outcome<A, Codes>,
  model?: ModelUse,
): Op<A, T, Codes, LookNature> {
  return must(
    declareOp<A, "one", T, Codes, LookNature>({
      owner: PACKAGE_NAME,
      name,
      classes: model === undefined ? ["interface"] : ["interface", "assistant"],
      applies: "one",
      target: null,
      dryRun: false,
      nature: "look",
      parse,
      model,
    }),
    `the op ${name}`,
  );
}

export const writeGuide: typeof C.writeGuide = authoredOp("write_guide", rung("reversible"), PARSE.writeGuide);

export const checkGuide: typeof C.checkGuide = lookOp("check_guide", PARSE.checkGuide, MODEL_USES.check_guide);

export const adoptGuide: typeof C.adoptGuide = authoredOp("adopt_guide", rung("reversible"), PARSE.adoptGuide, TARGET);

// canon:fxwaxk — An act with no rung states one of four grounds: machinery, who may act, your own settings, or an observation
export const reviewGuide: typeof C.reviewGuide = authoredOp(
  "review_guide",
  none("observation"),
  PARSE.reviewGuide,
  TARGET,
);

export const withdrawGuide: typeof C.withdrawGuide = authoredOp(
  "withdraw_guide",
  rung("reasoned"),
  PARSE.withdrawGuide,
  TARGET,
);

export const retireGuide: typeof C.retireGuide = authoredOp(
  "retire_guide",
  rung("terminal"),
  PARSE.retireGuide,
  TARGET,
);

// canon:n22xc8 — Anything that becomes visible outside the team says so at the moment it is taken
// canon:bw2r6f — An act whose rung is not yet assigned is treated as reasoned
export const shareGuide: typeof C.shareGuide = authoredOp(
  "share_guide",
  rung("reasoned", { effectOutside: true }),
  PARSE.shareGuide,
  TARGET,
);

export const takeInGuide: typeof C.takeInGuide = authoredOp("take_in_guide", rung("reversible"), PARSE.takeInGuide);

export const proposeGuide: typeof C.proposeGuide = must(
  declareOp<
    Args<typeof C.proposeGuide>,
    "one",
    { readonly proposal: WorkProposalId },
    C.ArgumentsMalformed | C.GuideTextCode | C.GuideUnknown,
    ProposeNature
  >({
    owner: PACKAGE_NAME,
    name: "propose_guide",
    classes: ["interface", "assistant"],
    applies: "one",
    target: null,
    dryRun: false,
    nature: "propose",
    parse: PARSE.proposeGuide,
    model: MODEL_USES.propose_guide,
  }),
  "the op propose_guide",
);

export const openGuideProposals: typeof C.openGuideProposals = lookOp(
  "open_guide_proposals",
  PARSE.openGuideProposals,
  MODEL_USES.open_guide_proposals,
);

export const acceptGuideProposal: typeof C.acceptGuideProposal = authoredOp(
  "accept_guide_proposal",
  rung("reversible"),
  PARSE.acceptGuideProposal,
);

// canon:bw2r6f — An act whose rung is not yet assigned is treated as reasoned
export const setAsideGuideProposal: typeof C.setAsideGuideProposal = authoredOp(
  "set_aside_guide_proposal",
  rung("reasoned"),
  PARSE.setAsideGuideProposal,
);

// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export const expungeGuideWords: typeof C.expungeGuideWords = authoredOp(
  "expunge_guide_words",
  rung("terminal", { neverUndone: true }),
  PARSE.expungeGuideWords,
  null,
  true,
);

export const guidesInForce: typeof C.guidesInForce = lookOp(
  "guides_in_force",
  PARSE.guidesInForce,
  MODEL_USES.guides_in_force,
);

export const readGuide: typeof C.readGuide = lookOp("read_guide", PARSE.readGuide, MODEL_USES.read_guide);

export const listGuides: typeof C.listGuides = lookOp("list_guides", PARSE.listGuides);

export const guideReviews: typeof C.guideReviews = lookOp("guide_reviews", PARSE.guideReviews);

export const guideHistory: typeof C.guideHistory = lookOp("guide_history", PARSE.guideHistory);

export const procedureGuides: typeof C.procedureGuides = lookOp(
  "procedure_guides",
  PARSE.procedureGuides,
  MODEL_USES.procedure_guides,
);

/** The kind of object the acts above name, as they publish it. */
export const GUIDE_TARGET: TargetKind = (() => {
  const { target } = describeOp(adoptGuide);
  if (target === null) throw new TypeError("guides: adopting a guide names no kind of object");
  return target;
})();

// ---- kinds of work ----

type GuideWork = WorkKind<JsonValue, C.GuideProposal>;

const workKind = (name: string, vouches: boolean): GuideWork =>
  must(declareWorkKind<JsonValue, C.GuideProposal>(name, proposeGuide, vouches), `the kind of work ${name}`);

// canon:eg4sh8 — Where accepting would make a member vouch for a legal or authored statement, the member writes it in their own words
export const GUIDE_WORK_KINDS: typeof C.GUIDE_WORK_KINDS = Object.freeze([
  workKind("reading_guide_draft", false),
  workKind("procedure_guide_draft", true),
] as const);

/** The kind of work a draft of a guide for that purpose is. */
export const workKindOf = (purpose: C.GuidePurpose): GuideWork => GUIDE_WORK_KINDS[purpose === "reading" ? 0 : 1];
