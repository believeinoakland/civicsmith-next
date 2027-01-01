// What the package declares: itself, its id kind, and its ops with the parsers their arguments enter by.
import { declareIdKind, type IdKind, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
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
  freeWordsOf,
  openProposalsShape,
  type ProposalHeld,
  type Proposed,
  parseAcceptance,
  parseDraftMark,
  parseProposalsAsked,
  parseProposed,
  parseSettingAside,
  proposedShape,
} from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { isWhen } from "./days.ts";
import { ACTION_ASKED, ACTION_PROPOSED } from "./model-uses.ts";
import { TABLES } from "./tables.ts";
import {
  accept,
  type Check,
  either,
  given,
  holding,
  isObject,
  listOf,
  must,
  number,
  oneOf,
  orNull,
  parser,
  refuse,
  text,
  truth,
} from "./values.ts";

const nameOf = (words: string) => must(parsePackageName(`@civicsmith/${words}`), words);
export const PACKAGE_NAME = nameOf("slice-action-dates");
/** What every write names as its producer. */
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;
/** The most items one page of a read holds, as `slice/action` has it. */
export const PAGE_MAX = 200;

export const CLOCK_ID: IdKind<"CLOCK"> = must(declareIdKind("CLOCK", "opaque", null, false), "the id kind of a date");

export const ACTION_DATES_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([CLOCK_ID]),
  dependsOn: Object.freeze(
    ["kernel-store", "kernel-ops", "kernel-record", "kernel-scheduler", "kernel-notice", "kernel-work"]
      .concat("slice-action", "slice-litigation-holds", "slice-determinations", "slice-steps", "slice-project-stances")
      .concat("substrate-calendar", "substrate-entities", "substrate-norms", "substrate-obligations")
      .map(nameOf),
  ),
}) as PackageDeclaration<MeaningScope>;

// ---- the shapes that arguments are of ----

const wording: Check = holding({ words: text, drafted: (value) => parseDraftMark(value).ok });
/** Why a member does something, which no machine drafts. */
// canon:4kb8pd — No draft is ever placed in a field that states a member's reason for an act
const reasonGiven: Check = holding({ words: text, drafted: (value) => value === null });
const heldAs: Check = either(holding({ document: text }), holding({ account: wording }));
export const OWED_BY = ["them", "us", "undetermined"] as const satisfies readonly C.OwedBy[];
/** A dated entry. Its basis is judged by a code of its own (`basis.ts`). */
const clock: Check = holding({
  says: wording,
  basis: given,
  owedBy: oneOf(...OWED_BY),
  law: orNull(text),
  proposed: orNull(text),
});
const next = orNull(clock);

export type CodesOf<O> = O extends Op<infer _A, infer _T, infer K, infer _N> ? K : never;
type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
const PAGE = { after: orNull(text), limit: number };
export const STANDS = [
  ...["pending", "possibly_overdue", "overdue", "met", "met_late"],
  ...["waived", "nothing_owed", "source_ended", "taken_back", "undetermined"],
] as readonly C.ClockStands[];
const ACTION_STATES = ["planned", "active", "awaiting", "resolved", "abandoned"];
const ABOUT = ["laws", "tier", "seeks", "clock", "layout"] as const satisfies readonly C.ActionProposal["propose"][];
const TIERS = ["file_freely", "file_with_caution", "not_without_counsel"] as const;
const BEARINGS = ["new_evidence", "disputed_without_evidence", "not_addressed"] as const;
/** What is proposed, of its shape alone: what it says is judged as it is held (`proposals.ts`). */
const isProposal: Check = either(
  holding({
    ...{ action: text, propose: oneOf("laws"), why: text },
    laws: listOf(either(holding({ law: text }), holding({ level: text, citation: text, norm: orNull(text) }))),
  }),
  holding({ action: text, propose: oneOf("tier"), tier: oneOf(...TIERS), why: text }),
  holding({
    ...{ action: text, propose: oneOf("seeks"), why: text },
    seeks: listOf(holding({ progression: text, of: text, stage: text })),
  }),
  holding({
    ...{ action: text, propose: oneOf("clock"), entry: orNull(text), says: text },
    ...{ basis: given, owedBy: oneOf(...OWED_BY), law: orNull(text) },
  }),
  holding({
    ...{ action: text, propose: oneOf("layout"), entry: text },
    claims: listOf(holding({ claim: text, bearing: oneOf(...BEARINGS), note: orNull(text) })),
  }),
);
/** Each op's parser; the door uses it for a request, and `start.ts` for a call by another package. What a letter states
 *  is judged by `slice/action`; here it is only of its shape. */
export const PARSE = {
  stateClock: parser<ArgsOf<typeof C.stateClock>>({ action: text, entry: orNull(text), states: clock }),
  settleClock: parser<ArgsOf<typeof C.settleClock>>({
    clock: text,
    as: either(holding({ met: text }), holding({ waived: oneOf(true) }), holding({ open: oneOf(true) })),
    why: orNull(reasonGiven),
  }),
  clocks: parser<ArgsOf<typeof C.clocks>>({
    ...{ project: orNull(text), action: orNull(text), owedBy: orNull(oneOf(...OWED_BY)) },
    ...{ stands: orNull(oneOf(...STANDS)), ...PAGE },
  }),
  clocksProposed: parser<ArgsOf<typeof C.clocksProposed>>({ action: text }),
  remindMe: parser<ArgsOf<typeof C.remindMe>>({ clock: text, on: orNull(text) }),
  deadlinesFile: parser<ArgsOf<typeof C.deadlinesFile>>({ actions: orNull(listOf(text)) }),
  recordSent: parser<C.SentWithNext>({
    ...{ action: text, at: isWhen, by: text, held: heldAs, stage: orNull(text), spokenBy: orNull(text) },
    answers: orNull(text),
    receipt: orNull(
      holding({ at: isWhen, how: oneOf("received", "served"), means: text, on: orNull(text), held: heldAs }),
    ),
    next,
  }),
  recordReceived: parser<C.ReceivedWithNext>({
    ...{ action: text, at: isWhen, came: oneOf("to_us", "found_elsewhere"), held: heldAs },
    saidBy: either(oneOf("addressee"), holding({ other: text }), holding({ undetermined: wording })),
    ...{ answers: orNull(text), stage: orNull(text) },
    decided: orNull(
      holding({
        outcome: oneOf("granted", "denied", "partial", "reversed", "affirmed", "none_stated"),
        ...{ officeSays: orNull(text), status: orNull(text), exemptions: orNull(text), noneExists: truth },
      }),
    ),
    fee: orNull(holding({ amount: text, currency: text, basis: orNull(text), revises: orNull(text) })),
    pressure: orNull(holding({ kind: text, note: wording })),
    next,
  }),
  readAction: parser<ArgsOf<typeof C.readAction>>({ action: text }),
  actions: parser<ArgsOf<typeof C.actions>>({
    ...{ project: orNull(text), kind: orNull(text), state: orNull(oneOf(...ACTION_STATES)) },
    ...{ move: orNull(oneOf("ours", "theirs", "nobody")), to: orNull(text), restsOn: orNull(text) },
    ...{ basisMoved: truth, ...PAGE },
  }),
  actionsAtAGlance: parser<ArgsOf<typeof C.actionsAtAGlance>>({ project: orNull(text) }),
  actionHistory: parser<ArgsOf<typeof C.actionHistory>>({ action: text, ...PAGE }),
  beforeStarting: parser<ArgsOf<typeof C.beforeStarting>>({
    states: holding(
      {
        ...{ project: orNull(text), kind: text, name: wording, asks: orNull(wording) },
        to: either(
          holding({ is: oneOf("office"), office: text }),
          holding({ is: oneOf("press"), role: text, outlet: text, name: orNull(text) }),
          holding({ is: oneOf("organization", "civic_team"), role: text, of: text }),
          holding({ is: oneOf("audience"), described: wording }),
          holding({ is: oneOf("undetermined"), why: reasonGiven }),
        ),
        rests: listOf(
          holding({
            on: either(...["determination", "success", "question", "document"].map((one) => holding({ [one]: text }))),
            as: oneOf("rests_on", "advances"),
          }),
        ),
        replyOwed: orNull(truth),
        follows: orNull(holding({ action: text, entry: orNull(text) })),
        forStep: orNull(text),
      },
      { states: listOf(holding({ determination: text, norm: text, portion: orNull(text) })) },
    ),
    countedFrom: orNull(either(holding({ starts: text, at: isWhen }), holding({ starts: text, event: text }))),
  }),
  askAboutAction: parser<ArgsOf<typeof C.askAboutAction>>({ action: text, about: oneOf(...ABOUT) }),
  proposeForAction: (input: unknown): Outcome<Proposed<C.ActionProposal>, "arguments_malformed"> => {
    const sent = parseProposed<C.ActionProposal>(input);
    return !sent.ok || isProposal(sent.value.proposal) ? sent : refuse("arguments_malformed");
  },
  openActionProposals: parseProposalsAsked,
  acceptForAction: (input: unknown): Outcome<ArgsOf<typeof C.acceptForAction>, "arguments_malformed"> => {
    if (!isObject(input)) return refuse("arguments_malformed");
    const { seen, reason, ...taking } = input;
    const accepting = parseAcceptance<C.ActionProposal>(taking);
    if (!accepting.ok) return accepting;
    const { taken } = accepting.value;
    if (!text(seen) || !orNull(reasonGiven)(reason) || ("content" in taken && !isProposal(taken.content)))
      return refuse("arguments_malformed");
    return accept({ ...accepting.value, seen, reason } as ArgsOf<typeof C.acceptForAction>);
  },
  setActionProposalAside: parseSettingAside,
  expungeFromAction: parser<ArgsOf<typeof C.expungeFromAction>>({
    what: listOf(either(...["act", "proposal", "entry", "proposalsOfGone"].map((one) => holding({ [one]: text })))),
    ground: either(
      holding({ ground: oneOf("unlawful_to_hold", "confidential") }),
      holding({ ground: oneOf("court_order"), order: text }),
      holding({ ground: oneOf("lawful_demand"), demandKind: text, demand: text }),
    ),
    reason: text,
  }),
};

// ---- the ops ----

const base = { owner: PACKAGE_NAME, applies: "one", target: null, dryRun: false } as const;
type Parses<K> = (input: unknown) => Outcome<never, K & string>;
/** An act of a member's own session; `final` of one that is never undone, with whether it asks for the password. */
const act = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: (input: unknown) => Outcome<A, "arguments_malformed">,
  rung: Rung,
  final: { readonly asksPassword: boolean } | null = null,
): Op<A, T, K, AuthoredNature> =>
  must(
    declareOp<A, "one", T, K, AuthoredNature>({
      ...base,
      name,
      classes: ["interface"],
      nature: "authored",
      weight: { rung, neverUndone: final !== null, effectOutside: false },
      asksPassword: final?.asksPassword,
      parse: parse as unknown as Parses<K>,
    }),
    `the op ${name}`,
  );
/** A read, for a member's session; and for the assistant where a model is told what it is for. */
const look = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: (input: unknown) => Outcome<A, "arguments_malformed">,
  model: ModelUse | null,
): Op<A, T, K, LookNature> =>
  must(
    declareOp<A, "one", T, K, LookNature>({
      ...base,
      name,
      classes: model === null ? ["interface"] : ["interface", "assistant"],
      nature: "look",
      parse: parse as unknown as Parses<K>,
      model: model ?? undefined,
    }),
    `the op ${name}`,
  );
const { orNull: or, record, text: said, whole, flag, word } = shapes;
const page = {
  after: or(said("The position the page before answered as `next`, or null for the first page.")),
  limit: whole("How many to answer at most.", { least: 1, most: PAGE_MAX }),
};
const whichAction = record("Which action.", { action: said("The action's id.") });
/** What an answer with dates is for, and what is said of one whose day was found missing. */
// canon:8ghvb1 — Undetermined is a first-class answer
const withDates = (purpose: string): string =>
  `${purpose} A date with \`isDueUnfound\` has a day that wasn't found in the words cited for it: say so, and never that it passed.`;
const inProject = or(said("The id of the project they were made in, or null for any."));

export const stateClock: typeof C.stateClock = act("state_clock", PARSE.stateClock, "reversible");
export const settleClock: typeof C.settleClock = act("settle_clock", PARSE.settleClock, "reversible");
export const clocks: typeof C.clocks = look("clocks", PARSE.clocks, {
  purpose: withDates(
    "Lists the dates that the team's actions run under, the earliest due first, each with why it is due, how it was counted and how it stands. A date that passed is a question and no finding of a breach. One that reads `source_ended` is owed no more: the law it rests on, or the one provision of it that `ended` names by `portion`, ended before its day, and `ended` gives the last day it was in force, which may have been earlier where `exact` is false. Those of an action that has ended are listed only where that action is named. `removed` names a document from which something was removed that was read of the event a date goes by, and the day: say so, and that the date is what is left.",
  ),
  args: record("Which dates.", {
    project: inProject,
    action: or(said("The id of the action they are of, or null for any.")),
    owedBy: or(word("Whose the date is: the other side's, the team's own, or not stated; null for any.", OWED_BY)),
    stands: or(word("How the date stands, or null for any.", STANDS)),
    ...page,
  }),
});
export const clocksProposed: typeof C.clocksProposed = look("clocks_proposed", PARSE.clocksProposed, {
  purpose:
    "Answers the dates that the rules of the team's place give for one action and that nobody has stated yet. They are proposals: a date runs only once a member states it. One whose start is not recorded is undetermined, and says which start it wants.",
  args: whichAction,
});
export const remindMe: typeof C.remindMe = act("remind_me", PARSE.remindMe, "reversible");
export const deadlinesFile: typeof C.deadlinesFile = look("deadlines_file", PARSE.deadlinesFile, null);
export const recordSent: typeof C.recordSent = act("record_sent", PARSE.recordSent, "reversible");
export const recordReceived: typeof C.recordReceived = act("record_received", PARSE.recordReceived, "reversible");
export const readAction: typeof C.readAction = look("read_action", PARSE.readAction, {
  purpose: withDates(
    "Reads one action whole: whom it speaks to, what it asks, its laws, what it rests on and what that has to disclose, the statements of Civicsmith's that it carries, how it stands, the date that comes next and whether a litigation hold reaches it. `removed` names a document from which something was removed that was read of the event a date goes by, and the day: say so, and that the date is what is left. In `rests`, `removed` names one that a determination was worked out from, of when the act was, of whether a norm applied or of what was done: say so too. `holderRemoved` names one that said who held the office it speaks to: say so too.",
  ),
  args: whichAction,
});
export const actions: typeof C.actions = look("actions", PARSE.actions, {
  purpose: withDates(
    "Lists the team's actions, newest first, each with how it stands, whose move it is and the date that comes next. By an office it finds the open ones with that office.",
  ),
  args: record("Which actions.", {
    project: inProject,
    kind: or(said("The key of a kind of action, or null for any.")),
    state: or(word("How the action stands, or null for any.", ACTION_STATES)),
    move: or(word("Whose move it is, or null for any.", ["ours", "theirs", "nobody"])),
    to: or(said("The id of an office or an organization it speaks to, or null for any.")),
    restsOn: or(said("The id of something it rests on, or null for any.")),
    basisMoved: flag("Whether to list only those of which something they rest on has moved."),
    ...page,
  }),
});
export const actionsAtAGlance: typeof C.actionsAtAGlance = look("actions_at_a_glance", PARSE.actionsAtAGlance, {
  purpose:
    "Says how the team's open actions stand together: how many dates are running, by whose they are, how many actions wait for each side, and how many have a reply as the last thing that happened.",
  args: record("Of which project.", { project: inProject }),
});
export const actionHistory: typeof C.actionHistory = look("action_history", PARSE.actionHistory, {
  purpose: "Lists what was done to one action and to its dates, newest first: what, by whom, when and with what words.",
  args: record("Which action.", { action: said("The action's id."), ...page }),
});

export const beforeStarting: typeof C.beforeStarting = look("before_starting", PARSE.beforeStarting, {
  purpose:
    "Tells what starting an action would do, before anything is written: why it would be refused, each date that a rule of the place would give, how what it rests on stands, what each statement of Civicsmith's that it would carry gives, what would have to be disclosed, and the open actions with the same office. `removed` names a document from which something was removed that was read of the event a date goes by, and the day: say so, and that the date is what is left. In `rests`, `removed` names one that a determination was worked out from, of when the act was, of whether a norm applied or of what was done: say so too.",
  args: ACTION_ASKED,
});

export const askAboutAction: typeof C.askAboutAction = act("ask_about_action", PARSE.askAboutAction, "reversible");
export const proposeForAction: typeof C.proposeForAction = must(
  declareOp<ArgsOf<typeof C.proposeForAction>, "one", ProposalHeld, CodesOf<typeof C.proposeForAction>, ProposeNature>({
    ...base,
    name: "propose_for_action",
    classes: ["interface", "assistant"],
    nature: "propose",
    parse: PARSE.proposeForAction as unknown as Parses<CodesOf<typeof C.proposeForAction>>,
    model: {
      purpose:
        "Proposes something for one action: the laws that govern it, its risk, what a records request seeks, a date with its basis, or how a reply bears on each claim. It is held apart, and changes nothing until a member takes it up.",
      args: proposedShape(ACTION_PROPOSED),
    },
  }),
  "the op propose_for_action",
);
export const openActionProposals: typeof C.openActionProposals = look(
  "open_action_proposals",
  PARSE.openActionProposals,
  {
    purpose: "Lists what was proposed for the team's actions and that no member has decided on yet.",
    args: openProposalsShape,
  },
);
export const acceptForAction: typeof C.acceptForAction = act("accept_for_action", PARSE.acceptForAction, "reasoned");
export const setActionProposalAside: typeof C.setActionProposalAside = act(
  "set_action_proposal_aside",
  PARSE.setActionProposalAside,
  "reversible",
);
// canon:21ce86 — The rungs, in order: reversible, reasoned, terminal, attested, irreversible
export const expungeFromAction: typeof C.expungeFromAction = act(
  "expunge_from_action",
  PARSE.expungeFromAction,
  "terminal",
  { asksPassword: true },
);

/** Accepting one has the member vouch for nothing but what they state themself: the reason is always theirs. */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export const ACTION_WORK: typeof C.ACTION_WORK = must(
  declareWorkKind<{ readonly action: string; readonly about: C.ActionProposal["propose"] }, C.ActionProposal>(
    "action_work",
    proposeForAction,
    false,
  ),
  "the kind of work",
);

/** Where a machine's own words stand in what it proposes: a law's citation and what a date is of are what is proposed, and
 *  so are why a date comes before another and how its time is named there, which stand in no proposal without that; why,
 *  and a note on a claim, stand beside it. Every other text is an id or a key that is looked up, a day or a word of a closed list (`judged`). */
// canon:3c03sk — Proposal
export const ACTION_FREE_WORDS: typeof C.ACTION_FREE_WORDS = freeWordsOf<C.ActionProposal>({
  "laws.*.citation": "whole",
  says: "whole",
  "basis.why": "whole",
  why: "beside",
  "claims.*.note": "beside",
  "basis.anchor.at": null,
  "basis.anchor.at.precision": null,
  "basis.anchor.at.value": null,
  "basis.anchor.at.zone": null,
  "basis.anchor.event": null,
  "basis.basis": null,
  "basis.cites": null,
  "basis.date": null,
  "basis.date.precision": null,
  "basis.date.value": null,
  "basis.date.zone": null,
  "basis.lead.closures": "whole",
  "basis.lead.count": null,
  "basis.lead.units": "whole",
  "basis.office": null,
  "basis.office.venue": null,
  "basis.precedes": null,
  "basis.rule": null,
  "basis.said": null,
  "basis.statedBy": null,
  "claims.*.bearing": null,
  "claims.*.claim": null,
  "laws.*.law": null,
  "laws.*.level": null,
  "laws.*.norm": null,
  "seeks.*.of": null,
  "seeks.*.progression": null,
  "seeks.*.stage": null,
  action: null,
  entry: null,
  law: null,
  owedBy: null,
  propose: null,
  tier: null,
});
