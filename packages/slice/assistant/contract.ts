// The contract of `slice/assistant`: the assistant as the rest of Civicsmith meets it. A member asks it to find, read,
// answer, check or draft; each time it does, a run is opened, bounded, recorded and closed here. Every call of an AI
// passes this package, a conversation's too, whoever asked for it, but for those by which an AI is itself tested. It is
// judged here first: what is kept from AI, whose run it is, which account pays, who receives what is sent, what it may
// cost, and whether its AI has passed for the part.
//
// It never says that a rule was followed or broken, nor how a question of a norm's list reads: the evidence decides the
// one, from passages that members lay before the other, and Civicsmith states it (`slice/norm-answers`). It finds such
// passages and proposes them. A determination that bears on what was asked it names by its id alone, so that whoever
// shows the answer shows Civicsmith's own statement there.
//
// It never accepts, concludes or captures. What a run would add to the record it proposes at the op of the package
// that keeps such things, which holds it apart until a member acts, and alone says what became of it. What a run may
// be asked, and what each kind of it may use, is `slice/run-kinds`'; whether what an AI says may be shown is
// `slice/answer-check`'s to judge; a run's searches, the pages it reads and which addresses it was shown are
// `slice/run-web`'s. Which AIs are offered is `slice/ai-catalog`'s, and which account pays `slice/ai-use`'s; asking
// an AI, step by step, is `fleet/agent`'s; where a run looked is `slice/looks`'; a run's credential is
// `kernel/credentials`'. No provider and no engine is named here.
//
// It lives in the head, beside the account and the credential it works by. What was said is not kept: a member's device
// keeps the conversation. A copy in the team's account can be demanded of its host without the team knowing; on a
// member's device a demand reaches the member. So what a run was asked, found and answered is held here only while the
// run needs it.
//
// **In whose call an account's sign-in is opened.** An account may present a member's own sign-in in a provider's
// program, and what opens that is kept sealed to the member. For a run it is opened in the run's own call: the context
// that the bearer of the run's credential makes, a credential minted for the member in a call of theirs. That holds
// whether or not they are present, so a member's own subscription does the unattended work they switched on, where its
// provider's terms don't rule that out. For a translation it is the member's session; for a page to transcribe, or a
// look (`limitedLooker`), the scheduler's call, in which this package answers for whose work it is. Never the context
// of a member who is away: that only reads, opens no secret, and is what a standing question's search is made under.
//
// Rule: whose a run is. It is its member's own, whose credential opened it; one of the team's has no member. A
// teammate sees it where its kind is shared (`runKind` of `slice/run-kinds`), it is not over the record alone, and
// they see now what it is over. To anybody else it is `run_absent`, as one that never was. Whatever names a run
// asks this before anything else.
//
// Rule: what a call may see of a run. What each use of a tool read, and each proposal names, is kept beside it as
// `WordsOf` of `slice/run-kinds`, and is judged by the call's own sight as it is then, at every showing and in every
// count: each document and each thing of the record must be `seen`, as `thingsSeen` of `slice/project-stances`
// answers; and of each piece of a project's own work `gate` there must let the call read the project, and, where it
// does as `opened`, `tellsOfSource` must not say that it tells of a source. One that names nothing, as a look that
// found nothing, is seen where the call may read what the run is over, and of a project not as `opened`. Where any is
// not seen, how many looks, pages and proposals there were is told of those seen alone, and a run that one of these
// three bounds ended says `bound` with none named.
//
// What a run was told of another run it has read as well: with each turn of a conversation given back, all that the
// run had read which said it; with a package's request, what it names; and with each look that tells what another
// run proposed (`proposalsTold` of `kernel/work`), all that this one had read by then. So a proposal rests on
// whatever its run had read by the time it went out, however it came by that. Who may see all of it `runReads`
// answers, for whoever keeps the proposal. A proposal by an op whose words are the proposal itself (`free` of
// `ToolGiven`) is counted to those alone who may.
//
// Rule: what its member may no longer see. A run over a project ends as its member leaves the project, and they drive
// it no further: an act that finds it open ends it so, and is refused `run_closed`. It stays theirs to read, take,
// judge and expunge, and goes when it would have gone. Where they may not see all it read, by the rule before, the
// answer is what `resultWithout` of `slice/answer-check` leaves of it, which says that something was left out, and
// why; what was understood, and the words of a search, are `null` unless `wordsWithout` lets them stand; and the
// run's bar reads `withheld`.
//
// Rule: how a run stands. One function moves it, in one transaction with all that is written of the move.
//
// | From | By | To |
// |---|---|---|
// | nothing | `startRun`, `replyRuns`, exploring | opening: its row first, then its credential, its run, the step it does; till then nobody is shown it; one cut short is ended, its credential revoked |
// | nothing | handed over (`assistantRoute`); `allow` of `standingReading` | opening, likewise |
// | opening | all of it stands | working, in its first stretch; one handed over, waiting, for `estimate`; one that reads for a standing question, between readings |
// | working | a step done | working, as `nextStep` of `fleet/agent` says; in a new stretch where its bearer has under half its hour left |
// | working | what it needs isn't there | waiting: its stretch, bearer and room are ended |
// | waiting | what it waited for | working: whether it may go on, and who pays, judged anew, and the step begun again |
// | working | its bearer's hour over in the middle of a step | working, in a new stretch, the step begun again from what it found; it is no silence, and the run's bounds alone end it |
// | working | what its AI was given may be read no more, or its account serves it no longer | working, in a new stretch, the step begun again |
// | working | what is left of its step's room doesn't bear the next call | working, likewise, the account chosen anew by what that call sends; where that was done and the account bears it, the run has too little left itself, and ends for its bound of tokens |
// | working | silence | working, in a new stretch, from what it found; the fourth time running, ended `no_sign_of_life` |
// | working | a bound spent, or the end of its table | ended: what stands is checked and shown, and nothing more is proposed |
// | not ended | `stopRun`, or its expunging | ended `stopped`: no answer of its AI's is taken from here |
// | not ended | its credential over, or its member gone | ended `credential_ended` |
// | not ended | its member no more in its project, its question out of its sight, it is kept from AI, or this copy has no worker | ended `refused`, by that code |
// | between readings | news | working, for a reading with an answer, a cost and bounds of its own |
// | working, for a reading | its end, however it came | between readings |
//
// Nothing leads out of `ended`. With an end are written what the web had of it (`endRunWeb`), the item, and what is
// still to be told; then, each repeated until it is answered: the worker drops it; a proposal still being sent is
// looked for (rule: proposing); the run is closed and its bearer and room ended, openings of sign-ins are closed, its
// looks are summed up with the bound that stopped it, and its step and its standing question are told. Where the
// credential is over nobody can look for a proposal or close the run, which then can do nothing. Minutes count from a
// stretch's beginning to its end, and no wait counts. In a team's copy put back a run that had not ended reads as
// ended, `credential_ended`.
//
// Rule: silence. The worker is silent once it has asked nothing for ten minutes and no call is under way, while its
// bearer's hour lasts. A call is under way from the leave given for it until it is told of, for 25 minutes at most:
// the longest a call may last by `CALL_MINUTES` of `fleet/agent`, as long for the statement before it, and five more.
//
// Rule: what a refusal to choose an account becomes.
//
// | Code | The run |
// |---|---|
// | `provider_down`, `pick_not_open` | waits, `provider_down` with the others anew; with nobody there, `paused` |
// | `payer_not_agreed`, `recipient_not_told` | waits, `payer` or `recipient` |
// | `limit_reached`, `free_amount_used` | waits `until` that ends, at its provider's own limit and the free amount, where it is told when; else, as at an owner's limit or a member's budget, it ends, a reading for a standing question too |
// | `room_taken`, `keep_away_unreadable` | waits `until` nobody knows when, and asks again each minute |
// | `unattended_ruled_out` | waits for its `member`; for a standing question, and one that explores, it is refused |
// | `arguments_malformed` | is a fault of this package's own: it throws, and nobody is told of a refusal |
// | any other | ends, `refused` by it |
//
// One of the team's has no member to wait for, so where a member would have to answer it ends, `refused` by the code.
//
// Rule: what counts to a bound. A call counts from its leave, with the bytes it sends and the most tokens and
// searches it may take; once it is told of, each figure that was metered takes the place of what was held for it, and
// where one is not stated what was held goes on counting, or a provider that states none would never spend the bound;
// told of again only what was left unsaid counts. One that nobody tells of within an hour counts as made, with what
// was held for it, and its cost is not known. Its account is told of each call, first, so that one it would not take is
// told again; of one that nobody tells of, that what it took isn't known. While one may be under way its step's room is
// kept, whatever became of the run. A use of a tool counts before it goes to the door, one at a time, by
// the worker's id for it, and the gate judges the bound without it. It is given back where a parser or the gate
// refused it, its holder had the proposal, or the address was asked for before; not where the web refused or failed.
// One answer's pages may pass their bound.
//
// Rule: proposing. Before a proposal goes out it is written as being sent, and the run is asked once more whether it
// goes on, so that none goes out after it ended. One that a stop left so is looked for among its owner's open ones
// (`ToolGiven` of `slice/run-kinds`), and the same content of this run is taken for it; one not found was never held,
// and is sent again. After an end it is looked for before the run is closed, and one not found is given up. Where it
// can't be looked for any more, its credential over or its words expunged, or can't be told from another run's, it is told
// as sent and not known to be held (`RunMade`).
//
// The project that a proposal names is the run's own, put in by code and never taken from the AI (`ofProject` of
// `ToolGiven`): none for a run over none, so that nothing drawn from a project's own work is held for the whole team.
// An op that asks for a project where the run has none refuses, and the proposal is held back.
//
// Rule: words that accuse. Any of an AI's words may come into a text that leaves the team. So each text of its own
// here, in whatever it gives, is looked through as a member's is (`AssistantStart.accuses`), and one that says of somebody that they broke or
// followed a rule is withheld as `verdict_given`. What a document read in this run says is quoted as its words.
// What stands behind "whether" says neither.
//
// Rule: what is held of a run's words. They stand in one table, by the answer they led to, and in no other row, item,
// log, error, position or id.
//
// | What | Goes |
// |---|---|
// | what was asked, understood, read, found and answered | once its member's device has it (`answerTaken`), a litigation hold or none; else a day after the run ended, or after the reading, or at once where it was cut short as it opened, unless a hold covers the project it is over or that can't be asked; or as its member expunges it |
// | a standing question's own words | as its run closes |
// | the web's | by `slice/run-web`, asked in the same transaction |
// | those of a document expunged, and what quotes it | answered to nobody from that moment, and then removed |
// | those read in a letter that the team sent before a passage was taken out of it (`removePassage` of `intake/withholding`), and what quotes them | likewise, though the letter stays: answered to nobody and given to no AI from that moment, and then removed. How many looks and pages there were is still told, and what was read in the letter since stays |
//
// Rule: acts that meet. Whatever writes after it waited reads the run, its stretch and its step again in its
// transaction. What a stretch that is over still sends is counted and dropped, but for a proposal that went out. A step
// given in twice is answered twice alike, and done once. Of two answers to one wait, or two presses of one `shown`, one
// goes on.
//
// Rule: what a refusal tells. What was wrong goes as a fact (`RefusalFact` of `kernel/ops`): which bound and its most,
// which text and its size, what of `shown` is another now. What a package beneath told of its own refusal is passed on
// whole. Nothing tells of a thing hidden from the caller.

import type { Agent, Bound, Bounds, Desk, StepName } from "@civicsmith/fleet-agent";
import type { AiPart, Figure } from "@civicsmith/found-ai-gate";
import type { ContactFinder } from "@civicsmith/found-jurisdictions";
import type { Transcriber } from "@civicsmith/intake-acquisition";
import type { Capturing } from "@civicsmith/intake-capture";
import type { MandateReader, SourcePlace } from "@civicsmith/intake-fetch";
import type { AsData } from "@civicsmith/intake-file-safety";
import type { Gathering, RunReader } from "@civicsmith/intake-gathering";
import type { MemberSignIns } from "@civicsmith/intake-member-sign-ins";
import type { TextKeeping, UnitNumber } from "@civicsmith/intake-text";
import type { WithholdingActs } from "@civicsmith/intake-withholding";
import type {
  ActiveMemberReader,
  ActiveProjectReader,
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  DemandKindReader,
  DemandKindUnlisted,
  HiddenReader,
  JoinedReader,
  MaterialForAi,
  NotASession,
  PositionReader,
  ProjectId,
  ProjectReader,
} from "@civicsmith/kernel-authority";
import type {
  AiCredentialId,
  ContextAbsent,
  ExploringFor,
  ExploringRuns,
  NotJoinedParticipant,
  QuestionsUnready,
  RunAbsent,
  RunBearers,
  RunClosed,
  SealKeyMissing,
  SecretUnreadable,
  SessionReader,
} from "@civicsmith/kernel-credentials";
import type { Branded, Id, IdKind, Instant, JsonValue, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { AnyOp, ItemHold, ItemKind } from "@civicsmith/kernel-notice";
import type {
  AssistantGate,
  CallContext,
  DoorRequest,
  DryRunMismatch,
  ForeignCode,
  Op,
  OpName,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
  RunId,
  StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import type { ActReader } from "@civicsmith/kernel-provenance";
import type { RecordHold } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  Clock,
  ExpungeGround,
  GroundIncomplete,
  HeadScope,
  HoldInPlace,
  HoldUnknown,
  OwnerReadings,
  PackageDeclaration,
  PackageName,
  PackageStore,
  Randomness,
} from "@civicsmith/kernel-store";
import type {
  DraftId,
  Route,
  RunReads,
  SetAside,
  WorkRequest,
  WorkRequestId,
  wordsForgetters,
} from "@civicsmith/kernel-work";
import type {
  AccountAbsent,
  AccountCode,
  AccountLine,
  AccountOwner,
  AiAccountId,
  SuggestionsReader,
} from "@civicsmith/slice-ai-accounts";
import type { AiId, Estimate, Recipient, UseTotals } from "@civicsmith/slice-ai-catalog";
import type {
  AccountsForWork,
  ActEstimate,
  ChooseCode,
  ChooseDetail,
  Chosen,
  ProviderTrouble,
} from "@civicsmith/slice-ai-use";
import type { AccusingFinder, RunResult } from "@civicsmith/slice-answer-check";
import type { Bar } from "@civicsmith/slice-basis";
import type {
  Bias,
  LensStamp,
  RemadeElsewhere,
  RemadeUnknown,
  RemakeOutcome,
  RemakesItself,
  WorkOrder,
  WorkProductSource,
} from "@civicsmith/slice-bias";
import type { MeasuredReader } from "@civicsmith/slice-contradiction-acts";
import type { Guides } from "@civicsmith/slice-guides";
import type { Inquiries, QuestionId } from "@civicsmith/slice-inquiry";
import type { RemovedUnderHoldSource } from "@civicsmith/slice-litigation-holds";
import type { Look, Looks, LooksPage, PositionMalformed } from "@civicsmith/slice-looks";
import type { ReplyRuns } from "@civicsmith/slice-plan-replies";
import type { ProjectStances } from "@civicsmith/slice-project-stances";
import type { Projects } from "@civicsmith/slice-projects";
import type { Translator } from "@civicsmith/slice-renditions";
import type {
  AskedFor,
  DraftField,
  ProposedAs,
  RunOver,
  ToolGiven,
  ToolUse,
  WorkTaken,
} from "@civicsmith/slice-run-kinds";
import type { AddressTried, RunWeb, WebSearched } from "@civicsmith/slice-run-web";
import type { StandingNewsId, StandingReader } from "@civicsmith/slice-standing";
import type { Steps, StepUnderWay } from "@civicsmith/slice-steps";
import type { FalseAlarmReader } from "@civicsmith/slice-understanding";
import {
  answersJudged as answersJudgedImpl,
  answerTaken as answerTakenImpl,
  judgeAnswer as judgeAnswerImpl,
} from "./src/answers.ts";
import {
  attendRun as attendRunImpl,
  directRunLogin as directRunLoginImpl,
  openRunLogin as openRunLoginImpl,
} from "./src/attending.ts";
import { runReads as runReadsImpl } from "./src/carried.ts";
import {
  proposedAndCited as proposedAndCitedImpl,
  registerProposalsCited as registerProposalsCitedImpl,
} from "./src/cited.ts";
import {
  ASSISTANT_LIMITS as ASSISTANT_LIMITSImpl,
  ASSISTANT_PACKAGE as ASSISTANT_PACKAGEImpl,
  ATTENDED_MINUTES as ATTENDED_MINUTESImpl,
  FIND_ID as FIND_IDImpl,
} from "./src/declare.ts";
import { assistantDesk as assistantDeskImpl } from "./src/desk.ts";
import { ASSISTANT_READINGS as ASSISTANT_READINGSImpl } from "./src/exported.ts";
import {
  assistantExpungedUnderHold as assistantExpungedUnderHoldImpl,
  draftMade as draftMadeImpl,
  expungeFromAssistant as expungeFromAssistantImpl,
} from "./src/expunging.ts";
import {
  findsAgainst as findsAgainstImpl,
  finds as findsImpl,
  proposalsRead as proposalsReadImpl,
  setFindAside as setFindAsideImpl,
} from "./src/finds.ts";
import { assistantGate as assistantGateImpl } from "./src/gate.ts";
import {
  assistantRoute as assistantRouteImpl,
  replyRuns as replyRunsImpl,
  requestJudge as requestJudgeImpl,
  runOfRequest as runOfRequestImpl,
} from "./src/handed.ts";
import { ASSISTANT_ITEMS as ASSISTANT_ITEMSImpl } from "./src/items.ts";
import { limitedLooker as limitedLookerImpl } from "./src/looking.ts";
import { runMandate as runMandateImpl } from "./src/mandate.ts";
import {
  testConnection as testConnectionImpl,
  transcriber as transcriberImpl,
  translator as translatorImpl,
} from "./src/once.ts";
import {
  readRun as readRunImpl,
  runLog as runLogImpl,
  runProgress as runProgressImpl,
  runs as runsImpl,
} from "./src/progress.ts";
import { quoteRun as quoteRunImpl } from "./src/quote.ts";
import { runSeen as runSeenImpl } from "./src/seen.ts";
import {
  measuredAtJudging as measuredAtJudgingImpl,
  measuredFalseAlarms as measuredFalseAlarmsImpl,
  runInstructions as runInstructionsImpl,
  runMember as runMemberImpl,
  runsUnderLens as runsUnderLensImpl,
} from "./src/slots.ts";
import { standingReading as standingReadingImpl } from "./src/standing.ts";
import { startAssistant as startAssistantImpl } from "./src/start.ts";
import { startRun as startRunImpl } from "./src/starting.ts";
import { answerRunWait as answerRunWaitImpl, stopRun as stopRunImpl } from "./src/waiting.ts";

// ---- binding ----

/** What this package declares to the store and to ops: its name, the head, its tables and its dependencies. Every row
 *  of a run over a project carries that project. A run's conditions, its bounds and its end, that a draft was made and
 *  for what field, and the finds leave with a team's copy of either kind, and so do the ids of what each run read, by
 *  which it is judged who may see what it proposed; what was asked, read or answered, verdicts,
 *  waits, stretches, positions and what is still to be told never do. No table says who gave the team something, so
 *  none is a source's, and nothing is rebuilt once a copy is put back. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const ASSISTANT_PACKAGE: PackageDeclaration<HeadScope> = ASSISTANT_PACKAGEImpl;
/** What its rows name, for an export. A verdict on an answer stays behind, since it would tell whoever reads the export
 *  who judged which run of their own. */
// canon:7z23py — Transcripts are internal notes, never in the record
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const ASSISTANT_READINGS: OwnerReadings = ASSISTANT_READINGSImpl;

/** A find's id kind: prefix `AFIND`, opaque. */
// canon:dcw5xt — An id carries no count and is never issued again
export const FIND_ID: IdKind<"AFIND"> = FIND_IDImpl;
/** A find's id. */
export type FindId = Id<"AFIND">;

/** The handle, given by the composition root to whoever registers what this package fills. */
export type Assistant = Branded<object, "Assistant">;

// ---- what the composition root gives ----

/** The door, as the composition root hands it on: `kernel/ops`' `serve`, which admits a credential, asks the gate and
 *  runs the op. */
export type Door = (
  request: Pick<DoorRequest, "op" | "args" | "credential">,
) => Promise<Outcome<JsonValue, ForeignCode, { readonly [part: string]: unknown }>>;

/** An account whose owner switched exploring on, as it stands to a question: for whom its runs are, the member themselves
 *  for a member's own, else the team, with the member who switched it on; the project whose it is, `null` for none; and
 *  the member whose own question it is, `null` for no one's. */
// canon:bg3m67 — Each account’s owner sets exploring on it to No, Ask every day or Yes
export type ExploringAccount = {
  readonly account: AiAccountId;
  readonly for: ExploringFor;
  readonly project: ProjectId | null;
  readonly asker: Actor | null;
};

/** What this package is given at startup. Beside its holds, that on the record (`record`) among them, the handles it reads by, the clock and the randomness: the
 *  door; the worker; `accountsForWork` of `slice/ai-use`; what issues a run's bearers, opens the runs that explore and
 *  tells whether a session is live; what work serves (`serves`); the ops an AI may use, the kinds of work it takes and
 *  the fields it may draft for; the kind of work that a recorded reply starts, `null` where none is given (`replies`);
 *  the acts it may offer a member (`offers`), none of them attested, beyond undoing, as an expunging is, or with an
 *  effect outside that can't be taken back, and none that begins a determination or lays, leaves out or says anything
 *  before a norm's question; the accounts that may explore a question (`explorers`); what finds a telephone number or a
 *  street (`contacts`), and words that say whether a rule was followed (`accuses`: `accusingWords` of
 *  `found/rule-questions`, by the team's place, or every place held where none is chosen); the kinds of lawful demand; and, of a thing that a package's request
 *  concerns, a plan among them, the project whose work it is, `null` for none, and every project that it or what it is
 *  about is limited to, or `null` for one the call may not see (`concerns`); and whether the package that asks for
 *  some work lets it be handed to the assistant now, in that member's call, for a run over the project named, or over
 *  none, which must see what the work is of (`mayHandOver`); and what each package gave to remove the words that an AI
 *  proposed to it (`wordsForgetters` of `kernel/work`), asked anew each time. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
// canon:c02xkd — A member's own words never say whether an office or an official followed a rule
export type AssistantStart = {
  readonly store: PackageStore;
  readonly record: RecordHold;
  readonly ops: PackageOps;
  readonly scheduler: SchedulerHold;
  readonly items: ItemHold;
  readonly door: Door;
  readonly agent: Agent;
  readonly accounts: AccountsForWork;
  readonly bearers: RunBearers;
  readonly exploring: ExploringRuns;
  readonly sessionLive: SessionReader;
  readonly materialForAi: MaterialForAi;
  readonly contribute: ContributeReader;
  readonly position: PositionReader;
  readonly owners: ProjectReader;
  readonly activeMember: ActiveMemberReader;
  readonly activeProject: ActiveProjectReader;
  readonly suggestions: SuggestionsReader;
  readonly serves: WorkOrder;
  readonly inquiries: Inquiries;
  readonly stances: ProjectStances;
  readonly projects: Projects;
  readonly steps: Steps;
  readonly bias: Bias;
  readonly looks: Looks;
  readonly guides: Guides;
  readonly web: RunWeb;
  readonly signIns: MemberSignIns;
  readonly capturing: Capturing;
  readonly gathering: Gathering;
  readonly withholding: WithholdingActs;
  readonly tools: readonly ToolGiven[];
  readonly takes: readonly WorkTaken[];
  readonly replies: WorkTaken["kind"] | null;
  readonly drafts: readonly DraftField[];
  readonly offers: readonly AnyOp[];
  readonly explorers: (question: Id<string>) => readonly ExploringAccount[];
  readonly contacts: ContactFinder;
  readonly accuses: AccusingFinder;
  readonly demandKinds: DemandKindReader;
  readonly concerns: (
    ctx: CallContext,
    thing: Id<string>,
  ) => { readonly project: ProjectId | null; readonly limitedTo: readonly Id<string>[] } | null;
  readonly mayHandOver: (ctx: CallContext, request: WorkRequest, project: Id<string> | null) => Promise<boolean>;
  readonly wordsForgetters: () => ReturnType<typeof wordsForgetters>;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** What this package registers with the scheduler. Each does a bounded batch, writes what it did before it marks it
 *  done, and wants no wake with nothing to do. What has waited longer than a whole cadence goes first, then what serves
 *  a project's open gap, then an aspiration (`AssistantStart.serves`), then what has waited longest. None begins a run,
 *  or has a standing question read, over a project that is not open, by `slice/projects`' `standingReader`; a run
 *  already begun there goes on until its member stops it. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
// canon:tg3dnr — A project's states
// canon:aqe6nw — What a consumer costs a team
export type AssistantConsumer =
  /** Moves each run that nobody else moves, by the rules in the head: one that is silent, whose time or credential is
   *  over, whose member left it or its project, or that waited for a provider, a limit's end or room; makes the switch
   *  a member set for when a provider is still down; and repeats what is still to be told of an end, with the looks of
   *  a search that are owed (`carryOwedLooks`). Whether a run's question is still in its sight the desk judges, under a
   *  bearer, at the first request. */
  // canon:236385 — A member waiting on a provider that is down is told at once and offered the choices
  // canon:trqgam — Partial results survive, and a resumed run continues from its own log
  // canon:amzw46 — A claim carries its time and expires by itself
  | "assistant-runs"
  /** Reads which requests of runs ended (`requestsEnded` of `intake/gathering`), in the phase after the one that ends
   *  them, and goes on with each run that waited, once for each end, an expiry told to it as an end like any other. A
   *  run about to wait for some is read this first, so that one whose requests have all ended doesn't wait. */
  // canon:3n1hvc — An assistant run waiting on an expiring request is woken once, on the alarm that expires it
  | "assistant-wakes"
  /** Has a member's standing question read, once its search found something new (`standingReading`). */
  // canon:fxg4qc — Every AI run starts at a member's act, with two exceptions
  | "assistant-standing"
  /** Explores a question once something new bears on it, and at most once a day, on an account whose owner switched it on: for that member where the account is a member's
   *  own, else for the team, each time by a run opened with no session (`AssistantStart.exploring`). */
  // canon:bg3m67 — Each account’s owner sets exploring on it to No, Ask every day or Yes
  | "assistant-explore"
  /** Deletes what is due by the rule of a run's words, a hold being asked of the run's project alone (`askHold`), since
   *  a run belongs to what it is over. And it removes what is held of each document expunged (`documentsGone` of
   *  `intake/withholding`), in a run under way, an answer no device has taken and a find alike, with the words of every
   *  search of a run that had read it, leaving tombstones in the name of the member whose act it was. From the moment
   *  the document is expunged nobody is answered its words here, since each reading asks whether it is still held. So it
   *  does with what was read in the file of a letter that gave way while the letter stays (`cascadesSetOff` and
   *  `originalsOf` of `kernel/record`), on the ground and in the name of the act that this followed: each reading asks
   *  when it was read. Why a member set a find aside then stays. It has each package that gave a `WordsForgetter` remove
   *  the free words of what every run proposed to it that had read what went, from the first such reading on, on that
   *  ground and in that member's name; what a hold keeps there, or is on its way as this is done, is asked again a day
   *  later. */
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  // canon:7z23py — Transcripts are internal notes, never in the record
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  | "assistant-forgetting";

/** A registration with another package was refused, or an op, a kind of work or a field given cannot be what it is
 *  given as; the detail names the package or the op and carries the code. */
export type RegistrationRefused = "registration_refused";

/** Takes what this package is given, registers its consumers and its items, provides every op below, and returns the
 *  handle, or refuses. An op given as a tool must admit the assistant's class, and one that proposes must be such that
 *  a repeat is found (`ToolGiven` of `slice/run-kinds`); one given for a draft or to be offered must be neither
 *  attested (`Rung` of `kernel/ops`) nor beyond undoing. Called once by the composition root, at startup, after
 *  `startRunWeb`.
 *
 *  Every op here admits a member's session alone. */
// canon:7rprh4 — "Help me write this" never adds a fact, is never offered in a reason or on a refused or irreversible act
// canon:kh3511 — The assistant's fences are admission rules on its caller class, stated once in the kernel
export const startAssistant: (
  start: AssistantStart,
) => Outcome<
  Assistant,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly of?: string; readonly packageCode?: string }
> = startAssistantImpl;

// ---- what a member asks for ----

/** The most characters of one text asked or typed, and of a conversation given back; the most runs one member may have
 *  open at once, those that wait included and those that read for a standing question not; and the days a run's
 *  credential lasts, but for one that reads for a standing question, after which a run that still waits ends. */
// canon:r5nsz0 — A run is driven and closed only by its principal
export const ASSISTANT_LIMITS: {
  readonly words: 20_000;
  readonly before: 200_000;
  readonly open: 10;
  readonly days: 7;
} = ASSISTANT_LIMITSImpl;

/** Everything a run is asked to be: over what; what is asked for; how much it may do, `null` for what is usual in the
 *  part; the run it does again, or `null`; and whom the member has agreed may pay in place of the first. */
export type AssistantAsked = {
  readonly over: { readonly kind: RunOver["kind"]; readonly item: string | null };
  readonly asked: AskedFor;
  readonly bounds: Partial<Bounds> | null;
  readonly remakes: string | null;
  readonly agreed: readonly AccountOwner[];
};

// ---- before it starts ----

/** What a member was shown before a run, as `startRun` is given it back: a name drawn at random, which is another for
 *  each quote and which the run's row keeps; what was asked, as the digest of one canonical text of all of
 *  `AssistantAsked` but `agreed`; and the payer, the recipient, the part, the bounds, the turns left out and the high
 *  end of the estimate, as they were shown, with when. Nothing is stored for it. It holds no secret and needs none,
 *  since whoever alters it misleads themselves. */
export type QuoteShown = Branded<string, "QuoteShown">;

/** What a run would take, before anything is sent: its part; what it may do; the most it may do of each thing; the
 *  account and AI that would serve it, and what it is estimated to take, for all its steps; whom the member is still to
 *  be told of; and how many turns of the conversation given back would be left out. `cannot` says why it would not
 *  start now, with what the member could do about it, `null` where it would. `shown` is given back to start it, within
 *  the hour. `uses` are those that some tool it is given serves, the op that receives a request's work among them. */
// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
// canon:agmh6r — One act may start several AI steps under one estimate, each within the limits
// canon:fystn8 — A member is told before first use that their questions and the material read go to the provider and its host
export type RunQuoted = {
  readonly part: AiPart;
  readonly uses: readonly ToolUse[];
  readonly bounds: Bounds;
  readonly serves: { readonly account: AccountLine; readonly ai: AiId } | null;
  readonly takes: ActEstimate;
  readonly recipientToTell: Recipient | null;
  readonly leavesOut: number;
  readonly cannot: { readonly code: StartCode; readonly detail: ChooseDetail | null } | null;
  readonly shown: QuoteShown;
};

/** This copy has no worker for the assistant, or it is off. */
// canon:s185ka — Without the assistant's worker, the assistant says the capability is unavailable
export type AssistantUnavailable = "assistant_unavailable";
/** What is asked for cannot be done over that, or is not started so: an objective is a project's, a note is on a
 *  question, a request's run is opened by handing it over, and a step is done over a question it serves. */
export type AskedElsewhere = "asked_elsewhere";
/** What is asked about is not held, or the call may not see it, or a run over that would not; a step too. */
export type SubjectAbsent = "subject_absent";
/** No request of that id waits for the caller, or its kind is not one the assistant does. */
export type WorkRequestAbsent = "request_absent";
/** No draft is made for that field: it states a member's reason for an act, its act is one the assistant is refused or
 *  that cannot be undone, or nobody gave it as one a draft may be made for. */
// canon:dfk3b4 — Whether a draft is a justification is decided by the field it is for, not by the kind of draft
// canon:4kb8pd — No draft is ever placed in a field that states a member's reason for an act
export type FieldNotDrafted = "field_not_drafted";
/** A bound asked is no whole number, or is over the most the part may have; a fact names it. */
export type BoundsMalformed = "bounds_malformed";
/** The words are blank, hold what is no text, or are over `ASSISTANT_LIMITS`. */
export type WordsMalformed = "words_malformed";
/** The member has as many runs open as they may. */
export type RunsOver = "runs_over";
/** What is asked is not what the member was shown a quote for; or something they were shown is another now, but for the
 *  estimate, whose high end may only not be above the one shown; or an hour has passed. They look again. */
// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
export type ShownChanged = "shown_changed";

/** Why a run is not started, `slice/ai-use`'s own reasons among them. */
export type StartCode =
  | AssistantUnavailable
  | AskedElsewhere
  | SubjectAbsent
  | StepUnderWay
  | CapabilityMissing
  | WorkRequestAbsent
  | FieldNotDrafted
  | BoundsMalformed
  | WordsMalformed
  | RunsOver
  | ContextAbsent
  | NotJoinedParticipant
  | QuestionsUnready
  | RemakesItself
  | RemadeUnknown
  | RemadeElsewhere
  | ChooseCode;

/** Takes what a run would be, and answers what it would take. It opens nothing and sends nothing. */
// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
export const quoteRun: Op<AssistantAsked, RunQuoted, ArgumentsMalformed | NotASession, "look"> = quoteRunImpl;

/** Takes what a run is to be and what the member was shown, mints a credential for it, opens it for the member and has
 *  the worker take it up; or refuses. It answers at once: `runProgress` tells how it goes. It keeps the conditions it
 *  is formed under, and the credential lasts `ASSISTANT_LIMITS.days`. One `shown` starts one run: given again for the
 *  same thing asked, it answers that run and opens no other, and for anything else it is `shown_changed`. With its
 *  provider down it starts all the same and waits (`RunWait`'s `provider_down`), as its quote says in `takes`. It is
 *  the member's act, and starts nothing in the record. Rung: reversible, by `stopRun`. */
// canon:fxg4qc — Every AI run starts at a member's act, with two exceptions
// canon:b9vgvb — Minting a credential for the assistant is a member's act, never an AI's
// canon:n2q6py — A run is a recorded object that keeps the conditions it was formed under
// canon:236385 — A member waiting on a provider that is down is told at once and offered the choices
export const startRun: Op<
  AssistantAsked & { readonly shown: string },
  { readonly run: RunId },
  ArgumentsMalformed | NotASession | ShownChanged | StartCode,
  "authored"
> = startRunImpl;

// ---- a run ----

/** The conditions a run was formed under: its part, and the version of the instructions its AI was told, one but where
 *  the main program was renewed while the run went on, and then each in turn, with the digest of what an asking package
 *  had its AI told in their place; the lens in force; the question as it stood, for a run over one, by a digest of its
 *  words that only this copy can make again, so that two runs show whether it was the same; the bar of the project,
 *  `null` where it has none, and `withheld` from a member who may no longer read the project; the run it does again; and
 *  the credential it was opened under. */
// canon:n2q6py — A run is a recorded object that keeps the conditions it was formed under
// canon:mfjdra — An AI run records the lens it was formed under
export type RunConditions = {
  readonly part: AiPart;
  readonly instructions: readonly string[];
  readonly told: Sha256Hex | null;
  readonly lens: LensStamp;
  readonly question: Sha256Hex | null;
  readonly bar: Bar | "withheld" | null;
  readonly remakes: RunId | null;
  readonly credential: AiCredentialId;
};

/** What stood in the way as an account was chosen or was to pay for a call, as the refusal of `slice/ai-use` told it
 *  then: its code; the account; whose that is, who set what it serves and its limits, `null` where that is a project
 *  hidden from the member, now or then; and the limit reached, without how much it is. With `limit_reached` no limit is the provider's own, which nobody here can
 *  change. It is told to the run's own member alone, and a team's copy leaves it out. */
// canon:7h7gk4 — When the AI can't go on
// canon:avjdqm — When an account's limit or a member's budget on it is used up, the member's work goes on with the next account available to them
// canon:m8v6tg — A refusal never names a project the caller cannot see
export type StoppedBy = {
  readonly code: ChooseCode | AccountAbsent | SecretUnreadable;
  readonly account: AiAccountId;
  readonly payer: AccountOwner | null;
  readonly limit: NonNullable<ChooseDetail["limit"]> | null;
};

/** Why a run waits. Nothing done is lost meanwhile, and nothing more is spent.
 *
 *  - `estimate`: a member handed a request over and is still to see what it would take.
 *  - `payer`: another owner's account would pay from here on, and the member has not agreed; with what it would add.
 *  - `recipient`: what is sent would go to somebody the member was not told of.
 *  - `provider_down`: it is down or very slow. The member may wait, pick another account, or set an instant after which
 *    the run moves by itself if it is still down. Of each other account, `payerAgreed` says that its owner may pay
 *    with nothing more asked of the member (`AccountsForWork.others` of `slice/ai-use`).
 *  - `member`: nobody is there, and the provider of each account named rules out unattended work on it, in the words
 *    given, and no other account serves the run. It goes on by itself once its member is there again (`attendRun`).
 *  - `until`: a limit or a free amount ends then, or, where no instant is known, room is held by other steps or an
 *    account is to be found anew; `by` is the account that was refused for that, `null` where none was.
 *  - `captures`: requests the run made in its last look are still to end; its next step waits for all of them.
 *  - `login`: a source asks for a sign-in, at `address`, which is `null` while what may have shown it is what the member
 *    may not see now (rule: what is held of a run's words). `directed` is the place the member directed the run to use, which their open
 *    page then opens for it with no more asked of them (`openRunLogin`); `null` where they directed none
 *    (`directRunLogin`).
 *  - `paused`: nobody waits for the run, and it goes on by itself once its provider answers. */
// canon:236385 — A member waiting on a provider that is down is told at once and offered the choices
// canon:vm0wjs — When work moves along an ordered list, the member is asked only when the payer changes
// canon:fystn8 — A member is told before first use that their questions and the material read go to the provider and its host
// canon:k9bwdy — Every supported plan states whether its provider's terms allow unattended work, judged objectively
export type RunWait =
  | { readonly for: "estimate" }
  | {
      readonly for: "payer";
      readonly next: { readonly account: AiAccountId; readonly payer: AccountOwner; readonly adds: Estimate };
    }
  | { readonly for: "recipient"; readonly recipient: Recipient }
  | {
      readonly for: "provider_down";
      readonly others: readonly {
        readonly account: AccountLine;
        readonly ai: AiId;
        readonly adds: Estimate;
        readonly payerAgreed: boolean;
        readonly recipientToTell: Recipient | null;
      }[];
      readonly movesAt: Instant | null;
    }
  | { readonly for: "member"; readonly ruledOut: NonNullable<ChooseDetail["ruledOut"]> }
  | { readonly for: "until"; readonly until: Instant | null; readonly by: StoppedBy | null }
  | { readonly for: "captures"; readonly until: Instant }
  | { readonly for: "login"; readonly address: string | null; readonly directed: SourcePlace | null }
  | { readonly for: "paused" };

/** How a run ended: it did what it was asked; another pass would have added nothing; a bound stopped it, which it
 *  names; its member stopped it; its AI's answers could not be read; more was to be sent than its AI takes, or its
 *  provider did not take the form it was asked in, neither of which is the account's fault or the member's; no account
 *  served it, or something it rests on was withdrawn, by the code, with the account whose setting or limit it was
 *  (`by`), `null` where it was none's; it gave no sign of life; or its credential ended or its member left. A bound
 *  names one that was spent, `null` where the call may not see all that it counted (rule: what a call may see of a
 *  run), and `at` the step it was in. */
// canon:weerrh — A run is bounded, and its bounds are recorded as allowed and consumed
export type RunEnd =
  | {
      readonly why:
        | "finished"
        | "nothing_new"
        | "stopped"
        | "unreadable"
        | "too_long"
        | "form_refused"
        | "no_sign_of_life"
        | "credential_ended";
    }
  | { readonly why: "bound"; readonly bound: Bound | null; readonly at: RunStepName }
  | { readonly why: "refused"; readonly code: ForeignCode; readonly by: StoppedBy | null };

/** What a run is doing, in the words of its table. */
export type RunStepName = Exclude<StepName, "transcribe">;

/** Where a run stands: at work, with the step and the pass; waiting, since when; between two readings of a standing
 *  question, since the last; or ended, when and how. */
export type AssistantRunState =
  | { readonly state: "working"; readonly step: RunStepName; readonly pass: number }
  | { readonly state: "between_readings"; readonly since: Instant }
  | { readonly state: "waiting"; readonly wait: RunWait; readonly since: Instant }
  | { readonly state: "ended"; readonly at: Instant; readonly end: RunEnd };

/** Where a run stands as anybody who sees it is told: neither what it waits for nor by what code it was refused, which
 *  tell who pays, who receives and where a sign-in is asked. */
// canon:jghyy1 — Use and cost are tracked per account, per member and per type of use, and the payer sees what it pays for
export type RunStanding =
  | Exclude<AssistantRunState, { readonly state: "waiting" | "ended" }>
  | { readonly state: "waiting"; readonly since: Instant }
  | {
      readonly state: "ended";
      readonly at: Instant;
      readonly end: Exclude<RunEnd, { readonly why: "refused" }> | { readonly why: "refused" };
    };
/** The bounds that count what an account's AI was used for, which are its member's to see alone. */
// canon:jghyy1 — Use and cost are tracked per account, per member and per type of use, and the payer sees what it pays for
export type UseBound = Extract<Bound, "calls" | "tokens" | "sent">;

/** What a run came to, and nothing else of it: what it raised or proposed, where each is held, by the op that holds it
 *  and as what, once the holder has answered that, or `not_known` where that could no longer be asked, or
 *  whose it is can't be told (rule: proposing). What became of it since is its holder's to say. */
export type RunMade = { readonly by: OpName; readonly as: ProposedAs | "not_known" };

/** A run as whoever may see it is shown it (rule: whose a run is): its id; the member it is for, whom a label names
 *  with the assistant; what it is over; its conditions; where it stands; how much it did of each thing bounded,
 *  counting only what the call may see; when it was opened; what it made that the call may see; and, once it ended a
 *  run it did again, what came of that run's bias debt. What the call may see of it is judged now, each time (rule:
 *  what a call may see of a run). A teammate sees one that is shared and over a question or a project that they see
 *  now. `own` is there for its member alone, with what each bound allowed. No one else is told what was asked,
 *  answered, sent or paid. */
// canon:dgrs2v — Read a run: its log, lens, bar and bounds
// canon:jyarfw — The assistant panel
// canon:esqt04 — The assistant
// canon:m3nb22 — A count is a disclosure
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
export type RunShown = {
  readonly run: RunId;
  readonly for: Actor | null;
  readonly over: RunOver;
  readonly conditions: RunConditions;
  readonly state: RunStanding;
  readonly did: { readonly [B in Exclude<Bound, UseBound>]: number };
  readonly opened: Instant;
  readonly made: readonly RunMade[];
  readonly remade: RemakeOutcome | null;
  readonly own: RunOwn | null;
};

/** What a run's own member is shown of it beside: what it is asked for, `null` once that is deleted and for one that
 *  explores; where it stands, in full; each bound, allowed and consumed, its looks, pages and proposals as
 *  `RunShown.did` counts them, which for a run that reads for a standing question are its last reading's; what it cost
 *  so far, by who paid, which no team's copy put back knows of the runs before it; each move to another account, and
 *  why; each address it tried that it had made from one it was shown (`addressesTried` of `slice/run-web`), none while what a letter's old file showed waits to be
 *  removed; and when
 *  what it was asked and answered is deleted if no device takes it first: `null` while it goes on, once it is deleted,
 *  and while a litigation hold covers the project it is over. */
// canon:0c1qrv — The record names which account paid; when no account resolves, the capability says it is unavailable
// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
// canon:weerrh — A run is bounded, and its bounds are recorded as allowed and consumed
// canon:rf0e22 — The assistant may request a capture of a public address it found while working the question, or of one that differs from it only by a date or a short number
export type RunOwn = {
  readonly asked: AskedFor | null;
  readonly state: AssistantRunState;
  readonly bounds: { readonly [B in Bound]: { readonly allowed: number; readonly consumed: number } };
  readonly cost: readonly {
    readonly account: AiAccountId;
    readonly payer: AccountOwner | null;
    readonly ai: AiId;
    readonly totals: UseTotals;
  }[];
  readonly moves: readonly {
    readonly at: Instant;
    readonly from: AiAccountId;
    readonly to: AiAccountId;
    readonly why: NonNullable<Chosen["movedFrom"]>["why"];
  }[];
  readonly tried: readonly AddressTried[];
  readonly forgottenAt: Instant | null;
};

/** Marks one answer of a run, so that what a member says of it later is known to be of that one: that their device has
 *  it (`answerTaken`), or whether it was right (`judgeAnswer`). It is a keyed digest of the run and of which of its
 *  answers this is, and of none of its words, so it is known for the run's once the words are gone. */
// canon:7z23py — Transcripts are internal notes, never in the record
export type AnswerMark = Branded<string, "AnswerMark">;

/** Takes a run, and answers it as the call may see it (rules: whose a run is, what a call may see of a run). To its
 *  member it answers after they left its project too (rule: what its member may no longer see). */
// canon:dgrs2v — Read a run: its log, lens, bar and bounds
export const readRun: Op<{ readonly run: string }, RunShown, ArgumentsMalformed | NotASession | RunAbsent, "look"> =
  readRunImpl;

/** Takes a run, a position (or `null`) and a limit, and answers where it looked, oldest first, as the log holds it and
 *  the call may see it (rule: whose a run is). */
// canon:d7c9f2 — The observation log records where a search went, and is never a transcript
// canon:dgrs2v — Read a run: its log, lens, bar and bounds
export const runLog: Op<
  { readonly run: string; readonly after: string | null; readonly limit: number },
  LooksPage<Look>,
  ArgumentsMalformed | NotASession | RunAbsent | PositionMalformed,
  "look"
> = runLogImpl;

/** Takes what runs are over, or `null` for the caller's own whatever they are over; whether only those not ended; a
 *  position and a limit; and answers the runs the call may see, newest first, each as `readRun` does (rules: whose a
 *  run is, what a call may see of a run). */
// canon:jyarfw — The assistant panel
export const runs: Op<
  {
    readonly over: { readonly kind: RunOver["kind"]; readonly item: string | null } | null;
    readonly open: boolean;
    readonly after: string | null;
    readonly limit: number;
  },
  LooksPage<RunShown>,
  ArgumentsMalformed | NotASession | PositionMalformed,
  "look"
> = runsImpl;

/** Takes a run of the caller's own, any other being `run_absent`, and answers where it stands, what was asked as its AI
 *  understood it, how many looks, pages and proposals it has made that the caller may see now, as `RunShown.did` counts
 *  them, and what it came to. What it understood is there from the end of its first step, before anything is proposed,
 *  and is `null` until then, where the check withheld it (`checkJoiningWords` of `slice/answer-check`) and once it is
 *  deleted. Where its member has left its project, or may no longer see something it read, the answer comes with what
 *  rests on that left out, and says so (rules: what a call may see of a run, what its member may no longer see). Cheap,
 *  for a panel that asks every few seconds. Nothing unchecked is ever in it.
 *
 *  `mark` and `result` are there once the run has ended, whatever it came to, or, of one that reads for a standing
 *  question, once a reading has, until the copy here is deleted: the member's device keeps what it was given and says
 *  so by `answerTaken`. Of a run that reads for a standing question, what is answered is the oldest reading no device
 *  has taken, `news` says which news it read, and the next is answered once that one is taken; `news` is `null` for any
 *  other run. `searches` are those made of the open web toward the same answer (`searchesOf` of `slice/run-web`). */
// canon:ehs7m7 — A member who has left a project still gets the answer of a run they started there, without anything that rests on the project's documents
// canon:gzmswj — A member sees the assistant's progress as it happens, and its answer only after the system's check
// canon:jyarfw — The assistant panel
// canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
// canon:m3nb22 — A count is a disclosure
export const runProgress: Op<
  { readonly run: string },
  {
    readonly state: AssistantRunState;
    readonly understood: string | null;
    readonly looks: number;
    readonly pages: number;
    readonly proposals: number;
    readonly result: RunResult | null;
    readonly news: StandingNewsId | null;
    readonly mark: AnswerMark | null;
    readonly searches: readonly WebSearched[];
  },
  ArgumentsMalformed | NotASession | RunAbsent,
  "look"
> = runProgressImpl;

/** How long after its member was last known to be there a run is still attended, in minutes. */
export const ATTENDED_MINUTES: 3 = ATTENDED_MINUTESImpl;
/** Takes a run of the caller's own, and records that they are there, watching it. The page that shows the run says so
 *  when it opens it and once a minute while it is the page in front of them, and never from a page left open behind
 *  others. A run is attended from the act that starts it, and after each such saying, for `ATTENDED_MINUTES`; a session
 *  that is merely still signed in attends nothing. A run that waits for its member goes on. A saying that is lost makes
 *  a run unattended too soon, and never attended too long. It carries no rung, on the ground of an observation. */
// canon:fxwaxk — An act with no rung states one of four grounds: machinery, who may act, your own settings, or an observation
// canon:k9bwdy — Every supported plan states whether its provider's terms allow unattended work, judged objectively
export const attendRun: Op<
  { readonly run: string },
  { readonly run: RunId },
  ArgumentsMalformed | NotASession | RunAbsent | RunClosed,
  "authored"
> = attendRunImpl;

/** The mark is not one this run gave. */
export type AnswerMarkUnknown = "mark_unknown";
/** Takes a run of the caller's own and the mark `runProgress` gave, once the member's device keeps what came with it,
 *  and deletes here what the mark's answer rests on and says, under a litigation hold too, since the device then has
 *  it, and with a run's only answer what was asked. Said again it answers the same, and it touches no other answer of
 *  the run's. What the run proposed stays where it is held; that a draft was made, and the run's conditions, bounds and
 *  log, stay too. A later turn of the conversation is given back by the device (`SaidBefore`). It carries no rung, on
 *  the ground of machinery. */
// canon:7z23py — Transcripts are internal notes, never in the record
// canon:fxwaxk — An act with no rung states one of four grounds: machinery, who may act, your own settings, or an observation
export const answerTaken: Op<
  { readonly run: string; readonly mark: string },
  { readonly run: RunId },
  ArgumentsMalformed | NotASession | RunAbsent | AnswerMarkUnknown,
  "authored"
> = answerTakenImpl;

/** Takes a run of the caller's own, and ends it, at once and for good. What it proposed stays where it is held, and
 *  what was asked of an AI already may still be charged. No one else ends it, an administrator included. Rung:
 *  terminal. */
// canon:r5nsz0 — A run is driven and closed only by its principal
export const stopRun: Op<
  { readonly run: string },
  RunShown,
  ArgumentsMalformed | NotASession | RunAbsent | RunClosed,
  "authored"
> = stopRunImpl;

/** What a member answers a run that waits: `accept` what it would take, as `quoteRun` showed it for the request;
 *  `agree` that an owner pays; `told`, once they were told of a recipient (`slice/ai-accounts` keeps that); `pick`
 *  another account while a provider is down; `moveAt` an instant, if it is still down then, to another account whose
 *  recipient they were told of and that is their own or `payerAgreed`, else `payer_not_agreed`: once the run moves, and
 *  only while that account serves in place of the one that is down, its owner is one the member agreed may pay, so that
 *  nothing is left to ask. To wait is to answer nothing, and to go on without AI is `stopRun`. */
// canon:236385 — A member waiting on a provider that is down is told at once and offered the choices
// canon:vm0wjs — When work moves along an ordered list, the member is asked only when the payer changes
export type WaitAnswered =
  | { readonly accept: string }
  | { readonly agree: AccountOwner }
  | { readonly told: true }
  | { readonly pick: string }
  | { readonly moveAt: Instant; readonly to: string };
/** The run does not wait for that. */
export type NotWaited = "not_waited";
/** Takes a run of the caller's own that waits, and the answer, and goes on with it where that answers the wait. Rung:
 *  reversible. */
export const answerRunWait: Op<
  { readonly run: string; readonly answer: WaitAnswered },
  RunShown,
  ArgumentsMalformed | NotASession | RunAbsent | RunClosed | NotWaited | ShownChanged | ChooseCode,
  "authored"
> = answerRunWaitImpl;

/** The caller is not signed in at that place, or may not use it. */
export type LoginNotCallers = "login_not_callers";
/** Takes a run of the caller's own and a place they are signed in at, by their own account or one of the team's, and
 *  directs the run to use it, or, with `use` false, no longer. It holds for that run and that place alone, while this
 *  session of the caller's is live. Only this act directs it: nothing an AI, a page or a document says does. Rung:
 *  reversible. */
// canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
export const directRunLogin: Op<
  { readonly run: string; readonly place: SourcePlace; readonly use: boolean },
  RunShown,
  ArgumentsMalformed | NotASession | RunAbsent | RunClosed | LoginNotCallers,
  "authored"
> = directRunLoginImpl;
/** Takes a run of the caller's own that waits for a sign-in at a place they directed it to use, and the secret their
 *  page holds, and opens the place for that run (`openSourceSignIn` of `intake/member-sign-ins`), answering until when;
 *  or refuses, a refusal of fetch's by its own code. The member's open page asks it when it finds the run waiting so,
 *  and never on a timer or because it was opened: with no page open the run waits. Neither the secret nor the opening
 *  is in any row, log, bearer or answer: the opening is held in memory for that run alone, is put by this package
 *  itself into what the run then asks (`assistantDesk`), and where it is lost or has ended the page is asked again. It
 *  is closed as the direction is withdrawn or the run ends. A refusal for the team's browser says what is wrong with
 *  it, or when to ask again. It carries no rung, on the ground of machinery. */
// canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
// canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
// canon:fxwaxk — An act with no rung states one of four grounds: machinery, who may act, your own settings, or an observation
export const openRunLogin: Op<
  { readonly run: string; readonly place: SourcePlace; readonly secret: unknown },
  { readonly until: Instant },
  ArgumentsMalformed | NotASession | RunAbsent | RunClosed | NotWaited | LoginNotCallers | ForeignCode,
  "authored"
> = openRunLoginImpl;

// ---- what it says ----

/** What was wrong in an answer, by whoever found it: it misread what it quotes; it used a rule that does not govern, or
 *  one not in force then; it missed an exception or a definition; the record held what it said was not held, or lacked
 *  what it needed; or something else. */
// canon:vm8xj2 — Once the assistant answers what a charge or a rule means, its accuracy is measured over time and each wrong answer traced to its cause
export type WrongBecause =
  "misread" | "wrong_rule" | "not_in_force" | "exception_missed" | "held_after_all" | "record_lacked" | "other";
/** What is kept of an answer its member judged, and all that is: the run, and which of its answers, by the mark that
 *  came with it, since a run that reads for a standing question gives many; the part; the AI and its instructions'
 *  version; who judged it and when; whether it was right; and, where it was not, the kind of what was wrong, which is
 *  always said, `other` where the member knows none. Neither the question, nor how it was understood, nor the answer,
 *  nor any word of the member's own is kept: those stand on the member's device alone. */
// canon:7z23py — Transcripts are internal notes, never in the record
// canon:vm8xj2 — Once the assistant answers what a charge or a rule means, its accuracy is measured over time and each wrong answer traced to its cause
export type AnswerJudged = {
  readonly run: RunId;
  readonly answer: AnswerMark;
  readonly part: AiPart;
  readonly ai: AiId;
  readonly instructions: string;
  readonly by: Actor;
  readonly at: Instant;
} & AnswerVerdict;
/** Whether an answer was right, and, only where it was not, the kind of what was wrong. */
// canon:vm8xj2 — Once the assistant answers what a charge or a rule means, its accuracy is measured over time and each wrong answer traced to its cause
export type AnswerVerdict =
  { readonly right: true; readonly because: null } | { readonly right: false; readonly because: WrongBecause };
/** What the mark came with was no answer: the run, or that reading, came to something else or to nothing. */
export type AnswerAbsent = "answer_absent";
/** Takes a run of the caller's own that answered, the mark that came with the answer, whether it was right, and, where
 *  it was not, the kind of what was wrong; and keeps that verdict, answering it. A verdict that is right and names a
 *  kind, or is wrong and names none, is malformed. It may be given whether the copy here still stands or a device has
 *  taken it, and on each reading for a standing question as soon as that was answered, while the run goes on. Judging
 *  is never asked for. Said again of the same answer, the later holds; a verdict on another of the run's answers
 *  stands beside it. Rung: reversible. */
// canon:vm8xj2 — Once the assistant answers what a charge or a rule means, its accuracy is measured over time and each wrong answer traced to its cause
export const judgeAnswer: Op<
  { readonly run: string; readonly mark: string } & AnswerVerdict,
  AnswerJudged,
  ArgumentsMalformed | NotASession | RunAbsent | AnswerMarkUnknown | AnswerAbsent,
  "authored"
> = judgeAnswerImpl;
/** Takes a part, and answers, of the judged answers the call may see, how many of the part's there were in each month,
 *  by AI and instructions, with how many were right, and of those that were not, how many for each cause, so that the
 *  two add up to all. Which runs they were, and whose, is told to nobody, here or in an export, and none stands for the
 *  answers nobody judged. One is seen by whoever sees what its run was over; one it may not see is in no figure. */
// canon:m3nb22 — A count is a disclosure
// canon:vm8xj2 — Once the assistant answers what a charge or a rule means, its accuracy is measured over time and each wrong answer traced to its cause
export const answersJudged: Op<
  { readonly part: AiPart },
  readonly {
    readonly month: string;
    readonly ai: AiId;
    readonly instructions: string;
    readonly right: Figure;
    readonly wrong: { readonly [B in WrongBecause]: number };
  }[],
  ArgumentsMalformed | NotASession,
  "look"
> = answersJudgedImpl;

/** Nothing of that id was ever kept, or the call may not see it; or it is a find whose words the call may not remove,
 *  whether any stood or not. To whoever may, it is no answer for words that are gone already, so that an expunging
 *  stopped midway is repeated. */
export type NothingThere = "nothing_there";
/** Takes a run of the caller's own, or a find, with the ground and why, and removes its words for good: what was asked,
 *  searched for, found and answered, or how the find was judged and why it was set aside. It leaves a tombstone, and a
 *  verdict on an answer, which holds no words, still counts. A run that had not ended ends, as stopped by its member.
 *  With a run for a request go the words of every other the member had for it, since each was asked the same; where the
 *  run named is kept by a hold, none does. A find's words are removed by whoever may see it and all that its AI had read
 *  for it, or who set it aside, while their reason stands; where nothing says what was read, by the latter alone.
 *
 *  The confidential ground waits, and the other three go on, while a litigation hold covers the project that the run is
 *  over; for a run over none and for a find, which belong to no project, while any stands; and for each where that
 *  cannot be asked. Admitted
 *  to a session of a member who holds contribute. It is repeated after an interruption, and asks for the member's
 *  password. Rung: terminal, and never undone. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
export const expungeFromAssistant: Op<
  {
    readonly what: { readonly run: string } | { readonly find: string };
    readonly ground: AsData<ExpungeGround>;
    readonly reason: string;
  },
  { readonly expunged: true },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | NothingThere
  | GroundIncomplete
  | DemandKindUnlisted
  | HoldInPlace
  | HoldUnknown
  | WordsMalformed,
  "authored"
> = expungeFromAssistantImpl;

/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns this package's own
 *  expungings that went on under a hold, or while that could not be asked, `over` being the run's project, `null` for a
 *  find and for a run over none; for `slice/litigation-holds` (`registerRemovedUnderHold`). Internal: it applies no
 *  sight. */
export const assistantExpungedUnderHold: (
  assistant: Assistant,
  after: string | null,
  limit: number,
) => ReturnType<RemovedUnderHoldSource> = assistantExpungedUnderHoldImpl;

/** Takes the handle and a draft's id, and answers when it was made, for whom, for what field and the digest of its
 *  words, `null` once expunged here, or `null` for none made here: for a package to know a `DraftMark` true. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
export const draftMade: (
  assistant: Assistant,
  draft: DraftId,
) => {
  readonly at: Instant;
  readonly for: Actor;
  readonly field: { readonly op: OpName; readonly field: string } | null;
  readonly words: Sha256Hex | null;
} | null = draftMadeImpl;

// ---- what it finds for a question ----

/** How a find bears on a question, as the machine judges it: a signal, labeled, with how it was worked out and how
 *  often the AI that judged it was measured to raise a false alarm. It is no grade or score, orders and hides nothing,
 *  and is never of a person, of whether a rule was followed or of a norm's question. `how` is an AI's words, checked as
 *  what is proposed is (`checkProposed` of `slice/answer-check`), and `null` once expunged, and where the call may not
 *  see something it may quote, or that can't be told, as in a team's copy from before what runs read travelled. */
// canon:1e657q — Signal
// canon:zq7qze — The system's judgment of a find is a labeled signal, never a grade, a stored score or a ranking
// canon:v4jmhb — No single confidence score, no ranking by density of connections, and a proposed connection is never presented as a connection
export type FindSignal = {
  readonly bears: "supports" | "cuts_against" | "unclear";
  readonly how: string | null;
  readonly falseAlarms: Figure;
};
/** Something exploring found for a question: what, by its id; the signal; when; and, of a document, one the call may
 *  see with the same data in a later or more final state (`heldLater` of `intake/gathering`), else `null`. Why it was
 *  set aside is told to whoever may see all that the AI had read, and to who set it aside. Which
 *  account paid is told to its owners alone, by `slice/ai-accounts`. */
export type Find = {
  readonly find: FindId;
  readonly question: QuestionId;
  readonly found: Id<string>;
  readonly heldLater: Id<string> | null;
  readonly signal: FindSignal;
  readonly at: Instant;
  readonly setAside: SetAside | null;
};
/** What an AI had read, by ids, and whether some went or isn't kept. */
type HadRead = { readonly read: readonly Id<string>[]; readonly cut: boolean };
/** Takes 1 to 200 questions, whether those set aside or the others, a position (or `null`) and a limit, and
 *  answers what exploring found for them, newest first, whichever way it bears: one for a question and a thing found,
 *  so exploring again raises none anew. One whose question or thing the call may not see is in no list, item or count. */
// canon:qr7tsf — The system, the AI included, takes steps, explores where switched on, has its own hunches and leads, judges finds and offers them
export const finds: Op<
  {
    readonly questions: readonly string[];
    readonly aside: boolean;
    readonly after: string | null;
    readonly limit: number;
  },
  LooksPage<Find>,
  ArgumentsMalformed | NotASession | PositionMalformed,
  "look"
> = findsImpl;
/** No find of that id is held that the call may see. */
export type FindAbsent = "find_absent";
/** Takes a find and why, or `null`, and sets it aside: it is kept apart, and offered to nobody again. A member may
 *  still use one, by citing what was found, holding a hypothesis or planning a step. Admitted to a session of a member
 *  who sees the question. Rung: reversible. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const setFindAside: Op<
  { readonly find: string; readonly why: string | null },
  Find,
  ArgumentsMalformed | NotASession | FindAbsent | WordsMalformed,
  "authored"
> = setFindAsideImpl;
/** Takes the handle, and answers `slice/citing` (`FindAgainst`) the finds that cut against questions, set aside or not:
 *  none that rests on what the call may not see. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export const findsAgainst: (assistant: Assistant) => (
  ctx: CallContext,
  questions: readonly QuestionId[],
) => readonly (Pick<Find, "find" | "question" | "found" | "at"> & {
  readonly how: string | null;
  readonly aside: SetAside | null;
} & HadRead)[] = findsAgainstImpl;
/** The same, for its `ProposalsReadReader`: what its run had read as each proposal went out; `null` where the call may
 *  not see all of it and what the run is over. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export const proposalsRead: (
  assistant: Assistant,
) => (ctx: CallContext, proposals: readonly string[]) => readonly (HadRead | null)[] = proposalsReadImpl;

// ---- how much of what it proposed was used ----

/** Of what was proposed, in the order given, whether a member cited each in a finding, a conclusion or an account:
 *  `null` where the call may not see it. */
// canon:c3k9hv — The ratio of what the machine proposed to what members cited is published, per run and per project
// canon:w82k0g — A machine-proposed row is part of a finding only when a member cites it
export type ProposalsCitedReader = (
  ctx: CallContext,
  proposals: readonly NonNullable<ProposedAs>[],
) => readonly (boolean | null)[];
/** A reader of what was cited is registered already for that package. */
export type ProposalsCitedRegistered = "cited_registered";
/** Takes the handle, a package that receives proposals and its reader, and registers it; there is one for each. What a
 *  package with none received is told as proposed and not known to be cited. */
// canon:c3k9hv — The ratio of what the machine proposed to what members cited is published, per run and per project
export const registerProposalsCited: (
  assistant: Assistant,
  owner: PackageName,
  reader: ProposalsCitedReader,
) => Outcome<true, ProposalsCitedRegistered> = registerProposalsCitedImpl;
/** Takes a run or a project, and answers how many proposals the assistant made there, by the op that holds them, how
 *  many of them members cited, and of how many that cannot be told. Those the call may not see are in no figure,
 *  whether or not their holder registered a reader (rules: whose a run is, what a call may see of a run). */
// canon:m3nb22 — A count is a disclosure
// canon:c3k9hv — The ratio of what the machine proposed to what members cited is published, per run and per project
export const proposedAndCited: Op<
  { readonly run: string } | { readonly project: string },
  readonly { readonly by: OpName; readonly proposed: number; readonly cited: number; readonly notKnown: number }[],
  ArgumentsMalformed | NotASession | RunAbsent | SubjectAbsent,
  "look"
> = proposedAndCitedImpl;

// ---- a connection's test ----

/** Takes an account the caller may set, and has its AI asked one harmless thing, with none of the team's material in
 *  it; answers whether it answered, the name that did, and what went wrong; or refuses, where nothing could be asked.
 *  The call is counted as any is, and what comes of it is kept with the account. Rung: reversible. */
// canon:7gsw18 — Connect an AI
// canon:7rnmsg — Every AI call passes the assistant's one seam, and every read it makes goes through its caller class's ops
export const testConnection: Op<
  { readonly account: string },
  { readonly answered: boolean; readonly answeredBy: string | null; readonly trouble: ProviderTrouble | null },
  | ArgumentsMalformed
  | NotASession
  | AssistantUnavailable
  | AccountCode
  | Extract<
      ChooseCode,
      | "not_connected"
      | "account_stopped"
      | "no_ai_offered"
      | "limit_reached"
      | "free_amount_used"
      | "room_taken"
      | "money_not_measurable"
    >
  | SealKeyMissing
  | SecretUnreadable,
  "authored"
> = testConnectionImpl;

// ---- with no member present ----

/** What a reading waits out: its run waits (`RunWait`), and goes on by itself once a provider answers or a limit ends,
 *  or once its member has agreed who pays or been told who receives. It ends for none of them, but for a limit or a
 *  free amount used up of which nobody tells when it ends, as any run does (rule: what a refusal to choose an account
 *  becomes); its news is then told as `NewsNotRead` by that code. */
// canon:236385 — A member waiting on a provider that is down is told at once and offered the choices
// canon:fystn8 — A member is told before first use that their questions and the material read go to the provider and its host
export type ReadingWaits = Extract<
  ChooseCode,
  | "provider_down"
  | "payer_not_agreed"
  | "recipient_not_told"
  | "limit_reached"
  | "free_amount_used"
  | "room_taken"
  | "keep_away_unreadable"
>;
/** Why a standing question's news is read by no machine this time: no worker, no account that serves it, a limit or a
 *  free amount used up with no end told, reading for it not allowed or its run stopped by its member (`reading_off`),
 *  its credential ended, its member gone, its project not open, or a run that ended before it answered. The news
 *  reaches its member all the same. */
export type NewsNotRead =
  | AssistantUnavailable
  | Exclude<ChooseCode, ReadingWaits>
  | Extract<ChooseCode, "limit_reached" | "free_amount_used">
  | "reading_off"
  | "credential_ended"
  | "member_left"
  | "project_not_open"
  | "reading_ended";
/** Takes the handle, and returns what fills the slot of `slice/standing`, which keeps standing questions: it searches
 *  again on a question's schedule, with no AI, for its member who is away, and tells them what is new.
 *
 *  `allow` opens the one run that will read for a question until its last day, or for a year, the longest a credential
 *  lasts; asked again of the same question it answers that run, with the day now given, or opens another where that
 *  one's credential has ended. The account's owner must have switched standing questions on, and a member's own
 *  subscription is off for them until that member does. Where the terms of an account's provider rule unattended work
 *  out, that account reads for no question, and with no other to serve it is refused `unattended_ruled_out`. It refuses
 *  by a code of `StartCode`, or `words_malformed`. `read` has that run read what is new, at once or when what it waits
 *  for has come; news given again is read once. What of it the run may not see it leaves out. It refuses, and `ended`
 *  tells, by a code of `NewsNotRead`. `ended` tells that a reading was made, and never what it answered: that is read
 *  by `runProgress`, and goes from here as any answer does. No reading begins after the last day: news still waiting
 *  then is told as `reading_ended`. `end` closes the run, and answers once it is closed; given again, or where there is
 *  none, it answers the same, and the news a reading then under way was for is told as `reading_ended`.
 *
 *  A reading that spends a bound ends, and the run stays open for the next.
 *
 *  A run so opened only reads. It works by its own credential, which its member minted by `allow`, and never as a
 *  member away. */
// canon:xrdpye — A member's standing question that runs without a member's act only reads
// canon:jhjpfs — A member's own subscription may serve that member's unattended work, off until that member switches it on
// canon:s7qamn — Only when something new turns up does the assistant read it
// canon:fxhvg0 — A run is resumed only under the credential that opened it
// canon:weerrh — A run is bounded, and its bounds are recorded as allowed and consumed
// canon:7z23py — Transcripts are internal notes, never in the record
export const standingReading: (assistant: Assistant) => StandingReader = standingReadingImpl;

// ---- what it puts before members ----

/** What an item about a run that waits says. */
export type RunWaitsCode = Exclude<RunWait["for"], "captures" | "paused" | "until">;
/** What an item about a run that ended says. */
export type RunEndedCode = RunEnd["why"];
/** What an item about a find says. */
export type FindCode = FindSignal["bears"];
/** The kinds of item, for the composition root to bind.
 *
 *  *A run waits for you,* a To-do, to its member alone; it leaves once answered, or once the run ends. *A run ended,* a
 *  Status item, to its member alone, once, where they did not watch it end. *Something was found,* a Noticed item, once
 *  for each find and member, to whoever is told what is found for the question (`slice/steps`' `toldOfFinds`),
 *  whichever way it bears and in no order of its own; a project may set it aside. What a standing question's reading
 *  brought is told by the package that keeps the question. */
// canon:n6g1rj — A find goes once to each joined member of every project drawing on the question, in the queue and never by email
// canon:236385 — A member waiting on a provider that is down is told at once and offered the choices
export const ASSISTANT_ITEMS: readonly [
  runWaits: ItemKind<RunWaitsCode>,
  runEnded: ItemKind<RunEndedCode>,
  found: ItemKind<FindCode>,
] = ASSISTANT_ITEMSImpl;

// ---- the seam ----

/** Takes the handle, and returns what the worker asks of the main program, for the entrypoint that it alone is bound
 *  to.
 *
 *  It is the one place where a run's AI is let speak. At every request it makes the run's own context from the bearer
 *  presented, and halts where that fails, where the run is not live or not this stretch's, where its member has left or
 *  no longer has its project, where its question is out of its sight, or where the project or the team is kept from AI.
 *  Before a step it chooses the account, the AI and the room as `slice/ai-use` has it; what that refuses becomes the
 *  run's wait or its end (rule: what a refusal to choose an account becomes). It hands on whole what was chosen: the
 *  adapter with its settings, the door as `AiAsked.door`, and as `AiAsked.endUser` the opaque id that its provider
 *  knows the member by (`Chosen.endUser`), never who they are.
 *
 *  At each step and each call it says whether the member is there (`UseAsked.present`, and `credential`'s own), by
 *  `attendRun`: a run that reads for a standing question is never attended, and a translation, made in its member's
 *  call, always is. The account is chosen for the project the run is over; but at each step of a run that a member's
 *  recording a reply started, for the replied action's, and the use asked for is `reply`. Where a call is refused
 *  `unattended_ruled_out`, since the member left after the step was chosen, or `no_ai_offered`, since the AI can't be
 *  asked by it any more, or not as the step would ask it, the step is chosen again, once: it goes to the next account
 *  that serves it, or the run waits or ends as that choice has it. Kept from AI between the two, the run ends with
 *  nothing sent.
 *
 *  It judges again, before each step and each call, whether every document whose words the run holds may still be read
 *  in it, by every project that it is limited to (`documentFacts` of `intake/capture`), one that is held no more
 *  counting as not: limited to a project the run is not over, kept from AI or expunged since, it goes from what the run
 *  found, and a step whose AI was already given it is begun anew without it.
 *
 *  Before each call it asks the bounds, then what the account presents, which it hands on for that call and keeps
 *  nowhere, and how much the call may take with all its step has made and has under way (`fits` of `slice/ai-use`),
 *  in money too: where the room doesn't bear it, nothing goes out and the step is chosen again; it keeps the call's id with the account it is charged to. What a call took is counted before anything else
 *  is judged, whether the run is live or over, and again once more is known of it; one that `askOnce` made is counted
 *  alike. The cost of a run is what `slice/ai-use` has of its act, and is never added up here.
 *
 *  A step is offered the tools of its part alone (`ToolGiven.parts`), since each is told to the AI anew at every call
 *  and counts to the run's tokens and to what its account pays. A tool is used at the door, with the run's bearer, and
 *  what it answered is kept with the run, since the check is made against that and nothing else. The addresses in its
 *  arguments are first told as sent, and in a document's own words that it answers as shown (`sentByRun`,
 *  `showDocument` of `slice/run-web`). A look is logged under the run, and, in a run that does a step, said to be the
 *  step's (`recordRunLook` of `slice/steps`), as what the run brings is its product (`recordProduct`). What is looked
 *  for about a person is bounded as anything else is, by the run's question and its bounds.
 *
 *  In a part that has the use `web`, which search the AI is given is `searchBy`'s to say, by what its adapter says of a
 *  search of its own at each step, since the account may change; its leave says how many it may make, by what is left
 *  of the bound. What it searched is told with its call, and is kept by `ownSearches`.
 *
 *  A request to capture is judged here before it reaches the door, by `tryAddress`, so that the AI and the member are
 *  told why; and it ends with its run. Where it is to be signed in, the AI names the place alone, and this puts in the
 *  opening that `openRunLogin` holds. No opening is ever shown to an AI or taken from one, and with none the run waits
 *  for its member (`RunWait`'s `login`).
 *
 *  A step's answer is checked by `slice/answer-check` before anything is made of it, and nothing is proposed before
 *  what was understood can be shown; what passes is proposed at its owner's op by code (rule: proposing). */
// canon:7rnmsg — Every AI call passes the assistant's one seam, and every read it makes goes through its caller class's ops
// canon:50n2r8 — Keep-away binds every account
// canon:hjk254 — The assistant never reads material under a keep-away limit
// canon:jghyy1 — Use and cost are tracked per account, per member and per type of use, and the payer sees what it pays for
// canon:86ma6q — A run checks its own work before proposing, with the system's own checks
// canon:h4q6j7 — The member's question bounds what the assistant looks into, for a person as for any other party
// canon:qgp0q3 — The assistant looks into a person's professional and financial involvement in the matter as it would any other party's
// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
// canon:k9bwdy — Every supported plan states whether its provider's terms allow unattended work, judged objectively
// canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
// canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
// canon:rf0e22 — The assistant may request a capture of a public address it found while working the question, or of one that differs from it only by a date or a short number
export const assistantDesk: (assistant: Assistant) => Desk = assistantDeskImpl;

/** Why the gate refuses a call of the assistant's. */
export type GateCode =
  /** The credential has no run, the run ended or waits, or what is known of it cannot be read. */
  | "run_not_live"
  /** The run's project is not in its sight: its member left it, or it is kept from AI. */
  | "run_project_unseen"
  /** The op is not among those the run's part, or its work, may use. */
  | "op_not_for_part"
  /** The run has spent the bound that the op's use counts to. */
  | "bound_spent";
/** Takes the handle, and returns the gate of every call of the assistant's class. It admits the ops of the run's part
 *  by their use, those alone that the asking package allows where it says so, and none that proposes in a run that only
 *  reads; and, in every run, what finds a proposal sent before a stop (`ToolGiven` of `slice/run-kinds`). Of a run whose end is written here and that is not closed yet
 *  it admits that and `closeRun` of `kernel/credentials`, which is no tool, and nothing else. In a run that hasn't ended, one that
 *  waits too, it admits what `slice/ai-use` asks under the run's context to choose an account and to say what it presents:
 *  the team's time zone and profiles, by which its days are counted, and whose the run is. */
// canon:weerrh — A run is bounded, and its bounds are recorded as allowed and consumed
// canon:kh3511 — The assistant's fences are admission rules on its caller class, stated once in the kernel
// canon:7rnmsg — Every AI call passes the assistant's one seam, and every read it makes goes through its caller class's ops
export const assistantGate: (assistant: Assistant) => AssistantGate<GateCode> = assistantGateImpl;

/** Takes the handle, and returns the assistant's route. In the member's own call it opens for the request, which is held
 *  here with the run, a run that waits until they have seen what it would take and accept (`RunWait`'s `estimate`); or
 *  refuses, by a code of `StartCode`. The run is over the question or project that the request concerns, one the member
 *  has joined where there are several, else over the team's record. Where it could not read what the request concerns it
 *  is `request_absent`, before anything is paid for. Given again, a request keeps its run while that goes on; once it has
 *  ended, however it did, another opens, and what the first proposed stands. Beside this, only a member's recording a
 *  reply starts a run for work a package asks for (`replyRuns`). */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export const assistantRoute: (assistant: Assistant) => Extract<Route, { readonly route: "assistant" }> =
  assistantRouteImpl;

/** A request to judge: whole, or by what is known of it. */
export type RequestToJudge = WorkRequest | Pick<WorkRequest, "kind" | "subject">;
/** What `assistantRoute` would do with a request: the part and the project of its run, each `null` for none, and the code
 *  it would refuse it by, `null` where it would take it. A project that the caller can't see is none. */
export type RequestJudged = {
  readonly part: AiPart | null;
  readonly project: Id<string> | null;
  readonly refused: StartCode | ForeignCode | null;
};
/** Takes the handle, and returns what judges requests for one call as `assistantRoute` does, opening, keeping and
 *  spending nothing. Of one not given whole it can't say whether a run of it goes on, nor whether the package that asks
 *  lets it be handed over. Which account would serve isn't judged. */
// canon:1s6kfb — Every capability works fully without the assistant, and the assistant is never silently degraded
export const requestJudge: (
  assistant: Assistant,
) => (ctx: CallContext) => (request: RequestToJudge) => Promise<RequestJudged> = requestJudgeImpl;

/** Takes the handle, and returns what starts a run for options on a plan within a member's act of recording a reply,
 *  for `slice/plan-replies` (`registerReplyRuns`), as `ReplyRuns` has it, by the kind of work in
 *  `AssistantStart.replies`; with none there it starts none, and refuses by `request_absent`. `on` is what the
 *  account's owner has set, as the estimate of such a run's steps says (`reply` of `UseAsked`), and at each step the
 *  run is asked for as that use. Each is asked in that member's own call, and refused in any other. The run is that
 *  member's as any other is: it moves to no other owner's account without their agreement (`RunWait`'s `payer`), and
 *  what it proposes changes nothing of the plan. */
// canon:gnxwr1 — Only a joined member starts a planning run, for one plan at a time, and it never starts on its own
// canon:g9q390 — When a response arrives: a deterministic re-examination, with the assistant's proposals labeled
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export const replyRuns: (assistant: Assistant) => ReplyRuns = replyRunsImpl;

/** Takes a request's id, and answers the latest run the caller had for it, ended or not, or `null`: for their own list of
 *  work. One whose start was cut short did nothing, and is none. */
export const runOfRequest: Op<
  { readonly request: string },
  { readonly run: RunId | null; readonly request: WorkRequestId },
  ArgumentsMalformed | NotASession | WorkRequestAbsent,
  "look"
> = runOfRequestImpl;

// ---- what it fills for others ----

/** Takes the handle, and returns whether a call may see a run, for the authority `run` of the log of looks and for the
 *  act that directed a fetch. */
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
export const runSeen: (assistant: Assistant) => ActReader = runSeenImpl;
/** Takes the handle, and returns what says whether a call may see all that a run had read by an instant, and what it is
 *  over, for `kernel/work` (`registerRunReads`): a run by the name of its calls or by its id. It is not so of a document
 *  read in a file that gave way since, of what is gone, nor of a run of which it isn't known what it read, as one that
 *  came with a team's copy from before that travelled. To the run itself it is so while nothing it had read is gone or
 *  kept from its AI since. Asked in a look of another run's, it notes that this one was told. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
export const runReads: (assistant: Assistant) => RunReads = runReadsImpl;
/** Takes the handle, and returns whose a run is, for `intake/gathering`: `null` for one of the team's, whose exploring
 *  no one member asked for. */
export const runMember: (assistant: Assistant) => RunReader = runMemberImpl;
/** Takes the handle, and returns the versions of the instructions a run was told, in turn, as `RunConditions` holds
 *  them, or `null` for no such run, for `slice/plan-replies`, which keeps them with what the run proposed. Internal: it
 *  applies no sight. */
// canon:n2q6py — A run is a recorded object that keeps the conditions it was formed under
export const runInstructions: (assistant: Assistant) => (run: RunId) => readonly string[] | null = runInstructionsImpl;
/** Takes the handle, and returns what a run directs, for `intake/fetch`, answered while the run is open, one that waits
 *  included, and `null` once it is not. Its member; for a run of the team's, the member whose switching exploring on it
 *  rests on. An address by how it stands to the run (`addressStands` of `slice/run-web`): one it found is covered to be
 *  read and to be captured, and one its member showed it to be read alone; one varied from one found is answered with
 *  that one (`variedFrom`); for any other `whyNot` says why, but for one it composed. One that a redirect led to is
 *  covered, since the site named it and not the AI, unless only a confidential document shows it. It covers nothing as
 *  only finishing a member's act; and a place its member directed it to use, while their session is live. */
// canon:rf0e22 — The assistant may request a capture of a public address it found while working the question, or of one that differs from it only by a date or a short number
// canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
export const runMandate: (assistant: Assistant) => MandateReader = runMandateImpl;
/** Takes the handle, and returns runs as work made under a lens, for `slice/bias`, but for those seen by their member
 *  alone. */
// canon:mfjdra — An AI run records the lens it was formed under
export const runsUnderLens: (assistant: Assistant) => WorkProductSource = runsUnderLensImpl;
/** Takes the handle, and returns how the AI of a run was measured at judging pairs, for `slice/contradiction-acts`,
 *  whose own instructions such a run is told word for word (`MACHINE_INSTRUCTIONS`, given as `WorkTaken.told`); `null`
 *  where the test the list tells of measured no such thing under those instructions. */
// canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
export const measuredAtJudging: (assistant: Assistant) => MeasuredReader = measuredAtJudgingImpl;
/** Takes the handle, and returns how often the AI of a run was measured to raise a false alarm, for
 *  `slice/understanding`, as the account that was chosen said it (`Chosen.falseAlarms`), which is kept with the run,
 *  since a later test measures anew. */
// canon:gws219 — The beta offers every built part of the assistant and three more, with investigating, exploring and extracting behind their bars
export const measuredFalseAlarms: (assistant: Assistant) => FalseAlarmReader = measuredFalseAlarmsImpl;
/** Takes the handle, and returns the translator for `slice/renditions`. It is asked in a member's call, chooses the
 *  account as the part `draft`, asks one thing of one AI and opens no run. It is refused unless every project the
 *  document is limited to lets an AI have it, as `intake/capture`'s `documentFacts` tells them whatever the caller may
 *  see. */
// canon:hjk254 — The assistant never reads material under a keep-away limit
// canon:7rnmsg — Every AI call passes the assistant's one seam, and every read it makes goes through its caller class's ops
export const translator: (assistant: Assistant) => Translator = translatorImpl;
/** Takes the handle, and returns the transcriber for `intake/acquisition`, likewise with no run, as the part
 *  `transcribe`; what it quotes says which AI, who receives the pictures and what it is estimated to take. At both its
 *  calls every project the document is limited to is asked of keep-away, as for the translator. */
// canon:g4r999 — The assistant reads inside a held document only as extracted text, a few pages at a time
// canon:hjk254 — The assistant never reads material under a keep-away limit
export const transcriber: (assistant: Assistant) => Transcriber = transcriberImpl;

/** What a look reads by, `holder` answering who holds a document. */
export type LookReads = {
  readonly text: TextKeeping;
  readonly holder: (document: Id<string>) => Actor | null;
  readonly hidden: HiddenReader;
  readonly joined: JoinedReader;
};
/** The AI, and each question it judged: `bears` is `null` for a no, else where in a unit the passage stands and why,
 *  `null` if that can't be shown. */
export type LimitedLook = {
  readonly model: string;
  readonly version: string;
  readonly judged: readonly {
    readonly question: QuestionId;
    readonly bears: Readonly<{ unit: UnitNumber; from: number; to: number; why: string | null }> | null;
  }[];
};
/** Asks an AI in the scheduler's call on which questions units of a limited document bear. It judges what may go, again
 *  right before; who keeps the answer judges anew. */
// canon:htd9m6 — An AI looks by itself through material limited to some projects for what bears on another project's question, and tells only its holder
export const limitedLooker: (
  assistant: Assistant,
  reads: LookReads,
) => (
  ctx: CallContext,
  asked: {
    readonly holder: Actor;
    readonly document: Id<string>;
    readonly units: readonly UnitNumber[];
    readonly questions: readonly Id<string>[];
  },
) => Promise<Outcome<LimitedLook, ForeignCode>> = limitedLookerImpl;
