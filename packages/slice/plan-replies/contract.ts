// The contract of `slice/plan-replies`: what is proposed for a plan, and what a reply sets going. A member asks for
// options for one plan, and does the work or hands it to the assistant by starting a run; or records a reply to an
// action, by which a run starts for each open plan it reaches, where the owner of the account that pays has switched
// that on. What comes back is held here apart, labeled the machine's where it is, until a member takes it up or sets it
// aside. Two reads over a plan stand here too, which keep nothing: its line of time, and what the profile sets beside
// its legal options.
//
// It decides nothing and changes nothing of a plan: an option comes to be by a member's act alone, and `slice/plans`,
// beneath, writes and keeps it. A proposal has no place for an outcome: whether a norm was followed Civicsmith states, in
// a determination. How a reply marks a plan, and which plans one reaches, is that package's too; what a run may cost,
// read and be paid by is `slice/assistant`'s. Nothing here is ever published. It lives in the meaning scope.
//
// Rule: who sees what is here. `planAt` of `slice/plans` alone says whether the call sees a plan and may act on it; to
// any other call all that is here of that plan answers as of none. A proposal is seen by whoever sees its plan and
// everything it names (`optionSeen`, and the owner of each thing in `from`); and where a published case alone lets the
// call in, only if `tellsOfSource` of `slice/project-stances`, asked of the proposal by its id, answers that it would
// tell of none. One of which the call may not see that is unknown to every act and left out of every list, which then says
// that something is withheld, and not how many. An AI's words are told besides only as the next rule says. What a reply
// came to is told to the member who recorded it, and of a plan while they see it.
//
// Rule: what is told of an AI's words. What an AI proposes for a plan is its own words (`OPTION_FREE_WORDS`), which may
// draw on all that its run had read. So a call that may not see all of that is told of no such proposal at all: it is in
// no list or run, unknown to every act, one that removes it too, and nothing says that something is withheld. Once a
// member took one up, the option is theirs, and is told with that it came from the assistant to whoever sees the plan
// (`slice/plans`). What was proposed is told with it to such a call where it was taken as proposed, its words expunged
// or not; and of one changed, where every word of the option itself was left as it was, with a text of nothing for why
// where that was changed. A word left as it was is a member's only to who sees all that they made of it names, and to nobody
// where they changed what it was reasoned from. Why another member set one aside reads `null` to it however it was taken up.
//
// Rule: how a proposal stands.
//
// | It is | Moved by | It comes to |
// |---|---|---|
// | held | `adoptOption`, the plan not closed | adopted, for good: from that commit `slice/plans` holds its text, beside the option |
// | held, though the plan closed | `setOptionProposalAside` | set aside, with who did it, when and why |
// | set aside | `adoptOption`, as of one held | adopted, for good; that it was set aside, by whom, when and why, stays kept |
//
// Rule: what a reply came to, for one plan. The rows of all the plans it reaches are written, each with the id of its
// request, before anything is asked, so that a stop is seen.
//
// | The row | It reads |
// |---|---|
// | no request was made, with why | `notAsked` |
// | `start` answered | `run`; or `refused`, with the request |
// | nothing was answered of it: it hadn't come to its turn, the request was being made, or a run started | `cutShort`, with the request |
//
// None is tried again. A run that began though the answer was lost is found by `runOfRequest` of `slice/assistant`.
//
// Rule: acts that meet. An act reads and judges, waiting for what must be waited for, and in the transaction that
// writes reads again, without waiting, all it judged by. So of two acts on one proposal the second is
// `proposal_unknown`, one on a plan closed meanwhile `plan_closed`, of two replies on one plan at one moment one starts
// a run and the other finds `run_going`, and nothing writes back words expunged meanwhile.
//
// Rule: what a refusal tells. What it concerns stands in its items by its id, and anything else as a fact
// (`RefusalFact` of `kernel/ops`); what a package beneath told of its own refusal is passed on whole. A thing hidden
// from the caller is refused as one not held, and nothing tells of it.

import type { AsData } from "@civicsmith/intake-file-safety";
import type { RestingReader } from "@civicsmith/intake-withholding";
import type { ArgumentsMalformed, CapabilityMissing, NotASession, PositionCode } from "@civicsmith/kernel-authority";
import type { Branded, Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { ItemHold, ItemKind } from "@civicsmith/kernel-notice";
import type {
  CallContext,
  DryRunMismatch,
  ForeignCode,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
  RunId,
  StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import type { DespiteHold } from "@civicsmith/kernel-passages";
import type {
  Actor,
  Clock,
  ExpungeGround,
  GroundIncomplete,
  HoldInPlace,
  HoldUnknown,
  MeaningScope,
  OwnerReadings,
  PackageDeclaration,
  PackageStore,
  Randomness,
} from "@civicsmith/kernel-store";
import type {
  Acceptance,
  FreeWords,
  ProposalHeld,
  ProposalSetAside,
  Proposed,
  SetAside,
  SettingAside,
  WorkHold,
  WorkKind,
  WorkProposalId,
  WorkRequestId,
} from "@civicsmith/kernel-work";
import type {
  ActionId,
  Actions,
  ActionUnknown,
  DemandKindUnlisted,
  EntryId,
  EntryUnknown,
  NothingThere,
  PositionMalformed,
  Reason,
  RegistrationRefused,
  SlotFilled,
  TextMalformed,
} from "@civicsmith/slice-action";
import type { ActionDates, ClockId, ProposalUnknown, ReplyFollower } from "@civicsmith/slice-action-dates";
import type { ActEstimate } from "@civicsmith/slice-ai-use";
import type { BreachEffects } from "@civicsmith/slice-breach-effects";
import type { Determinations } from "@civicsmith/slice-determinations";
import type { EscalationEnding, EscalationId, Escalations, PursuitChange, Stage } from "@civicsmith/slice-escalation";
import type { JurisdictionReader } from "@civicsmith/slice-guides";
import type { Inquiries } from "@civicsmith/slice-inquiry";
import type { RemovedUnderHoldSource } from "@civicsmith/slice-litigation-holds";
import type {
  OptionId,
  OptionProposal,
  OptionRefused,
  OptionShown,
  PhaseKey,
  PlanClosed,
  PlanId,
  Plans,
  PlansPage,
  PlanUnknown,
  ReasonMissing,
  ScenarioId,
} from "@civicsmith/slice-plans";
import type { DemandKindReader, ProjectStances } from "@civicsmith/slice-project-stances";
import type { QuestionReading } from "@civicsmith/slice-question-reading";
import type { AsJson } from "@civicsmith/substrate-entities";
import type { Norms } from "@civicsmith/substrate-norms";
import {
  adoptOption as adoptOptionImpl,
  askForOptions as askForOptionsImpl,
  beforeReply as beforeReplyImpl,
  expungeOptionProposal as expungeOptionProposalImpl,
  legalBeside as legalBesideImpl,
  optionProposals as optionProposalsImpl,
  PLAN_REPLIES_PACKAGE as PLAN_REPLIES_PACKAGEImpl,
  PLAN_REPLIES_READINGS as PLAN_REPLIES_READINGSImpl,
  PLAN_WORK as PLAN_WORKImpl,
  planTimeline as planTimelineImpl,
  proposeOption as proposeOptionImpl,
  setOptionProposalAside as setOptionProposalAsideImpl,
  startedByReply as startedByReplyImpl,
} from "./src/declare.ts";
import { proposalsExpungedUnderHold as proposalsExpungedUnderHoldImpl } from "./src/expunge.ts";
import {
  OPTION_FREE_WORDS as OPTION_FREE_WORDSImpl,
  optionWordsExpungedUnderHold as optionWordsExpungedUnderHoldImpl,
} from "./src/free-words.ts";
import { PLAN_REPLIES_ITEMS as PLAN_REPLIES_ITEMSImpl } from "./src/items.ts";
import { replyFollower as replyFollowerImpl } from "./src/replies.ts";
import { proposalsResting as proposalsRestingImpl } from "./src/resting.ts";
import { registerReplyRuns as registerReplyRunsImpl, startPlanReplies as startPlanRepliesImpl } from "./src/start.ts";

// ---- binding ----

/** What this package declares to the store and to ops: its name, the meaning scope, its tables and its dependencies.
 *  Proposals and what a reply came to never leave with a copy of either kind: one that was adopted leaves with its
 *  option (`slice/plans`). No table says who gave the team something, so none is a source's, and nothing is rebuilt
 *  once a copy is put back. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const PLAN_REPLIES_PACKAGE: PackageDeclaration<MeaningScope> = PLAN_REPLIES_PACKAGEImpl;
/** What its rows name, for an export. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const PLAN_REPLIES_READINGS: OwnerReadings = PLAN_REPLIES_READINGSImpl;
/** This package's handle, given by the composition root to the packages that fill its slot. */
export type PlanReplies = Branded<object, "PlanReplies">;
/** Answers the versions of the instructions a run was told, in turn, or `null` for no such run. The composition root
 *  gives `slice/assistant`'s `runInstructions`. It asks no caller: the answer is kept with what the run proposed,
 *  here while that is held and by `slice/plans` once it is adopted. */
// canon:mfsxfm — Action plan
export type InstructionsReader = (run: RunId) => readonly string[] | null;
/** What this package is given at startup: its store handle; its holds on ops, work, bound with `PLAN_WORK`, and
 *  items, bound with `PLAN_REPLIES_ITEMS`; the handles it reads by; the active profiles read as one; the reader
 *  above; what arms the scheduler for `slice/plans` (`arm`, by that package's own hold), called once an adoption has
 *  landed, as `adoptInto` asks; the kinds of lawful demand; the zone the team's days are read in, `null` while none is
 *  held; the clock and the randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type PlanRepliesStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly work: WorkHold;
  readonly items: ItemHold;
  readonly plans: Plans;
  readonly stances: ProjectStances;
  readonly actions: Actions;
  readonly dates: ActionDates;
  readonly escalations: Escalations;
  readonly profiles: JurisdictionReader;
  readonly determinations: Determinations;
  readonly effects: BreachEffects;
  readonly inquiries: Inquiries;
  readonly reading: QuestionReading;
  readonly norms: Norms;
  readonly instructions: InstructionsReader;
  readonly armPlans: () => Promise<unknown>;
  readonly demandKinds: DemandKindReader;
  readonly zone: () => string | null;
  readonly clock: Clock;
  readonly randomness: Randomness;
};
/** Takes what this package is given; registers its producer of items and what forgets an AI's words; provides every op
 *  below; and returns the handle, or refuses. Called once by the composition root, at startup, after `startPlans`. It registers nothing with the
 *  scheduler.
 *
 *  Every op that looks admits a member's session and the assistant. Every authored op admits the session of a member
 *  who may act on the plan, and nobody else. */
// canon:6yerxn — A member takes every act that commits the team
export const startPlanReplies: (
  start: PlanRepliesStart,
) => Outcome<
  PlanReplies,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startPlanRepliesImpl;
/** What a refusal of any act on a plan here begins with. */
type ActRefused =
  ArgumentsMalformed | NotASession | CapabilityMissing | PositionCode | TextMalformed | PlanUnknown | PlanClosed;

// ---- options proposed ----

/** The proposal rests on nothing named, on something that is not held or the call may not see, or on a plan that is no
 *  earlier one of the same project. */
export type SupportUnknown = "support_unknown";
/** The proposal rests on a declared lens, by its id; or on a question that is no matter of the plan and has nothing
 *  but hunches under it that the call may see, as its chain tells (`chainOf` of `slice/question-reading`); what it may
 *  not see changes nothing of the answer. Neither supports an option. A suspected matter is no hunch. */
// canon:tz8j21 — Bias is factored out of the action options, and a hunch is never shown as an option's support
// canon:0yfne9 — A premise not yet established is not bias: an option resting on a suspected matter is listed, shown as suspected
export type SupportIsHunch = "support_is_hunch";
/** The kind of work by which a member has options looked for, one plan at a time: the plan; and the reply whose recording
 *  asked for it, by its action and its entry, or `null`. Whoever does the work reads that reply first, whether or not
 *  the plan is marked yet, and it stays with the request, and so with the run that takes it. */
// canon:gnxwr1 — Only a joined member starts a planning run, for one plan at a time, and it never starts on its own
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
// canon:g9q390 — When a response arrives: a deterministic re-examination, with the assistant's proposals labeled
export const PLAN_WORK: WorkKind<
  { readonly plan: string; readonly reply: { readonly action: string; readonly entry: string } | null },
  OptionProposal
> = PLAN_WORKImpl;
/** Takes one plan, and asks for options: the request goes to the member, who may do it or hand it to the assistant by
 *  starting a run. It names no reply: the plan's marks name those that came. Beside this act, recording a reply alone
 *  starts one (`replyFollower`). Rung: reversible. */
// canon:gnxwr1 — Only a joined member starts a planning run, for one plan at a time, and it never starts on its own
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export const askForOptions: Op<
  { readonly plan: string },
  { readonly request: string },
  ActRefused | ForeignCode,
  "authored"
> = askForOptionsImpl;
/** The owner of the account that would pay has not switched on starting runs as a reply is recorded, as none is until
 *  they do. */
// canon:gnxwr1 — Only a joined member starts a planning run, for one plan at a time, and it never starts on its own
export type ReplyRunsOff = "reply_runs_off";
/** A run for options for the plan has begun, whoever started it and however, and has not ended. One that still waits for
 *  its member to accept what it would take has not begun. */
export type RunGoing = "run_going";
/** What an estimate says, as an op answers it. */
export type EstimateShown = AsJson<ActEstimate>;
/** What recording a reply would start: the plans, with what the runs would take, or why that can't be told; or why none
 *  would. */
export type BeforeReply =
  | { readonly plans: readonly PlanId[]; readonly takes: EstimateShown }
  | { readonly plans: readonly PlanId[]; readonly untold: ForeignCode }
  | { readonly plans: readonly []; readonly none: ReplyRunsOff | RunGoing | ForeignCode | null };
/** Takes an action the caller could record a reply to, and answers what doing so would start: the plans for which a
 *  run for options would be started, in turn, of those it would reach (`plansReached` of `slice/plans`) that are
 *  open and on which they could ask themselves, and what those runs are estimated to take on the account that would
 *  pay, or, where `takes` refuses, why that is `untold`, since the runs are started all the same; or, with no plan, why none would, for the first of them where the reasons differ, `null` where no plan is
 *  concerned or nothing starts such runs yet. The screen on which a reply is recorded shows it first. */
// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
// canon:gnxwr1 — Only a joined member starts a planning run, for one plan at a time, and it never starts on its own
// canon:33xz5s — Every act has four beats: choose, see what it will refuse, author the reason, get a receipt
export const beforeReply: Op<{ readonly action: string }, BeforeReply, ArgumentsMalformed | ActionUnknown, "look"> =
  beforeReplyImpl;
/** What recording a reply came to for one plan (rule: what a reply came to): the run it started; or that the run was
 *  refused, with why and the request that stays with the member; or why none was asked for; or that it was cut
 *  short, when it isn't known here whether the request reached the member or a run began. The request's id was drawn
 *  before it was made, so it is always told. */
// canon:33xz5s — Every act has four beats: choose, see what it will refuse, author the reason, get a receipt
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export type ReplyRun = { readonly plan: PlanId } & (
  | { readonly run: RunId }
  | { readonly request: WorkRequestId; readonly refused: ReplyRunsOff | RunGoing | ForeignCode }
  | { readonly notAsked: RunGoing | ForeignCode }
  | { readonly request: WorkRequestId; readonly cutShort: true }
);
/** Takes a reply the caller recorded, and answers what it came to for each plan it reached that they could ask
 *  options for, in turn: the receipt, which the screen shows as soon as the reply is recorded. It answers none where
 *  such runs are off, as `beforeReply` said, and to anybody but the member who recorded it, and leaves out a plan
 *  they see no more. What a run cost is read on the run. */
// canon:33xz5s — Every act has four beats: choose, see what it will refuse, author the reason, get a receipt
// canon:236385 — A member waiting on a provider that is down is told at once and offered the choices
// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
export const startedByReply: Op<
  { readonly entry: string },
  { readonly plans: readonly ReplyRun[] },
  ArgumentsMalformed | EntryUnknown,
  "look"
> = startedByReplyImpl;
/** Where an AI's own words stand in an option it proposes: all that the option says is the proposal, and why stands beside
 *  it. Every other text is looked up, or held to a closed list or a form. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export const OPTION_FREE_WORDS: FreeWords = OPTION_FREE_WORDSImpl;
/** Takes an option proposed for an open plan and holds it apart, labeled the machine's where the assistant sent it,
 *  with its run. The assistant may say nothing in `why`. It is no option until a member adopts it, and nothing here drafts
 *  a letter. Admitted to the session of a member who may act on the plan, and to the assistant. */
// canon:peqeqq — A suggestion is kept apart and labeled as the machine's, and becomes an option only when a member adopts it
// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
// canon:px4gjz — In a planning run the assistant drafts no letter
// canon:9m5wf6 — Civicsmith's outputs never take or propose a policy position or a position on a vote
export const proposeOption: Op<
  Proposed<OptionProposal>,
  ProposalHeld,
  ActRefused | OptionRefused | SupportUnknown | SupportIsHunch,
  "propose"
> = proposeOptionImpl;
/** A proposed option as a member reads it: the proposal, `null` once its words were expunged, here or with the option;
 *  the run it came from, `null` for a member's, with the versions of the instructions it was told, `null` where they
 *  could not be read; whether it is the machine's; what became of it, `null` while nobody has decided; and of one set
 *  aside, adopted since or not, `aside`, by whom, when and why, and once it was adopted `taken`, by whom and when. The
 *  reason is `null` too once the words were expunged, here or with the option, and to a call that isn't told it; and
 *  `why` may be a text of nothing (rule: what is told of an AI's words). The assistant is told neither act. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
// canon:ar4tyb — The machine's disclosure stays on a suggestion and the option adopted from it, never on the actions or filings that follow
export type OptionProposed = {
  readonly proposal: WorkProposalId;
  readonly states: OptionProposal | null;
  readonly run: RunId | null;
  readonly instructions: readonly string[] | null;
  readonly machine: boolean;
  readonly by: Actor;
  readonly at: Instant;
  readonly became: { readonly option: OptionId } | "set_aside" | null;
  readonly aside?: SetAside;
  readonly taken?: Omit<SetAside, "reason">;
};
/** Takes a plan and a run, or `null` for the latest of which the call sees something and for what members proposed,
 *  and answers every proposal of it, none cut off, in the order sent, which for a run is strongest first and is the
 *  only sign of strength. One that names something the call may not see is left out, and `withheld` says that one
 *  of the plan's is, whichever run is asked for; one that it isn't told of for an AI's words is left out with nothing
 *  said. With them, every run that proposed for the plan something the call is told of, the latest first, so
 *  that no earlier one's proposals are lost to view. */
// canon:yk45f5 — The planning run lists every option it proposes, with no cut-off
// canon:ne30sk — Relevance is published as an order, never as a score
export const optionProposals: Op<
  { readonly plan: string; readonly run: string | null },
  {
    readonly proposals: readonly OptionProposed[];
    readonly runs: readonly { readonly run: RunId; readonly at: Instant }[];
    readonly withheld: boolean;
  },
  ArgumentsMalformed | PlanUnknown,
  "look"
> = optionProposalsImpl;
/** The reasons that a proposal leaves to whoever takes it up, in their own words: why nobody is addressed yet, where what
 *  is taken up says `undetermined`; and for each of its dates, in turn, why that day matters, where it is one before an
 *  event (a dependency); `null` for any other. */
// canon:4kb8pd — No draft is ever placed in a field that states a member's reason for an act
export type ReasonsLeft = { readonly nobodyYet: Reason | null; readonly dates: readonly (Reason | null)[] };
/** Takes a proposal, set aside or not, how it is taken up and the reasons it leaves, and makes it an option of its
 *  plan, undecided, keeping where it came from and which of the three it was: as proposed, edited or in the member's
 *  own words. What is given in its place names the same plan, or the arguments are malformed. A reason that is left out
 *  is `reason_missing`, and one that nothing asks for `arguments_malformed`. Rung: reversible. */
// canon:peqeqq — A suggestion is kept apart and labeled as the machine's, and becomes an option only when a member adopts it
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:6yerxn — A member takes every act that commits the team
export const adoptOption: Op<
  Acceptance<OptionProposal> & { readonly reasons: ReasonsLeft },
  { readonly option: OptionShown },
  ActRefused | ProposalUnknown | ReasonMissing | OptionRefused,
  "authored"
> = adoptOptionImpl;
/** Takes a proposal and why, or `null`, and sets it aside: it is no option, and stays apart with who set it
 *  aside, when and why, until a member adopts it. Rung: reversible, by `adoptOption`. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const setOptionProposalAside: Op<
  SettingAside,
  ProposalSetAside,
  ArgumentsMalformed | NotASession | CapabilityMissing | PositionCode | ProposalUnknown,
  "authored"
> = setOptionProposalAsideImpl;

// ---- read over a plan ----

/** What the active profiles hold of where a legal step is brought and who may help with one: the venues of their kinds
 *  of action, each with how it takes filings, or why the profile can't know which it is, in its words; the levels of
 *  the bodies it is for (`Profile` of `found/jurisdictions`), `null` where that isn't told; what the profile cites for
 *  it, `null` for nothing; and its basis, when and where it was read; and the legal organizations, with what each takes
 *  on, whether it defends, `null` where the profile doesn't say, and its basis. A venue on which the profiles disagree
 *  is left out. They are facts, in the profile's order, and recommend nobody. */
// canon:mfsxfm — Action plan
// canon:3c0nw4 — An action's kinds, venues, templates, offices, deadlines, holidays and legal stages come from a jurisdiction profile
export type LegalBeside = {
  readonly venues: readonly ({
    readonly kind: string;
    readonly bodies: readonly string[] | null;
    readonly citation: string | null;
    readonly basis: string;
  } & ({ readonly name: string; readonly how: string } | { readonly undetermined: string }))[];
  readonly organizations: readonly {
    readonly name: string;
    readonly evaluates: readonly string[];
    readonly defends: boolean | null;
    readonly contacts: readonly { readonly how: string; readonly value: string }[];
    readonly basis: string;
  }[];
};
/** Takes a plan, and answers what the active profiles set beside its legal options, or `null` where it has none that
 *  the call may see. */
// canon:mfsxfm — Action plan
export const legalBeside: Op<
  { readonly plan: string },
  { readonly legal: LegalBeside | null },
  ArgumentsMalformed | PlanUnknown,
  "look"
> = legalBesideImpl;
/** One item of a plan's one line of time: what was done under it, a sending, a reply, silence recorded, or a move of
 *  an action or an escalation, one that suspends it, stops it or takes it up again among them, with which ending where
 *  that was one, `null` too where which it was is withheld; or a day ahead, a date under an action, of the other side or the team's own, a phase's start, a
 *  checkpoint, a review, or a stage that `slice/escalation` proposes to the call, whose day is the one since when it
 *  could be. An entry taken back is none, nor is a date taken back, waived or no longer owed, nor a day of a scenario
 *  set aside, or of a phase that can't start any more as things stand. `ahead` says that it is still to come or still waited for, its day passed or not. `when` is a day, of what
 *  was recorded the team's own, and `null` where the day can't be told. */
// canon:e49y3a — Managing the work as it goes: one timeline, a decision log, reviews, preparation items and "where it stands"
export type PlanMoment = {
  readonly when: string | null;
  readonly ahead: boolean;
  readonly is:
    | { readonly entry: EntryId; readonly action: ActionId }
    | { readonly clock: ClockId; readonly action: ActionId }
    | { readonly action: ActionId; readonly did: "started" | "ended" | "reopened" }
    | {
        readonly escalation: EscalationId;
        readonly stage: Stage;
        readonly did: "opened" | "advanced" | PursuitChange | "ended" | "proposed";
        readonly ending: EscalationEnding | null;
      }
    | { readonly scenario: ScenarioId; readonly phase: PhaseKey; readonly at: "start" | "checkpoint" }
    | { readonly review: true };
};
/** Takes a plan, whether only what is ahead, a position (or `null`) and a limit, and answers its line of time: the
 *  days ahead soonest first, or everything oldest first, and whether anything of the plan is withheld (`planWhole`
 *  of `slice/plans`, by which all of it is read). The history of an action or an escalation that could not be read
 *  refuses nothing: `unread` says so. */
// canon:e49y3a — Managing the work as it goes: one timeline, a decision log, reviews, preparation items and "where it stands"
export const planTimeline: Op<
  {
    readonly plan: string;
    readonly ahead: boolean;
    readonly after: string | null;
    readonly limit: number;
  },
  PlansPage<PlanMoment> & { readonly unread: boolean; readonly withheld: boolean },
  ArgumentsMalformed | PlanUnknown | PositionMalformed,
  "look"
> = planTimelineImpl;

// ---- removing what may not be held ----

/** Takes 1 to 200 proposals held, or set aside at any time, the ground and why, and removes for good what each states,
 *  why, and why it was set aside, leaving a tombstone. That one was proposed, by whom and when, stays, and so do the
 *  ids of what it named, so that whom it was withheld from is told no more of it. One that was adopted has no words
 *  here but why it had been set aside before, which goes so; the others go by `expungeFromPlan` of `slice/plans`, with
 *  the option. What the member isn't told, a reason too, is `nothing_there`. A litigation hold is asked of the
 *  proposal's plan, and for an AI's proposal of any in the team too, since its words may rest on anything. What it does
 *  to the confidential ground `slice/litigation-holds` says ("what is covered, and what is locked"); the other three go
 *  on, with what was answered recorded and told (`optionWordsExpungedUnderHold`). Every hold is asked before anything
 *  goes, and what
 *  is gone already is passed over, so the act is repeated after an interruption. A
 *  reason that begins with a web address can't be cut later, and is `text_malformed`. It asks for the member's
 *  password. Rung: terminal, and never undone. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const expungeOptionProposal: Op<
  {
    readonly proposals: readonly string[];
    readonly ground: AsData<ExpungeGround>;
    readonly reason: string;
  },
  { readonly expunged: true },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | PositionCode
  | TextMalformed
  | NothingThere
  | GroundIncomplete
  | DemandKindUnlisted
  | HoldInPlace
  | HoldUnknown,
  "authored"
> = expungeOptionProposalImpl;

// ---- what members are told ----

/** What an item after a reply says: that the plan was marked. */
export type PlanMarkedCode = "marked_after_reply";
/** The kinds of item this package puts before members, for the composition root to bind to the catalog.
 *
 *  A Status, once for each reply that marked an open plan, to all who see both (`repliesThatMarked` of
 *  `slice/plans`). It offers the plan's page (`readActionPlan`) and, where no run for options was started as the
 *  reply was recorded, `askForOptions`. */
// canon:g9q390 — When a response arrives: a deterministic re-examination, with the assistant's proposals labeled
// canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
export const PLAN_REPLIES_ITEMS: readonly [ItemKind<PlanMarkedCode>] = PLAN_REPLIES_ITEMSImpl;

// ---- slots of others ----

/** What starts a run for options as a reply is recorded, which `slice/assistant` offers. All are asked in the call of
 *  the member who records it, and all but `stands` with the project of the action replied to, or `null`: the account
 *  that pays is that project's own, or the member's where it has none, whatever project the plan is of.
 *
 *  `on` answers whether the owner of that account has switched such runs on, and is asked before anything else.
 *  `stands` answers `ready`, or why no run may be opened for a plan: one is going; or, by a code of the assistant's
 *  own, its material is kept from AI, by the team, by the plan's own project or for what the plan is about. A limit
 *  reached or a provider that is down is no such reason: `start` refuses for those. `takes` answers what the runs
 *  for some plans are estimated to take, in all. `start` opens the run of one request, given with what it asks
 *  (`PLAN_WORK`), since no one else can say what a request holds, and waits for no agreement to the estimate: the
 *  account's owner gave theirs by switching it on. It holds to the account's limits, to the AI settings of the team,
 *  of the project replied to and of the plan's own, and to every keep-away that binds what the run would read,
 *  whichever account pays; and it judges again what `on` and `stands` answered, so that two replies at one moment
 *  open one run. What an account's owners see of such a run names no plan and no project that they may not see. */
// canon:gnxwr1 — Only a joined member starts a planning run, for one plan at a time, and it never starts on its own
// canon:g9q390 — When a response arrives: a deterministic re-examination, with the assistant's proposals labeled
// canon:50n2r8 — Keep-away binds every account
// canon:hjk254 — The assistant never reads material under a keep-away limit
// canon:m3nb22 — A count is a disclosure
export type ReplyRuns = {
  readonly on: (ctx: CallContext, project: Id<string> | null) => Promise<boolean>;
  readonly stands: (ctx: CallContext, plan: PlanId) => Promise<"ready" | RunGoing | ForeignCode>;
  readonly takes: (
    ctx: CallContext,
    project: Id<string> | null,
    plans: readonly PlanId[],
  ) => Promise<Outcome<ActEstimate, ForeignCode>>;
  readonly start: (
    ctx: CallContext,
    project: Id<string> | null,
    request: {
      readonly id: WorkRequestId;
      readonly ask: { readonly plan: string; readonly reply: { readonly action: string; readonly entry: string } };
    },
  ) => Promise<Outcome<RunId, ReplyRunsOff | RunGoing | ForeignCode>>;
};
/** Takes the handle and what starts such runs, and registers it; there is one. Until it is, recording a reply starts
 *  none. */
export const registerReplyRuns: (replies: PlanReplies, runs: ReplyRuns) => Outcome<true, SlotFilled> =
  registerReplyRunsImpl;
/** Takes the handle, and returns what `slice/action-dates` calls within a member's act of recording a reply
 *  (`registerReplyFollower`). Where the owner of the account that would pay has not switched it on (`ReplyRuns.on`),
 *  it does nothing, and no request is made. Where they have, it takes each open plan the reply reaches
 *  (`plansReached` of `slice/plans`, in its order) for which the member could themselves ask (`askForOptions`), a
 *  paused one being passed over; and for each that `stands` finds `ready` it asks for options, naming the reply
 *  (`PLAN_WORK`), and has one run started. For any other it asks nothing: where a run is going, no second is paid
 *  for, and the reply marks the plan as any does. What a run proposes is held apart as any proposal is, and changes
 *  nothing of the plan. Where `start` refuses, the reply is recorded all the same, the request stays with the member
 *  as one they asked, and no run is started for it later by itself. What it came to for each plan is kept for
 *  `startedByReply`. */
// canon:gnxwr1 — Only a joined member starts a planning run, for one plan at a time, and it never starts on its own
// canon:g9q390 — When a response arrives: a deterministic re-examination, with the assistant's proposals labeled
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
// canon:mqv3vn — What the team chose changes only by a member's act
export const replyFollower: (replies: PlanReplies) => ReplyFollower = replyFollowerImpl;
/** Takes the handle, and returns the reader `intake/withholding` asks what rests on documents about to be limited to
 *  some projects (`registerRestingReader`): the plans seen by somebody outside those projects for which a proposal,
 *  held or set aside, has a date that cites one of the documents. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const proposalsResting: (replies: PlanReplies) => RestingReader = proposalsRestingImpl;
/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns the expungings of members'
 *  own proposals that went on under a hold, `over` being the plan, for `slice/litigation-holds`
 *  (`registerRemovedUnderHold`). Internal: it applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const proposalsExpungedUnderHold: (
  replies: PlanReplies,
  after: string | null,
  limit: number,
) => ReturnType<RemovedUnderHoldSource> = proposalsExpungedUnderHoldImpl;
/** The same of an AI's words, `over` being nothing: that went by name, or since something that their run had read was
 *  expunged. One for each proposal. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const optionWordsExpungedUnderHold: (
  replies: PlanReplies,
  after: number | null,
  limit: number,
) => { readonly expunged: readonly DespiteHold<number>[]; readonly next: number | null } =
  optionWordsExpungedUnderHoldImpl;
