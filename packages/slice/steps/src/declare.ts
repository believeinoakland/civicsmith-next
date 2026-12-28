// What steps declares: its package, its ops with the parsers their arguments enter by from outside, and its kind of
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
  type Acceptance,
  declareWorkKind,
  parseAcceptance,
  parseOpenProposalsAsked,
  parseProposed,
  parseSettingAside,
} from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { STEP_ID } from "./ids.ts";
import { modelUse } from "./model-uses.ts";
import { PACKAGE_NAME } from "./names.ts";
import { accept, must, refuse } from "./outcome.ts";
import * as S from "./shapes.ts";
import { parser } from "./shapes.ts";
import { TABLES } from "./tables.ts";
import { isObject } from "./values.ts";

const DEPENDENCIES = [
  ...["grammar", "store", "ops", "record", "authority", "scheduler", "work", "notice", "dimension", "provenance"].map(
    (name) => `kernel-${name}`,
  ),
  ...["capture", "file-safety", "review"].map((name) => `intake-${name}`),
  ...["inquiry", "looks", "content"].map((name) => `slice-${name}`),
  ...["entities", "time"].map((name) => `substrate-${name}`),
];

// canon:emcsgr — Who sees a step on questions, a step in a project, and a step for the team
export const STEPS_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([STEP_ID]),
  dependsOn: Object.freeze(DEPENDENCIES.map((name) => must(parsePackageName(`@civicsmith/${name}`), name))),
}) as PackageDeclaration<MeaningScope>;

// ---- the ops ----

type Parser<A> = (input: unknown) => Outcome<A, ArgumentsMalformed>;
type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;

const LOOKERS: readonly CallerClass[] = ["interface", "assistant"];
const SESSION: readonly CallerClass[] = ["interface"];

/** What an op whose act a member makes weighs: its rung, whether nothing undoes it. */
const rung = (one: Rung, neverUndone = false): Weight => ({ rung: one, neverUndone, effectOutside: false });
const OWN_SETTINGS: Weight = { rung: null, ground: "own_settings", neverUndone: false, effectOutside: false };
const OBSERVATION: Weight = { rung: null, ground: "observation", neverUndone: false, effectOutside: false };

const base = (name: string) => ({ owner: PACKAGE_NAME, name, applies: "one", target: null, dryRun: false }) as const;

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

const { text, flag, orNull, list, word, json, number } = S;
const step = text;
const page = { after: orNull(text), limit: number };

/** The parser of each op's arguments, by the op. */
export const PARSE = {
  alikeSteps: parser<ArgsOf<typeof C.alikeSteps>>({ work: text }),
  planStep: parser<ArgsOf<typeof C.planStep>>({
    work: text,
    place: S.place,
    project: orNull(text),
    day: orNull(text),
    apart: list(text),
    start: flag,
  }),
  referStep: parser<ArgsOf<typeof C.referStep>>({ step, question: text }),
  unreferStep: parser<ArgsOf<typeof C.unreferStep>>({ step, question: text }),
  deleteStep: parser<ArgsOf<typeof C.deleteStep>>({ step, question: orNull(text) }),
  rewordStep: parser<ArgsOf<typeof C.rewordStep>>({ step, work: text, was: text }),
  startStep: parser<ArgsOf<typeof C.startStep>>({ step, takeOver: flag }),
  endStep: parser<ArgsOf<typeof C.endStep>>({ step, note: orNull(text) }),
  setStepAside: parser<ArgsOf<typeof C.setStepAside>>({ step, reason: orNull(text) }),
  judgeOutcome: parser<ArgsOf<typeof C.judgeOutcome>>({
    step,
    question: text,
    outcome: orNull(word("helped", "dead_end")),
    note: orNull(text),
    was: orNull(text),
  }),
  recordStepLook: parser<ArgsOf<typeof C.recordStepLook>>({
    step,
    at: orNull(text),
    level: text,
    subject: json,
    state: text,
    result: json,
    note: orNull(text),
  }),
  tieProduct: parser<ArgsOf<typeof C.tieProduct>>({ step, product: S.product }),
  untieProduct: parser<ArgsOf<typeof C.untieProduct>>({ step, tied: text }),
  stepFinds: parser<ArgsOf<typeof C.stepFinds>>({ step, ...page }),
  stepsBehind: parser<ArgsOf<typeof C.stepsBehind>>({ product: S.product, ...page }),
  setStepWait: parser<ArgsOf<typeof C.setStepWait>>({ step, awaited: S.awaited, project: orNull(text) }),
  endStepWait: parser<ArgsOf<typeof C.endStepWait>>({ step, wait: text, came: flag }),
  setStepDay: parser<ArgsOf<typeof C.setStepDay>>({
    step,
    day: orNull(text),
    why: orNull(text),
    was: orNull(text),
  }),
  remindMeOfStep: parser<ArgsOf<typeof C.remindMeOfStep>>({ step, on: orNull(text) }),
  addStepCost: parser<ArgsOf<typeof C.addStepCost>>({ step, amount: text, currency: text, what: text }),
  removeStepCost: parser<ArgsOf<typeof C.removeStepCost>>({ step, cost: text }),
  sharedCosts: parser<ArgsOf<typeof C.sharedCosts>>({ step: orNull(text), ...page }),
  writeToSharers: parser<ArgsOf<typeof C.writeToSharers>>({ step, text }),
  readStep: parser<ArgsOf<typeof C.readStep>>({ step }),
  steps: parser<ArgsOf<typeof C.steps>>({
    which: S.which,
    states: orNull(list(word("planned", "under_way", "ended", "set_aside"))),
    ...page,
  }),
  stepHistory: parser<ArgsOf<typeof C.stepHistory>>({ step, ...page }),
  followQuestion: parser<ArgsOf<typeof C.followQuestion>>({ question: text, follow: orNull(flag) }),
  followChoices: parser<ArgsOf<typeof C.followChoices>>(page),
  proposeStep: (input: unknown): Outcome<ArgsOf<typeof C.proposeStep>, ArgumentsMalformed> => {
    const read = parseProposed<C.StepProposal>(input);
    if (!read.ok) return read;
    return S.parseProposal(read.value.proposal) ? accept(read.value) : refuse("arguments_malformed");
  },
  askForSteps: parser<ArgsOf<typeof C.askForSteps>>({ over: word("question", "project"), id: text }),
  openStepProposals: (input: unknown): Outcome<ArgsOf<typeof C.openStepProposals>, ArgumentsMalformed> => {
    if (!isObject(input)) return refuse("arguments_malformed");
    const { question, ...rest } = input;
    const read = parseOpenProposalsAsked(rest);
    if (!read.ok) return read;
    return orNull(text)(question)
      ? accept({ ...read.value, question: question as string | null })
      : refuse("arguments_malformed");
  },
  acceptStep: (input: unknown): Outcome<ArgsOf<typeof C.acceptStep>, ArgumentsMalformed> => {
    if (!isObject(input)) return refuse("arguments_malformed");
    const { apart, project = null, ...rest } = input;
    const read = parseAcceptance<C.StepProposal>(rest);
    if (!read.ok) return read;
    if (!list(text)(apart) || !orNull(text)(project)) return refuse("arguments_malformed");
    return accept({
      ...(read.value as Acceptance<C.StepProposal>),
      apart: apart as readonly string[],
      project: project as string | null,
    });
  },
  declineStep: parseSettingAside,
  expungeFromStep: parser<ArgsOf<typeof C.expungeFromStep>>({
    step,
    what: list(text, 1),
    ground: S.ground,
    reason: text,
  }),
  expungeStepProposal: parser<ArgsOf<typeof C.expungeStepProposal>>({ proposal: text, ground: S.ground, reason: text }),
};

export const alikeSteps: typeof C.alikeSteps = look("alike_steps", PARSE.alikeSteps);
export const planStep: typeof C.planStep = authored("plan_step", PARSE.planStep);
export const referStep: typeof C.referStep = authored("refer_step", PARSE.referStep);
export const unreferStep: typeof C.unreferStep = authored("unrefer_step", PARSE.unreferStep);
export const deleteStep: typeof C.deleteStep = authored("delete_step", PARSE.deleteStep, rung("terminal"));
export const rewordStep: typeof C.rewordStep = authored("reword_step", PARSE.rewordStep);
export const startStep: typeof C.startStep = authored("start_step", PARSE.startStep);
export const endStep: typeof C.endStep = authored("end_step", PARSE.endStep);
export const setStepAside: typeof C.setStepAside = authored("set_step_aside", PARSE.setStepAside);
export const judgeOutcome: typeof C.judgeOutcome = authored("judge_step_outcome", PARSE.judgeOutcome);
export const recordStepLook: typeof C.recordStepLook = authored("record_step_look", PARSE.recordStepLook, OBSERVATION);
export const tieProduct: typeof C.tieProduct = authored("tie_step_product", PARSE.tieProduct);
export const untieProduct: typeof C.untieProduct = authored("untie_step_product", PARSE.untieProduct);
export const stepFinds: typeof C.stepFinds = look("step_finds", PARSE.stepFinds);
export const stepsBehind: typeof C.stepsBehind = look("steps_behind", PARSE.stepsBehind);
export const setStepWait: typeof C.setStepWait = authored("set_step_wait", PARSE.setStepWait);
export const endStepWait: typeof C.endStepWait = authored("end_step_wait", PARSE.endStepWait);
export const setStepDay: typeof C.setStepDay = authored("set_step_day", PARSE.setStepDay);
export const remindMeOfStep: typeof C.remindMeOfStep = authored(
  "remind_me_of_step",
  PARSE.remindMeOfStep,
  OWN_SETTINGS,
);
export const addStepCost: typeof C.addStepCost = authored("add_step_cost", PARSE.addStepCost);
export const removeStepCost: typeof C.removeStepCost = authored("remove_step_cost", PARSE.removeStepCost);
export const sharedCosts: typeof C.sharedCosts = look("shared_costs", PARSE.sharedCosts, SESSION);
export const writeToSharers: typeof C.writeToSharers = authored("write_to_sharers", PARSE.writeToSharers);
export const readStep: typeof C.readStep = look("read_step", PARSE.readStep);
export const steps: typeof C.steps = look("steps", PARSE.steps);
export const stepHistory: typeof C.stepHistory = look("step_history", PARSE.stepHistory);
export const followQuestion: typeof C.followQuestion = authored("follow_question", PARSE.followQuestion, OWN_SETTINGS);
export const followChoices: typeof C.followChoices = look("follow_choices", PARSE.followChoices, SESSION);
export const proposeStep: typeof C.proposeStep = must(
  declareOp<ArgsOf<typeof C.proposeStep>, "one", never, never, ProposeNature>({
    ...base("propose_step"),
    classes: LOOKERS,
    nature: "propose",
    parse: PARSE.proposeStep as never,
    model: modelUse("propose_step"),
  }),
  "the op propose_step",
) as unknown as typeof C.proposeStep;
export const askForSteps: typeof C.askForSteps = authored("ask_for_steps", PARSE.askForSteps);
export const openStepProposals: typeof C.openStepProposals = look("open_step_proposals", PARSE.openStepProposals);
export const acceptStep: typeof C.acceptStep = authored("accept_step", PARSE.acceptStep);
export const declineStep: typeof C.declineStep = authored("decline_step", PARSE.declineStep, rung("terminal"));
// canon:jzwjqt — An act that can never be undone shows the Irreversible weight, and opens the full dialog where it is not a publication
export const expungeFromStep: typeof C.expungeFromStep = authored(
  "expunge_from_step",
  PARSE.expungeFromStep,
  rung("terminal", true),
  true,
);
export const expungeStepProposal: typeof C.expungeStepProposal = authored(
  "expunge_step_proposal",
  PARSE.expungeStepProposal,
  rung("terminal", true),
  true,
);

// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
export const STEP_WORK: typeof C.STEP_WORK = must(
  declareWorkKind<{ readonly over: "question" | "project"; readonly id: string }, C.StepProposal>(
    "steps_toward_answer",
    proposeStep,
    false,
  ),
  "the kind of work",
);
