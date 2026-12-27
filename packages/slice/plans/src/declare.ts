// What the package declares: itself, and its ops with the parsers their arguments enter by.
import { declareIdKind, type IdKind, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
  declareOp,
  type LookNature,
  type ModelUse,
  type Op,
  type Rung,
  shapes,
} from "@civicsmith/kernel-ops";
import {
  type MeaningScope,
  type PackageDeclaration,
  type PackageName,
  parsePackageName,
} from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { TABLES } from "./tables.ts";
import {
  anything,
  type Check,
  either,
  flag,
  ground,
  listOf,
  must,
  number,
  oneOf,
  orNull,
  PLANS_PAGE_MAX,
  parser,
  parserOf,
  shaped,
  text,
  wording,
} from "./values.ts";

const nameOf = (words: string): PackageName => must(parsePackageName(`@civicsmith/${words}`), words);
export const PACKAGE_NAME = nameOf("slice-plans");
/** What every write names as its producer. */
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

/** Opaque, with no slug: an id tells nothing, not even how many there are. */
const opaque = <P extends string>(prefix: P): IdKind<P> =>
  must(declareIdKind(prefix, "opaque", null, false), `the id kind ${prefix}`);
export const PLAN_ID: IdKind<"PLAN"> = opaque("PLAN");
export const MATTER_ID: IdKind<"MATTER"> = opaque("MATTER");
export const OPTION_ID: IdKind<"OPTION"> = opaque("OPTION");
export const SCENARIO_ID: IdKind<"SCEN"> = opaque("SCEN");
/** An act's: its prefix says whose it is, so that an expunging takes no other package's act for one of these. */
export const ACT_ID: IdKind<"PLANACT"> = opaque("PLANACT");

export const PLANS_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([PLAN_ID, MATTER_ID, OPTION_ID, SCENARIO_ID, ACT_ID]),
  dependsOn: Object.freeze(
    [
      "intake-withholding",
      "kernel-authority",
      "kernel-notice",
      "kernel-ops",
      "kernel-passages",
      "kernel-provenance",
      "kernel-record",
      "kernel-scheduler",
      "kernel-store",
      "kernel-work",
      "slice-action",
      "slice-action-dates",
      "slice-breach-effects",
      "slice-determinations",
      "slice-escalation",
      "slice-filings",
      "slice-find",
      "slice-inquiry",
      "slice-litigation-holds",
      "slice-project-journal",
      "slice-project-stances",
      "slice-watches",
      "substrate-calendar",
      "substrate-entities",
      "substrate-norms",
      "substrate-obligations",
      "substrate-organisations",
      "substrate-time",
    ].map(nameOf),
  ),
}) as PackageDeclaration<MeaningScope>;

export type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
export type Parser<A> = (input: unknown) => Outcome<A, "arguments_malformed">;
const base = { owner: PACKAGE_NAME, applies: "one", target: null, dryRun: false } as const;

/** An act of a member's own session. An act that can never be undone always says whether it asks for the password. */
// canon:6yerxn — A member takes every act that commits the team
export const act = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  rung: Rung | { readonly ground: "own_settings" },
  irreversible: { readonly asksPassword: boolean } | null = null,
): Op<A, T, K, AuthoredNature> =>
  must(
    declareOp<A, "one", T, K, AuthoredNature>({
      ...base,
      name,
      classes: ["interface"],
      nature: "authored",
      weight: {
        ...(typeof rung === "string" ? { rung } : { rung: null, ...rung }),
        neverUndone: irreversible !== null,
        effectOutside: false,
      },
      asksPassword: irreversible?.asksPassword,
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
    }),
    `the op ${name}`,
  );
/** A read, by a member or the assistant: what it is for and what it takes, in words for a model. */
export const look = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  model: ModelUse,
): Op<A, T, K, LookNature> =>
  must(
    declareOp<A, "one", T, K, LookNature>({
      ...base,
      name,
      classes: ["interface", "assistant"],
      nature: "look",
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
      model,
    }),
    `the op ${name}`,
  );

const matterAsked: Check = shaped({
  about: either(
    shaped({ question: text, infraction: flag }),
    shaped({ determination: text, norm: text, portion: orNull(text) }),
  ),
  arose: orNull(text),
});
/** What each change states, beside its name. */
const CHANGES: Readonly<Record<C.PlanChange["set"], Readonly<Record<string, Check>>>> = {
  title: { title: wording },
  matter_added: { matter: matterAsked },
  matter_determined: { matter: text, determination: text, norm: text, portion: orNull(text) },
  matter_suspected: { matter: text },
  matter_removed: { matter: text },
  infraction: { matter: text, infraction: flag },
  wants: { matter: text, wants: orNull(wording) },
  rhythm: { rhythm: orNull(shaped({ rule: text, from: text })) },
  paused: { lookAgain: orNull(text) },
  resumed: {},
};

const addressee: Check = either(
  shaped({ is: oneOf("office"), office: text }),
  shaped({ is: oneOf("press"), role: text, outlet: text, name: orNull(text) }),
  shaped({ is: oneOf("organization", "civic_team"), role: text, of: text }),
  shaped({ is: oneOf("audience"), described: wording }),
  shaped({ is: oneOf("undetermined"), why: wording }),
);
const optionAsked: Check = shaped({
  summary: wording,
  detail: orNull(wording),
  category: oneOf("mitigation", "legal", "awareness", "journalistic", "grassroots", "other"),
  serves: listOf(text),
  to: orNull(addressee),
  dates: listOf(shaped({ date: orNull(text), says: wording, basis: anything })),
  tier: orNull(oneOf("file_freely", "file_with_caution", "not_without_counsel", "undetermined")),
  lobbies: orNull(shaped({ restores: orNull(text) })),
  takesUp: orNull(oneOf("document", "chance_to_fix", "recognition")),
});
/** What an action states but for its project, which is the plan's. */
const actionAsked: Check = shaped({
  kind: text,
  name: wording,
  asks: orNull(wording),
  to: addressee,
  rests: listOf(
    shaped({
      on: either(...["determination", "success", "question", "document"].map((on) => shaped({ [on]: text }))),
      as: oneOf("rests_on", "advances"),
    }),
  ),
  claimsBreach: flag,
  override: orNull(
    shaped({
      ground: either(
        shaped({ ground: oneOf("legal_deadline"), cites: wording, day: text }),
        shaped({ ground: oneOf("irreversible_act"), what: wording, when: wording }),
      ),
      reason: wording,
    }),
  ),
  replyOwed: orNull(flag),
  follows: orNull(shaped({ action: text, entry: orNull(text) })),
  forStep: orNull(text),
});

/** Each op's parser; the door uses it for a request, and `start.ts` for a call by another package. */
export const PARSE = {
  openPlan: parser<ArgsOf<typeof C.openPlan>>({
    project: orNull(text),
    title: wording,
    matters: listOf(matterAsked),
  }),
  changePlan: parser<ArgsOf<typeof C.changePlan>>({
    plan: text,
    seen: text,
    change: either(...Object.entries(CHANGES).map(([set, fields]) => shaped({ set: oneOf(set), ...fields }))),
    reason: orNull(wording),
  }),
  writeOption: parser<ArgsOf<typeof C.writeOption>>({
    ...{ plan: text, seen: text, option: orNull(text) },
    ...{ states: optionAsked, reason: orNull(wording) },
  }),
  decideOptions: parser<ArgsOf<typeof C.decideOptions>>({
    plan: text,
    seen: text,
    options: listOf(text, 1),
    as: oneOf("open", "chosen", "declined", "done", "blocked"),
    why: orNull(wording),
    remind: listOf(shaped({ option: text, date: text, on: text })),
  }),
  remindMeOfOption: parser<ArgsOf<typeof C.remindMeOfOption>>({
    ...{ plan: text, option: text, date: text, on: orNull(text) },
  }),
  beforeStartingOption: parser<ArgsOf<typeof C.beforeStartingOption>>({ plan: text, option: text }),
  startOption: parser<ArgsOf<typeof C.startOption>>({
    ...{ plan: text, seen: text, option: text, states: actionAsked, whyFirst: orNull(wording) },
  }),
  layOutScenario: parser<ArgsOf<typeof C.layOutScenario>>({
    ...{ plan: text, seen: text, scenario: orNull(text), name: wording },
    // A phase that isn't of its shape is refused by a code of its own, which says which one and where.
    phases: listOf(anything),
  }),
  setScenarioAside: parser<ArgsOf<typeof C.setScenarioAside>>({
    ...{ plan: text, scenario: text, aside: flag, reason: wording },
  }),
  judgeCheckpoint: parser<ArgsOf<typeof C.judgeCheckpoint>>({
    ...{ plan: text, seen: text, scenario: text, phase: text, met: flag, note: orNull(wording) },
  }),
  closePlan: parser<ArgsOf<typeof C.closePlan>>({
    ...{ plan: text, seen: text, reason: wording, differently: orNull(wording) },
  }),
  prepareOption: parserOf<ArgsOf<typeof C.prepareOption>>(
    either(
      shaped({ plan: text, option: text, says: wording }),
      shaped({ plan: text, item: text, stands: oneOf("wanted", "done", "dropped") }),
    ),
  ),
  takeUpItem: parser<ArgsOf<typeof C.takeUpItem>>({
    plan: text,
    item: either(
      shaped({ preparation: text }),
      shaped({ scenario: text, phase: text }),
      shaped({ reviews: oneOf(true) }),
      shaped({ lookAgain: oneOf(true) }),
    ),
    by: orNull(text),
  }),
  recordReview: parser<ArgsOf<typeof C.recordReview>>({ plan: text, seen: text, decided: wording }),
  commentOnPlan: parser<ArgsOf<typeof C.commentOnPlan>>({
    plan: text,
    on: orNull(either(...["option", "scenario", "matter"].map((on) => shaped({ [on]: text })))),
    says: wording,
  }),
  saveReport: parser<ArgsOf<typeof C.saveReport>>({ plan: text, says: wording }),
  planNotes: parser<ArgsOf<typeof C.planNotes>>({
    ...{ plan: text, is: orNull(oneOf("review", "comment", "report")), after: orNull(text), limit: number },
  }),
  readActionPlan: parser<ArgsOf<typeof C.readActionPlan>>({ plan: text }),
  plans: parser<ArgsOf<typeof C.plans>>({
    ...{ project: orNull(text), about: orNull(text), state: orNull(oneOf("open", "paused", "closed")) },
    ...{ after: orNull(text), limit: number },
  }),
  whereItStands: parser<ArgsOf<typeof C.whereItStands>>({ plan: text }),
  planHistory: parser<ArgsOf<typeof C.planHistory>>({
    ...{ plan: text, decisions: flag, after: orNull(text), limit: number },
  }),
  expungeFromPlan: parser<ArgsOf<typeof C.expungeFromPlan>>({
    what: listOf(shaped({ act: text }), 1),
    ground,
    reason: text,
  }),
};

export const openPlan: typeof C.openPlan = act("open_plan", PARSE.openPlan, "reversible");
export const changePlan: typeof C.changePlan = act("change_plan", PARSE.changePlan, "reasoned");
export const writeOption: typeof C.writeOption = act("write_option", PARSE.writeOption, "reversible");
export const decideOptions: typeof C.decideOptions = act("decide_options", PARSE.decideOptions, "reasoned");
export const remindMeOfOption: typeof C.remindMeOfOption = act("remind_me_of_option", PARSE.remindMeOfOption, {
  ground: "own_settings",
});
export const beforeStartingOption: typeof C.beforeStartingOption = look(
  "before_starting_option",
  PARSE.beforeStartingOption,
  {
    purpose:
      "Tells what starting a chosen option of a plan would state of its action, and every reason the plan would refuse it for.",
    args: shapes.record("Which option.", {
      plan: shapes.text("The plan's id."),
      option: shapes.text("The option's id."),
    }),
  },
);
export const startOption: typeof C.startOption = act("start_option", PARSE.startOption, "reversible");
export const layOutScenario: typeof C.layOutScenario = act("lay_out_scenario", PARSE.layOutScenario, "reversible");
export const setScenarioAside: typeof C.setScenarioAside = act(
  "set_scenario_aside",
  PARSE.setScenarioAside,
  "reasoned",
);
export const judgeCheckpoint: typeof C.judgeCheckpoint = act("judge_checkpoint", PARSE.judgeCheckpoint, "reversible");
// Nothing leads back out of closed.
export const closePlan: typeof C.closePlan = act("close_plan", PARSE.closePlan, "terminal", { asksPassword: false });
export const prepareOption: typeof C.prepareOption = act("prepare_option", PARSE.prepareOption, "reversible");
export const takeUpItem: typeof C.takeUpItem = act("take_up_item", PARSE.takeUpItem, "reversible");
export const recordReview: typeof C.recordReview = act("record_review", PARSE.recordReview, "reversible");
export const commentOnPlan: typeof C.commentOnPlan = act("comment_on_plan", PARSE.commentOnPlan, "reversible");
export const saveReport: typeof C.saveReport = act("save_report", PARSE.saveReport, "reversible");

const OF_PLAN = shapes.text("The plan's id.");
/** What every read by pages takes. */
const PAGED = {
  after: shapes.orNull(shapes.text("The `next` of the page before, as it was answered; null for the first page.")),
  limit: shapes.whole("How many to answer at most.", { least: 1, most: PLANS_PAGE_MAX }),
};
export const planNotes: typeof C.planNotes = look("plan_notes", PARSE.planNotes, {
  purpose: "Lists the reviews, comments and reports that members wrote in a plan, the newest first.",
  args: shapes.record("Which plan, which notes and which page.", {
    plan: OF_PLAN,
    is: shapes.orNull(shapes.word("Which notes; null for all of them.", ["review", "comment", "report"])),
    ...PAGED,
  }),
});
export const readActionPlan: typeof C.readActionPlan = look("read_action_plan", PARSE.readActionPlan, {
  purpose:
    "Reads a plan whole: its matters and where each stands, its options, its scenarios and what the plan points out.",
  args: shapes.record("Which plan.", { plan: OF_PLAN }),
});
export const plans: typeof C.plans = look("plans", PARSE.plans, {
  purpose: "Lists the team's plans for deciding what to do about its matters, the newest first.",
  args: shapes.record("Which plans and which page.", {
    project: shapes.orNull(shapes.text("The id of a project, for its plans alone; null for any.")),
    about: shapes.orNull(
      shapes.text("The id of a question or a determination, for the plans about it alone; null for any."),
    ),
    state: shapes.orNull(shapes.word("How the plans stand; null for any.", ["open", "paused", "closed"])),
    ...PAGED,
  }),
});
export const whereItStands: typeof C.whereItStands = look("where_it_stands", PARSE.whereItStands, {
  purpose:
    "Tells where a plan stands now: each matter, the dates awaited, the checkpoints ahead, holds, escalations and watches.",
  args: shapes.record("Which plan.", { plan: OF_PLAN }),
});
export const planHistory: typeof C.planHistory = look("plan_history", PARSE.planHistory, {
  purpose: "Lists what was done to a plan, the oldest first, or its decisions alone with the reasons given.",
  args: shapes.record("Which plan, what of its history and which page.", {
    plan: OF_PLAN,
    decisions: shapes.flag("Whether to list the decisions alone."),
    ...PAGED,
  }),
});
export const expungeFromPlan: typeof C.expungeFromPlan = act("expunge_from_plan", PARSE.expungeFromPlan, "terminal", {
  asksPassword: true,
});
