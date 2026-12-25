// What inquiry declares: its package, its ops with the parsers their arguments enter by from outside, and its kind of
// work. A parser checks only what each argument is; what it holds is judged by the act itself.
import type { ArgumentsMalformed } from "@civicsmith/kernel-authority";
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
  type CallerClass,
  declareOp,
  type Ground,
  type LookNature,
  type Op,
  type ProposeNature,
  type Rung,
  type Weight,
} from "@civicsmith/kernel-ops";
import { type MeaningScope, type PackageDeclaration, parsePackageName } from "@civicsmith/kernel-store";
import {
  declareWorkKind,
  parseAcceptance,
  parseOpenProposalsAsked,
  parseProposed,
  parseSettingAside,
  type WorkKind,
} from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { INQUIRY_ID } from "./ids.ts";
import { modelUse } from "./model-uses.ts";
import { PACKAGE_NAME } from "./names.ts";
import { accept, must, refuse } from "./outcome.ts";
import * as S from "./shapes.ts";
import { parser } from "./shapes.ts";
import { TABLES } from "./tables.ts";

const DEPENDENCIES = [
  ...["grammar", "store", "ops", "record", "authority", "credentials", "scheduler", "work", "notice", "dimension"].map(
    (name) => `kernel-${name}`,
  ),
  ...["capture", "review", "text", "interpretation", "file-safety", "sources"].map((name) => `intake-${name}`),
  ...["entities", "norms", "analysis", "obligations", "ties", "organisations"].map((name) => `substrate-${name}`),
  ...["basis", "content", "bias", "publication"].map((name) => `slice-${name}`),
];

// canon:ws55pr — The question, its legs and its versions are team-wide; a project's stance names the project as its focus
export const INQUIRY_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([INQUIRY_ID]),
  dependsOn: Object.freeze(DEPENDENCIES.map((name) => must(parsePackageName(`@civicsmith/${name}`), name))),
}) as PackageDeclaration<MeaningScope>;

// ---- the ops ----

type Parser<A> = (input: unknown) => Outcome<A, ArgumentsMalformed>;
type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;

const LOOKERS: readonly CallerClass[] = ["interface", "assistant"];
const SESSION: readonly CallerClass[] = ["interface"];

/** What an op whose act a member makes weighs: its rung, whether nothing undoes it. */
const rung = (one: Rung, neverUndone = false): Weight => ({ rung: one, neverUndone, effectOutside: false });
const onGround = (ground: Ground): Weight => ({ rung: null, ground, neverUndone: false, effectOutside: false });

const base = (name: string) => ({ owner: PACKAGE_NAME, name, applies: "one", target: null, dryRun: false }) as const;

function authored<A, T extends JsonValue, Codes extends string>(
  name: string,
  weight: Weight,
  parse: Parser<A>,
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
  classes: readonly CallerClass[] = LOOKERS,
): Op<A, T, Codes, LookNature> {
  return must(
    declareOp<A, "one", T, Codes, LookNature>({
      ...base(name),
      classes,
      nature: "look",
      parse: parse as (input: unknown) => Outcome<A, Codes>,
      model: classes.includes("assistant") ? modelUse(name) : undefined,
    }),
    `the op ${name}`,
  );
}

function propose<A, T extends JsonValue, Codes extends string>(
  name: string,
  parse: Parser<A>,
  classes: readonly CallerClass[],
): Op<A, T, Codes, ProposeNature> {
  return must(
    declareOp<A, "one", T, Codes, ProposeNature>({
      ...base(name),
      classes,
      nature: "propose",
      parse: parse as (input: unknown) => Outcome<A, Codes>,
      model: modelUse(name),
    }),
    `the op ${name}`,
  );
}

const { text, flag, orNull, list, record, word, json } = S;
const question = text;
const page = { after: orNull(text), limit: S.number };
const subjects = list(S.subject);
const acknowledged = list(text);
const reasoned = { question, reason: text };
const seen = text;
const drafted = orNull(S.drafted);
const from = record({ instances: list(text), why: text });
const effect = S.either(
  record({ did: word("lowered"), axis: word("capture", "connection", "testimony"), to: S.letter }),
  record({ did: word("excluded", "inference_refused") }),
);

const place = S.either(
  record({ at: word("version"), version: text }),
  record({ at: word("wait"), wait: text }),
  record({ at: word("surfaced_why") }),
  record({ at: word("words"), instead: text }),
  record({ at: word("note"), leg: text }),
  record({ at: word("ground"), label: text }),
);
const expungeGround = S.either(
  record({ ground: word("unlawful_to_hold", "confidential") }),
  record({ ground: word("court_order"), order: text }),
  record({ ground: word("lawful_demand"), demandKind: text, demand: text }),
);

/** The parser of each op's arguments, by the op. */
export const PARSE = {
  personsNamed: parser<ArgsOf<typeof C.personsNamed>>({ text, subjects }),
  openQuestion: parser<ArgsOf<typeof C.openQuestion>>({
    question,
    project: orNull(text),
    about: subjects,
    requirement: orNull(record({ norm: text, portion: orNull(text) })),
    acknowledged,
    drafted,
  }),
  surfaceQuestion: parser<ArgsOf<typeof C.surfaceQuestion>>({ question, about: subjects, from }),
  takeUpQuestion: parser<ArgsOf<typeof C.takeUpQuestion>>({ question, words: orNull(text), acknowledged }),
  takeUpForTeam: parser<ArgsOf<typeof C.takeUpForTeam>>({ ...reasoned, seen, words: orNull(text), acknowledged }),
  rewordQuestion: parser<ArgsOf<typeof C.rewordQuestion>>({ ...reasoned, seen, words: text, acknowledged, drafted }),
  tieSubjects: parser<ArgsOf<typeof C.tieSubjects>>({
    question,
    tie: subjects,
    untie: subjects,
    reason: orNull(text),
    acknowledged,
  }),
  makeTeamQuestion: parser<ArgsOf<typeof C.makeTeamQuestion>>({ ...reasoned, seen }),
  citeLeg: parser<ArgsOf<typeof C.citeLeg>>({
    question,
    rests: S.rests,
    role: S.role,
    stated: S.stated,
    hunch: flag,
    note: orNull(text),
    drafted,
    limited: flag,
  }),
  withdrawLeg: parser<ArgsOf<typeof C.withdrawLeg>>({ ...reasoned, leg: text }),
  restoreLeg: parser<ArgsOf<typeof C.restoreLeg>>({ ...reasoned, leg: text, role: S.role, limited: flag }),
  changeLeg: parser<ArgsOf<typeof C.changeLeg>>({
    ...reasoned,
    leg: text,
    was: text,
    role: S.role,
    stated: S.stated,
    hunch: flag,
    note: orNull(text),
    drafted,
  }),
  clearHunch: parser<ArgsOf<typeof C.clearHunch>>({
    ...reasoned,
    seen,
    leg: text,
    how: word("evidenced", "holds_without"),
  }),
  hunchesToClear: parser<ArgsOf<typeof C.hunchesToClear>>({ question, version: orNull(text) }),
  groupLegs: parser<ArgsOf<typeof C.groupLegs>>({ question, seen, grounds: list(S.ground), reason: orNull(text) }),
  strengthOf: parser<ArgsOf<typeof C.strengthOf>>({ question, version: orNull(text), asPublished: flag }),
  whatIf: parser<ArgsOf<typeof C.whatIf>>({
    question,
    version: orNull(text),
    without: list(text),
    grounds: orNull(list(record({ label: text, legs: list(text) }))),
  }),
  versionsOf: parser<ArgsOf<typeof C.versionsOf>>({ question, ...page }),
  readVersion: parser<ArgsOf<typeof C.readVersion>>({ question, version: text }),
  compareVersionsOf: parser<ArgsOf<typeof C.compareVersionsOf>>({
    question,
    first: orNull(text),
    second: orNull(text),
  }),
  writeVersion: parser<ArgsOf<typeof C.writeVersion>>({
    question,
    seen,
    derivedFrom: orNull(text),
    name: text,
    description: text,
    claim: orNull(text),
    legs: list(text),
    grounds: list(S.ground),
    regroupedWhy: orNull(text),
    drafted,
  }),
  moveVersion: parser<ArgsOf<typeof C.moveVersion>>({
    question,
    version: text,
    to: word("considering", "accepted", "rejected"),
    reason: orNull(text),
  }),
  hideVersion: parser<ArgsOf<typeof C.hideVersion>>({ question, version: text, hidden: flag }),
  suggestVersion: (input: unknown): Outcome<ArgsOf<typeof C.suggestVersion>, ArgumentsMalformed> => {
    const read = parseProposed<C.VersionProposal>(input);
    if (!read.ok) return read;
    return S.parseProposal(read.value.proposal) ? accept(read.value) : refuse("arguments_malformed");
  },
  askForVersions: parser<ArgsOf<typeof C.askForVersions>>({ question }),
  openSuggestedVersions: parseOpenProposalsAsked,
  acceptSuggestedVersion: parseAcceptance<C.VersionProposal>,
  setAsideSuggestedVersion: parseSettingAside,
  narrowerParts: parser<ArgsOf<typeof C.narrowerParts>>({ question, version: orNull(text), leg: text }),
  narrowLeg: parser<ArgsOf<typeof C.narrowLeg>>({ question, leg: text, where: S.legIn, place: json }),
  adoptNewerCopy: parser<ArgsOf<typeof C.adoptNewerCopy>>({
    question,
    leg: text,
    where: S.legIn,
    document: text,
    place: json,
    limited: flag,
  }),
  keepCited: parser<ArgsOf<typeof C.keepCited>>({ question, leg: text, document: text, reason: orNull(text) }),
  newerCopiesNoticed: parser<ArgsOf<typeof C.newerCopiesNoticed>>({ question, version: orNull(text), leg: text }),
  applyStatement: parser<ArgsOf<typeof C.applyStatement>>({
    question,
    leg: orNull(text),
    statement: record({ set: text, statement: text }),
    effect: orNull(effect),
  }),
  statementsBearing: parser<ArgsOf<typeof C.statementsBearing>>({
    question,
    version: orNull(text),
    project: orNull(text),
  }),
  concludeQuestion: parser<ArgsOf<typeof C.concludeQuestion>>({
    question,
    seen,
    version: text,
    falsifier: S.falsifier,
    drafted,
  }),
  reopenQuestion: parser<ArgsOf<typeof C.reopenQuestion>>({ ...reasoned, seen, acknowledged }),
  setQuestionAside: parser<ArgsOf<typeof C.setQuestionAside>>({
    ...reasoned,
    seen,
    to: word("deferred", "dismissed"),
  }),
  divideQuestion: parser<ArgsOf<typeof C.divideQuestion>>({
    ...reasoned,
    seen,
    parts: list(record({ question: text, drafted, about: subjects, legs: list(text) }), 100),
    acknowledged,
  }),
  expungeFromQuestion: parser<ArgsOf<typeof C.expungeFromQuestion>>({
    ...reasoned,
    seen,
    places: list(place),
    ground: expungeGround,
  }),
  setWait: parser<ArgsOf<typeof C.setWait>>({
    question,
    what: text,
    from: orNull(text),
    by: text,
    project: orNull(text),
  }),
  answerWait: parser<ArgsOf<typeof C.answerWait>>({
    question,
    wait: text,
    note: orNull(text),
    then: orNull(S.either(record({ until: text }), record({ over: (value) => value === true }))),
  }),
  remindMeOfWait: parser<ArgsOf<typeof C.remindMeOfWait>>({ question, wait: text, on: orNull(text) }),
  drawingsOf: parser<ArgsOf<typeof C.drawingsOf>>({ question, ...page }),
  readQuestion: parser<ArgsOf<typeof C.readQuestion>>({ question }),
  questions: parser<ArgsOf<typeof C.questions>>({
    states: orNull(list(word("surfaced", "open", "deferred", "dismissed", "concluded", "divided"))),
    about: orNull(S.subject),
    project: orNull(record({ project: text, how: word("draws", "asked_in") })),
    ...page,
  }),
  questionHistory: parser<ArgsOf<typeof C.questionHistory>>({ question, ...page }),
  restingOn: parser<ArgsOf<typeof C.restingOn>>({ on: text, ...page }),
};

export const personsNamed: typeof C.personsNamed = look("persons_named", PARSE.personsNamed);
export const openQuestion: typeof C.openQuestion = authored("open_question", rung("reversible"), PARSE.openQuestion);
export const surfaceQuestion: typeof C.surfaceQuestion = propose("surface_question", PARSE.surfaceQuestion, [
  "assistant",
]);
export const takeUpQuestion: typeof C.takeUpQuestion = authored(
  "take_up_question",
  rung("reversible"),
  PARSE.takeUpQuestion,
);
// canon:jzwjqt — An act that can never be undone shows the Irreversible weight, and opens the full dialog where it is not a publication
export const takeUpForTeam: typeof C.takeUpForTeam = authored(
  "take_up_for_team",
  rung("reasoned", true),
  PARSE.takeUpForTeam,
  false,
);
export const rewordQuestion: typeof C.rewordQuestion = authored(
  "reword_question",
  rung("reasoned"),
  PARSE.rewordQuestion,
);
export const tieSubjects: typeof C.tieSubjects = authored("tie_subjects", rung("reversible"), PARSE.tieSubjects);
// canon:jzwjqt — An act that can never be undone shows the Irreversible weight, and opens the full dialog where it is not a publication
export const makeTeamQuestion: typeof C.makeTeamQuestion = authored(
  "make_team_question",
  rung("reasoned", true),
  PARSE.makeTeamQuestion,
  false,
);
export const citeLeg: typeof C.citeLeg = authored("cite_leg", rung("reversible"), PARSE.citeLeg);
export const withdrawLeg: typeof C.withdrawLeg = authored("withdraw_leg", rung("reasoned"), PARSE.withdrawLeg);
export const restoreLeg: typeof C.restoreLeg = authored("restore_leg", rung("reasoned"), PARSE.restoreLeg);
export const changeLeg: typeof C.changeLeg = authored("change_leg", rung("reasoned"), PARSE.changeLeg);
export const clearHunch: typeof C.clearHunch = authored("clear_hunch", rung("reasoned"), PARSE.clearHunch);
export const hunchesToClear: typeof C.hunchesToClear = look("hunches_to_clear", PARSE.hunchesToClear);
export const groupLegs: typeof C.groupLegs = authored("group_legs", rung("reasoned"), PARSE.groupLegs);
export const strengthOf: typeof C.strengthOf = look("strength_of", PARSE.strengthOf);
export const whatIf: typeof C.whatIf = look("what_if", PARSE.whatIf);
export const versionsOf: typeof C.versionsOf = look("versions_of_question", PARSE.versionsOf);
export const readVersion: typeof C.readVersion = look("read_question_version", PARSE.readVersion);
export const compareVersionsOf: typeof C.compareVersionsOf = look("compare_question_versions", PARSE.compareVersionsOf);
export const writeVersion: typeof C.writeVersion = authored("write_version", rung("reversible"), PARSE.writeVersion);
export const moveVersion: typeof C.moveVersion = authored("move_version", rung("reversible"), PARSE.moveVersion);
export const hideVersion: typeof C.hideVersion = authored("hide_version", rung("reversible"), PARSE.hideVersion);
export const suggestVersion: typeof C.suggestVersion = propose("suggest_version", PARSE.suggestVersion, LOOKERS);
export const askForVersions: typeof C.askForVersions = authored(
  "ask_for_versions",
  rung("reversible"),
  PARSE.askForVersions,
);
export const openSuggestedVersions: typeof C.openSuggestedVersions = look(
  "open_suggested_versions",
  PARSE.openSuggestedVersions,
);
export const acceptSuggestedVersion: typeof C.acceptSuggestedVersion = authored(
  "accept_suggested_version",
  rung("reversible"),
  PARSE.acceptSuggestedVersion,
);
export const setAsideSuggestedVersion: typeof C.setAsideSuggestedVersion = authored(
  "set_aside_suggested_version",
  rung("terminal"),
  PARSE.setAsideSuggestedVersion,
);
export const narrowerParts: typeof C.narrowerParts = look("narrower_parts", PARSE.narrowerParts);
export const narrowLeg: typeof C.narrowLeg = authored("narrow_leg", rung("reversible"), PARSE.narrowLeg);
export const adoptNewerCopy: typeof C.adoptNewerCopy = authored(
  "adopt_newer_copy",
  rung("reversible"),
  PARSE.adoptNewerCopy,
);
export const keepCited: typeof C.keepCited = authored("keep_cited", rung("reversible"), PARSE.keepCited);
export const newerCopiesNoticed: typeof C.newerCopiesNoticed = look(
  "newer_copies_noticed",
  PARSE.newerCopiesNoticed,
  SESSION,
);
export const applyStatement: typeof C.applyStatement = authored(
  "apply_statement",
  rung("reversible"),
  PARSE.applyStatement,
);
export const statementsBearing: typeof C.statementsBearing = look("statements_bearing", PARSE.statementsBearing);
export const concludeQuestion: typeof C.concludeQuestion = authored(
  "conclude_question",
  rung("reasoned"),
  PARSE.concludeQuestion,
);
export const reopenQuestion: typeof C.reopenQuestion = authored(
  "reopen_question",
  rung("reasoned"),
  PARSE.reopenQuestion,
);
export const setQuestionAside: typeof C.setQuestionAside = authored(
  "set_question_aside",
  rung("reasoned"),
  PARSE.setQuestionAside,
);
export const divideQuestion: typeof C.divideQuestion = authored(
  "divide_question",
  rung("terminal"),
  PARSE.divideQuestion,
);
// canon:jzwjqt — An act that can never be undone shows the Irreversible weight, and opens the full dialog where it is not a publication
export const expungeFromQuestion: typeof C.expungeFromQuestion = authored(
  "expunge_from_question",
  rung("terminal", true),
  PARSE.expungeFromQuestion,
  true,
);
export const setWait: typeof C.setWait = authored("set_wait", rung("reversible"), PARSE.setWait);
export const answerWait: typeof C.answerWait = authored("answer_wait", rung("reversible"), PARSE.answerWait);
export const remindMeOfWait: typeof C.remindMeOfWait = authored(
  "remind_me_of_wait",
  onGround("own_settings"),
  PARSE.remindMeOfWait,
);
export const drawingsOf: typeof C.drawingsOf = look("drawings_of", PARSE.drawingsOf);
export const readQuestion: typeof C.readQuestion = look("read_question", PARSE.readQuestion);
export const questions: typeof C.questions = look("questions", PARSE.questions);
export const questionHistory: typeof C.questionHistory = look("question_history", PARSE.questionHistory);
export const restingOn: typeof C.restingOn = look("resting_on", PARSE.restingOn);

// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
export const VERSION_WORK: WorkKind<{ readonly question: string }, C.VersionProposal> = must(
  declareWorkKind<{ readonly question: string }, C.VersionProposal>("question_versions", suggestVersion, false),
  "the kind of work",
);
