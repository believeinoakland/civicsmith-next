// The contract of `slice/assistant`: the assistant as the rest of Civicsmith meets it. A member asks it to find, read,
// answer, check or draft; each time it does, a run is opened, bounded, recorded and closed here. Every call of an AI
// passes this package, a conversation's too, whoever asked for it, but for those by which an AI is itself tested. It is
// judged here first: what is kept from AI, whose run it is, which account pays, who receives what is sent, what it may
// cost, and whether its AI has passed for the part.
//
// It never accepts, concludes or captures. What a run would add to the record it proposes at the op of the package that
// keeps such things, which holds it apart until a member acts. What it answers is checked by code before anyone sees
// it. Which account pays and which AIs are offered are `slice/ai-accounts`'; asking an AI, step by step, is
// `fleet/agent`'s; where a run looked is `slice/looks`'; a run's credential is `kernel/credentials`'. No provider is
// named here.
//
// It lives in the head, beside the account and the credential it works by. What was said is not kept: a member's device
// keeps the conversation. What a run was asked, found and answered is held here only while the run needs it, and is
// gone as soon as that member's device has taken the answer (`answerTaken`). Where no device comes for it, a day after
// the run ends, or after each reading for a standing question, is the longest it stays, but for a run over a project
// under a litigation hold, whose copy stays until a device takes it. A copy in the team's account can be demanded of
// the account's host without the team knowing; on a member's device a demand reaches the member. What a search of the
// open web brought goes sooner: with the end of the run or of the reading, whatever holds the rest (`WebSearched`). Of
// an answer its member judges, the verdict and its cause are kept here, and never the question or the answer
// (`AnswerJudged`).
//
// **In whose call an account's sign-in is opened.** An account may present a member's own sign-in in a provider's
// program, and what opens that is kept sealed to the member. For a run it is opened in the run's own call: the context
// that the bearer of the run's credential makes, a credential minted for the member in a call of theirs. That is so
// whether or not the member is present, so it is also how a member's own subscription does the unattended work they
// switched on, where its provider's terms do not rule that out: whether the member is there is said to
// `slice/ai-accounts` at each step and each call, by `attendRun`. For a translation it is the member's session; for a page to transcribe, the scheduler's call, in which
// this package answers for whose work it is. It is never the context of a member who is away: that one only reads,
// opens no secret, and is what a standing question's own search is made again under.

import type { Agent, Bound, Bounds, Desk, StepName } from "@civicsmith/fleet-agent";
import type { AiPart, Figure } from "@civicsmith/found-ai-gate";
import type { Transcriber } from "@civicsmith/intake-acquisition";
import type { Capturing, RunReader } from "@civicsmith/intake-capture";
import type { Fetching, MandateReader, SourcePlace } from "@civicsmith/intake-fetch";
import type { AsData } from "@civicsmith/intake-file-safety";
import type { Sources } from "@civicsmith/intake-sources";
import type {
  ActiveMemberReader,
  ActiveProjectReader,
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  MaterialForAi,
  NotAnAdministrator,
  NotASession,
  PositionReader,
  ProjectReader,
} from "@civicsmith/kernel-authority";
import type {
  AiCredentialId,
  ContextAbsent,
  ExploringRuns,
  NotJoinedParticipant,
  QuestionsUnready,
  RunAbsent,
  RunBearers,
  RunClosed,
  RunContext,
  SessionReader,
} from "@civicsmith/kernel-credentials";
import type { SearchLevel } from "@civicsmith/kernel-dimension";
import type { Branded, Id, IdKind, Instant, JsonValue, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { ItemHold, ItemKind, ItemRef } from "@civicsmith/kernel-notice";
import type {
  AssistantGate,
  CallContext,
  DoorRequest,
  DryRunMismatch,
  ForeignCode,
  Nature,
  Op,
  OpName,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
  RefusedWhy,
  RunId,
  StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import type { ActReader } from "@civicsmith/kernel-provenance";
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
import type { DraftId, Route, WorkKind, WorkProposalId, WorkRequestId } from "@civicsmith/kernel-work";
import type {
  AccountCode,
  AccountLine,
  AccountOwner,
  AccountsForWork,
  ActEstimate,
  AiAccountId,
  AiId,
  ChooseCode,
  ChooseDetail,
  Chosen,
  Estimate,
  ProviderTrouble,
  Recipient,
  SuggestionsReader,
  UseTotals,
} from "@civicsmith/slice-ai-accounts";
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
import type { Translator } from "@civicsmith/slice-content";
import type { MeasuredReader } from "@civicsmith/slice-contradiction";
import type { Guides, RulesCheck } from "@civicsmith/slice-guides";
import type { Inquiries, QuestionId } from "@civicsmith/slice-inquiry";
import type { FrontierSource, Look, LookId, Looks, LooksPage, PositionMalformed } from "@civicsmith/slice-looks";
import type { InterviewQuestion, Projects } from "@civicsmith/slice-projects";
import type { StandingNewsId, StandingReader } from "@civicsmith/slice-standing";
import type { Steps } from "@civicsmith/slice-steps";
import type { FalseAlarmReader } from "@civicsmith/slice-understanding";
import type { Entities } from "@civicsmith/substrate-entities";

// ---- binding ----

/** What this package declares to the store and to ops: its name, the head, its tables and its dependencies. Every row
 *  of a run over a project carries that project. */
export declare const ASSISTANT_PACKAGE: PackageDeclaration<HeadScope>;
/** What its rows name, for an export. A run's conditions, bounds and end are exported, and so are how each of its
 *  searches came out, that a draft was made and for what field, the finds, and the team's engine for searching the web.
 *  What was asked, found or answered never is; nor a verdict on an answer, which would tell whoever reads the export
 *  who judged which run of their own; nor the engine a member chose for themselves. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:7z23py — Transcripts are internal notes, never in the record
export declare const ASSISTANT_READINGS: OwnerReadings;

/** A find's id kind: prefix `AFIND`, opaque. */
// canon:dcw5xt — An id carries no count and is never issued again
export declare const FIND_ID: IdKind<"AFIND">;
/** A find's id. */
export type FindId = Id<"AFIND">;

/** The handle, given by the composition root to whoever registers what this package fills. */
export type Assistant = Branded<object, "Assistant">;

// ---- what the composition root gives ----

/** What an op is for, when an AI uses it: a closed list, by which it is decided which parts may use which ops. The
 *  proposing uses are apart, since each reaches members only from a part that is to propose such things. */
export type ToolUse =
  /** A search or a read of the record. */
  | "read"
  /** A search or a page of the open web, or a request that the system capture one. */
  | "web"
  | "capture"
  /** A passage worth citing. */
  | "propose_passage"
  /** That a document held bears on something, and what connects them: a question, a theme, or a case it responds to. */
  | "propose_connection"
  /** What a document says, as a thing the record keeps: a line, a date, an amount, a duty, a body, a norm or a
   *  statement of a policy. */
  | "propose_reading"
  /** A question worth asking, what the system noticed put as one among them. */
  | "propose_question"
  /** Another wording of a question. */
  | "propose_version"
  | "propose_hypothesis"
  /** A step for a member to do. */
  | "propose_step"
  /** Whether two sides contradict, or in what respects they may differ. */
  | "propose_judgment"
  /** An option for a plan: how a question might be pursued, or what might be asked of whom. */
  | "propose_option"
  /** What a case's draft may say: its account, what changed in it, or a sentence its evidence does not support. */
  | "propose_account"
  /** A standing request, such as a follow, a sweep or a register's alert, for a member to write. */
  | "propose_standing"
  /** A reading guide. */
  | "propose_guide"
  /** A calculation, or what the columns of a table hold, for a member to run or confirm. */
  | "propose_calculation"
  /** A place in a document that may need redacting. */
  | "propose_redaction";
/** The uses each part has. A part has no other, whatever the member allows. */
// canon:7rnmsg — Every AI call passes the assistant's one seam, and every read it makes goes through its caller class's ops
// canon:px4gjz — In a planning run the assistant drafts no letter
// canon:0gw5ah — A plan of where to look is a proposal, never a fetch
export declare const PART_USES: { readonly [P in AiPart]: readonly ToolUse[] };
/** An op an AI may be offered, by its owner's own handle, and what it is for. */
// canon:rzqj80 — Every use of another package names an item of its contract
export type ToolGiven = {
  readonly op: Op<unknown, JsonValue, string, Exclude<Nature, "authored">>;
  readonly use: ToolUse;
};

/** A kind of work another package asks for that a run may do, and the part it is. `told` is what that package has an AI
 *  told of it, sent word for word in place of the assistant's own instruction, with its digest, or `null`. `only` are
 *  the ops the run may use, where the asking package allows no others, or `null` for those of the part. Whatever they
 *  are, the kind's receiving op is among them. A kind not given is done by members alone. */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
// canon:qtt0qv — The judgment sees only the two sides and their immediate context
export type WorkTaken = {
  readonly kind: WorkKind<JsonValue, JsonValue>;
  readonly part: AiPart;
  readonly told: { readonly text: string; readonly digest: Sha256Hex } | null;
  readonly only: readonly ToolGiven["op"][] | null;
};

/** A field a draft may be made for: the op it is an argument of, its name there, and the part that drafting it is, by
 *  which its AI must have passed: a case's account is one of its own. */
// canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
export type DraftField = {
  readonly op: ToolGiven["op"] | Op<unknown, JsonValue, string, "authored">;
  readonly field: string;
  readonly part: Extract<AiPart, "draft" | "case_account">;
};

/** The door, as the composition root hands it on: `kernel/ops`' `serve`, which admits a credential, asks the gate and
 *  runs the op. */
export type Door = (
  request: Pick<DoorRequest, "op" | "args" | "credential">,
) => Promise<Outcome<JsonValue, ForeignCode, { readonly [part: string]: unknown }>>;

/** One result of a search of the open web, as the service gave it: its address, title and words. */
export type WebResult = { readonly address: string; readonly title: string; readonly says: string };
/** Names an engine that searches the open web, one of the copy's or the one an AI's own search uses: lower-case words
 *  of `[a-z0-9]` joined by underscores, a code whose words are bound at the edge. No engine is named in this package,
 *  and none is assumed. */
export type EngineId = Branded<string, "EngineId">;
/** How an engine is reached, a closed list: an AI's own search, made by its provider as the AI works
 *  (`fleet/agent`'s `Adapter`); the search that the hosting platform offers in the team's own account; or a service
 *  asked with a key of the team's. */
// canon:e0k0v5 — The web is searched with Google unless an administrator or the member chooses another, and an AI with a search of its own uses that
export type EngineReached = "ai_own" | "hosting_account" | "service_key";
/** The search service refused the search, by whatever words of its own. That is said, and another engine offered; it is
 *  never asked in another guise, by another way, or again before it said it may be. */
// canon:4bcd76 — The assistant, whichever provider runs it, meets a refusal by offering the next route, never by getting around it
export type SearchRefused = "search_refused";
/** The engine that serves has not been set up by the team, or no longer is: it lacks its key or its credit. */
export type EngineUnready = "engine_unready";
/** An engine that searches the open web, as the composition root gives it: its name; how it is reached; whether the
 *  team has it set up; and the search itself, made as the act of the member the call acts for. It is asked for words
 *  alone, and is told nothing else of the member, the run or the team; whatever keeps its key adds it, and it never
 *  passes here. It answers the results as the service gave them, and refuses with when to ask again where the service
 *  said. An engine is a service that offers programs its results: no search site's page for people is fetched for
 *  them, by the system or in the team's browser. */
// canon:e0k0v5 — The web is searched with Google unless an administrator or the member chooses another, and an AI with a search of its own uses that
// canon:sepgak — The assistant may read any public site to plan research, and nothing it reads that way enters the record
// canon:rf0e22 — The assistant may request a capture of any public address it discovered while working the question
export type WebEngine = {
  readonly engine: EngineId;
  readonly reached: Exclude<EngineReached, "ai_own">;
  readonly ready: () => Promise<boolean>;
  readonly search: (
    ctx: CallContext,
    words: string,
  ) => Promise<
    Outcome<readonly WebResult[], SearchRefused | EngineUnready | WebUnreached, Pick<RefusedWhy, "askAgain">>
  >;
};
/** The engines a copy has, and the one that serves where neither an administrator nor a member chose, `null` for none.
 *  It is the one place that says which. */
// canon:e0k0v5 — The web is searched with Google unless an administrator or the member chooses another, and an AI with a search of its own uses that
export type WebEngines = { readonly engines: readonly WebEngine[]; readonly usual: EngineId | null };

/** What this package is given at startup: its holds; the door; the worker; the accounts; what issues a run's bearers,
 *  what opens the runs that explore, and what tells whether a session is live; authority's readers; whether a member's
 *  suggestions are on; what work serves; the handles of the packages it reads; the ops an AI may use; the kinds of work
 *  it takes; the fields it may draft for; the engines that search the open web; the clock and the randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type AssistantStart = {
  readonly store: PackageStore;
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
  readonly projects: Projects;
  readonly steps: Steps;
  readonly bias: Bias;
  readonly looks: Looks;
  readonly guides: Guides;
  readonly entities: Entities;
  readonly fetching: Fetching;
  readonly capturing: Capturing;
  readonly sources: Sources;
  readonly tools: readonly ToolGiven[];
  readonly takes: readonly WorkTaken[];
  readonly drafts: readonly DraftField[];
  readonly search: WebEngines;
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
  /** Has the worker take up again each run whose stretch gave no sign of life for ten minutes, three times running at
   *  most, and then ends it; ends each whose bound of time passed, whose credential ended or whose member left; goes on
   *  with one that waited for a provider, a limit's end or room, and makes the switch a member set for when a provider
   *  is still down. */
  // canon:236385 — A member waiting on a provider that is down is told at once and offered the choices
  // canon:trqgam — Partial results survive, and a resumed run continues from its own log
  // canon:amzw46 — A claim carries its time and expires by itself
  | "assistant-runs"
  /** Reads which requests of runs ended (`intake/capture`'s `requestsEnded`), in the phase after the one that ends
   *  them, and goes on with each run that waited, once for each end, an expiry told to it as an end like any other. */
  // canon:3n1hvc — An assistant run waiting on an expiring request is woken once, on the alarm that expires it
  | "assistant-wakes"
  /** Has a member's standing question read, once its search found something new (`standingReading`). */
  // canon:fxg4qc — Every AI run starts at a member's act, with two exceptions
  | "assistant-standing"
  /** Explores a question, on an account whose owner switched it on: for that member where the account is a member's
   *  own, else for the team, each time by a run opened with no session (`AssistantStart.exploring`). */
  // canon:fxg4qc — Every AI run starts at a member's act, with two exceptions
  // canon:bg3m67 — Each account’s owner sets exploring on it to No, Ask every day or Yes
  | "assistant-explore"
  /** Deletes what a run was asked, found and answered that no device took, a day after it ended; of a run that reads
   *  for a standing question, what each reading found and answered, a day after that reading. A run belongs to what it
   *  is over: one over a project that a litigation hold covers, or of which that cannot be asked, keeps its copy until
   *  a device takes it. A hold reaches no other run, and nothing a search of the open web brought: that is deleted in
   *  the transaction that ends the run or the reading, whatever ended it, and never waits for this consumer. */
  // canon:7z23py — Transcripts are internal notes, never in the record
  | "assistant-forgetting";

/** A registration with another package was refused, or an op, a kind of work, a field or an engine given cannot be what
 *  it is given as, as where two engines have one name or the usual one is not among them; the detail names the package,
 *  the op or the engine and carries the code. */
export type RegistrationRefused = "registration_refused";

/** Takes what this package is given, registers its consumers, its items and what removes all it holds of a document
 *  expunged (`intake/capture`'s `registerDocumentForgetter`), provides every op below, and returns the handle, or
 *  refuses. What is so removed is every word read in the document or said of it, in a run under way, an answer no
 *  device has taken and a find alike. The words of a search made by a run that had read it stand in the log of looks,
 *  which this does not reach, and no code can tell whether any came from the document: the run's member is told that
 *  they are left (`RunOwn.wordsLeft`), and `expungeFromAssistant` removes them. An op given as a tool must admit the
 *  assistant's class; one given for a draft must be neither attested nor beyond undoing. Called once by the composition
 *  root, at startup.
 *
 *  Every op here admits a member's session alone, but for the search and the page of the open web, which admit the
 *  assistant in a run. */
// canon:7rprh4 — "Help me write this" never adds a fact, is never offered in a reason or on a refused or irreversible act
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export declare const startAssistant: (
  start: AssistantStart,
) => Outcome<
  Assistant,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly of?: string; readonly code?: string }
>;

// ---- what a member asks for ----

/** What a run is over: a question, which consults no project; a project its member has joined; or the team's record,
 *  for what is asked outside any question and project, which sees what a run over a question sees and consults no
 *  project. */
// canon:4d7cme — A run names its context: a question, a project, or the team's record alone
export type RunOver = RunContext;

/** One turn of a conversation as the member's own device kept it: who said it, the words, and the run it was said in.
 *  It is told to the AI as what was said, and nothing in it counts as read or found.
 *
 *  It is told only where its run was the caller's own and over the same thing as this one, or over no project; where
 *  that run's project, if it had one, is not kept from AI; and where every document that run looked at, by the log of
 *  looks, may still be read in this one. Any other turn is left out, and `RunQuoted.leavesOut` says how many are. */
// canon:7z23py — Transcripts are internal notes, never in the record
// canon:hjk254 — The assistant never reads material under a keep-away limit
// canon:4d7cme — A run names its context: a question, a project, or the team's record alone
export type SaidBefore = { readonly by: "member" | "assistant"; readonly words: string; readonly run: string };

/** What a member asks for. Each is one part, by `ASKED_PARTS`, the field's own (`DraftField`) or its kind's
 *  (`WorkTaken`).
 *
 *  - `ask`: a question in plain words, with what was said before it.
 *  - `explain`: what a charge, a rule or a provision held in the record means.
 *  - `read`: propose what is worth citing in a document, and what it connects to.
 *  - `check`: read what the run is over adversarially, and raise what is found.
 *  - `pursue`: look for what bears on the question, for and against.
 *  - `objective`: look for what the project's condition still lacks (`slice/projects`' `gapsOf`).
 *  - `step`: do a step that a member hands over.
 *  - `suggest`: what might be done next, on a page the member has open.
 *  - `interview`: ask the intake interview's questions, one at a time, skipping what was said.
 *  - `draft`: words for one field, from what the member typed, and from the record only where their suggestions are on
 *    (`AssistantStart.suggestions`).
 *  - `note`: a short account of what a document says about a question, and what it does not.
 *  - `request`: work a package asked for, options for a plan among it. It is for `quoteRun` alone: its run is opened as
 *    the member hands it over (`assistantRoute`), and goes on by `answerWait`. */
// canon:bg71yn — Four roles name what the machine does when it looks: find, pursue, extract, check
// canon:gws219 — The beta offers every built part of the assistant and three more, with investigating, exploring and extracting behind their bars
// canon:zjwnw1 — A request to the assistant is to find, to create or to act, each with its own ceremony
// canon:ahewj0 — The assistant never chooses the question
// canon:tg1zjb — Let the assistant work my objective
// canon:v21az0 — Open a check run on a question or project
export type AskedFor =
  | { readonly is: "ask"; readonly words: string; readonly before: readonly SaidBefore[] }
  | { readonly is: "explain"; readonly what: string; readonly words: string; readonly before: readonly SaidBefore[] }
  | { readonly is: "read"; readonly document: string }
  | { readonly is: "check" }
  | { readonly is: "pursue"; readonly words: string | null }
  | { readonly is: "objective" }
  | { readonly is: "step"; readonly step: string }
  | { readonly is: "suggest"; readonly about: string }
  | { readonly is: "interview"; readonly before: readonly SaidBefore[] }
  | {
      readonly is: "draft";
      readonly field: { readonly op: string; readonly field: string };
      readonly typed: string;
      readonly wants: string | null;
    }
  | { readonly is: "note"; readonly document: string; readonly question: string }
  | { readonly is: "request"; readonly request: string };

/** The part each thing asked for is, by which its AI must have passed; a field's and a request's stand with them. */
// canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
// canon:gws219 — The beta offers every built part of the assistant and three more, with investigating, exploring and extracting behind their bars
export declare const ASKED_PARTS: {
  readonly ask: "ask";
  readonly explain: "explain_rule";
  readonly read: "extract";
  readonly check: "check";
  readonly pursue: "investigate";
  readonly objective: "investigate";
  readonly step: "investigate";
  readonly suggest: "check";
  readonly interview: "interview";
  readonly note: "draft";
};

/** The most characters of one text asked or typed, of a conversation given back, and of the words of one search of the
 *  open web, which are as many as the log of looks keeps (`LOOK_WORDS_MAX`); and the most runs one member may have open
 *  at once, those that wait included and those that read for a standing question not. */
export declare const ASSISTANT_LIMITS: {
  readonly words: 20_000;
  readonly before: 200_000;
  readonly search: 2_000;
  readonly open: 10;
};

/** Everything a run is asked to be: over what; what is asked for; how much it may do, `null` for what is usual in the
 *  part; the run it does again, or `null`; and whom the member has agreed may pay in place of the first. */
export type RunAsked = {
  readonly over: { readonly kind: RunOver["kind"]; readonly item: string | null };
  readonly asked: AskedFor;
  readonly bounds: Partial<Bounds> | null;
  readonly remakes: string | null;
  readonly agreed: readonly AccountOwner[];
};

// ---- before it starts ----

/** Marks what a member was shown before a run: who pays, who receives, the estimate and the bounds. Each quote has one
 *  of its own. */
export type Shown = Branded<string, "Shown">;

/** What a run would take, before anything is sent: its part; what it may do; the most it may do of each thing; the
 *  account and AI that would serve it, and what it is estimated to take, for all its steps; whom the member is still to
 *  be told of; and how many turns of the conversation given back would be left out. `cannot` says why it would not
 *  start now, with what the member could do about it, `null` where it would. `shown` is given back to start it. */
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
  readonly shown: Shown;
};

/** This copy has no worker for the assistant, or it is off. */
// canon:s185ka — Without the assistant's worker, the assistant says the capability is unavailable
export type AssistantUnavailable = "assistant_unavailable";
/** What is asked for cannot be done over that, or is not started so: an objective is a project's, a note is on a
 *  question, and a request's run is opened by handing it over. */
export type AskedElsewhere = "asked_elsewhere";
/** What is asked about is not held, or the call may not see it, or a run over that would not. */
export type SubjectAbsent = "subject_absent";
/** No request of that id waits for the caller, or its kind is not one the assistant does. */
export type RequestAbsent = "request_absent";
/** No draft is made for that field: it states a member's reason for an act, its act is one the assistant is refused or
 *  that cannot be undone, or nobody gave it as one a draft may be made for. */
// canon:dfk3b4 — Whether a draft is a justification is decided by the field it is for, not by the kind of draft
// canon:4kb8pd — No draft is ever placed in a field that states a member's reason for an act
export type FieldNotDrafted = "field_not_drafted";
/** A bound asked is no whole number, or is over the most the part may have; the items do not name it. */
export type BoundsMalformed = "bounds_malformed";
/** The words are blank, hold what is no text, or are over `ASSISTANT_LIMITS`. */
export type WordsMalformed = "words_malformed";
/** The member has as many runs open as they may. */
export type RunsOver = "runs_over";
/** What the member was shown is no longer so: who pays, who receives or what it would take. They look again. */
// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
export type ShownChanged = "shown_changed";

/** Why a run is not started, `slice/ai-accounts`' own reasons among them. */
export type StartCode =
  | AssistantUnavailable
  | AskedElsewhere
  | SubjectAbsent
  | RequestAbsent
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
export declare const quoteRun: Op<RunAsked, RunQuoted, ArgumentsMalformed | NotASession, "look">;

/** Takes what a run is to be and what the member was shown, mints a credential for it, opens it for the member and has
 *  the worker take it up; or refuses. It answers at once: `runProgress` tells how it goes. It keeps the conditions it
 *  is formed under. One `shown` starts one run: given again, it answers that run and opens no other. It is the member's
 *  act, and starts nothing in the record. Rung: reversible, by `stopRun`. */
// canon:fxg4qc — Every AI run starts at a member's act, with two exceptions
// canon:b9vgvb — Minting a credential for the assistant is a member's act, never an AI's
// canon:n2q6py — A run is a recorded object that keeps the conditions it was formed under
// canon:236385 — A member waiting on a provider that is down is told at once and offered the choices
export declare const startRun: Op<
  RunAsked & { readonly shown: string },
  { readonly run: RunId },
  ArgumentsMalformed | NotASession | ShownChanged | StartCode,
  "authored"
>;

// ---- a run ----

/** The conditions a run was formed under: its part, and the version of the instructions its AI was told, one but where
 *  the main program was renewed while the run went on, and then each in turn, with the digest of what an asking package
 *  had its AI told in their place; the lens in force; the question as it stood, by the digest of its words, for a
 *  run over one; the bar of the project, `null` where it has none; the run it does again; and the credential it was
 *  opened under. */
// canon:n2q6py — A run is a recorded object that keeps the conditions it was formed under
// canon:mfjdra — An AI run records the lens it was formed under
export type RunConditions = {
  readonly part: AiPart;
  readonly instructions: readonly string[];
  readonly told: Sha256Hex | null;
  readonly lens: LensStamp;
  readonly question: Sha256Hex | null;
  readonly bar: Bar | null;
  readonly remakes: RunId | null;
  readonly credential: AiCredentialId;
};

/** Why a run waits. Nothing done is lost meanwhile, and nothing more is spent.
 *
 *  - `estimate`: a member handed a request over and is still to see what it would take.
 *  - `payer`: another owner's account would pay from here on, and the member has not agreed; with what it would add.
 *  - `recipient`: what is sent would go to somebody the member was not told of.
 *  - `provider_down`: it is down or very slow. The member may wait, pick another account, or set an instant after which
 *    the run moves by itself if it is still down.
 *  - `member`: nobody is there, and the provider of each account named rules out unattended work on it, in the words
 *    given, and no other account serves the run. It goes on by itself once its member is there again (`attendRun`).
 *  - `until`: a limit or a free amount ends then, or, where no instant is known, room is held by other steps.
 *  - `captures`: requests of the run's are still to be answered.
 *  - `login`: a source asks for a sign-in. `directed` is the place the member directed the run to use, which their open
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
        readonly recipientToTell: Recipient | null;
      }[];
      readonly movesAt: Instant | null;
    }
  | { readonly for: "member"; readonly ruledOut: NonNullable<ChooseDetail["ruledOut"]> }
  | { readonly for: "until"; readonly until: Instant | null }
  | { readonly for: "captures"; readonly until: Instant }
  | { readonly for: "login"; readonly address: string; readonly directed: SourcePlace | null }
  | { readonly for: "paused" };

/** How a run ended: it did what it was asked; another pass would have added nothing; a bound stopped it, which it
 *  names; its member stopped it; its AI's answers could not be read; more was to be sent than its AI takes, or its
 *  provider did not take the form it was asked in, neither of which is the account's fault or the member's; no account
 *  served it, or something it rests on was withdrawn, by the code; it gave no sign of life; or its credential ended or
 *  its member left. A bound names one that was spent, and `at` the step it was in. */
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
  | { readonly why: "bound"; readonly bound: Bound; readonly at: RunStepName }
  | { readonly why: "refused"; readonly code: ForeignCode };

/** What a run is doing, in the words of its table. */
export type RunStepName = Exclude<StepName, "transcribe">;

/** Where a run stands: at work, with the step and the pass; waiting, since when; between two readings of a standing
 *  question, since the last; or ended, when and how. */
export type RunState =
  | { readonly state: "working"; readonly step: RunStepName; readonly pass: number }
  | { readonly state: "between_readings"; readonly since: Instant }
  | { readonly state: "waiting"; readonly wait: RunWait; readonly since: Instant }
  | { readonly state: "ended"; readonly at: Instant; readonly end: RunEnd };

/** Where a run stands as anybody who sees it is told: neither what it waits for nor by what code it was refused, which
 *  tell who pays, who receives and where a sign-in is asked. */
// canon:jghyy1 — Use and cost are tracked per account, per member and per type of use, and the payer sees what it pays for
export type RunStanding =
  | Exclude<RunState, { readonly state: "waiting" | "ended" }>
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
 *  and the proposal's id there, `null` where a member had already done what was proposed. */
export type RunMade = { readonly by: OpName; readonly proposal: WorkProposalId | null };

/** A run as whoever may see it is shown it: its id; the member it is for, whom a label names with the assistant; what
 *  it is over; its conditions; where it stands; how much it did of each thing bounded, counting only what the call may
 *  see; when it was opened; what it made that the call may see; and, once it ended a run it did again, what came of
 *  that run's bias debt. `own` is there for its member alone, with what each bound allowed. No one else is told what
 *  was asked, answered, sent or paid.
 *
 *  A teammate sees a run that looks in order to raise or propose something, over a question or a project they can see.
 *  Any other is seen by its member alone: a conversation, a draft or a note, one over the record, and one that reads a
 *  standing question. */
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

/** What a run's own member is shown of it beside: what it is asked for, `null` once that is deleted; where it stands,
 *  in full; each bound, allowed and consumed, which for a run that reads for a standing question are its last
 *  reading's; what it cost so far, by who paid; each move to another account, and why; and when what it was asked and
 *  answered is deleted if no device takes it first: `null` while it goes on, once it is deleted, and while a litigation
 *  hold covers the project it is over. `wordsLeft` says that a document it read was expunged since, and that the log
 *  still keeps the words of searches it made once it had read it, which may hold some of the document's
 *  (`expungeFromAssistant`). */
// canon:weerrh — A run is bounded, and its bounds are recorded as allowed and consumed
// canon:0c1qrv — The record names which account paid; when no account resolves, the capability says it is unavailable
// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
export type RunOwn = {
  readonly asked: AskedFor | null;
  readonly state: RunState;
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
  readonly forgottenAt: Instant | null;
  readonly wordsLeft: boolean;
};

/** Marks one answer of a run, so that what a member says of it later is known to be of that one: that their device has
 *  it (`answerTaken`), or whether it was right (`judgeAnswer`). It is a keyed digest of the run and of which of its
 *  answers this is, and of none of its words, so it is known for the run's once the words are gone. */
// canon:7z23py — Transcripts are internal notes, never in the record
export type AnswerMark = Branded<string, "AnswerMark">;

/** Takes a run, and answers it. */
// canon:dgrs2v — Read a run: its log, lens, bar and bounds
export declare const readRun: Op<
  { readonly run: string },
  RunShown,
  ArgumentsMalformed | NotASession | RunAbsent,
  "look"
>;

/** Takes a run, a position (or `null`) and a limit, and answers where it looked, oldest first, as the log holds it and
 *  the call may see it. */
// canon:d7c9f2 — The observation log records where a search went, and is never a transcript
// canon:dgrs2v — Read a run: its log, lens, bar and bounds
export declare const runLog: Op<
  { readonly run: string; readonly after: string | null; readonly limit: number },
  LooksPage<Look>,
  ArgumentsMalformed | NotASession | RunAbsent | PositionMalformed,
  "look"
>;

/** Takes what runs are over, or `null` for the caller's own whatever they are over; whether only those not ended; a
 *  position and a limit; and answers the runs the call may see, newest first. */
// canon:jyarfw — The assistant panel
export declare const runs: Op<
  {
    readonly over: { readonly kind: RunOver["kind"]; readonly item: string | null } | null;
    readonly open: boolean;
    readonly after: string | null;
    readonly limit: number;
  },
  LooksPage<RunShown>,
  ArgumentsMalformed | NotASession | PositionMalformed,
  "look"
>;

/** Takes a run of the caller's own, and answers where it stands, what was asked as its AI understood it, how many
 *  looks, pages and proposals it has made, and what it came to, `null` until it has ended and once that is deleted.
 *  What it understood is there from the end of its first step, before anything is proposed, and is `null` until then,
 *  where the check withheld it and once it is deleted. Cheap, for a panel that asks every few seconds. Nothing
 *  unchecked is ever in it.
 *
 *  `mark` is there once the run has ended, whatever it came to, until the copy here is deleted: the member's device
 *  keeps what it was given and says so by `answerTaken`. Of a run that reads for a standing question, what is answered
 *  is the oldest reading no device has taken, `news` says which news it read, and the next is answered once that one is
 *  taken; `news` is `null` for any other run. `searches` are those the run made of the open web, the latest first and
 *  100 at most. */
// canon:gzmswj — A member sees the assistant's progress as it happens, and its answer only after the system's check
// canon:jyarfw — The assistant panel
// canon:e0k0v5 — The web is searched with Google unless an administrator or the member chooses another, and an AI with a search of its own uses that
export declare const runProgress: Op<
  { readonly run: string },
  {
    readonly state: RunState;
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
>;

/** How long after its member was last known to be there a run is still attended, in minutes. */
export declare const ATTENDED_MINUTES: 3;
/** Takes a run of the caller's own, and records that they are there, watching it. The page that shows the run says so
 *  when it opens it and once a minute while it is the page in front of them, and never from a page left open behind
 *  others. A run is attended from the act that starts it, and after each such saying, for `ATTENDED_MINUTES`; a
 *  session that is merely still signed in attends nothing. A run that waits for its member goes on. A saying that is lost
 *  makes a run unattended too soon, and never attended too long. It carries no rung, on the ground of machinery. */
// canon:k9bwdy — Every supported plan states whether its provider's terms allow unattended work, judged objectively
// canon:fxwaxk — An act with no rung states one of four grounds: machinery, who may act, your own settings, or an observation
export declare const attendRun: Op<
  { readonly run: string },
  { readonly run: RunId },
  ArgumentsMalformed | NotASession | RunAbsent | RunClosed,
  "authored"
>;

/** The mark is not one this run gave. */
export type MarkUnknown = "mark_unknown";
/** Takes a run of the caller's own and the mark `runProgress` gave, once the member's device keeps what came with it,
 *  and deletes here what was asked, found and answered, under a litigation hold too, since the device then has it. Said
 *  again it answers the same. What the run proposed stays where it is held; that a draft was made, and the run's
 *  conditions, bounds and log, stay too. A later turn of the conversation is given back by the device (`SaidBefore`).
 *  It carries no rung, on the ground of machinery. */
// canon:7z23py — Transcripts are internal notes, never in the record
// canon:fxwaxk — An act with no rung states one of four grounds: machinery, who may act, your own settings, or an observation
export declare const answerTaken: Op<
  { readonly run: string; readonly mark: string },
  { readonly run: RunId },
  ArgumentsMalformed | NotASession | RunAbsent | MarkUnknown,
  "authored"
>;

/** Takes a run of the caller's own, and ends it, at once and for good. What it proposed stays where it is held, and
 *  what was asked of an AI already may still be charged. No one else ends it, an administrator included. Rung:
 *  terminal. */
// canon:r5nsz0 — A run is driven and closed only by its principal
export declare const stopRun: Op<
  { readonly run: string },
  RunShown,
  ArgumentsMalformed | NotASession | RunAbsent | RunClosed,
  "authored"
>;

/** What a member answers a run that waits: `accept` what it would take, as `quoteRun` showed it for the request;
 *  `agree` that an owner pays; `told`, once they were told of a recipient (`slice/ai-accounts` keeps that); `pick`
 *  another account while a provider is down; `move_at` an instant, to another of the member's accounts, if it is still
 *  down then. To wait is to answer nothing, and to go on without AI is `stopRun`. */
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
export declare const answerWait: Op<
  { readonly run: string; readonly answer: WaitAnswered },
  RunShown,
  ArgumentsMalformed | NotASession | RunAbsent | RunClosed | NotWaited | ShownChanged | ChooseCode,
  "authored"
>;

/** The caller is not signed in at that place, or may not use it. */
export type LoginNotCallers = "login_not_callers";
/** Takes a run of the caller's own and a place they are signed in at, by their own account or one of the team's, and
 *  directs the run to use it, or, with `use` false, no longer. It holds for that run and that place alone, while this
 *  session of the caller's is live. Only this act directs it: nothing an AI, a page or a document says does. Rung:
 *  reversible. */
// canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
export declare const directRunLogin: Op<
  { readonly run: string; readonly place: SourcePlace; readonly use: boolean },
  RunShown,
  ArgumentsMalformed | NotASession | RunAbsent | RunClosed | LoginNotCallers,
  "authored"
>;
/** Takes a run of the caller's own that waits for a sign-in at a place they directed it to use, and the secret their
 *  page holds, and opens the place for that run through `intake/fetch` (`openSourceSignIn`), answering until when; or
 *  refuses, a refusal of fetch's by its own code. The member's open page asks it when it finds the run waiting so, and
 *  never on a timer or because it was opened: with no page open the run waits. Neither the secret nor the opening is in
 *  any row, log, bearer or answer: the opening is held in memory for that run alone, is put by this package itself into
 *  what the run then asks (`assistantDesk`), and where it is lost or has ended the page is asked again. A refusal for
 *  the team's browser says what is wrong with it, or when to ask again. It carries no rung, on the ground of
 *  machinery. */
// canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
// canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
// canon:fxwaxk — An act with no rung states one of four grounds: machinery, who may act, your own settings, or an observation
export declare const openRunLogin: Op<
  { readonly run: string; readonly place: SourcePlace; readonly secret: unknown },
  { readonly until: Instant },
  ArgumentsMalformed | NotASession | RunAbsent | RunClosed | NotWaited | LoginNotCallers | ForeignCode,
  "authored"
>;

// ---- what it says ----

/** What a sentence rests on, each something this run read: words of a document at their place; a thing the record
 *  holds, such as an amount, a calculation or a norm; or a look and how it came out. */
// canon:ba8n5t — No rule and no fact comes from a model's own knowledge
export type Rest =
  | { readonly on: "words"; readonly document: Id<string>; readonly address: string; readonly quote: string }
  | { readonly on: "held"; readonly id: Id<string> }
  | { readonly on: "look"; readonly level: SearchLevel; readonly found: boolean };
/** A sentence of the assistant's, and what it rests on: a quote; a figure; what a rule says; that something is not
 *  held, at the levels looked at; or what ties the others together. */
export type Sentence = {
  readonly words: string;
  readonly says: "quote" | "figure" | "rule" | "not_held" | "joins";
  readonly rests: readonly Rest[];
};

/** Why the check withheld a sentence: its quote is not, word for word, what the run read there; its figure is none that
 *  a record read gave; its rule is not one the record or a profile gave; it says something is absent and no look says
 *  so; it states a cause no source or concluded finding does; it gives a verdict, a likelihood or a rating; it states
 *  significance, or speaks for a population with no recorded draw; or it rests on nothing. */
// canon:mm1ddk — The assistant produces no figure from its own knowledge
// canon:ba8n5t — No rule and no fact comes from a model's own knowledge
// canon:8hbfjw — The assistant never infers a cause
// canon:t52pyd — An answer in Civicsmith's own voice shows each baseline and the measured difference, and gives no verdict
// canon:8xbhx6 — The assistant never states significance, or a claim about a population without a recorded draw
export type Withheld =
  | "quote_not_read"
  | "figure_not_read"
  | "rule_not_read"
  | "absence_not_looked"
  | "cause_not_sourced"
  | "verdict_given"
  | "significance_stated"
  | "rests_on_nothing";

/** What a run came to, after the check. A sentence that failed it is left out, never reworded, and `withheld` says why,
 *  once for each. An answer with none left says that it could not be established. The one question back, and what
 *  `runProgress` says was understood, are the AI's own words and rest on nothing, so they are checked as a sentence
 *  that only joins others is: one that states a figure, a quote, a rule, an absence, a cause or a verdict is withheld.
 *  Everything here is the machine's work, and no part of the record.
 *
 *  - `answer`: with one question back where it could not tell what was meant, and the acts it offers next, such as one
 *    that would find what is not held: each opens where the member does it, and does nothing by itself. `legal` says
 *    that it speaks of what a law or rule says, which is information and no advice.
 *  - `draft`: for a field, in one framing or more, with the mark to keep beside the words when a member saves them.
 *  - `note`: beside a document, on a question.
 *  - `interview`: the next question to ask, in words; or, once all were asked, the answers for the member to check.
 *  - `proposed`: what it raised stands in `RunShown.made`; here is how many it held back as failing the check. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
// canon:gzmswj — A member sees the assistant's progress as it happens, and its answer only after the system's check
// canon:ej0xnp — The assistant answers only from what the team holds
// canon:fen5qw — A note beside a source ties every sentence to a quote and is never shown in place of the source
// canon:1kymdt — The intake interview asks the same questions with or without the assistant
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
// canon:gkk1bp — The assistant may initiate an act, which then runs with the member acting
export type RunResult = { readonly withheld: readonly Withheld[] } & (
  | {
      readonly is: "answer";
      readonly sentences: readonly Sentence[];
      readonly asksBack: string | null;
      readonly offers: readonly { readonly act: OpName; readonly on: ItemRef | null }[];
      readonly legal: boolean;
    }
  | {
      readonly is: "draft";
      readonly framings: readonly {
        readonly draft: DraftId;
        readonly words: string;
        readonly rests: readonly Rest[];
      }[];
    }
  | { readonly is: "note"; readonly document: Id<string>; readonly sentences: readonly Sentence[] }
  | {
      readonly is: "interview";
      readonly next: { readonly to: InterviewQuestion; readonly words: string } | null;
      readonly answers: readonly { readonly to: InterviewQuestion; readonly words: string; readonly draft: DraftId }[];
    }
  | { readonly is: "proposed"; readonly heldBack: number }
);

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
} & Verdict;
/** Whether an answer was right, and, only where it was not, the kind of what was wrong. */
// canon:vm8xj2 — Once the assistant answers what a charge or a rule means, its accuracy is measured over time and each wrong answer traced to its cause
export type Verdict =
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
export declare const judgeAnswer: Op<
  { readonly run: string; readonly mark: string } & Verdict,
  AnswerJudged,
  ArgumentsMalformed | NotASession | RunAbsent | MarkUnknown | AnswerAbsent,
  "authored"
>;
/** Takes a part, and answers, of the judged answers the call may see, how many of the part's there were in each month,
 *  by AI and instructions, with how many were right, and of those that were not, how many for each cause, so that the
 *  two add up to all. Which runs they were, and whose, is told to nobody, here or in an export, and none stands for the
 *  answers nobody judged. One is seen by whoever sees what its run was over; one it may not see is in no figure. */
// canon:m3nb22 — A count is a disclosure
// canon:vm8xj2 — Once the assistant answers what a charge or a rule means, its accuracy is measured over time and each wrong answer traced to its cause
export declare const answersJudged: Op<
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
>;

/** Nothing of that id is kept with words in it, the words of a run's searches in the log of looks among them, or the
 *  call may not see it. */
export type NothingThere = "nothing_there";
/** Takes a run of the caller's own, or a find, with the ground and why, and removes its words for good: what was asked,
 *  found and answered, or how the find was judged and why it was set aside. It leaves a tombstone, and a verdict on an
 *  answer, which holds no words, still counts. A run under way goes on with nothing of what it had found. What runs
 *  hold of a document goes with the document (`startAssistant`).
 *
 *  The words of the run's searches of the open web, which its AI wrote from what was asked and read, stand in the log
 *  of looks: once the rest is gone, they are expunged there one by one as the same act of the caller's, on the same
 *  ground (`slice/looks`' `expungeWords`). `left` names each look whose words stay, with the log's own code for why, as
 *  where a litigation hold stands anywhere in the team, which stops the confidential ground there. Said again, it takes
 *  up those that are left; for a find there are none.
 *
 *  The confidential ground waits, and the other three go on, while a litigation hold covers the project that the run is
 *  over; for a find, which belongs to no project, while any stands; and for either where that cannot be asked. Admitted
 *  to a session of a member who holds contribute. Rung: terminal; it can never be undone. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export declare const expungeFromAssistant: Op<
  {
    readonly what: { readonly run: string } | { readonly find: string };
    readonly ground: AsData<ExpungeGround>;
    readonly reason: string;
  },
  { readonly expunged: true; readonly left: readonly { readonly look: LookId; readonly why: ForeignCode }[] },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | NothingThere
  | GroundIncomplete
  | HoldInPlace
  | HoldUnknown
  | WordsMalformed,
  "authored"
>;

/** Takes the handle and a draft's id, and answers when it was made, for whom, for what field and the digest of its
 *  words, or `null` for none made here: for a package that keeps a `DraftMark` and would know that it is true. */
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
export declare const draftMade: (
  assistant: Assistant,
  draft: DraftId,
) => {
  readonly at: Instant;
  readonly for: Actor;
  readonly field: { readonly op: OpName; readonly field: string } | null;
  readonly words: Sha256Hex;
} | null;

// ---- the open web, in a run ----

/** The search or the page was not reached. */
export type WebUnreached = "web_unreached";
/** What is asked for is about a registered person whom no member has tied to the run's question, or to one its project
 *  draws on: it names them by id or by a name the registry holds. */
// canon:h4q6j7 — The assistant gathers about a person only when a member has tied that person to the question, and only up to a fixed amount per run
export type PersonNotTied = "person_not_tied";
/** No engine serves: neither the member nor an administrator chose one, and the copy has none that is usual. */
export type SearchAbsent = "search_absent";
/** This copy has no engine of that name. */
export type EngineUnknown = "engine_unknown";

/** What made a search of the open web: an engine of the copy's (`WebEngine`); or a run's AI by a search of its own,
 *  with the engine it used, by the code its adapter has for it (`fleet/agent`'s `Adapter.engines`), `null` where the
 *  provider does not say or names one the adapter does not know: the member is then told the AI alone. */
// canon:e0k0v5 — The web is searched with Google unless an administrator or the member chooses another, and an AI with a search of its own uses that
export type SearchedBy =
  | { readonly by: "engine"; readonly engine: EngineId }
  | { readonly by: "ai"; readonly ai: AiId; readonly engine: EngineId | null };
/** How a search came out: it gave results, or none; the service refused it; it was not reached; or its engine was not
 *  set up. */
export type SearchCame = "found" | "nothing_found" | "refused" | "unreached" | "unready";
/** A search of the open web that a run made, and all that is kept of it: when; by what; the words asked; how it came
 *  out; and, where the service that refused it said, from when it may be asked again, else `null`.
 *
 *  It stands in the log of looks, at the internet's level, under the run, as `look`: the words are the look's subject,
 *  and its detail holds the engine and how it came out, each a code. The words are kept there alone and read from
 *  there; the rest is kept with the run too. They are `null` once expunged, and where an AI's provider does not say
 *  them or says blank ones. The log takes no look whose subject is not said, so such a search has no look, `look` is
 *  `null`, and it is kept with the run alone. An AI's own words longer than `ASSISTANT_LIMITS.search` are kept up to
 *  that length, and `cut` says so.
 *
 *  The results are held with the run until it ends, or the reading for a standing question does, a wait included; they
 *  are deleted as that is recorded, a litigation hold or none, and are in no log, answer or export. `captures` says
 *  whether an address among them could be captured at the assistant's request, which it cannot where an AI's provider
 *  hands its results to nobody. `others` are the engines that are set up and that the member could choose in place of
 *  one that refused, was not reached or is not set up (`chooseSearch`), which serve from the run's next search on;
 *  there are none otherwise. An AI's own search that was refused or failed is no exception: the words go to no second
 *  company until the member chooses. */
// canon:e0k0v5 — The web is searched with Google unless an administrator or the member chooses another, and an AI with a search of its own uses that
// canon:4bcd76 — The assistant, whichever provider runs it, meets a refusal by offering the next route, never by getting around it
// canon:d7c9f2 — The observation log records where a search went, and is never a transcript
export type WebSearched = {
  readonly at: Instant;
  readonly by: SearchedBy;
  readonly words: string | null;
  readonly cut: boolean;
  readonly look: LookId | null;
  readonly came: SearchCame;
  readonly askAgain: Instant | null;
  readonly captures: boolean;
  readonly others: readonly EngineId[];
};

/** The engines a member may choose among, with how each is reached and whether the team has it set up; the one an
 *  administrator chose for the team, and the one the caller chose for themselves, each `null` for none; and the one
 *  that serves the caller now, `null` where none does. The caller's own goes first, then the team's, then the usual one
 *  (`WebEngines`). A choice that is no longer set up is never passed over in silence: the search says so. */
export type SearchSettings = {
  readonly engines: readonly {
    readonly engine: EngineId;
    readonly reached: Exclude<EngineReached, "ai_own">;
    readonly ready: boolean;
  }[];
  readonly team: EngineId | null;
  readonly own: EngineId | null;
  readonly serves: EngineId | null;
};
/** Answers which engines search the open web for the caller. Any member may ask. An AI that has a search of its own
 *  uses that, whatever is chosen here, and `WebSearched` says which it was. */
// canon:e0k0v5 — The web is searched with Google unless an administrator or the member chooses another, and an AI with a search of its own uses that
export declare const searchSettings: Op<Record<never, never>, SearchSettings, ArgumentsMalformed | NotASession, "look">;
/** Takes an engine, or `null` for the usual one, and sets it as the team's, for every search made for a member who
 *  chose none and for work of no one member's. Admitted to an administrator's session. Rung: reversible. */
// canon:e0k0v5 — The web is searched with Google unless an administrator or the member chooses another, and an AI with a search of its own uses that
export declare const setTeamSearch: Op<
  { readonly engine: string | null },
  SearchSettings,
  ArgumentsMalformed | NotASession | NotAnAdministrator | EngineUnknown | EngineUnready,
  "authored"
>;
/** Takes an engine, or `null` for the team's, and sets it as the caller's own, for the searches made for them from the
 *  next on, in a run under way too. In a run of theirs whose AI had a search of its own refused or fail before this
 *  act, the engine that then serves them takes its place from the next step to the run's end, the same one as before
 *  included: it is by this act alone that it does. It carries no rung, on the ground of the caller's own settings. */
// canon:e0k0v5 — The web is searched with Google unless an administrator or the member chooses another, and an AI with a search of its own uses that
// canon:fxwaxk — An act with no rung states one of four grounds: machinery, who may act, your own settings, or an observation
export declare const chooseSearch: Op<
  { readonly engine: string | null },
  SearchSettings,
  ArgumentsMalformed | NotASession | EngineUnknown | EngineUnready,
  "authored"
>;

/** The address is not one the run was shown, so it may be one an AI composed. */
// canon:rf0e22 — The assistant may request a capture of any public address it discovered while working the question
export type AddressComposed = "address_composed";
/** The address was shown by the run's member alone. A run directs a fetch only of what may be captured at its request
 *  (`runMandate`), and the one that fetches is not told that this would only be read. */
export type AddressUndirected = "address_undirected";
/** The address was shown only by a confidential document of the record: material limited to projects, or from a source
 *  whose identity is withheld or not yet stated. Visiting it could tell its owner who has the document, so it is
 *  neither read nor captured at the assistant's request: the assistant names it, and a member decides. Which of the two
 *  it is, the code does not say. */
// canon:rf0e22 — The assistant may request a capture of any public address it discovered while working the question
export type AddressInConfidence = "address_in_confidence";

/** Takes words, at most `ASSISTANT_LIMITS.search` characters, and answers what a search of the open web gives for them,
 *  and by which engine, each address as the service gave it. The words go to that service, as the act of the run's
 *  member; the engine is the one that serves that member (`SearchSettings`), or the team's for a run of no one
 *  member's. Where it refuses, no other is tried in its place: the refusal says when to ask again where the service
 *  said (`askAgain`), and the member is told and offered another (`WebSearched`). An AI that has a search of its own is
 *  not offered this one, unless that was refused or failed in the run and the member has chosen an engine since
 *  (`chooseSearch`). Admitted to the assistant alone, in a run whose part has the use `web`. */
// canon:e0k0v5 — The web is searched with Google unless an administrator or the member chooses another, and an AI with a search of its own uses that
// canon:sepgak — The assistant may read any public site to plan research, and nothing it reads that way enters the record
// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
export declare const searchWeb: Op<
  { readonly words: string },
  { readonly engine: EngineId; readonly results: readonly WebResult[] },
  ArgumentsMalformed | PersonNotTied | SearchAbsent | EngineUnready | SearchRefused | WebUnreached,
  "look"
>;

/** Takes the address of a public page, and answers its words and the addresses on it, fetched by the system as the act
 *  of the run's member. The address must stand word for word in what this run was shown: the results a search handed
 *  over, whichever engine made it, an AI's own among them; a page read here; what the record answered it, but for a
 *  confidential document; or what its member wrote. It is looked for while the run holds what it was shown. One does
 *  not count as shown that the run had itself sent before, in the argument of any op or the words of an AI's own
 *  search; nor one that stands only in what an AI wrote, in this run or another, a search's summary or a proposal read
 *  back among it: any of those could carry the record's contents out. The page is no capture, and nothing of it enters
 *  the record. A refusal of fetch's has its own code, and carries on when to ask again and what is wrong with the
 *  team's browser, where fetch says them (`askAgain`, `browser`). Admitted as `searchWeb`. */
// canon:sepgak — The assistant may read any public site to plan research, and nothing it reads that way enters the record
// canon:9hp1m2 — The assistant never touches the provenance chain and never performs a capture
// canon:rf0e22 — The assistant may request a capture of any public address it discovered while working the question
export declare const readWebPage: Op<
  { readonly address: string },
  { readonly title: string | null; readonly words: string; readonly addresses: readonly string[] },
  ArgumentsMalformed | AddressComposed | AddressUndirected | AddressInConfidence | WebUnreached | ForeignCode,
  "look"
>;

// ---- what it finds for a question ----

/** How a find bears on a question, as the machine judges it: a signal, labeled, with how it was worked out and how
 *  often the AI that judged it was measured to raise a false alarm. It is no grade and no score, orders nothing, hides
 *  nothing, and is never of a person. */
// canon:1e657q — Signal
// canon:zq7qze — The system's judgment of a find is a labeled signal, never a grade, a stored score or a ranking
// canon:v4jmhb — No single confidence score, no ranking by density of connections, and a proposed connection is never presented as a connection
export type Signal = {
  readonly bears: "supports" | "cuts_against" | "unclear";
  readonly how: string;
  readonly falseAlarms: Figure;
};
/** Something exploring found for a question: what, by its id; the signal; and when. Which account paid is told to its
 *  owners alone, by `slice/ai-accounts`. */
export type Find = {
  readonly find: FindId;
  readonly question: QuestionId;
  readonly found: Id<string>;
  readonly signal: Signal;
  readonly at: Instant;
  readonly setAside: { readonly by: Actor; readonly at: Instant } | null;
};
/** Takes a question, a position (or `null`) and a limit, and answers what exploring found for it that the call may see,
 *  newest first, whichever way it bears. */
// canon:qr7tsf — The system, the AI included, takes steps, explores where switched on, has its own hunches and leads, judges finds and offers them
export declare const finds: Op<
  { readonly question: string; readonly after: string | null; readonly limit: number },
  LooksPage<Find>,
  ArgumentsMalformed | NotASession | SubjectAbsent | PositionMalformed,
  "look"
>;
/** No find of that id is held that the call may see. */
export type FindAbsent = "find_absent";
/** Takes a find and why, or `null`, and sets it aside: it is kept, and offered to nobody again. A member uses one by
 *  citing what was found, holding a hypothesis or planning a step, each where it is kept. Admitted to a session of a
 *  member who sees the question. Rung: reversible. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export declare const setFindAside: Op<
  { readonly find: string; readonly why: string | null },
  Find,
  ArgumentsMalformed | NotASession | FindAbsent | WordsMalformed,
  "authored"
>;

// ---- how much of what it proposed was used ----

/** Of proposals made, in the order given, whether a member cited each in a finding, a conclusion or an account: `null`
 *  where the call may not see it. */
// canon:c3k9hv — The ratio of what the machine proposed to what members cited is published, per run and per project
// canon:w82k0g — A machine-proposed row is part of a finding only when a member cites it
export type CitedReader = (ctx: CallContext, proposals: readonly WorkProposalId[]) => readonly (boolean | null)[];
/** A reader of what was cited is registered already for that package. */
export type CitedRegistered = "cited_registered";
/** Takes the handle, a package that receives proposals and its reader, and registers it; there is one for each. What a
 *  package with none received is told as proposed and not known to be cited. */
// canon:c3k9hv — The ratio of what the machine proposed to what members cited is published, per run and per project
export declare const registerCited: (
  assistant: Assistant,
  owner: PackageName,
  reader: CitedReader,
) => Outcome<true, CitedRegistered>;
/** Takes a run or a project, and answers how many proposals the assistant made there, by the op that holds them, how
 *  many of them members cited, and of how many that cannot be told. Those the call may not see are in no figure. */
// canon:c3k9hv — The ratio of what the machine proposed to what members cited is published, per run and per project
// canon:m3nb22 — A count is a disclosure
export declare const proposedAndCited: Op<
  { readonly run: string } | { readonly project: string },
  readonly { readonly by: OpName; readonly proposed: number; readonly cited: number; readonly notKnown: number }[],
  ArgumentsMalformed | NotASession | RunAbsent | SubjectAbsent,
  "look"
>;

// ---- a connection's test ----

/** Takes an account the caller may set, and has its AI asked one harmless thing, with none of the team's material in
 *  it; answers whether it answered, the name that did, and what went wrong. The call is counted as any is, and what
 *  comes of it is kept with the account. Rung: reversible. */
// canon:7gsw18 — Connect an AI
// canon:7rnmsg — Every AI call passes the assistant's one seam, and every read it makes goes through its caller class's ops
export declare const testConnection: Op<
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
    >,
  "authored"
>;

// ---- with no member present ----

/** What a reading waits out, and never ends for: its run waits (`RunWait`), and goes on by itself once a provider
 *  answers or a limit ends, or once its member has agreed who pays or been told who receives. */
// canon:236385 — A member waiting on a provider that is down is told at once and offered the choices
// canon:fystn8 — A member is told before first use that their questions and the material read go to the provider and its host
export type ReadingWaits = Extract<
  ChooseCode,
  "provider_down" | "payer_not_agreed" | "recipient_not_told" | "limit_reached" | "free_amount_used" | "room_taken"
>;
/** Why a standing question's news is read by no machine this time: no worker, no account that serves it, reading for it
 *  not allowed, its credential ended, its member gone, its project not open, or a run that ended before it answered.
 *  The news reaches its member all the same. */
export type NotRead =
  | AssistantUnavailable
  | Exclude<ChooseCode, ReadingWaits>
  | "reading_off"
  | "credential_ended"
  | "member_left"
  | "project_not_open"
  | "reading_ended";
/** Takes the handle, and returns what fills the slot of `slice/standing`, which keeps standing questions: it searches
 *  again on a question's schedule, with no AI, for its member who is away, and tells them what is new.
 *
 *  `allow` opens the one run that will read for a question until its last day, or for a year, the longest a credential
 *  lasts. The account's owner must have switched standing questions on, and a member's own subscription is off for them
 *  until that member does. Where the terms of an account's provider rule unattended work out, that account reads for no
 *  question, and with no other to serve it is refused `unattended_ruled_out`. It refuses by a code of `StartCode`, or `words_malformed`. `read` has that run read what is
 *  new, at once or when what it waits for has come; news given again is read once. What of it the run may not see it
 *  leaves out. It refuses, and `ended` tells, by a code of `NotRead`. `ended` tells that a reading was made, and never
 *  what it answered: that is read by `runProgress`, and goes from here as any answer does. No reading begins after the
 *  last day: news still waiting then is told as `reading_ended`. `end` closes the run, and answers once it is closed.
 *
 *  Each reading is bounded by itself, by what is usual in the part: a reading that spends a bound ends, and the run
 *  stays open for the next. What a reading found and answered is deleted once the member's device has taken it, or a
 *  day after it. The question's own words, which `slice/standing` keeps as well, the run holds until it closes.
 *
 *  A run so opened only reads: its gate admits no op that proposes, and it asks for no capture. It works by its own
 *  credential, which its member minted by `allow`, and never as a member away. */
// canon:xrdpye — A member's standing question that runs without a member's act only reads
// canon:jhjpfs — A member's own subscription may serve that member's unattended work, off until that member switches it on
// canon:s7qamn — Only when something new turns up does the assistant read it
// canon:fxhvg0 — A run is resumed only under the credential that opened it
// canon:weerrh — A run is bounded, and its bounds are recorded as allowed and consumed
// canon:7z23py — Transcripts are internal notes, never in the record
export declare const standingReading: (assistant: Assistant) => StandingReader;

// ---- what it puts before members ----

/** What an item about a run that waits says. */
export type RunWaitsCode = Exclude<RunWait["for"], "captures" | "paused" | "until">;
/** What an item about a run that ended says. */
export type RunEndedCode = RunEnd["why"];
/** What an item about a find says. */
export type FindCode = Signal["bears"];
/** The kinds of item, for the composition root to bind.
 *
 *  *A run waits for you,* a To-do, to its member alone; it leaves once answered, or once the run ends. *A run ended,* a
 *  Status item, to its member alone, once, where they did not watch it end. *Something was found,* a Noticed item, once
 *  for each find and member, to whoever is told what is found for the question (`slice/steps`' `toldOfFinds`),
 *  whichever way it bears and in no order of its own; a project may set it aside. What a standing question's reading
 *  brought is told by the package that keeps the question. */
// canon:n6g1rj — A find goes once to each joined member of every project drawing on the question, in the queue and never by email
// canon:236385 — A member waiting on a provider that is down is told at once and offered the choices
export declare const ASSISTANT_ITEMS: readonly [
  runWaits: ItemKind<RunWaitsCode>,
  runEnded: ItemKind<RunEndedCode>,
  found: ItemKind<FindCode>,
];

// ---- the seam ----

/** Takes the handle, and returns what the worker asks of the main program, for the entrypoint that it alone is bound
 *  to.
 *
 *  It is the one place where a run's AI is let speak. At every request it makes the run's own context from the bearer
 *  presented, and halts where that fails, where the run is not live or not this stretch's, where its member has left or
 *  no longer has its project, or where the project or the team is kept from AI. Before a step it chooses the account,
 *  the AI and the room as `slice/ai-accounts` has it; what that refuses becomes the run's wait or its end. It hands on
 *  the door chosen with the account (`Chosen.door`), as `AiAsked.door`.
 *
 *  At each step and each call it says whether the member is there (`UseAsked.present`, and `credential`'s own), by
 *  `attendRun`: a run that reads for a standing question is never attended, and a translation, made in its member's
 *  call, always is. Where a call is refused `unattended_ruled_out`, since the member left after the step was chosen, or
 *  `no_ai_offered`, since a newer list has the plan or the AI in an entry this release can't read, the step is chosen
 *  again: it goes to the next account that serves it, or the run waits or ends as that choice has it.
 *
 *  It judges again, before each step and each call, whether every document whose words the run holds may still be read
 *  in it: limited to a project the run is not over, kept from AI or expunged since, it goes from what the run found,
 *  and a step whose AI was already given it is begun anew without it.
 *
 *  Before each call it asks the bounds, then what the account presents, which it hands on for that call and keeps
 *  nowhere; it keeps the call's id with the account it is charged to. What a call took is counted before anything else
 *  is judged, whether the run is live or over, and again once more is known of it. One that leave was given for and
 *  that is told of by nobody within an hour is counted as made, with nothing known of what it took. A call that
 *  `askOnce` made is counted alike.
 *
 *  A tool is used at the door, with the run's bearer, and what it answered is kept with the run, since the check is
 *  made against that and nothing else. One aimed at a registered person whom no member tied to the run's question, or
 *  to one its project draws on, is refused `person_not_tied`, the words of any search included. That a name the
 *  registry does not hold is a person's no code can tell; there the rule its AI is told holds, and the test that it
 *  keeps to it.
 *
 *  An AI that has a search of its own, by the adapter it is asked through, uses that and is offered no other, in a part
 *  that has the use `web`; its leave says how many it may make, by what is left of the bound. What it searched is told
 *  with its call: each is counted, and written to the log, and its results are held as any search's are, or dropped
 *  unread where the run or this stretch is over; none is taken from a call told of later. The system sees the words
 *  only then, so one aimed at a person whom no member tied to the question cannot be refused beforehand: the log says
 *  that it was made, nothing it brought is kept, and the step is begun anew without it. An AI whose own search was
 *  refused is given no more of them in that run; one whose search only failed may make another. Either is offered the
 *  system's from the next step after its member chose an engine (`chooseSearch`), and not before: until then, and in a
 *  run of no one member's, the run goes on without.
 *
 *  A request to capture is judged here before it reaches the door, by the same rule as a page to be read
 *  (`readWebPage`), so that the AI and the member are told why: composed, the member's own, or in a confidential
 *  document. What let it pass is known while the run holds what it was shown, and the request ends with its run. Where
 *  it is to be signed in, the AI names the place alone, and this puts in the opening that `openRunLogin` holds. No
 *  opening is ever shown to an AI or taken from one, and with none the run waits for its member (`RunWait`'s `login`).
 *
 *  A step's answer is checked here before anything is made of it, and nothing is proposed before what was understood
 *  can be shown; what passes is proposed at its owner's op by code. What may already have been proposed is looked for
 *  there before it is proposed again. */
// canon:7rnmsg — Every AI call passes the assistant's one seam, and every read it makes goes through its caller class's ops
// canon:50n2r8 — Keep-away binds every account
// canon:hjk254 — The assistant never reads material under a keep-away limit
// canon:jghyy1 — Use and cost are tracked per account, per member and per type of use, and the payer sees what it pays for
// canon:86ma6q — A run checks its own work before proposing, with the system's own checks
// canon:h4q6j7 — The assistant gathers about a person only when a member has tied that person to the question, and only up to a fixed amount per run
// canon:qgp0q3 — The assistant never explores a person on its own
// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
// canon:k9bwdy — Every supported plan states whether its provider's terms allow unattended work, judged objectively
// canon:e0k0v5 — The web is searched with Google unless an administrator or the member chooses another, and an AI with a search of its own uses that
// canon:rf0e22 — The assistant may request a capture of any public address it discovered while working the question
// canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
export declare const assistantDesk: (assistant: Assistant) => Desk;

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
 *  reads; and, in every run, the read of the team's time zone, which counting its days asks. */
// canon:7rnmsg — Every AI call passes the assistant's one seam, and every read it makes goes through its caller class's ops
// canon:weerrh — A run is bounded, and its bounds are recorded as allowed and consumed
// canon:kh3511 — The assistant's fences are admission rules on its caller class, stated once in the kernel
export declare const assistantGate: (assistant: Assistant) => AssistantGate<GateCode>;

/** Takes the handle, and returns the assistant's route. It keeps the request and opens for it, in the member's own
 *  call, a run that waits until the member has seen what it would take and accepts (`RunWait`'s `estimate`); or
 *  refuses, by a code of `StartCode`. The run is over the question or the project that the request concerns, and over
 *  the team's record where it concerns neither. A request given again keeps the run it has. */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export declare const assistantRoute: (assistant: Assistant) => Extract<Route, { readonly route: "assistant" }>;

/** Takes a request's id, and answers the run that does it, or `null`: for the member's own list of work. */
export declare const runOfRequest: Op<
  { readonly request: string },
  { readonly run: RunId | null; readonly request: WorkRequestId },
  ArgumentsMalformed | NotASession | RequestAbsent,
  "look"
>;

// ---- what it fills for others ----

/** Takes the handle, and returns whether a call may see a run, for the authority `run` of the log of looks and for the
 *  act that directed a fetch. */
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
export declare const runSeen: (assistant: Assistant) => ActReader;
/** Takes the handle, and returns whose a run is, for `intake/capture`. */
export declare const runMember: (assistant: Assistant) => RunReader;
/** Takes the handle, and returns the versions of the instructions a run was told, in turn, as `RunConditions` holds
 *  them, or `null` for no such run, for `slice/plans`, which keeps them with what the run proposed. Internal: it
 *  applies no sight. */
// canon:n2q6py — A run is a recorded object that keeps the conditions it was formed under
export declare const runInstructions: (assistant: Assistant) => (run: RunId) => readonly string[] | null;
/** Takes the handle, and returns what a run directs, for `intake/fetch`: its member; an address that stands word for
 *  word in the results a search handed over, in a page the system fetched during the run, or in what the run read of a
 *  held document that isn't confidential (`AddressInConfidence`), and no other, looked for while the run holds them,
 *  and so none once it has ended; whatever `readWebPage` was asked, since a mandate is not told whether a fetch is to
 *  read or to capture; nothing that only finishes a member's act; and a place its member directed it to use, while
 *  their session is live. */
// canon:rf0e22 — The assistant may request a capture of any public address it discovered while working the question
// canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
export declare const runMandate: (assistant: Assistant) => MandateReader;
/** Takes the handle, and returns the places runs proposed to look, for the frontier's channel `proposal`, at the
 *  internet and at the documents' level. A place stays known once it was looked at. */
// canon:d8fea6 — A proposed area to explore is never indistinguishable from a member's lead
export declare const placesProposed: (assistant: Assistant, level: SearchLevel) => FrontierSource;
/** Takes the handle, and returns runs as work made under a lens, for `slice/bias`, but for those seen by their member
 *  alone. */
// canon:mfjdra — An AI run records the lens it was formed under
export declare const runsUnderLens: (assistant: Assistant) => WorkProductSource;
/** Takes the handle, and returns how the AI of a run was measured at judging pairs, for `slice/contradiction`; `null`
 *  where the test the list tells of measured no such thing under those instructions. */
// canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
export declare const measuredAtJudging: (assistant: Assistant) => MeasuredReader;
/** Takes the handle, and returns how often the AI of a run was measured to raise a false alarm, for
 *  `slice/understanding`. */
// canon:gws219 — The beta offers every built part of the assistant and three more, with investigating, exploring and extracting behind their bars
export declare const measuredFalseAlarms: (assistant: Assistant) => FalseAlarmReader;
/** Takes the handle, and returns the translator for `slice/content`. It is asked in a member's call, chooses the
 *  account as the part `draft`, asks one thing of one AI and opens no run. It is refused unless every project the
 *  document is limited to lets an AI have it, as `intake/capture`'s `documentFacts` tells them whatever the caller may
 *  see. */
// canon:hjk254 — The assistant never reads material under a keep-away limit
// canon:7rnmsg — Every AI call passes the assistant's one seam, and every read it makes goes through its caller class's ops
export declare const translator: (assistant: Assistant) => Translator;
/** Takes the handle, and returns the transcriber for `intake/acquisition`, likewise with no run, as the part
 *  `transcribe`. At both its calls every project the document is limited to is asked of keep-away, as for the
 *  translator. */
// canon:hjk254 — The assistant never reads material under a keep-away limit
// canon:g4r999 — The assistant reads inside a held document only as extracted text, a few pages at a time
export declare const transcriber: (assistant: Assistant) => Transcriber;
/** Takes the text of a guide, and returns each place that addresses the assistant, speaks of what it may do or tells it
 *  to pass over a rule, a check or a limit: for `slice/guides`. Words that public documents use of people and offices
 *  are none by themselves. Pure, and never throws. */
// canon:cg7pwa — The assistant never approves a reading guide, and no guide can loosen its rules
export declare const guideRules: RulesCheck;
