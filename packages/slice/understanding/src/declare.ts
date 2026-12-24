// What this package declares: itself, its ops with the parsers their arguments enter by from outside, and its kind of
// work. A parser checks only what each argument is; what it holds is judged by the act itself.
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
import {
  declareWorkKind,
  parseAcceptance,
  parseOpenProposalsAsked,
  parseProposed,
  parseSettingAside,
} from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { ASPIRATION_ID, GOAL_ID, HYPOTHESIS_ID } from "./ids.ts";
import { modelUse } from "./model-uses.ts";
import { PACKAGE_NAME } from "./names.ts";
import { accept, must, refuse } from "./outcome.ts";
import * as S from "./shapes.ts";
import { parser } from "./shapes.ts";
import { TABLES } from "./tables.ts";
import { isObject } from "./values.ts";

const DEPENDENCIES = [
  ...["authority", "dimension", "grammar", "notice", "ops", "record", "scheduler", "store", "work"].map(
    (name) => `kernel-${name}`,
  ),
  ...["capture", "file-safety"].map((name) => `intake-${name}`),
  ...["analysis", "entities", "money", "norms", "obligations", "organisations", "time"].map(
    (name) => `substrate-${name}`,
  ),
  ...["basis", "bias", "content", "contradiction", "docket", "import", "inquiry", "publication", "steps"].map(
    (name) => `slice-${name}`,
  ),
];

export const UNDERSTANDING_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([HYPOTHESIS_ID, ASPIRATION_ID, GOAL_ID]),
  dependsOn: Object.freeze(DEPENDENCIES.map((name) => must(parsePackageName(`@civicsmith/${name}`), name))),
}) as PackageDeclaration<MeaningScope>;

// ---- the ops ----

type Parser<A> = (input: unknown) => Outcome<A, ArgumentsMalformed>;
type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;

const LOOKERS: readonly CallerClass[] = ["interface", "assistant"];
const SESSION: readonly CallerClass[] = ["interface"];
const ASSISTANT: readonly CallerClass[] = ["assistant"];

/** What an op whose act a member makes weighs: its rung, whether nothing undoes it. */
const rung = (one: Rung, neverUndone = false): Weight => ({ rung: one, neverUndone, effectOutside: false });

const base = (name: string) => ({ owner: PACKAGE_NAME, name, applies: "one", target: null, dryRun: false }) as const;

function authored<A, T extends JsonValue, Codes extends string>(
  name: string,
  parse: Parser<A>,
  weight: Weight,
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
  classes: readonly CallerClass[] = LOOKERS,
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

const { text, flag, orNull, list, number, record, wording, word, either } = S;
const page = { after: orNull(text), limit: number };
const said = { kind: S.kind, statement: wording, joins: S.joins, about: list(S.matter), acknowledged: list(text) };
const aims = { statement: wording, entities: list(text), progressions: list(text), acknowledged: list(text) };
const goal = { statement: wording, bounds: wording, acknowledged: list(text) };

/** A parser that reads some fields by another package's reader of the envelope they make, and the rest by their own. */
function joined<A, E>(envelope: Parser<E>, keys: readonly string[], rest: Parser<object>): Parser<A> {
  return (input) => {
    if (!isObject(input)) return refuse("arguments_malformed");
    const part = (isOf: boolean) =>
      Object.fromEntries(Object.entries(input).filter(([key]) => keys.includes(key) === isOf));
    const read = envelope(part(true));
    if (!read.ok) return refuse("arguments_malformed");
    const more = rest(part(false));
    return more.ok ? accept({ ...read.value, ...more.value } as unknown as A) : more;
  };
}
const TAKEN = ["proposal", "taken"];
const proposed: Parser<ArgsOf<typeof C.proposeHypothesis>> = (input) => {
  const read = parseProposed<C.HypothesisProposal>(input);
  if (!read.ok) return read;
  return S.proposal(read.value.proposal) ? accept(read.value) : refuse("arguments_malformed");
};

/** The parser of each op's arguments, by the op. */
export const PARSE = {
  holdHypothesis: parser<ArgsOf<typeof C.holdHypothesis>>({
    ...said,
    question: text,
    project: orNull(text),
    fromFinding: orNull(text),
  }),
  reviseHypothesis: parser<ArgsOf<typeof C.reviseHypothesis>>({
    ...said,
    hypothesis: text,
    reason: wording,
    was: text,
  }),
  withdrawHypothesis: parser<ArgsOf<typeof C.withdrawHypothesis>>({ hypothesis: text, reason: wording }),
  hypotheses: parser<ArgsOf<typeof C.hypotheses>>({ question: text, withdrawn: flag, ...page }),
  readHypothesis: parser<ArgsOf<typeof C.readHypothesis>>({ hypothesis: text, ...page }),
  sayBearing: parser<ArgsOf<typeof C.sayBearing>>({
    hypothesis: text,
    weighed: S.weighed,
    bears: orNull(word("for", "against", "neither")),
    why: orNull(wording),
  }),
  weighSideBySide: parser<ArgsOf<typeof C.weighSideBySide>>({ question: text, hypotheses: list(text), ...page }),
  proposeHypothesis: proposed,
  askForHypotheses: parser<ArgsOf<typeof C.askForHypotheses>>({ question: text }),
  openHypothesisProposals: joined<ArgsOf<typeof C.openHypothesisProposals>, object>(
    parseOpenProposalsAsked,
    ["request", "after", "limit"],
    parser({ question: orNull(text) }),
  ),
  readHypothesisProposal: parser<ArgsOf<typeof C.readHypothesisProposal>>({ proposal: text }),
  takeUpHypothesis: joined<ArgsOf<typeof C.takeUpHypothesis>, object>(
    parseAcceptance,
    TAKEN,
    parser({ project: orNull(text), acknowledged: list(text) }),
  ),
  takeUpHypothesisForTeam: joined<ArgsOf<typeof C.takeUpHypothesisForTeam>, object>(
    parseAcceptance,
    TAKEN,
    parser({ reason: wording, acknowledged: list(text) }),
  ),
  setHypothesisAside: parseSettingAside,
  writeNote: parser<ArgsOf<typeof C.writeNote>>({ text }),
  reviseNote: parser<ArgsOf<typeof C.reviseNote>>({ note: text, text, was: text }),
  deleteNote: parser<ArgsOf<typeof C.deleteNote>>({ note: text }),
  noteBecame: parser<ArgsOf<typeof C.noteBecame>>({ note: text, made: text }),
  notes: parser<ArgsOf<typeof C.notes>>(page),
  reevaluationOf: parser<ArgsOf<typeof C.reevaluationOf>>({ question: text }),
  reevaluations: parser<ArgsOf<typeof C.reevaluations>>({ project: orNull(text), ...page }),
  reachedFrom: parser<ArgsOf<typeof C.reachedFrom>>({ target: text, ...page }),
  recordReevaluation: parser<ArgsOf<typeof C.recordReevaluation>>({
    question: text,
    causes: list(text, 1),
    note: wording,
  }),
  declareAspiration: parser<ArgsOf<typeof C.declareAspiration>>({
    ...aims,
    scope: either(record({ of: word("team", "me") }), record({ of: word("project"), project: text })),
  }),
  reviseAspiration: parser<ArgsOf<typeof C.reviseAspiration>>({
    ...aims,
    aspiration: text,
    reason: wording,
    was: text,
  }),
  retireAspiration: parser<ArgsOf<typeof C.retireAspiration>>({ aspiration: text, taught: wording }),
  departFromAspiration: parser<ArgsOf<typeof C.departFromAspiration>>({
    project: text,
    aspiration: text,
    departs: flag,
    reason: wording,
  }),
  aspirations: parser<ArgsOf<typeof C.aspirations>>({ project: orNull(text), members: flag, retired: flag, ...page }),
  readAspiration: parser<ArgsOf<typeof C.readAspiration>>({ aspiration: text }),
  contacts: parser<ArgsOf<typeof C.contacts>>({ aspiration: orNull(text), ...page }),
  judgeContact: parser<ArgsOf<typeof C.judgeContact>>({
    a: text,
    b: text,
    contradict: orNull(flag),
    why: orNull(wording),
  }),
  declareGoal: parser<ArgsOf<typeof C.declareGoal>>({ ...goal, under: orNull(text) }),
  reviseGoal: parser<ArgsOf<typeof C.reviseGoal>>({ ...goal, goal: text, reason: wording, was: text }),
  linkObjective: parser<ArgsOf<typeof C.linkObjective>>({
    goal: text,
    project: text,
    serves: flag,
    why: orNull(wording),
  }),
  closeGoal: parser<ArgsOf<typeof C.closeGoal>>({ goal: text, reason: wording }),
  readGoal: parser<ArgsOf<typeof C.readGoal>>({ goal: text }),
  goals: parser<ArgsOf<typeof C.goals>>({ under: orNull(text), state: orNull(word("open", "closed")), ...page }),
  recordDeadEnd: parser<ArgsOf<typeof C.recordDeadEnd>>({ aspiration: text, project: orNull(text), note: wording }),
  pursuit: parser<ArgsOf<typeof C.pursuit>>({ aspiration: text, ...page }),
  noticedFindings: parser<ArgsOf<typeof C.noticedFindings>>({
    project: orNull(text),
    states: orNull(list(word("open", "adopted", "asked", "deferred", "set_aside"))),
    ...page,
  }),
  readNoticed: parser<ArgsOf<typeof C.readNoticed>>({ finding: text, project: orNull(text), ...page }),
  noticedDecisions: parser<ArgsOf<typeof C.noticedDecisions>>({
    project: orNull(text),
    finding: orNull(text),
    ...page,
  }),
  decideNoticed: parser<ArgsOf<typeof C.decideNoticed>>({
    finding: text,
    project: orNull(text),
    decide: word("adopted", "deferred", "set_aside"),
    reason: orNull(wording),
  }),
  askOfNoticed: parser<ArgsOf<typeof C.askOfNoticed>>({
    finding: text,
    words: wording,
    about: list(S.subject),
    project: orNull(text),
    acknowledged: list(text),
  }),
  surfaceNoticed: parser<ArgsOf<typeof C.surfaceNoticed>>({ finding: text, words: text, about: list(S.subject) }),
  wordsKept: parser<ArgsOf<typeof C.wordsKept>>({ of: text, ...page }),
  expungeWords: parser<ArgsOf<typeof C.expungeWords>>({
    acts: list(text),
    proposals: list(text),
    ground: S.ground,
    reason: text,
  }),
};

export const holdHypothesis: typeof C.holdHypothesis = authored(
  "hold_hypothesis",
  PARSE.holdHypothesis,
  rung("reversible"),
);
export const reviseHypothesis: typeof C.reviseHypothesis = authored(
  "revise_hypothesis",
  PARSE.reviseHypothesis,
  rung("reversible"),
);
export const withdrawHypothesis: typeof C.withdrawHypothesis = authored(
  "withdraw_hypothesis",
  PARSE.withdrawHypothesis,
  rung("reversible"),
);
export const hypotheses: typeof C.hypotheses = look("hypotheses", PARSE.hypotheses);
export const readHypothesis: typeof C.readHypothesis = look("read_hypothesis", PARSE.readHypothesis);
export const sayBearing: typeof C.sayBearing = authored("say_bearing", PARSE.sayBearing, rung("reversible"));
export const weighSideBySide: typeof C.weighSideBySide = look("weigh_side_by_side", PARSE.weighSideBySide);
export const proposeHypothesis: typeof C.proposeHypothesis = propose("propose_hypothesis", PARSE.proposeHypothesis);
export const askForHypotheses: typeof C.askForHypotheses = authored(
  "ask_for_hypotheses",
  PARSE.askForHypotheses,
  rung("reversible"),
);
export const openHypothesisProposals: typeof C.openHypothesisProposals = look(
  "open_hypothesis_proposals",
  PARSE.openHypothesisProposals,
);
export const readHypothesisProposal: typeof C.readHypothesisProposal = look(
  "read_hypothesis_proposal",
  PARSE.readHypothesisProposal,
);
export const takeUpHypothesis: typeof C.takeUpHypothesis = authored(
  "take_up_hypothesis",
  PARSE.takeUpHypothesis,
  rung("reversible"),
);
// canon:jzwjqt — An act that can never be undone shows the Irreversible weight, and opens the full dialog where it is not a publication
export const takeUpHypothesisForTeam: typeof C.takeUpHypothesisForTeam = authored(
  "take_up_hypothesis_for_team",
  PARSE.takeUpHypothesisForTeam,
  rung("reasoned", true),
  false,
);
export const setHypothesisAside: typeof C.setHypothesisAside = authored(
  "set_hypothesis_aside",
  PARSE.setHypothesisAside,
  rung("terminal", true),
  false,
);
export const writeNote: typeof C.writeNote = authored("write_note", PARSE.writeNote, rung("reversible"));
export const reviseNote: typeof C.reviseNote = authored("revise_note", PARSE.reviseNote, rung("reversible"));
export const deleteNote: typeof C.deleteNote = authored("delete_note", PARSE.deleteNote, rung("terminal", true), true);
export const noteBecame: typeof C.noteBecame = authored("note_became", PARSE.noteBecame, rung("reversible"));
export const notes: typeof C.notes = look("notes", PARSE.notes, SESSION);
export const reevaluationOf: typeof C.reevaluationOf = look("reevaluation_of", PARSE.reevaluationOf);
export const reevaluations: typeof C.reevaluations = look("reevaluations", PARSE.reevaluations);
export const reachedFrom: typeof C.reachedFrom = look("reached_from", PARSE.reachedFrom);
export const recordReevaluation: typeof C.recordReevaluation = authored(
  "record_reevaluation",
  PARSE.recordReevaluation,
  rung("reasoned"),
);
export const declareAspiration: typeof C.declareAspiration = authored(
  "declare_aspiration",
  PARSE.declareAspiration,
  rung("reversible"),
);
export const reviseAspiration: typeof C.reviseAspiration = authored(
  "revise_aspiration",
  PARSE.reviseAspiration,
  rung("reversible"),
);
export const retireAspiration: typeof C.retireAspiration = authored(
  "retire_aspiration",
  PARSE.retireAspiration,
  rung("terminal", true),
  false,
);
export const departFromAspiration: typeof C.departFromAspiration = authored(
  "depart_from_aspiration",
  PARSE.departFromAspiration,
  rung("reasoned"),
);
export const aspirations: typeof C.aspirations = look("aspirations", PARSE.aspirations);
export const readAspiration: typeof C.readAspiration = look("read_aspiration", PARSE.readAspiration);
export const contacts: typeof C.contacts = look("contacts", PARSE.contacts);
export const judgeContact: typeof C.judgeContact = authored("judge_contact", PARSE.judgeContact, rung("reversible"));
export const declareGoal: typeof C.declareGoal = authored("declare_goal", PARSE.declareGoal, rung("reversible"));
export const reviseGoal: typeof C.reviseGoal = authored("revise_goal", PARSE.reviseGoal, rung("reversible"));
export const linkObjective: typeof C.linkObjective = authored(
  "link_objective",
  PARSE.linkObjective,
  rung("reversible"),
);
export const closeGoal: typeof C.closeGoal = authored("close_goal", PARSE.closeGoal, rung("terminal", true), false);
export const readGoal: typeof C.readGoal = look("read_goal", PARSE.readGoal);
export const goals: typeof C.goals = look("goals", PARSE.goals);
export const recordDeadEnd: typeof C.recordDeadEnd = authored(
  "record_dead_end",
  PARSE.recordDeadEnd,
  rung("reversible"),
);
export const pursuit: typeof C.pursuit = look("pursuit", PARSE.pursuit);
export const noticedFindings: typeof C.noticedFindings = look("noticed_findings", PARSE.noticedFindings);
export const readNoticed: typeof C.readNoticed = look("read_noticed", PARSE.readNoticed);
export const noticedDecisions: typeof C.noticedDecisions = look("noticed_decisions", PARSE.noticedDecisions);
export const decideNoticed: typeof C.decideNoticed = authored(
  "decide_noticed",
  PARSE.decideNoticed,
  rung("reversible"),
);
export const askOfNoticed: typeof C.askOfNoticed = authored("ask_of_noticed", PARSE.askOfNoticed, rung("reversible"));
export const surfaceNoticed: typeof C.surfaceNoticed = propose("surface_noticed", PARSE.surfaceNoticed, ASSISTANT);
export const wordsKept: typeof C.wordsKept = look("words_kept", PARSE.wordsKept);
export const expungeWords: typeof C.expungeWords = authored(
  "expunge_words",
  PARSE.expungeWords,
  rung("terminal", true),
  true,
);

// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export const HYPOTHESIS_WORK: typeof C.HYPOTHESIS_WORK = must(
  declareWorkKind<{ readonly question: string }, C.HypothesisProposal>("explain_question", proposeHypothesis, false),
  "the kind of work by which hypotheses are asked for",
);
