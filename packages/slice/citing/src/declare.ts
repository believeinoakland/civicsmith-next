// What the package declares: itself and its bounds, and its ops with the parsers their arguments enter by.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
  declareOp,
  type LookNature,
  type ModelUse,
  type Op,
  type ProposeNature,
  type Rung,
  shapes,
} from "@civicsmith/kernel-ops";
import { type MeaningScope, type PackageDeclaration, parsePackageName } from "@civicsmith/kernel-store";
import {
  declareWorkKind,
  openProposalsShape,
  type ProposalHeld,
  parseAcceptance,
  parseProposalsAsked,
  parseProposed,
  parseSettingAside,
  proposedShape,
} from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { TABLES } from "./tables.ts";
import {
  accept,
  draftMark,
  either,
  fields,
  flag,
  json,
  listOf,
  must,
  number,
  oneOf,
  orNull,
  parser,
  refuse,
  text,
} from "./values.ts";

const nameOf = (words: string) => must(parsePackageName(`@civicsmith/${words}`), words);
export const PACKAGE_NAME = nameOf("slice-citing");
/** What every write names as its producer. */
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

export const CITING_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([]),
  dependsOn: Object.freeze(
    [
      "kernel-store",
      "kernel-ops",
      "kernel-scheduler",
      "kernel-notice",
      "kernel-work",
      "intake-text",
      "intake-capture",
      "intake-review",
      "intake-interpretation",
      "substrate-entities",
      "slice-content",
      "slice-bias",
      "slice-question-keeping",
      "slice-inquiry",
      "slice-question-reading",
    ].map(nameOf),
  ),
}) as PackageDeclaration<MeaningScope>;

/** The most legs a basis or a version holds. */
export const LEGS_MAX: 500 = 500;
/** The most versions a question has. */
export const VERSIONS_MAX: 200 = 200;

export type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
type CodesOf<O> = O extends Op<infer _A, infer _T, infer K, infer _N> ? K : never;
type Parser<A> = (input: unknown) => Outcome<A, "arguments_malformed">;

const base = { owner: PACKAGE_NAME, applies: "one", target: null, dryRun: false } as const;
/** A parser as an op takes it: its one code is among the op's own. */
const parses = <A, K extends string>(parse: Parser<A>) => parse as unknown as (input: unknown) => Outcome<A, K>;

/** An act of a member's own session, on one question. One that can never be undone, by its rung or as it says, says
 *  whether it asks for the password. */
const act = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  rung: Rung,
  { neverUndone = false, asksPassword }: { readonly neverUndone?: boolean; readonly asksPassword?: boolean } = {},
): Op<A, T, K, AuthoredNature> =>
  must(
    declareOp<A, "one", T, K, AuthoredNature>({
      ...base,
      name,
      classes: ["interface"],
      nature: "authored",
      weight: { rung, neverUndone, effectOutside: false },
      asksPassword,
      parse: parses<A, K>(parse),
    }),
    `the op ${name}`,
  );
/** A read of a member's session and of the assistant, with what it is for and what it takes, in words for a model; one
 *  with none is a member's alone. */
const look = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  model: ModelUse | null,
): Op<A, T, K, LookNature> =>
  must(
    declareOp<A, "one", T, K, LookNature>({
      ...base,
      name,
      classes: model === null ? ["interface"] : ["interface", "assistant"],
      nature: "look",
      parse: parses<A, K>(parse),
      model: model ?? undefined,
    }),
    `the op ${name}`,
  );

const role = oneOf("supports", "cuts_against");
const letter = orNull(oneOf("A", "B", "C", "D"));
const stated = fields({ capture: letter, connection: letter });
const rests = either(fields({ document: text, place: json }), fields({ target: json }));
const grounds = listOf(fields({ label: text, legs: listOf(text), statement: orNull(text), drafted: draftMark }));

const legIn = either(
  fields({ in: oneOf("live") }),
  fields({ in: oneOf("version"), version: text, name: text, description: text }, { limited: flag }),
);
const effect = either(
  fields({
    did: oneOf("lowered"),
    axis: oneOf("capture", "connection", "testimony"),
    to: oneOf("A", "B", "C", "D"),
  }),
  fields({ did: oneOf("excluded", "inference_refused") }),
);
const part = fields({
  question: text,
  drafted: draftMark,
  about: listOf(either(fields({ entity: text }), fields({ document: text }))),
  legs: listOf(text),
});
const versionProposal = fields({
  question: text,
  derivedFrom: orNull(text),
  name: text,
  description: text,
  claim: orNull(text),
  legs: listOf(fields({ rests, role, note: orNull(text), limited: flag })),
});
/** What is removed from a question, and on what ground. */
const place = either(
  fields({ at: oneOf("version"), version: text }),
  fields({ at: oneOf("wait"), wait: text }),
  fields({ at: oneOf("surfaced_why") }),
  fields({ at: oneOf("words"), instead: text }),
  fields({ at: oneOf("note"), leg: text }),
  fields({ at: oneOf("ground"), label: text }),
);
const ground = either(
  fields({ ground: oneOf("unlawful_to_hold", "confidential") }),
  fields({ ground: oneOf("court_order"), order: text }),
  fields({ ground: oneOf("lawful_demand"), demandKind: text, demand: text }),
);
/** How an account is taken up, its content of the form of one proposed. */
function acceptance(input: unknown): Outcome<ArgsOf<typeof C.acceptSuggestedVersion>, "arguments_malformed"> {
  const given = parseAcceptance<C.VersionProposal>(input);
  if (!given.ok) return given;
  const { taken } = given.value;
  const isFormed = taken.uptake === "as_proposed" || versionProposal(taken.content);
  return isFormed ? given : refuse("arguments_malformed");
}

/** Each op's parser; the door uses it for a request, and `start.ts` for a call by another package. */
export const PARSE = {
  citeLeg: parser<ArgsOf<typeof C.citeLeg>>({
    question: text,
    rests,
    role,
    stated,
    hunch: flag,
    note: orNull(text),
    drafted: draftMark,
    limited: flag,
  }),
  withdrawLeg: parser<ArgsOf<typeof C.withdrawLeg>>({ question: text, leg: text, reason: text }),
  restoreLeg: parser<ArgsOf<typeof C.restoreLeg>>({ question: text, leg: text, role, limited: flag, reason: text }),
  changeLeg: parser<ArgsOf<typeof C.changeLeg>>({
    question: text,
    leg: text,
    was: text,
    role,
    stated,
    hunch: flag,
    note: orNull(text),
    drafted: draftMark,
    reason: text,
  }),
  clearHunch: parser<ArgsOf<typeof C.clearHunch>>({
    question: text,
    seen: text,
    leg: text,
    how: oneOf("evidenced", "holds_without"),
    reason: text,
  }),
  groupLegs: parser<ArgsOf<typeof C.groupLegs>>({ question: text, seen: text, grounds, reason: orNull(text) }),
  versionsOf: parser<ArgsOf<typeof C.versionsOf>>({ question: text, after: orNull(text), limit: number }),
  readVersion: parser<ArgsOf<typeof C.readVersion>>({ question: text, version: text }),
  compareVersionsOf: parser<ArgsOf<typeof C.compareVersionsOf>>({
    question: text,
    first: orNull(text),
    second: orNull(text),
  }),
  writeVersion: parser<ArgsOf<typeof C.writeVersion>>(
    {
      question: text,
      seen: text,
      derivedFrom: orNull(text),
      name: text,
      description: text,
      claim: orNull(text),
      legs: listOf(text),
      grounds,
      regroupedWhy: orNull(text),
      drafted: draftMark,
    },
    { limited: flag },
  ),
  moveVersion: parser<ArgsOf<typeof C.moveVersion>>(
    { question: text, version: text, to: oneOf("considering", "accepted", "rejected"), reason: orNull(text) },
    { limited: flag },
  ),
  hideVersion: parser<ArgsOf<typeof C.hideVersion>>({ question: text, version: text, hidden: flag }),
  suggestVersion: (input: unknown): Outcome<ArgsOf<typeof C.suggestVersion>, "arguments_malformed"> => {
    const given = parseProposed<C.VersionProposal>(input);
    return !given.ok || versionProposal(given.value.proposal) ? given : refuse("arguments_malformed");
  },
  askForVersions: parser<ArgsOf<typeof C.askForVersions>>({ question: text }),
  openSuggestedVersions: (input: unknown): Outcome<ArgsOf<typeof C.openSuggestedVersions>, "arguments_malformed"> => {
    if (typeof input !== "object" || input === null) return refuse("arguments_malformed");
    const { question, ...rest } = input as { readonly question?: unknown };
    const given = parseProposalsAsked(rest);
    if (!given.ok) return given;
    return orNull(text)(question)
      ? accept({ ...given.value, question: question as string | null })
      : refuse("arguments_malformed");
  },
  acceptSuggestedVersion: acceptance,
  acceptSuggestedForTeam: (input: unknown): Outcome<ArgsOf<typeof C.acceptSuggestedForTeam>, "arguments_malformed"> => {
    if (typeof input !== "object" || input === null || !("reason" in input)) return refuse("arguments_malformed");
    const { reason, ...rest } = input;
    const given = acceptance(rest);
    if (!given.ok) return given;
    return typeof reason === "string" && text(reason)
      ? accept({ ...given.value, reason })
      : refuse("arguments_malformed");
  },
  setAsideSuggestedVersion: parseSettingAside,
  suggestedAgainst: parser<ArgsOf<typeof C.suggestedAgainst>>({
    project: text,
    findings: (value) =>
      Array.isArray(value) &&
      value.length >= 1 &&
      value.length <= 20 &&
      listOf(fields({ question: text, version: text }))(value),
  }),
  sayWhetherAgainst: parser<ArgsOf<typeof C.sayWhetherAgainst>>(
    { project: text, version: text, proposal: text, against: flag },
    { instead: flag },
  ),
  narrowerParts: parser<ArgsOf<typeof C.narrowerParts>>({ question: text, version: orNull(text), leg: text }),
  narrowLeg: parser<ArgsOf<typeof C.narrowLeg>>(
    { question: text, leg: text, where: legIn, place: json },
    { limited: flag },
  ),
  adoptNewerCopy: parser<ArgsOf<typeof C.adoptNewerCopy>>({
    question: text,
    leg: text,
    where: legIn,
    document: text,
    place: json,
    limited: flag,
  }),
  keepCited: parser<ArgsOf<typeof C.keepCited>>({ question: text, leg: text, document: text, reason: orNull(text) }),
  applyStatement: parser<ArgsOf<typeof C.applyStatement>>({
    question: text,
    leg: orNull(text),
    statement: fields({ set: text, statement: text }),
    effect: orNull(effect),
  }),
  statementsBearing: parser<ArgsOf<typeof C.statementsBearing>>({
    question: text,
    version: orNull(text),
    project: orNull(text),
  }),
  // What is said of a falsifier is judged by the act, which has a code for each thing wrong with it.
  concludeQuestion: parser<ArgsOf<typeof C.concludeQuestion>>(
    { question: text, seen: text, version: text, falsifier: json, drafted: draftMark },
    { againstOffice: json, acknowledged: listOf(text), limited: flag },
  ),
  divideQuestion: parser<ArgsOf<typeof C.divideQuestion>>(
    { question: text, seen: text, reason: text, parts: listOf(part), acknowledged: listOf(text) },
    { limited: flag },
  ),
  expungeFromQuestion: parser<ArgsOf<typeof C.expungeFromQuestion>>({
    question: text,
    seen: text,
    places: listOf(place),
    ground,
    reason: text,
  }),
  newerCopiesNoticed: parser<ArgsOf<typeof C.newerCopiesNoticed>>({
    question: text,
    version: orNull(text),
    leg: text,
  }),
};

export const citeLeg: typeof C.citeLeg = act("cite_leg", PARSE.citeLeg, "reversible");
export const withdrawLeg: typeof C.withdrawLeg = act("withdraw_leg", PARSE.withdrawLeg, "reasoned");
export const restoreLeg: typeof C.restoreLeg = act("restore_leg", PARSE.restoreLeg, "reasoned");
export const changeLeg: typeof C.changeLeg = act("change_leg", PARSE.changeLeg, "reasoned");
export const clearHunch: typeof C.clearHunch = act("clear_hunch", PARSE.clearHunch, "reasoned");
export const groupLegs: typeof C.groupLegs = act("group_legs", PARSE.groupLegs, "reasoned");

const said = shapes.text;
const QUESTION = said("The question's id.");
const versionNamed = (which: string) =>
  shapes.orNull(
    said(`${which}: its name, or for one suggested its proposal's id; null for the legs cited to the question now.`),
  );

export const versionsOf: typeof C.versionsOf = look("versions_of", PARSE.versionsOf, {
  purpose: "Lists the alternative accounts of a question's support, newest first, with how each stands.",
  args: shapes.record("Which accounts.", {
    question: QUESTION,
    after: shapes.orNull(said("The position the page before answered as `next`, or null for the first page.")),
    limit: shapes.whole("How many to answer at most.", { least: 1, most: 200 }),
  }),
});
export const readVersion: typeof C.readVersion = look("read_version", PARSE.readVersion, {
  purpose: "Reads one account of a question's support, with what each of its legs rests on.",
  args: shapes.record("Which account.", {
    question: QUESTION,
    version: said("The account's name, or for one suggested its proposal's id."),
  }),
});
export const compareVersionsOf: typeof C.compareVersionsOf = look("compare_versions_of", PARSE.compareVersionsOf, {
  purpose: "Compares two accounts of a question's support, and answers what differs and how strong each is.",
  args: shapes.record("Which two accounts.", {
    question: QUESTION,
    first: versionNamed("The first account"),
    second: versionNamed("The second account"),
  }),
});
export const writeVersion: typeof C.writeVersion = act("write_version", PARSE.writeVersion, "reversible");
export const moveVersion: typeof C.moveVersion = act("move_version", PARSE.moveVersion, "reversible");
export const hideVersion: typeof C.hideVersion = act("hide_version", PARSE.hideVersion, "reversible");

export const suggestVersion: typeof C.suggestVersion = must(
  declareOp<ArgsOf<typeof C.suggestVersion>, "one", ProposalHeld, CodesOf<typeof C.suggestVersion>, ProposeNature>({
    ...base,
    name: "suggest_version",
    classes: ["interface", "assistant"],
    nature: "propose",
    parse: parses(PARSE.suggestVersion),
    model: {
      purpose:
        "Suggests an alternative account of a question's support, which a member then takes up or sets aside. It groups no legs and states no grade.",
      args: proposedShape(
        shapes.record("The account.", {
          question: QUESTION,
          derivedFrom: shapes.orNull(said("The name of the account it is derived from, or null for none.")),
          name: said("A name no other account of the question has: up to 64 letters, digits, spaces, `.`, `-` or `_`."),
          description: said("What this account is and why it differs, on one line of up to 500 characters."),
          claim: shapes.orNull(said("What it claims, on one line of up to 2,000 characters, or null for no claim.")),
          legs: shapes.list(
            "What the claim rests on.",
            shapes.record("One leg.", {
              rests: shapes.either("What it rests on.", [
                shapes.record("A passage.", {
                  document: said("The document's id."),
                  place: shapes.orNull(
                    shapes.json("The place, as a read of the document gave it, or null for all of it."),
                  ),
                }),
                shapes.record("Anything else.", { target: shapes.json("The target, as a read of a leg gave it.") }),
              ]),
              role: shapes.word("Whether it supports the claim or cuts against it.", ["supports", "cuts_against"]),
              note: shapes.orNull(said("How it bears on the claim, on one line of up to 500 characters, or null.")),
              limited: shapes.flag("True where what it names is limited to some projects and the question is not."),
            }),
            { least: 1, most: LEGS_MAX },
          ),
        }),
      ),
    },
  }),
  "the op suggest_version",
);
export const VERSION_WORK: typeof C.VERSION_WORK = must(
  declareWorkKind<{ readonly question: string }, C.VersionProposal>("question_versions", suggestVersion, false),
  "the kind of work",
);
export const askForVersions: typeof C.askForVersions = act("ask_for_versions", PARSE.askForVersions, "reversible");
export const openSuggestedVersions: typeof C.openSuggestedVersions = look(
  "open_suggested_versions",
  PARSE.openSuggestedVersions,
  {
    purpose: "Lists the suggested accounts that no member has decided on yet.",
    args: {
      ...openProposalsShape,
      properties: {
        ...openProposalsShape.properties,
        question: shapes.orNull(shapes.text("The question's id, or null for those of any question.")),
      },
      required: [...openProposalsShape.required, "question"],
    },
  },
);
export const acceptSuggestedVersion: typeof C.acceptSuggestedVersion = act(
  "accept_suggested_version",
  PARSE.acceptSuggestedVersion,
  "reversible",
);
// canon:jzwjqt — An act that can never be undone shows the Irreversible weight, and opens the full dialog where it is not a publication
export const acceptSuggestedForTeam: typeof C.acceptSuggestedForTeam = act(
  "accept_suggested_for_team",
  PARSE.acceptSuggestedForTeam,
  "reasoned",
  { neverUndone: true, asksPassword: false },
);
export const setAsideSuggestedVersion: typeof C.setAsideSuggestedVersion = act(
  "set_aside_suggested_version",
  PARSE.setAsideSuggestedVersion,
  "reversible",
);
export const sayWhetherAgainst: typeof C.sayWhetherAgainst = act(
  "say_whether_against",
  PARSE.sayWhetherAgainst,
  "reversible",
);
export const suggestedAgainst: typeof C.suggestedAgainst = look("suggested_against", PARSE.suggestedAgainst, null);

const LEG = said("The leg's key, as a read of the question gave it.");
export const narrowerParts: typeof C.narrowerParts = look("narrower_parts", PARSE.narrowerParts, {
  purpose:
    "Lists the parts of a cited passage that the record points at, by a mention of what the question is about or by a mark, so that a member can narrow the leg to one. Where `membersOnly` is given, words are left out, and mentions, being of a text that only members may read.",
  args: shapes.record("Which leg.", {
    question: QUESTION,
    version: versionNamed("The account the leg is in"),
    leg: LEG,
  }),
});
export const narrowLeg: typeof C.narrowLeg = act("narrow_leg", PARSE.narrowLeg, "reversible");
export const adoptNewerCopy: typeof C.adoptNewerCopy = act("adopt_newer_copy", PARSE.adoptNewerCopy, "reversible");
export const keepCited: typeof C.keepCited = act("keep_cited", PARSE.keepCited, "reversible");

export const applyStatement: typeof C.applyStatement = act("apply_statement", PARSE.applyStatement, "reversible");
export const statementsBearing: typeof C.statementsBearing = look("statements_bearing", PARSE.statementsBearing, {
  purpose:
    "Answers which of the statements of bias in force bear on what each leg of a question rests on. It applies none.",
  args: shapes.record("Which question, and under whose statements.", {
    question: QUESTION,
    version: versionNamed("The account"),
    project: shapes.orNull(said("The id of the project whose statements are asked for, or null for the team's.")),
  }),
});

export const concludeQuestion: typeof C.concludeQuestion = act(
  "conclude_question",
  PARSE.concludeQuestion,
  "reversible",
);
export const divideQuestion: typeof C.divideQuestion = act("divide_question", PARSE.divideQuestion, "terminal", {
  asksPassword: false,
});

// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export const expungeFromQuestion: typeof C.expungeFromQuestion = act(
  "expunge_from_question",
  PARSE.expungeFromQuestion,
  "terminal",
  { neverUndone: true, asksPassword: true },
);
export const newerCopiesNoticed: typeof C.newerCopiesNoticed = look(
  "newer_copies_noticed",
  PARSE.newerCopiesNoticed,
  null,
);
