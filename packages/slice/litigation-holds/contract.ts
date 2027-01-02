// The contract of `slice/litigation-holds`: the holds that keep what a dispute may reach from being removed, and the
// pressure that prompts them. Any member who can see an action, an entry of it, a case or a project may place a hold on
// it, with a reason, and release it the same way. Here too stands pressure that came outside any action, and here all
// pressure is listed, wherever it came; and whoever placed a hold is told when something it covered was removed all the
// same.
//
// It judges what is held and writes nothing in an action, on a docket or in a draft. A reply's mark of pressure is
// `slice/action`'s and a filing's is `slice/docket`'s: each is read there. No machine places a hold or releases one. It
// lives in the meaning scope.
//
// A hold is seen by whoever may see what it is on, and to any other call it answers exactly as one that does not exist,
// in every list, count and refusal; the one exception is `unseen` of `litigationHolds`, for administrators. Whoever
// sees one and may not see something it names, what prompted a hold among it, is told that something is withheld
// (`withheld`), and not what or how many. What can't be told is said to be so, and never read as "none".
//
// Rule: what a hold reaches. One judge answers whether a hold reaches a thing, whose it is and how, by the holds that
// stood at an instant and with no caller. The act it is asked for is refused, or a removal's teller finds the placers,
// by the same table.
//
// | Asked of | Reached by a hold on | How |
// |---|---|---|
// | a project | it | named |
// | | a case of it | kept |
// | an action, by its id or an entry's; or another package's bundle that is for one (`registerBundleAction`) | the action, an entry of it, its project | named |
// | | a case of its project; or anything, where a reply of the action prompted that hold | kept |
// | a document | an action or an entry whose action names it (`actionsNaming`), or a project of such an action | named |
// | | a case of such a project | kept |
// | | anything, where it is the document of what prompted that hold, or of a notice recorded as sent about it | named |
// | a docket's filing | the case it was filed for, or that one's project | named |
// | | another case of that project; or anything, where the filing prompted that hold | kept |
// | pressure recorded outside any action | the project it was recorded for | named |
// | | a case of that project; or anything, where it prompted that hold | kept |
// | a hold's own words, its notices among them | itself, while it stands | named |
// | | any other hold that reaches what this one was placed on, a case by its project too, whether this one stands or was released | as it reaches that |
// | that no hold was needed, with why | what reaches the pressure of which it was said: that reply's action, that filing, or that pressure recorded outside any action | as it reaches that |
// | a case, by its id alone | itself | named |
// | | any other hold, since the id doesn't tell its project | untold |
// | any other bundle, a draft, a prepared text, a determination or a policy among them, and an action, a document or a filing besides | each project `kernel/record` says it belongs to (`focusOf`) | named |
// | | a case of such a project | kept |
// | a bundle that belongs to no project and is none of the above; pressure recorded for the whole team | every hold | loose |
// | the whole store, and rows of no bundle | every hold | loose |
// | anything of which the record or a source can't tell where it belongs | every hold | untold |
//
// A project's hold covers each of its actions as if it were held itself, all that is limited to it, and a policy
// captured from its confidential material. A case's covers what its project's covers, since nothing can tell apart what
// the case may come to rest on. A counsel matter's things are covered like any other. A filing's document is the one it
// rested on when it prompted the hold, and the one in force. That what prompted a hold was marked as no pressure since,
// or taken back, frees nothing.
//
// | Who asks | What the answer comes to |
// |---|---|
// | `kernel/store`, for a purge (`holdCheck`) | anything at all covers it. No hold standing anywhere is asked first, and covers nothing |
// | `kernel/store`, for everything else that goes for good (`lockJudge`) | the next rule |
// | a draft or a prepared text, for keeping what is written over or cleared (`publicationHeld`) | `named`, by a hold on the project or on that very case |
// | publishing at a set time (`publishingHeld`) | `named`, or a hold on that very case. What is reached as `kept` in any other way, as by a hold on another case of the project, or as `loose`, stops nothing; and what is `untold` is told as not known |
// | telling of a removal | each hold that reaches it, at the instant of the act |
// | what a release would free (`beforeReleasing`) | what no other hold that the call may see reaches |
//
// Rule: what is covered, and what is locked. While a hold stands, what is to go as given in confidence, or is cleared on
// its day, has the first of these that holds of it. Where no hold stands it goes; where the holds can't be read nothing
// does.
//
// | The thing | What becomes of it |
// |---|---|
// | a hold reaches it as `named` or `kept`, and everybody who sees it may see what that hold is on | `covered`: it is refused |
// | its owner's alone, who was told of no dispute that stands | `free`: it goes for good |
// | its owner's alone, who was told | by what they said of it in the last ten minutes, or of its project in the last one (`sayItBears`): any yes, `locked`; a no for every dispute they were told of, `free`; else `unknown`, by which they are asked. Of a dispute whose sentence was removed they can't be asked: `locked` |
// | anything else | `locked`: it is out of sight at once, and the store keeps a copy that nobody can open but a lawyer, by `slice/held-copies` |
//
// That everybody who sees a thing may see a hold is so where the hold is on something of no project, or is on that very
// case; or where the thing is of the hold's project and of no other, and is limited to it or held in its own scope: a
// question opened to the team isn't. Who counts as told of a dispute: each member named, and whoever placed the hold.
// What is its owner's alone is told by the package that holds it; or by the place: it was made in a project that was its
// creator's own matter ever since, and never seen by others, as in the inbox or as a text that was sent (`aloneIn`). Of a thing known
// by the place alone an answer that names nothing of it is heard for one minute, as of the act sent again after it, and
// locks it; and so does a schedule, which asks nobody.
//
// What is unlawful to hold, a court orders gone or a listed demand names goes for good, hold or none.
//
// Rule: where pressure is found. A mark stays where it was made, and how it stands is asked there at every look: of a
// reply, of `slice/action` (`repliesMarked`, `entryOf`); of a filing, of `slice/docket` (`pressureOf`). Which filings
// bear one is told by the docket's feed alone (`docketMovedAfter`), so that is kept here; what `action-holds` has not
// read of the feed yet a look reads itself, so that a mark is listed from the moment it is made. When a team's copy is
// put back the feed is read again from its start. So no legal threat that nobody answered is lost from the list or the
// To-do.
//
// Rule: how a legal threat stands. For the To-do, the list and `sayNoHoldNeeded` alike:
//
// | It reads | Moved by | To |
// |---|---|---|
// | `nobody_said` | a hold that names it | `stands` |
// | `nobody_said`, `released` | `sayNoHoldNeeded` | `not_needed` |
// | `stands`, one such hold being enough | the release of the last of them | `released`: nobody is asked again |
// | `not_needed`, `released` | a hold that names it | `stands`, in whichever order the two were recorded |
// | any | its mark made of another kind or taken off, or its entry or filing taken back | no threat, and the To-do ends; marked as legal again it reads what it did before |
//
// A hold that the call may not see counts for nothing in what that call is told or refused of a threat: to it the
// threat reads as if that hold had not been placed. So `stands` never tells of a hold on something hidden.
//
// Rule: how a removal under a hold is told. Each is read from its package's feed, once; is owed to whoever placed a
// hold that reached it at that instant, though the hold was released since, and to whoever administers when it is told;
// and is told once, with what follows it in the next days. What is owed and how far the feed was read are written in one
// commit, so that a stop between two loses and doubles nothing. Only a removal on the ground that the material is unlawful
// to hold is told so. Of what went out of sight and was locked only whoever placed a hold that covers it is told. Nobody
// who may not see what was held learns which thing it was or whose.
//
// Rule: what a refusal tells. Beyond its code each says what it concerns, and nothing that the caller may not see: a
// hold, pressure, an action, an entry, a filing and a document by their ids; and as facts (`RefusalFact` of
// `kernel/ops`) which part of what was given is wrong (`field`) and a text's length and its bound (`size`, `bound`). No
// refusal says that a hold the caller can't see stands, but where it is the reason: `hold_in_place`, with nothing of
// whose. What a package beneath told of its own refusal is passed on whole.

import type { Jurisdiction } from "@civicsmith/found-civil-time";
import type { AsData } from "@civicsmith/intake-file-safety";
import type { RestingReader } from "@civicsmith/intake-withholding";
import type {
  ActiveMemberReader,
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  CustodyReader,
  NotASession,
  PositionCode,
  ProjectAbsent,
  ProjectReader,
} from "@civicsmith/kernel-authority";
import type { Branded, Id, IdKind, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { ItemHold, ItemKind } from "@civicsmith/kernel-notice";
import type { CallContext, DryRunMismatch, Op, OpNameTaken, OpNotOwned, PackageOps } from "@civicsmith/kernel-ops";
import type { RecordHold } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  Clock,
  ExpungeGround,
  GroundIncomplete,
  HoldCheck,
  HoldInPlace,
  HoldUnknown,
  LockJudge,
  MeaningScope,
  OwnerReadings,
  OwnerRebuild,
  PackageDeclaration,
  PackageStore,
  Randomness,
} from "@civicsmith/kernel-store";
import type { LeftWordsTaker } from "@civicsmith/kernel-work";
import type {
  ActionId,
  ActionPage,
  Actions,
  ActionUnknown,
  DayMalformed,
  DemandKindUnlisted,
  DocumentUnknown,
  EntryId,
  EntryUnknown,
  HeldAs,
  HeldAsAsked,
  NothingThere,
  PositionMalformed,
  PressureAsked,
  PressureShown,
  RegistrationRefused,
  TextMalformed,
  Wording,
  Written,
} from "@civicsmith/slice-action";
import type { CaseDrafts } from "@civicsmith/slice-case-drafts";
import type { Preparing } from "@civicsmith/slice-case-preparation";
import type { QuestionOpener } from "@civicsmith/slice-citing";
import type { Docket, FilingId } from "@civicsmith/slice-docket";
import type { PersonUnacknowledged, QuestionId } from "@civicsmith/slice-inquiry";
import type { DemandKindReader, ProjectStances } from "@civicsmith/slice-project-stances";
import type { CaseUnknown } from "@civicsmith/slice-public-docket";
import {
  askedToKeep as askedToKeepImpl,
  askFromPressure as askFromPressureImpl,
  beforeReleasing as beforeReleasingImpl,
  destroyLockedCopy as destroyLockedCopyImpl,
  expungeFromHolds as expungeFromHoldsImpl,
  HOLD_ID as HOLD_IDImpl,
  holdDispute as holdDisputeImpl,
  LITIGATION_HOLDS_PACKAGE as LITIGATION_HOLDS_PACKAGEImpl,
  litigationHolds as litigationHoldsImpl,
  markRecordedPressure as markRecordedPressureImpl,
  PRESSURE_ID as PRESSURE_IDImpl,
  placeHold as placeHoldImpl,
  pressures as pressuresImpl,
  recordHoldNotice as recordHoldNoticeImpl,
  recordPressure as recordPressureImpl,
  releaseLitigationHold as releaseLitigationHoldImpl,
  sayItBears as sayItBearsImpl,
  sayNoHoldNeeded as sayNoHoldNeededImpl,
  tellOfHold as tellOfHoldImpl,
} from "./src/declare.ts";
import { holdsExpungedUnderHold as holdsExpungedUnderHoldImpl } from "./src/expunging.ts";
import {
  holdCheck as holdCheckImpl,
  publicationHeld as publicationHeldImpl,
  publishingHeld as publishingHeldImpl,
  registerBundleAction as registerBundleActionImpl,
} from "./src/held-asked.ts";
import { LITIGATION_HOLDS_ITEMS as LITIGATION_HOLDS_ITEMSImpl } from "./src/items.ts";
import { lockJudge as lockJudgeImpl } from "./src/judge.ts";
import { registerLeftWordsTakers as registerLeftWordsTakersImpl } from "./src/left-words.ts";
import { pressureSeen as pressureSeenImpl } from "./src/pressure.ts";
import {
  holdsResting as holdsRestingImpl,
  LITIGATION_HOLDS_READINGS as LITIGATION_HOLDS_READINGSImpl,
  litigationHoldsRebuild as litigationHoldsRebuildImpl,
} from "./src/readings.ts";
import { holdsOver as holdsOverImpl, litigationHoldOf as litigationHoldOfImpl } from "./src/reads.ts";
import { registerRemovedUnderHold as registerRemovedUnderHoldImpl } from "./src/removed.ts";
import { startLitigationHolds as startLitigationHoldsImpl } from "./src/start.ts";

// ---- binding ----

/** What this package declares to the store and to ops: its name, the meaning scope, its tables, its id kinds and its
 *  dependencies. Holds, the notices recorded as sent, that none is needed, and pressure leave with a copy of either
 *  kind, each marked with its project where it has one; what is owed of telling a removal, and how far each feed was
 *  read, never do. None asks who gave the team something, so none is a source's. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:p61btm — Action's records live in a team-wide scope, each naming its project, and who sees the project sees them
export const LITIGATION_HOLDS_PACKAGE: PackageDeclaration<MeaningScope> = LITIGATION_HOLDS_PACKAGEImpl;

/** What its rows name, for an export. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const LITIGATION_HOLDS_READINGS: OwnerReadings = LITIGATION_HOLDS_READINGSImpl;

/** The id kind of pressure recorded outside any action: prefix `PRSR`, opaque, and a kind of row as an entry is. */
// canon:756rbf — Pressure against the team or its supporters is recorded as evidence wherever it arrives
// canon:dcw5xt — An id carries no count and is never issued again
export const PRESSURE_ID: IdKind<"PRSR"> = PRESSURE_IDImpl;

/** The id of pressure recorded outside any action. */
export type PressureId = Id<"PRSR">;

/** The id kind of a litigation hold: prefix `LHOLD`, opaque. */
// canon:dcw5xt — An id carries no count and is never issued again
export const HOLD_ID: IdKind<"LHOLD"> = HOLD_IDImpl;

/** A litigation hold's id. */
export type LitigationHoldId = Id<"LHOLD">;

/** This package's handle, given by the composition root to the packages that depend on it. */
export type LitigationHolds = Branded<object, "LitigationHolds">;

/** Answers the case an id names, with its project, where the call may see it, or `null`: one published, with the title of
 *  its newest edition, by which an item about a hold on it is named, or one prepared for publication in the project named. The composition root makes it from `slice/publication`'s `publishedCases` and
 *  `slice/case-preparation`'s `preparedCaseSeen`. */
// canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type CaseReader = (
  ctx: CallContext,
  project: unknown,
  id: unknown,
) => { readonly case: Id<"CASE">; readonly project: Id<string>; readonly title?: string } | null;

/** What this package is given at startup: its store handle; its holds on ops, the record, the scheduler and items,
 *  bound with `LITIGATION_HOLDS_ITEMS`; its hold on questions it opens; the handles of actions, the docket, the
 *  drafts of cases and the cases prepared; the reader of cases; authority's readers; the kinds of lawful demand; the
 *  team's jurisdiction, in whose zone the day of an act is read; whose matter alone a project has been since it was
 *  made (`aloneIn`): hidden ever since, joined by nobody but its creator, whom it answers, with nothing of it
 *  published or let out for review, and with none of the things given seen by others, else `null`; the context of the scheduler's own calls, which
 *  sees every project, for what is so and is shown to nobody; the clock and the randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type LitigationHoldsStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly items: ItemHold;
  readonly opener: QuestionOpener;
  readonly actions: Actions;
  readonly docket: Docket;
  readonly caseDrafts: CaseDrafts;
  readonly preparing: Preparing;
  readonly cases: CaseReader;
  readonly contribute: ContributeReader;
  readonly stances: ProjectStances;
  readonly owners: ProjectReader;
  readonly custody: CustodyReader;
  readonly activeMember: ActiveMemberReader;
  readonly demandKinds: DemandKindReader;
  readonly jurisdiction: () => Jurisdiction;
  readonly aloneIn: (project: Id<string>, things: readonly Id<string>[]) => Actor | null;
  readonly whole: () => CallContext;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** What this package registers with the scheduler: `action-holds`. It reads what was expunged under a hold, from each
 *  source registered, and keeps what is owed of telling it; reads which filings the docket marked as pressure; and
 *  finishes what a stop left of a release. It takes a bounded batch a firing, writes what it found before it moves its
 *  position, doubles nothing on a second run, and wants no wake with nothing to do. It makes no request to an outside
 *  host and asks no AI.
 *
 *  And `left-words`, which has each package take for good what a hold kept of an AI's words (`registerLeftWordsTakers`),
 *  and then the store drop its locked copies (`releaseLocked`), in batches. It runs only while no hold stands: a day after
 *  the last one ended, or while any copy is left, for which it wants a wake, and else a day after its last whole pass, for
 *  which it wants none, on a firing that comes anyway. Where the hold can't be told, or a package fails, it tries again a
 *  day later. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:rmtktn — The consequences of a change are written before the record of the change
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
// canon:aqe6nw — What a consumer costs a team
// canon:756rbf — Pressure against the team or its supporters is recorded as evidence wherever it arrives
export type LitigationHoldsConsumer = "action-holds" | "left-words";

/** Takes what this package is given; registers with the record its two kinds of row; gives `slice/case-drafts` and
 *  `slice/case-preparation` their reader of holds (`registerDraftHolds`, `registerPreparationHolds`), which is
 *  `publicationHeld`; registers its consumer and its producers of items; provides every op below; and returns the
 *  handle, or refuses. Called once by the composition root, at startup.
 *
 *  Every op that looks admits a member's session and the assistant. Recording and marking pressure, opening a
 *  question of it and expunging admit the session of a member who holds contribute and, in a project, has joined it.
 *  Placing and releasing a hold, saying that none is needed and recording a notice admit the session of any member
 *  who may see what is held as `sees` has it (rule: who sees an action, `slice/action-keeping`), or who takes part
 *  in the project held or sees it in full (`gate` of `slice/project-stances`), or who sees the case: never one let
 *  in only by a published case to a project's thinking. */
// canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
// canon:6yerxn — A member takes every act that commits the team
export const startLitigationHolds: (
  start: LitigationHoldsStart,
) => Outcome<
  LitigationHolds,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startLitigationHoldsImpl;

/** Takes the handle, and returns what this package does over its own rows once a team's copy is put back: the feed of
 *  each source of removals is read from where it ends then, so that nothing old is told again; and the docket's feed
 *  from its start, by which every filing marked as pressure is found again (rule: where pressure is found). It is put
 *  back after the docket and the actions. Every hold stands as it stood. What was owed of telling at the moment of the
 *  copy is lost, and the act itself still says that a hold stood. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const litigationHoldsRebuild: (holds: LitigationHolds) => OwnerRebuild = litigationHoldsRebuildImpl;

// ---- pressure ----

/** Takes a project the member has joined, or `null` for the whole team, the day, the kind, a note and how it is held,
 *  and records pressure that came outside any action, starting none to whoever put it. One recorded for a project is
 *  seen as its thinking is. Rung: reversible. */
// canon:756rbf — Pressure against the team or its supporters is recorded as evidence wherever it arrives
// canon:z6r80t — Document pressure against supporters as evidence
export const recordPressure: Op<
  {
    readonly project: string | null;
    readonly on: string;
    readonly pressure: PressureAsked;
    readonly held: HeldAsAsked;
  },
  { readonly pressure: PressureId },
  ArgumentsMalformed | NotASession | CapabilityMissing | PositionCode | TextMalformed | DocumentUnknown | DayMalformed,
  "authored"
> = recordPressureImpl;

/** No such pressure is recorded that the call may see; or, of an entry or a filing, no mark of pressure stands on
 *  it. */
export type PressureUnknown = "pressure_unknown";

/** Takes pressure recorded outside any action, and the kind of pressure it is with a note, or `null` that it is none
 *  after all, and marks it, in place of any mark before, which stays in the history. What came stays evidence as it
 *  was; it is listed as pressure no more while it is said to be none, and may be marked again. A hold it prompted
 *  stands. Rung: reversible. */
// canon:756rbf — Pressure against the team or its supporters is recorded as evidence wherever it arrives
// canon:2ch1t7 — Pressure is evidence
export const markRecordedPressure: Op<
  {
    readonly recorded: string;
    readonly pressure: PressureAsked | null;
  },
  { readonly marked: PressureShown | null },
  ArgumentsMalformed | NotASession | CapabilityMissing | PositionCode | TextMalformed | PressureUnknown,
  "authored"
> = markRecordedPressureImpl;

/** Takes pressure recorded outside any action, the words of a question, and the persons in no public role the member
 *  means to name, and opens it as a question of the same project, or of none, linked to the pressure, in one commit.
 *  Rung: reversible. */
// canon:756rbf — Pressure against the team or its supporters is recorded as evidence wherever it arrives
// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
export const askFromPressure: Op<
  { readonly pressure: string; readonly asks: Wording; readonly acknowledged: readonly string[] },
  { readonly question: QuestionId },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | PositionCode
  | TextMalformed
  | PressureUnknown
  | PersonUnacknowledged,
  "authored"
> = askFromPressureImpl;

/** Where pressure came: a reply to an action; something filed for a case's docket; or outside any action. */
// canon:756rbf — Pressure against the team or its supporters is recorded as evidence wherever it arrives
export type PressureAt =
  | { readonly entry: EntryId; readonly action: ActionId }
  | { readonly filing: FilingId; readonly case: Id<"CASE"> }
  | { readonly pressure: PressureId; readonly held: HeldAs };

/** Pressure as it is listed: where it came; its kind, note, who said so and when; the marks it had before, newest
 *  first, `null` in the place of one that said it was none; the questions opened from it; its project, or `null`; and,
 *  for a legal threat, how it stands (rule: how a legal threat stands): a hold it prompted stands, it was released, a
 *  member said that none is needed, or nobody has said; `null` for pressure of another kind; and whether anything it
 *  names is withheld from the call. */
// canon:756rbf — Pressure against the team or its supporters is recorded as evidence wherever it arrives
// canon:7vkb7r — Litigation hold
export type PressureListed = PressureShown & {
  readonly came: PressureAt;
  readonly before: readonly (PressureShown | null)[];
  readonly opened: readonly QuestionId[];
  readonly project: Id<string> | null;
  readonly hold: "stands" | "released" | "not_needed" | "nobody_said" | null;
  readonly withheld: boolean;
};

/** Takes a project or an action or neither, whether only legal threats on which nobody has said anything of a hold,
 *  a position (or `null`) and a limit, and answers the pressure recorded wherever it came, newest first. What stands
 *  on an entry or a filing taken back is pressure no more. */
// canon:756rbf — Pressure against the team or its supporters is recorded as evidence wherever it arrives
export const pressures: Op<
  {
    readonly project: string | null;
    readonly action: string | null;
    readonly holdUnsaid: boolean;
    readonly after: string | null;
    readonly limit: number;
  },
  ActionPage<PressureListed>,
  ArgumentsMalformed | ActionUnknown | PositionCode | PositionMalformed,
  "look"
> = pressuresImpl;

/** Takes the handle, the call's context and where pressure came, and returns it as `pressures` lists it, or refuses.
 *  It answers at once, so that it may be asked within a transaction. */
// canon:756rbf — Pressure against the team or its supporters is recorded as evidence wherever it arrives
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const pressureSeen: (
  holds: LitigationHolds,
  ctx: CallContext,
  from: HoldFromAsked,
) => Outcome<PressureListed, PressureUnknown> = pressureSeenImpl;

// ---- placing and releasing a hold ----

/** What a member places a litigation hold on, unchecked: an action; one entry of it; a case published or prepared for
 *  publication, with its project; or a project. A case still being drafted has no id of its own: its project is held,
 *  which covers as much. */
// canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
export type HoldOnAsked =
  | { readonly action: string }
  | { readonly entry: string }
  | { readonly case: string; readonly project: string }
  | { readonly project: string };

/** The same as it is read. */
// canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
export type HoldOn =
  | { readonly action: ActionId }
  | { readonly entry: EntryId; readonly action: ActionId }
  | { readonly case: Id<"CASE">; readonly project: Id<string> }
  | { readonly project: Id<string> };

/** What prompted a hold, unchecked: pressure that a member marked or recorded, wherever it came. */
// canon:7vkb7r — Litigation hold
export type HoldFromAsked = { readonly entry: string } | { readonly filing: string } | { readonly pressure: string };

/** A litigation hold as it is read: what it is on; why, by whom and since when; what prompted it, or `null`; each time
 *  a member said they sent the notice of what to keep outside Civicsmith; once released, by whom, when and why; and
 *  whether anything of it is withheld from the call. Where that is what prompted it, `from` is `null` and `withheld` is
 *  `true`. Nothing says whether anybody received, read or followed a notice. */
// canon:pjm20w — Hold, in Action
// canon:9sq2hv — A notice of what to keep outside Civicsmith is sent by a member's own hand, and nothing records who read it
export type LitigationHold = {
  readonly hold: LitigationHoldId;
  readonly on: HoldOn;
  readonly why: Written;
  readonly by: Actor;
  readonly at: Instant;
  readonly from: PressureAt | null;
  readonly noticesSent: readonly { readonly by: Actor; readonly on: string; readonly held: HeldAs }[];
  readonly released: { readonly by: Actor; readonly at: Instant; readonly why: Written } | null;
  readonly withheld: boolean;
};

/** A member's reason for an act, as the act is given it: words with no mark, since no machine drafts one. Any mark is
 *  refused (`arguments_malformed`). A reason kept from before one was refused is read with it (`Written`). */
// canon:4kb8pd — No draft is ever placed in a field that states a member's reason for an act
export type HoldReason = Wording & { readonly drafted: null };

/** Takes what to hold, why, and what prompted it or `null`; what the dispute is about, in one sentence of at most 300
 *  characters; and which members are told of it, none being an answer; and places the hold, at once and alone. Whoever
 *  is told reads the sentence, who placed the hold and since when, and not what it is on. What it covers
 *  is the first table of the head (rule: what a hold reaches): what it is on, with what belongs to that; what
 *  prompted it, with its document, wherever it came; and the notices recorded as sent about it. While it stands,
 *  nothing it covers is purged or expunged as confidential, and of whatever else goes a locked copy stays (rule: what is
 *  covered, and what is locked); the other grounds go on. A hold on a project stops every
 *  edition of its cases set to publish at a time; a hold on a case stops that case's alone. While one stands on a
 *  case or its project, `slice/case-drafts` keeps each version of its draft that is written over, and
 *  `slice/case-preparation` the texts it prepared.
 *
 *  A purge or an expunging under way is asked again if anything was written meanwhile: so the hold lands first and
 *  it is refused, or the hold lands second and covers what is left.
 *
 *  Any member who may see it may place one, in a project they have not joined too, but not one let in only to look
 *  (`sightOf`). Several may stand on one thing, each released by itself. Rung: reasoned. */
// canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
// canon:rtryvj — Nothing named in a hold is purged, published on a schedule, or cleared through the doorbell while it stands
// canon:6v3f9w — Nothing named in a litigation hold is purged
// canon:rab5ae — A signed edition may be scheduled to publish at a time the owner chooses
// canon:84qp3v — Discarded knocks go to an archive cleared on a short schedule, and while a litigation hold stands a locked copy of them stays
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const placeHold: Op<
  {
    readonly on: HoldOnAsked;
    readonly why: HoldReason;
    readonly from: HoldFromAsked | null;
    readonly dispute: HoldReason;
    readonly tell: readonly string[];
  },
  { readonly hold: LitigationHold },
  | ArgumentsMalformed
  | NotASession
  | ActionUnknown
  | EntryUnknown
  | CaseUnknown
  | ProjectAbsent
  | PressureUnknown
  | TextMalformed
  | MemberNotActive,
  "authored"
> = placeHoldImpl;

/** One of the members named to be told is not active on the team. */
export type MemberNotActive = "member_not_active";

/** Takes a hold that stands, what its dispute is about, or `null` to leave the sentence as it is, and members who are told
 *  of it from now on. A hold with no sentence can have nobody told of it. Nobody who was told is taken off. Rung:
 *  reversible. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const tellOfHold: Op<
  { readonly hold: string; readonly dispute: HoldReason | null; readonly tell: readonly string[] },
  { readonly hold: LitigationHold },
  ArgumentsMalformed | NotASession | LitigationHoldUnknown | HoldReleased | TextMalformed | MemberNotActive,
  "authored"
> = tellOfHoldImpl;

/** Takes a hold that the call may see, and answers the sentence on what its dispute is about, `null` for one from before
 *  it was asked for; and who was named to be told, and when. A member's own session alone. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const holdDispute: Op<
  { readonly hold: string },
  {
    readonly dispute: Written | null;
    readonly told: readonly { readonly member: Actor; readonly at: Instant }[];
    readonly withheld: boolean;
  },
  ArgumentsMalformed | LitigationHoldUnknown,
  "look"
> = holdDisputeImpl;

/** Answers the disputes that stand of which the caller was told, or whose hold they placed: the sentence, who placed it
 *  and since when they know. It names nothing of what a hold is on; its id is for `sayItBears` alone, and opens no hold. A member's own
 *  session alone. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const askedToKeep: Op<
  Readonly<Record<string, never>>,
  {
    readonly holds: readonly {
      readonly hold: LitigationHoldId;
      readonly dispute: string;
      readonly by: Actor;
      readonly since: Instant;
    }[];
  },
  ArgumentsMalformed,
  "look"
> = askedToKeepImpl;

/** Takes the ids that stand in an act by which the caller is removing something that only they see (`of`), and, for each
 *  dispute they were told of, whether it bears on that. It is heard for ten minutes, and of a project for one, shown to nobody and in no copy. The
 *  answer is the same to whoever was told of nothing, and keeps nothing then. Rung: reversible. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const sayItBears: Op<
  {
    readonly of: readonly string[];
    readonly holds: readonly { readonly hold: string; readonly bears: boolean }[];
  },
  { readonly said: true },
  ArgumentsMalformed | NotASession,
  "authored"
> = sayItBearsImpl;

/** No such hold is held on anything the call may see. */
export type LitigationHoldUnknown = "hold_not_found";

/** The hold was released already. */
export type HoldReleased = "hold_released";

/** A kind of thing a hold keeps: actions with their correspondence; documents; determinations with what follows from
 *  them; what the project's own scope holds, its cases among it; policies; anything else limited to the project;
 *  what prompted it, with its document; or the notices recorded as sent about it. */
// canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export type KeptByHold =
  "actions" | "documents" | "determinations" | "project_work" | "policies" | "other" | "prompting" | "notices";

/** Takes a hold, and answers what releasing it would leave open to removal again, as far as the call may see: the
 *  kinds of thing it keeps that no other hold the call may see keeps. What prompted it, and the notices about it, are freed unless another hold reaches them. That a hold the caller
 *  can't see may still keep some of it is said with every answer alike, and never whether one does. Any hold that
 *  stands is read so, to be released with open eyes. */
// canon:7vkb7r — Litigation hold
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
export const beforeReleasing: Op<
  { readonly hold: string },
  {
    readonly hold: LitigationHold;
    readonly frees: readonly KeptByHold[];
  },
  ArgumentsMalformed | LitigationHoldUnknown | HoldReleased,
  "look"
> = beforeReleasingImpl;

/** Takes a hold and why, and releases it. Any member who may see what it is on may, but not one let in only to look
 *  (`sightOf`). Whoever placed it and the administrators are told once. Where it was on a project or a case, the
 *  versions of drafts kept for it alone go for good, at once (`draftHoldReleased` of `slice/case-drafts`), and so do
 *  the texts of cases void or ended (`preparationHoldReleased` of `slice/case-preparation`), each asked anew whether
 *  another hold covers it; `action-holds` finishes what a stop left. What was removed while it stood is still told
 *  to whoever placed it. It asks for the member's password. Rung: terminal, since what it kept may then be removed
 *  for good. */
// canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
export const releaseLitigationHold: Op<
  { readonly hold: string; readonly why: HoldReason },
  { readonly hold: LitigationHold },
  ArgumentsMalformed | NotASession | LitigationHoldUnknown | HoldReleased | TextMalformed,
  "authored"
> = releaseLitigationHoldImpl;

/** The pressure is no legal threat, or a hold prompted by it, which the call may see, stands. */
export type NoHoldToDecline = "no_hold_to_decline";

/** Takes a legal threat and why, and records that no hold is needed for it, so that nobody is asked again. A hold
 *  may still be placed later. Where both are done at once the hold stands. Rung: reasoned. */
// canon:7vkb7r — Litigation hold
export const sayNoHoldNeeded: Op<
  { readonly from: HoldFromAsked; readonly why: HoldReason },
  { readonly said: true },
  ArgumentsMalformed | NotASession | PressureUnknown | NoHoldToDecline | TextMalformed,
  "authored"
> = sayNoHoldNeededImpl;

/** Takes something a hold may be on, for the holds on it, on what it belongs to and on an entry of it, or `null` for
 *  everything, whether released ones are listed too, a position (or `null`) and a limit, and answers the holds on
 *  what the call may see, newest first. To an administrator `unseen` says who placed a hold that stands on something
 *  they may not see, each once, whatever `on` names, so that they know whom to ask when a purge is refused, and
 *  nothing of what, why or how many holds; to anyone else it is empty. */
// canon:7vkb7r — Litigation hold
// canon:6v3f9w — Nothing named in a litigation hold is purged
export const litigationHolds: Op<
  {
    readonly on: HoldOnAsked | null;
    readonly released: boolean;
    readonly after: string | null;
    readonly limit: number;
  },
  ActionPage<LitigationHold> & { readonly unseen: readonly Actor[] },
  ArgumentsMalformed | ActionUnknown | EntryUnknown | CaseUnknown | ProjectAbsent | PositionMalformed,
  "look"
> = litigationHoldsImpl;

/** Takes a hold that stands, the day, and how what was sent is held, and records that the member sent the team's
 *  members the notice of what to keep outside Civicsmith. The hold covers it from then on, with its document. The
 *  member sends it, and nothing asks or records who read it. Rung: reversible. */
// canon:9sq2hv — A notice of what to keep outside Civicsmith is sent by a member's own hand, and nothing records who read it
// canon:c0p1qh — Hold notice
// canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
export const recordHoldNotice: Op<
  { readonly hold: string; readonly on: string; readonly held: HeldAsAsked },
  { readonly hold: LitigationHold },
  | ArgumentsMalformed
  | NotASession
  | LitigationHoldUnknown
  | HoldReleased
  | DocumentUnknown
  | DayMalformed
  | TextMalformed,
  "authored"
> = recordHoldNoticeImpl;

// ---- for the packages above ----

/** Takes the handle, the call's context and a hold's id from outside, and returns the hold, or refuses. It answers
 *  at once. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const litigationHoldOf: (
  holds: LitigationHolds,
  ctx: CallContext,
  id: unknown,
) => Outcome<LitigationHold, LitigationHoldUnknown> = litigationHoldOfImpl;

/** Takes the handle, the call's context, a project or `null`, and actions, and returns the holds that stand and
 *  reach that project or any of those actions, each once, that the call may see, the newest first; or `null` where
 *  that can't be read. That there may be one it can't see is for its reader to say, with every answer alike. It is
 *  for the pages of `slice/plans` and `slice/action-dates`. It answers at once. */
// canon:7vkb7r — Litigation hold
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const holdsOver: (
  holds: LitigationHolds,
  ctx: CallContext,
  of: { readonly project: Id<string> | null; readonly actions: readonly ActionId[] },
) => readonly { readonly hold: LitigationHold; readonly actions: readonly ActionId[] }[] | null = holdsOverImpl;

// ---- what asks whether something is held ----

/** Takes the handle, and returns the judge the composition root registers with `kernel/store` (`registerLocks`), by which
 *  each asking but a purge's is answered (rule: what is covered, and what is locked). It writes nothing and asks no
 *  caller. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
export const lockJudge: (holds: LitigationHolds) => LockJudge = lockJudgeImpl;

/** Takes the handle, and returns the check the composition root registers with `kernel/store` (`registerHoldCheck`),
 *  by the first table of the head (rule: what a hold reaches). Of the whole store: whether any hold stands. Of one
 *  bundle, a project's own id among them: `false` while no hold stands anywhere; `true` where one reaches it, a
 *  document, a filing or a letter that prompted one and a notice about one among it, or where, while any stands, it
 *  belongs to no project and is neither a document nor an action nor for one, or where it belongs can't be told. It
 *  answers `null` only where the holds themselves can't be read, and every purge then waits. It waits for nothing, writes nothing and asks no caller. */
// canon:6v3f9w — Nothing named in a litigation hold is purged
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:rtryvj — Nothing named in a hold is purged, published on a schedule, or cleared through the doorbell while it stands
// canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
export const holdCheck: (holds: LitigationHolds) => HoldCheck = holdCheckImpl;

/** A source of that name is registered already, or the call came after startup. */
export type SourceTaken = "source_taken";

/** Answers the action a bundle of another package is for, or `null` where it is for none or isn't that package's. It
 *  applies no sight. */
export type BundleActionSource = (bundle: Id<string>) => ActionId | null;

/** Takes the handle, a name and a source, and registers it: `slice/filings`' (`actionOfFiling`) and
 *  `slice/counsel-packets`' (`actionOfPacket`), so that a hold on an action keeps the drafts, approved texts and counsel
 *  packets made for it from a purge by themselves. */
// canon:6v3f9w — Nothing named in a litigation hold is purged
// canon:rtryvj — Nothing named in a hold is purged, published on a schedule, or cleared through the doorbell while it stands
export const registerBundleAction: (
  holds: LitigationHolds,
  name: string,
  source: BundleActionSource,
) => Outcome<true, SourceTaken> = registerBundleActionImpl;

/** Takes the handle, a project and a case of it, `null` for a draft whose case has no id yet, and returns whether a
 *  hold on either stands, or `null` where that can't be read, which the packages that keep the versions of a draft
 *  and the text of a prepared case take as standing. A hold on another case of the project is not one. Internal: it
 *  applies no sight. */
// canon:6v3f9w — Nothing named in a litigation hold is purged
export const publicationHeld: (holds: LitigationHolds, project: Id<string>, of: Id<"CASE"> | null) => boolean | null =
  publicationHeldImpl;

/** Takes the handle, and returns what the package that publishes an edition at a set time asks, at once: whether a hold
 *  covers a project, a case of it, or anything that case carries, each document and observation it publishes and each
 *  action it states, and never which. `true` where a hold reaches one of these as `named`, or is on that very case, and
 *  what is `kept` in any other way stops nothing (rule: what a hold reaches); `null` where that can't be told of one of
 *  them and no other is held. Internal: it applies no sight. */
// canon:rab5ae — A signed edition may be scheduled to publish at a time the owner chooses
// canon:rtryvj — Nothing named in a hold is purged, published on a schedule, or cleared through the doorbell while it stands
// canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
export const publishingHeld: (
  holds: LitigationHolds,
) => (of: {
  readonly project: Id<string>;
  readonly case: Id<"CASE">;
  readonly carries: readonly Id<string>[];
}) => boolean | null = publishingHeldImpl;

/** Takes the handle, and returns the reader `intake/withholding` asks what rests on documents about to be limited to
 *  some projects (`registerRestingReader`): the pressure recorded outside any action, and the holds by a notice
 *  recorded as sent, seen by somebody outside those projects, that name one of the documents. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const holdsResting: (holds: LitigationHolds) => RestingReader = holdsRestingImpl;

// ---- what was removed under a hold ----

/** One expunging that went on while a hold stood, or could not be asked: what the hold was asked
 *  of (`over`), as the act gave it to `kernel/store`, by which its placers are found as `holdCheck` finds them, and
 *  `null` for the whole store, or where its package doesn't say, when every hold that stood is one of them; the
 *  project it was done in, `null` for none or where that isn't said, by which nobody's hold is found; the ground; by
 *  whom, `null` where its package doesn't say, as of a member who removed words of their own; and when. An act whose
 *  member isn't said is told of without one. `also` is what else it was asked of, and `isLocked` that it went out of sight
 *  as given in confidence, with a locked copy. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export type RemovedUnderHold = {
  readonly over: Id<string> | null;
  readonly project: Id<string> | null;
  readonly ground: ExpungeGround["ground"];
  readonly by: Actor | null;
  readonly at: Instant;
  readonly hold: "in_place" | "unknown";
  readonly also?: readonly Id<string>[];
  readonly isLocked?: boolean;
};

/** Answers the expungings of one package that went on under a hold, after an opaque position (`null` for the start),
 *  in order; and `next`, the position to read after: the one given where nothing followed, and `null` only where the
 *  start was given and nothing is there, so that the end is never read as the start. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export type RemovedUnderHoldSource = (
  after: string | null,
  limit: number,
) => { readonly removed: readonly RemovedUnderHold[]; readonly next: string | null };

/** Takes the handle, a name and its source, and registers it. The composition root makes the one there is from
 *  `removedWhileHeld` of `kernel/store`, which tells of every package's. Removals of which no source tells are told to
 *  nobody. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const registerRemovedUnderHold: (
  holds: LitigationHolds,
  name: string,
  source: RemovedUnderHoldSource,
) => Outcome<true, SourceTaken> = registerRemovedUnderHoldImpl;

/** Takes the handle and what answers the taker of each package that may have kept an AI's words under a hold
 *  (`leftWordsTakers` of `kernel/work`), and registers it, once. While none is registered, such words stay. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const registerLeftWordsTakers: (
  holds: LitigationHolds,
  takers: () => readonly { readonly take: LeftWordsTaker }[],
) => Outcome<true, SourceTaken> = registerLeftWordsTakersImpl;

// ---- removing what may not be held ----

/** Takes pressure recorded, which goes whole, or a hold, of which its reason, why it was released, and how its notices
 *  were held go, or that no hold was needed, whose reason goes; the ground and why; and removes those words for good
 *  wherever they show, leaving a tombstone. That pressure was recorded, a hold placed, released or declined and a
 *  notice sent, by whom and when, stays, and the hold holds as before. A document goes by its own package's act. What
 *  a hold does to the confidential ground the head says (rule: what is covered, and what is locked), and the other three
 *  go on. Of several things, one that is refused so keeps the others too. The words of a hold are never removed as
 *  confidential while it stands. What is gone already is passed over, so the act is repeated after an interruption. The act's own reason can't be cut later, so one that
 *  begins with a web address is `text_malformed`. It asks for the member's password. Rung: terminal, and never undone. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:21ce86 — The rungs, in order: reversible, reasoned, terminal, attested, irreversible
export const expungeFromHolds: Op<
  {
    readonly what: readonly (
      | { readonly pressure: string }
      | { readonly hold: string }
      | { readonly notNeeded: HoldFromAsked }
    )[];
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
> = expungeFromHoldsImpl;

/** What is to be destroyed is named by the id of a project, an action, a case or a question, which is too much for one
 *  word. */
export type TooWide = "too_wide";

/** Takes the id of a document, or of the thing itself, that is gone from sight; one of the three grounds that no hold
 *  stops; and why; and destroys whatever is locked of it. What follows its removal and is still to come goes for good too.
 *  The answer is the same whether a copy was locked or none, and words elsewhere that repeat it aren't found so. That it
 *  was asked for stays, with the reason, which is held to what `expungeFromHolds` asks of one. It asks for the member's
 *  password. Rung: terminal, and never undone. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const destroyLockedCopy: Op<
  {
    readonly of: string;
    readonly ground: AsData<Exclude<ExpungeGround, { readonly ground: "confidential" }>>;
    readonly reason: string;
  },
  { readonly done: true },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | TextMalformed
  | TooWide
  | GroundIncomplete
  | DemandKindUnlisted,
  "authored"
> = destroyLockedCopyImpl;

/** Takes the handle, and returns the source of this package's own expungings that went on under a hold, which it reads
 *  as it reads another package's. `over` is what the hold was asked of: the pressure or the hold whose words went; or,
 *  of a reason that none was needed, the reply, the filing or the pressure of which it was said. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const holdsExpungedUnderHold: (holds: LitigationHolds) => RemovedUnderHoldSource = holdsExpungedUnderHoldImpl;

// ---- what members are told ----

/** What an item about a legal threat says: that nobody has said whether a hold is needed. The value that comes with it:
 *  `by`, who marked the threat. */
export type HoldUnsaidCode = "hold_unsaid";

/** What an item about a hold says: that it was released; that something was removed while one stood, as unlawful to
 *  hold, by a member's own judgment; the same where who removed it isn't said; that something it covers went out of sight
 *  as given in confidence, and is locked; or that this is a copy put back, without what was locked for it. The values that
 *  come with a code: `by`, who released the hold or removed the thing; and, for a reader who may see the hold, `on`, what
 *  kind of thing it is on, as the fields of `HoldOn` are called. */
export type HoldToldCode =
  "hold_released" | "removed_under_hold" | "removed_by_unsaid" | "locked_under_hold" | "left_with_copy";
/** What an item says about a hold with no sentence on its dispute: that it is still to be said. */
export type DisputeUnsaidCode = "dispute_unsaid";
/** What an item says to whoever was told of a dispute: what they are asked to keep things about. The values: `about`, the
 *  sentence; `by`, who placed the hold; and `since`, the day they were told. */
export type AskedToKeepCode = "asked_to_keep";
/** That a dispute is over of which its reader was told, with the same values. */
export type DisputeOverCode = "dispute_over";

/** The kinds of item this package puts before members, for the composition root to bind to the catalog. Each is seen
 *  only by who may see what it is about, and nothing is sent outside the queue.
 *
 *  A To-do for each legal threat that reads `nobody_said`, wherever it came, to whoever marked it and the project's
 *  owners. It leaves by `placeHold` or `sayNoHoldNeeded`, or by itself once it is no threat.
 *
 *  A Status, once, for each hold released, to whoever placed it and the administrators; and one for each removal
 *  under a hold on the ground that the material is unlawful to hold, to whoever placed a hold that reached it and
 *  the administrators (rule: how a removal under a hold is told). One who may not see what was held is told only
 *  that it happened, by whom and when. A Status too, to whoever placed a hold, of what it covers that went out of sight
 *  and is locked; and to them and the administrators who see it, in a copy put back.
 *
 *  A To-do, to whoever placed a hold with no sentence on its dispute, from before one was asked for or since it was
 *  removed. And to each member told of a dispute one
 *  while it stands, and a Status once it is over: with the sentence, and nothing of what the hold is on.
 *
 *  Any other about a hold that its reader may see stands under the project, where the reader may see that, and has as its
 *  subject's title the name of the action, or of the published case, that the hold is on; so has one about a threat by
 *  where it came. */
// canon:7vkb7r — Litigation hold
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
// canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
export const LITIGATION_HOLDS_ITEMS: readonly [
  ItemKind<HoldUnsaidCode>,
  ItemKind<HoldToldCode>,
  ItemKind<DisputeUnsaidCode>,
  ItemKind<AskedToKeepCode>,
  ItemKind<DisputeOverCode>,
] = LITIGATION_HOLDS_ITEMSImpl;
