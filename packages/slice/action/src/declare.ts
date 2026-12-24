// What action declares: its package, its ops with the parsers their arguments enter by from outside, and its kind of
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
import { ACTION_ID, CLOCK_ID, ENTRY_ID, HOLD_ID, PRESSURE_ID } from "./ids.ts";
import { modelUse } from "./model-uses.ts";
import { PACKAGE_NAME } from "./names.ts";
import { accept, must, refuse } from "./outcome.ts";
import * as S from "./shapes.ts";
import { parser } from "./shapes.ts";
import { TABLES } from "./tables.ts";
import { isObject } from "./values.ts";

const DEPENDENCIES = [
  ...["grammar", "store", "ops", "record", "authority", "scheduler", "work", "notice"].map((name) => `kernel-${name}`),
  ...["capture", "file-safety"].map((name) => `intake-${name}`),
  ...["determinations", "inquiry", "steps", "docket", "case-drafts"].map((name) => `slice-${name}`),
  ...["time", "obligations", "organisations", "norms", "entities", "policies"].map((name) => `substrate-${name}`),
];

// canon:p61btm — Action's records live in a team-wide scope, each naming its project, and who sees the project sees them
export const ACTION_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([ACTION_ID, ENTRY_ID, CLOCK_ID, PRESSURE_ID, HOLD_ID]),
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

const { text, flag, orNull, list, word, number, wording } = S;
const action = text;
const some = orNull(text);
const page = { after: some, limit: number };

/** The parser of each op's arguments, by the op. */
export const PARSE = {
  actionKinds: parser<ArgsOf<typeof C.actionKinds>>({ office: some }),
  suggestOffices: parser<ArgsOf<typeof C.suggestOffices>>({ about: text }),
  beforeStarting: parser<ArgsOf<typeof C.beforeStarting>>({
    states: S.record(S.STATES),
    countedFrom: orNull(S.countedFrom),
  }),
  createAction: parser<ArgsOf<typeof C.createAction>>(S.STATES),
  changeAction: parser<ArgsOf<typeof C.changeAction>>({ action, seen: text, change: S.change }),
  changeWithReason: parser<ArgsOf<typeof C.changeWithReason>>({
    action,
    seen: text,
    change: S.reasonedChange,
    reason: wording,
  }),
  moveAction: parser<ArgsOf<typeof C.moveAction>>({ action, seen: text, move: S.move, reason: wording }),
  recordSent: parser<ArgsOf<typeof C.recordSent>>(S.SENT),
  recordReceived: parser<ArgsOf<typeof C.recordReceived>>(S.RECEIVED),
  recordNoResponse: parser<ArgsOf<typeof C.recordNoResponse>>({ action, on: text, to: text, note: orNull(wording) }),
  recordReceipt: parser<ArgsOf<typeof C.recordReceipt>>({ entry: text, receipt: S.receipt }),
  takeBackEntry: parser<ArgsOf<typeof C.takeBackEntry>>({ entry: text, reason: wording }),
  layOutReply: parser<ArgsOf<typeof C.layOutReply>>({ entry: text, seen: text, claims: S.claims }),
  sayNotQuotable: parser<ArgsOf<typeof C.sayNotQuotable>>({ entry: text, says: some }),
  linkArisen: parser<ArgsOf<typeof C.linkArisen>>({
    entry: text,
    arisen: S.either(S.record({ project: text }), S.record({ question: text })),
  }),
  askFromAction: parser<ArgsOf<typeof C.askFromAction>>({
    from: S.either(S.record({ action, entry: some }), S.record({ pressure: text })),
    asks: wording,
    acknowledged: list(text),
  }),
  correspondence: parser<ArgsOf<typeof C.correspondence>>({ action, ...page }),
  responsesOf: parser<ArgsOf<typeof C.responsesOf>>({ office: text, ...page }),
  stateClock: parser<ArgsOf<typeof C.stateClock>>({ action, entry: some, states: S.clock }),
  settleClock: parser<ArgsOf<typeof C.settleClock>>({ clock: text, as: S.settled, why: orNull(wording) }),
  clocks: parser<ArgsOf<typeof C.clocks>>({
    project: some,
    action: some,
    owedBy: orNull(S.ownedBy),
    stands: orNull(S.stands),
    ...page,
  }),
  clocksProposed: parser<ArgsOf<typeof C.clocksProposed>>({ action }),
  remindMe: parser<ArgsOf<typeof C.remindMe>>({ clock: text, on: some }),
  deadlinesFile: parser<ArgsOf<typeof C.deadlinesFile>>({ actions: orNull(list(text)) }),
  recordPromise: parser<ArgsOf<typeof C.recordPromise>>({
    action,
    kind: word("embargo", "anonymity", "other"),
    says: wording,
  }),
  endPromise: parser<ArgsOf<typeof C.endPromise>>({ promise: text, why: wording }),
  readAction: parser<ArgsOf<typeof C.readAction>>({ action }),
  actions: parser<ArgsOf<typeof C.actions>>({
    project: some,
    kind: some,
    state: orNull(word("planned", "active", "awaiting", "resolved", "abandoned")),
    move: orNull(word("ours", "theirs", "nobody")),
    to: some,
    restsOn: some,
    basisMoved: flag,
    ...page,
  }),
  actionsAtAGlance: parser<ArgsOf<typeof C.actionsAtAGlance>>({ project: some }),
  projectActions: parser<ArgsOf<typeof C.projectActions>>({ project: text, ...page }),
  actionHistory: parser<ArgsOf<typeof C.actionHistory>>({ action, ...page }),
  askAboutAction: parser<ArgsOf<typeof C.askAboutAction>>({ action, about: word(...S.PROPOSES) }),
  markActionPressure: parser<ArgsOf<typeof C.markActionPressure>>({
    on: S.either(S.record({ entry: text }), S.record({ pressure: text })),
    pressure: orNull(S.pressure),
  }),
  recordPressure: parser<ArgsOf<typeof C.recordPressure>>({
    project: some,
    on: text,
    pressure: S.pressure,
    held: S.held,
  }),
  pressures: parser<ArgsOf<typeof C.pressures>>({ project: some, action: some, holdUnsaid: flag, ...page }),
  placeHold: parser<ArgsOf<typeof C.placeHold>>({ on: S.holdOn, why: wording, from: orNull(S.holdFrom) }),
  beforeReleasing: parser<ArgsOf<typeof C.beforeReleasing>>({ hold: text }),
  releaseLitigationHold: parser<ArgsOf<typeof C.releaseLitigationHold>>({ hold: text, why: wording }),
  sayNoHoldNeeded: parser<ArgsOf<typeof C.sayNoHoldNeeded>>({ from: S.holdFrom, why: wording }),
  litigationHolds: parser<ArgsOf<typeof C.litigationHolds>>({ on: orNull(S.holdOn), released: flag, ...page }),
  recordHoldNotice: parser<ArgsOf<typeof C.recordHoldNotice>>({ hold: text, on: text, held: S.held }),
  expungeFromAction: parser<ArgsOf<typeof C.expungeFromAction>>({
    what: S.expunged,
    ground: S.demandGround,
    reason: text,
  }),
  proposeForAction: (input: unknown): Outcome<ArgsOf<typeof C.proposeForAction>, ArgumentsMalformed> => {
    const read = parseProposed<C.ActionProposal>(input);
    if (!read.ok) return read;
    return S.parseProposal(read.value.proposal) ? accept(read.value) : refuse("arguments_malformed");
  },
  openActionProposals: parseOpenProposalsAsked,
  acceptForAction: (input: unknown): Outcome<ArgsOf<typeof C.acceptForAction>, ArgumentsMalformed> => {
    if (!isObject(input)) return refuse("arguments_malformed");
    const { seen, reason = null, ...rest } = input;
    const read = parseAcceptance<C.ActionProposal>(rest);
    if (!read.ok) return read;
    if (!text(seen) || !orNull(wording)(reason)) return refuse("arguments_malformed");
    return accept({
      ...(read.value as Acceptance<C.ActionProposal>),
      seen: seen as string,
      reason: reason as C.Wording | null,
    });
  },
  setActionProposalAside: parseSettingAside,
};

export const actionKinds: typeof C.actionKinds = look("action_kinds", PARSE.actionKinds);
export const suggestOffices: typeof C.suggestOffices = look("suggest_offices", PARSE.suggestOffices);
export const beforeStarting: typeof C.beforeStarting = look("before_starting", PARSE.beforeStarting);
export const createAction: typeof C.createAction = authored("create_action", PARSE.createAction);
export const changeAction: typeof C.changeAction = authored("change_action", PARSE.changeAction);
export const changeWithReason: typeof C.changeWithReason = authored(
  "change_with_reason",
  PARSE.changeWithReason,
  rung("reasoned"),
);
export const moveAction: typeof C.moveAction = authored("move_action", PARSE.moveAction, rung("reasoned"));
export const recordSent: typeof C.recordSent = authored("record_sent", PARSE.recordSent);
export const recordReceived: typeof C.recordReceived = authored("record_received", PARSE.recordReceived);
export const recordNoResponse: typeof C.recordNoResponse = authored("record_no_response", PARSE.recordNoResponse);
export const recordReceipt: typeof C.recordReceipt = authored("record_receipt", PARSE.recordReceipt);
export const takeBackEntry: typeof C.takeBackEntry = authored("take_back_entry", PARSE.takeBackEntry, rung("reasoned"));
export const layOutReply: typeof C.layOutReply = authored("lay_out_reply", PARSE.layOutReply);
export const sayNotQuotable: typeof C.sayNotQuotable = authored("say_not_quotable", PARSE.sayNotQuotable);
export const linkArisen: typeof C.linkArisen = authored("link_arisen", PARSE.linkArisen);
export const askFromAction: typeof C.askFromAction = authored("ask_from_action", PARSE.askFromAction);
export const correspondence: typeof C.correspondence = look("correspondence", PARSE.correspondence);
export const responsesOf: typeof C.responsesOf = look("responses_of", PARSE.responsesOf);
export const stateClock: typeof C.stateClock = authored("state_clock", PARSE.stateClock);
export const settleClock: typeof C.settleClock = authored("settle_clock", PARSE.settleClock);
export const clocks: typeof C.clocks = look("clocks", PARSE.clocks);
export const clocksProposed: typeof C.clocksProposed = look("clocks_proposed", PARSE.clocksProposed);
export const remindMe: typeof C.remindMe = authored("remind_me", PARSE.remindMe, OWN_SETTINGS);
export const deadlinesFile: typeof C.deadlinesFile = look("deadlines_file", PARSE.deadlinesFile, SESSION);
export const recordPromise: typeof C.recordPromise = authored("record_promise", PARSE.recordPromise);
export const endPromise: typeof C.endPromise = authored("end_promise", PARSE.endPromise, rung("reasoned"));
export const readAction: typeof C.readAction = look("read_action", PARSE.readAction);
export const actions: typeof C.actions = look("actions", PARSE.actions);
export const actionsAtAGlance: typeof C.actionsAtAGlance = look("actions_at_a_glance", PARSE.actionsAtAGlance);
export const projectActions: typeof C.projectActions = look("project_actions", PARSE.projectActions);
export const actionHistory: typeof C.actionHistory = look("action_history", PARSE.actionHistory);
export const askAboutAction: typeof C.askAboutAction = authored("ask_about_action", PARSE.askAboutAction);
export const markActionPressure: typeof C.markActionPressure = authored(
  "mark_action_pressure",
  PARSE.markActionPressure,
);
export const recordPressure: typeof C.recordPressure = authored("record_pressure", PARSE.recordPressure);
export const pressures: typeof C.pressures = look("pressures", PARSE.pressures);
export const placeHold: typeof C.placeHold = authored("place_hold", PARSE.placeHold, rung("reasoned"));
export const beforeReleasing: typeof C.beforeReleasing = look("before_releasing", PARSE.beforeReleasing);
// What it alone kept of a draft goes for good.
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
export const releaseLitigationHold: typeof C.releaseLitigationHold = authored(
  "release_litigation_hold",
  PARSE.releaseLitigationHold,
  rung("terminal"),
  true,
);
export const sayNoHoldNeeded: typeof C.sayNoHoldNeeded = authored(
  "say_no_hold_needed",
  PARSE.sayNoHoldNeeded,
  rung("reasoned"),
);
export const litigationHolds: typeof C.litigationHolds = look("litigation_holds", PARSE.litigationHolds);
export const recordHoldNotice: typeof C.recordHoldNotice = authored("record_hold_notice", PARSE.recordHoldNotice);
// canon:jzwjqt — An act that can never be undone shows the Irreversible weight, and opens the full dialog where it is not a publication
export const expungeFromAction: typeof C.expungeFromAction = authored(
  "expunge_from_action",
  PARSE.expungeFromAction,
  rung("terminal", true),
  true,
);
export const proposeForAction: typeof C.proposeForAction = must(
  declareOp<ArgsOf<typeof C.proposeForAction>, "one", never, never, ProposeNature>({
    ...base("propose_for_action"),
    classes: LOOKERS,
    nature: "propose",
    parse: PARSE.proposeForAction as never,
    model: modelUse("propose_for_action"),
  }),
  "the op propose_for_action",
) as unknown as typeof C.proposeForAction;
export const openActionProposals: typeof C.openActionProposals = look(
  "open_action_proposals",
  PARSE.openActionProposals,
);
export const acceptForAction: typeof C.acceptForAction = authored(
  "accept_for_action",
  PARSE.acceptForAction,
  rung("reasoned"),
);
export const setActionProposalAside: typeof C.setActionProposalAside = authored(
  "set_action_proposal_aside",
  PARSE.setActionProposalAside,
  rung("terminal"),
);

// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export const ACTION_WORK: typeof C.ACTION_WORK = must(
  declareWorkKind<{ readonly action: string; readonly about: C.ActionProposal["propose"] }, C.ActionProposal>(
    "action_upkeep",
    proposeForAction,
    false,
  ),
  "the kind of work",
);
