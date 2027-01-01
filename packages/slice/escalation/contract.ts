// The contract of `slice/escalation`: pressing one determined breach, stage by stage, until it is put right with what it
// did, or the evidence shows that there was none. Civicsmith states what the evidence shows (`slice/determinations`); that
// a team presses it, attaches to it the actions that `slice/action` keeps, judges what the office answered, moves it along
// the edges of one fixed table and ends it is a member's act each time. What must be true before a move is read from the
// record each time: a stage whose condition is met is proposed, with how long it has been, and nothing but a member's act
// moves it.
//
// Nothing here is sent, counted down or prepared: sendings and replies are `slice/action`'s, dates
// `slice/action-dates`', and what is written for them `slice/filings`'. Nothing holds a significance, a priority or a
// score. Nothing recorded here is ever edited, and nothing worked out is kept. It lives in the meaning scope.
//
// Rule: who sees an escalation. It is of its determination's project. `gate` of `slice/project-stances` alone says who
// reads that project's thinking, how far a published case opened it, and who may act in it.
//
// | `gate` answers | Of an escalation, its acts, or a decline to escalate |
// |---|---|
// | `part` or `sees` | every look; and an act, where the gate lets the member act |
// | `opened` | looks alone, and none of a counsel matter's; what would tell of a source is withheld (`tellsOfSource`, asked of each act whose words would be shown, by its id, and of each thing named) |
// | a refusal | nothing: it answers exactly as one that does not exist, and no list, count, place on a page, item or refusal turns on it |
//
// Rule: what is withheld. An attached action that the call may not see (`sightOf` of `slice/action`) is left out whole,
// with every id of its entries and dates, and meets no condition for that call: so two members can read different
// proposals. Any other thing named that the call may not see reads `null`. The answer then says that something is
// withheld (`withheld`), and not what or how many. Of an action attached to nothing here, which only rests on a
// determination of the line, and of a cure, nothing is told: one that the call may not see is as none, and `withheld`
// says nothing of it.
//
// How a norm reads can be withheld from a call that sees the determination, since it may not see a document it rests on
// (`mayTell` of `determinationSight`), or the act's event was withdrawn for it, as recorded by mistake. An escalation is shown to it all the same: that the team presses a breach is the
// team's own act. But of a norm of which the call isn't told how it reads and once read, and not either that it reads now
// as not followed, nothing is said: not whether it is pursued, nor what cured it or would clear it. While there is one such
// norm in the line from the determination it was opened on, pursued or not, `breach` reads `null`, no edge is met for the
// call, nothing says which ending there was or may be, and `withheld` says that something is withheld. Whoever opens,
// reopens, declines to escalate or ends must be told how each of those norms reads: anybody else is refused
// `breach_withheld`, the same whatever it reads and whether or not it is pursued, since a difference would tell that.
//
// Rule: one breach, one line. Determinations that took one another's place are one line, all of one project. An
// escalation is of its line: it goes on with the last determination of it until it ends, and from then on keeps the one
// it ended on. An escalation, a decline or an action of one determination is found by any other of its line. To a call
// that withdrew the act's event the line ends with the last determination that it is told is of that act (`line` of
// `determinationSight`), which stands as it reads it, and what was opened on, declined for or rests on one made since is
// of no line that it knows: only who sees a paper that holds the event still can have made that one.
//
// Rule: the norms pursued. They are every norm that the determination it was opened on names, or one that took its place
// since, and that read as not followed when the escalation was opened or at any time since, by what the evidence shows and
// by its history (`shows` and `had` of `NormShown`, for the whole record), on whichever part of it. One that had read so only before that is none; but
// one that the record had so still, since its change wasn't noted yet (`noted` of `DeterminationInLine`), is pursued. A
// whole norm and a portion of it are two, and a portion is compared by its parsed path. One that the last determination
// leaves out is pursued still, and reads as ever, since what the evidence shows belongs to the act and not to the
// determination that names it. Of one that ended they are those that it pursued then.
//
// Rule: how a norm pursued is settled.
//
// | It is | When | Told as |
// |---|---|---|
// | put right | a cure of the breach stands, of whichever kind, one from before the opening too (`CureShown` of `slice/determinations`, whose `by` alone tells the kind) | with its part, by its kind: followed later, or undone; never the one as the other |
// | no breach | the last determination is live, the norm reads `followed` or `asked_nothing` on every part that was broken (`breachEnded` of `slice/breach-effects`), and that is noted, so that its history tells by what it came to | that there was none, on which part and what wasn't looked at, with which answer changed, by which document and since when; never as put right |
// | not settled | anything else: `not_followed` with no cure, `undetermined`, `no_measure`, or nothing stated | what is missing |
//
// A cure stands only while the breach does, so no norm is both. That the office stops, or promises to put it right,
// settles nothing; nor does a member's word that it did.
//
// Rule: how an escalation stands.
//
// | From | By | To | Refused |
// |---|---|---|---|
// | none | `openEscalation` | `open`, at `documentation` | where one of the line is open or suspended, or one ended on this very determination |
// | `open` | suspending | `suspended` | |
// | `suspended` | resuming | `open`, at the same stage | |
// | `open`, `suspended` | stopping | `stopped` | |
// | `stopped` | reopening | `open`, at the same stage | as an opening is, for those two reasons and as `breach_withheld` |
// | `open`, `suspended` | `endEscalation` | `ended` | where what the ending asks isn't so (`ExitShown`) |
//
// Nothing leads out of `ended`, and what is undone later, such as a cure that a member ends, changes nothing of it. A
// determination that takes the place of the one it ended on is a new one, and may be escalated: so where the evidence
// comes to show a breach again after an end with "no breach", a member supersedes the determination and opens another. An action is attached
// and a reply judged while it is open or suspended; it moves only while open.
//
// Rule: the stages. `answerStage` alone moves one, along an edge that is met as far as the call may see.
//
// | Edge | Met when | Else it lacks |
// |---|---|---|
// | `documentation` to `notification` | the last determination of the line is live, and a norm pursued reads `not_followed` | `live_determination` |
// | `notification` to `clock` | something was sent under an action attached at `notification`, whenever it was sent | `attached_action`, `sending` |
// | `clock` to `response_evaluation` | a sending of such an action has the addressee's reply, or their recorded silence; or a date they owe under it reads `overdue`, unless the action says that no reply is owed | `reply`; and `stated_date`, `date_of_theirs`, `date_uncertain` or `date_passed`, or `no_reply_owed`; `date_of_theirs` too where each that they owe was met or waived, or is owed no more |
// | `response_evaluation` to `legal_tools`; it or `legal_tools` to `political_accountability` | the evaluation in force finds other than `complied` | `evaluation`, `found_short` |
// | `legal_tools` to `sustained_attention` | something was sent under an action attached since `legal_tools` was last entered, whenever it was sent; or was sent since then under one attached there earlier | `attached_action`, `sending` |
// | `sustained_attention` or `political_accountability` to `response_evaluation` | a reply waits | `reply` |
//
// Where the evidence shows of no norm pursued that it was not followed, nothing is left to press: no edge is met, each
// lacks `live_determination`, and the escalation stands until it does again, or a member ends or stops it. So it is while
// every such norm reads otherwise by what is held, `undetermined` too; and for a call that isn't told how each norm of the line
// reads. Where only a finding fell, so that the determination reads undetermined and what the evidence shows (`shows`)
// stands, that stops the first edge alone. An attached action stays attached, whatever becomes of it. Which entries count,
// and which sending a reply answers, is `slice/action-keeping`'s to say, and whether a date passed `slice/action-dates`'.
//
// Rule: which replies wait. A reply waits until an evaluation judges it by name: every one that stands, in the
// addressee's own words, to any attached action, whomever that action speaks to. So none is passed over because another
// was judged, or because it came while a member wrote or whoever judged couldn't see it.
//
// Rule: the evaluation in force. It is the last made since `response_evaluation` was last entered, wherever the
// escalation stands now, though a reply it judged was taken back since. A wrong one is followed by another.
//
// Rule: a proposal declined. A decline of a stage answers the facts that met the edge then, as far as whoever declined
// could see, and no other. It stands while one of them still meets the edge, and until the stage is left. The proposal
// stays on the page with its age whatever was declined; it asks nobody any more once every fact that meets the edge is
// answered by a decline, and asks anew at the next that is not, such as a further reply. A decline to escalate stands
// until a later one, an opening or a reopening.
//
// Rule: what is public. In a published record nothing of a counsel matter is told, nor anything of an escalation whose
// determination, the last of its line or the one it ended on, rests on a finding not yet published. Nor is anything of
// one while Civicsmith's statement can be given outside the team of no norm pursued (`statementOf` of
// `slice/determinations`, asked of the newest of the line with `mayStandOutside` of `slice/action`): that the team pressed a
// breach would else tell of a document that a case leaves unsaid. An end speaks of every norm pursued, so nothing is public
// of one ended either while what settled any of them can't be given outside: that it was no breach, by that norm's
// statement; a later act that followed, by the statement of its determination; an act undone, by the office's document
// (`mayStandOutside`). Of an act whose event not all the project sees, as once it was withdrawn as recorded by mistake, no
// statement counts here, whether or not a paper out of some owner's sight holds it still. No sentence of what is public says that a norm was not followed, nor of a cure that the norm was
// followed: what the evidence shows stands in the case, as Civicsmith's statement.
//
// | Act | In a published record | On the timeline |
// |---|---|---|
// | opened, advanced, reopened, ended with which ending | yes | yes, which ending it was only where the call is told how each norm of the line reads |
// | stopped | yes, its reason `null` | yes |
// | an action attached | where the action is of the same project and `mayGoOut` of `slice/action` says so | where the call sees the action |
// | evaluated, a stage declined, suspended, resumed, taken up, declined to escalate, words removed | never | never |
//
// Rule: days and offices. A day is the team's own. What happened on a day counts as since that day, what is dated less
// exactly goes by the last day it may fall on, and nothing that happened counts as later than the day it was recorded.
// An office is the one the record reads in a corrected one's place; in a published record alone it is the one so read
// when the escalation was opened.
//
// Rule: acts that meet. An act reads and judges, waiting for what must be waited for, and in the transaction that
// writes reads again, without waiting, all it rests on, and refuses by what it then finds. So of two openings of one
// breach one lands, of two acts that move one escalation the second is `escalation_moved`, an entry taken back
// meanwhile meets nothing, and an action is attached at the stage that stands then, by that stage's rules. No act
// writes back words expunged meanwhile.
//
// Rule: what a refusal tells. What it concerns stands in its items by its id, and anything else as a fact
// (`RefusalFact` of `kernel/ops`): the `field` at fault, a `size` and its `bound`, the `state` or `stage` that stands
// in the way, what an edge `lacks`. What a package beneath told of its own refusal is passed on whole. A thing hidden
// from the caller is refused as one not held, and nothing tells of it.
//
// Rule: a member's reason. Every reason here is given bare (`Reason`): one with the mark of a machine's draft is
// `arguments_malformed`. A mark that was kept with one before stays beside it (`Written.drafted`).

import type { Jurisdiction } from "@civicsmith/found-civil-time";
import type { PortionPath } from "@civicsmith/found-passages";
import type { ListPart } from "@civicsmith/found-rule-questions";
import type { AsData } from "@civicsmith/intake-file-safety";
import type {
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  CounselMatterReader,
  JoinedReader,
  NotASession,
  PositionCode,
  ProjectReader,
} from "@civicsmith/kernel-authority";
import type { Branded, Id, IdKind, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { ItemHold, ItemKind } from "@civicsmith/kernel-notice";
import type {
  CallContext,
  DryRunMismatch,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
  StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import type { BundleType, RecordHold } from "@civicsmith/kernel-record";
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
import type { DraftMark } from "@civicsmith/kernel-work";
import type {
  ActionId,
  Actions,
  ActionUnknown,
  DemandKindUnlisted,
  EntryId,
  EntryUnknown,
  NothingThere,
  PositionMalformed,
  RegistrationRefused,
  StatementShown,
  TextMalformed,
} from "@civicsmith/slice-action";
import type { ActionDates, ClockHeld, ClockId, OutwardActSource } from "@civicsmith/slice-action-dates";
import type {
  AllAddressed,
  BreachEffects,
  ConsequenceId,
  DeterminationUnsettled,
  NotABreach,
} from "@civicsmith/slice-breach-effects";
import type {
  BreachStands,
  CureShown,
  DeterminationId,
  DeterminationSuperseded,
  Determinations,
  DeterminationUnknown,
  NormShown,
} from "@civicsmith/slice-determinations";
import type { JurisdictionReader } from "@civicsmith/slice-guides";
import type { RemovedUnderHoldSource } from "@civicsmith/slice-litigation-holds";
import type { DemandKindReader, ProjectStances, WordsGone } from "@civicsmith/slice-project-stances";
import type { Entities, EntityId } from "@civicsmith/substrate-entities";
import type { NormId } from "@civicsmith/substrate-norms";
import type { LineId, Organisations } from "@civicsmith/substrate-organisations";
import type { EventId, Time, TimelineSource } from "@civicsmith/substrate-time";
import { attachAction as attachActionImpl, beforeAttaching as beforeAttachingImpl } from "./src/attaching.ts";
import { ESCALATION_TYPES as ESCALATION_TYPESImpl } from "./src/bundles.ts";
import {
  ESCALATION_ID as ESCALATION_IDImpl,
  ESCALATION_PACKAGE as ESCALATION_PACKAGEImpl,
  ESCALATION_PAGE_MAX as ESCALATION_PAGE_MAXImpl,
  ESCALATION_READINGS as ESCALATION_READINGSImpl,
} from "./src/declare.ts";
import { STAGE_EDGES as STAGE_EDGESImpl } from "./src/effects.ts";
import {
  escalationsExpungedUnderHold as escalationsExpungedUnderHoldImpl,
  expungeFromEscalation as expungeFromEscalationImpl,
} from "./src/expunging.ts";
import { ESCALATION_ITEMS as ESCALATION_ITEMSImpl } from "./src/items.ts";
import { answerStage as answerStageImpl, evaluateResponse as evaluateResponseImpl } from "./src/judging.ts";
import {
  escalationHistory as escalationHistoryImpl,
  escalations as escalationsImpl,
  escalationsOf as escalationsOfImpl,
  readEscalation as readEscalationImpl,
} from "./src/listing.ts";
import {
  beforeEscalating as beforeEscalatingImpl,
  declineToEscalate as declineToEscalateImpl,
  openEscalation as openEscalationImpl,
  whetherEscalated as whetherEscalatedImpl,
} from "./src/opening.ts";
import { escalationActs as escalationActsImpl } from "./src/outward.ts";
import {
  changePursuit as changePursuitImpl,
  endEscalation as endEscalationImpl,
  takeUpEscalation as takeUpEscalationImpl,
} from "./src/pursuing.ts";
import { startEscalation as startEscalationImpl } from "./src/start.ts";
import { escalationTimeline as escalationTimelineImpl } from "./src/timeline.ts";

// ---- binding ----

/** What escalation declares to the store and to ops: its name, the meaning scope, its tables, its id kind and its
 *  dependencies. Escalations, declines, attachments and evaluations, and every act on them in its order with its words
 *  apart, leave with a copy of either kind, each marked with its project, an expunging with what a litigation hold's
 *  check answered, by which a copy put back still tells of it; the secret behind `EscalationSeen` never does. No table
 *  says who gave the team something, so none is a source's. Nothing is worked out from another row and kept, so nothing
 *  is rebuilt once a copy is put back, and no position of a feed is given twice. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:p61btm — Action's records live in a team-wide scope, each naming its project, and who sees the project sees them
export const ESCALATION_PACKAGE: PackageDeclaration<MeaningScope> = ESCALATION_PACKAGEImpl;
/** What its rows name, for an export. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const ESCALATION_READINGS: OwnerReadings = ESCALATION_READINGSImpl;
/** An escalation's id kind: prefix `ESCL`, opaque, so that no gap tells of one somebody may not see. */
// canon:dcw5xt — An id carries no count and is never issued again
export const ESCALATION_ID: IdKind<"ESCL"> = ESCALATION_IDImpl;
/** An escalation's id. */
export type EscalationId = Id<"ESCL">;
/** Whether an escalation goes on (rule: how an escalation stands). `suspended` and `stopped` are a member's choice and
 *  no ending; `ended` is for good, and which ending it was is told beside it (`EscalationEnding`). */
// canon:pra5kr — An escalation ends only when compliance is restored and the consequences are addressed, or when there was no breach after all
// canon:fqqb1f — An escalation may be stopped
// canon:23xnnv — A member may suspend an escalation with a reason and resume it at the same stage; its clocks keep running
export type EscalationState = "open" | "suspended" | "stopped" | "ended";
/** Which ending (rule: how a norm pursued is settled): `restored`, that every norm pursued is settled, one of them at
 *  least by a cure, and what the breach did was put right; or `no_breach`, that the evidence shows of every one that there
 *  was none. The second is never counted, shown or published as something put right. */
// canon:pra5kr — An escalation ends only when compliance is restored and the consequences are addressed, or when there was no breach after all
// canon:kx7enk — An escalation can end with "no breach", which says what the evidence now shows, by what, and since when
export type EscalationEnding = "restored" | "no_breach";
/** An escalation's bundle type, with the four states of `EscalationState` and the moves between them (rule: how an
 *  escalation stands). Ending binds. Why a member made a move is in this package's own row of the act, where it can be
 *  expunged; the record's history says a fixed sentence. */
// canon:c9dcdt — State and its transitions are legal for the type
// canon:414594 — An open or suspended escalation may be stopped directly; stopping one ended or stopped is refused with its own sentence
export const ESCALATION_TYPES: readonly BundleType[] = ESCALATION_TYPESImpl;
/** The seven stages, first to last. */
// canon:q91sqq — The seven stages, and what the protocol shows at any stage
export type Stage =
  | "documentation"
  | "notification"
  | "clock"
  | "response_evaluation"
  | "legal_tools"
  | "sustained_attention"
  | "political_accountability";
/** The edges a member may move an escalation along: from each stage, those it may go to. */
// canon:0r1tpf — A member moves an escalation only along an edge of the stage table, and no stage is skipped
export const STAGE_EDGES: {
  readonly documentation: readonly ["notification"];
  readonly notification: readonly ["clock"];
  readonly clock: readonly ["response_evaluation"];
  readonly response_evaluation: readonly ["legal_tools", "political_accountability"];
  readonly legal_tools: readonly ["sustained_attention", "political_accountability"];
  readonly sustained_attention: readonly ["response_evaluation"];
  readonly political_accountability: readonly ["response_evaluation"];
} = STAGE_EDGESImpl;
/** Escalation's handle, given by the composition root to the packages that depend on it. */
export type Escalations = Branded<object, "Escalations">;
/** What escalation is given at startup: its store handle; its holds on ops, the record and items, bound with
 *  `ESCALATION_ITEMS`; the handles it reads by; the active profiles read as one; authority's readers; the kinds of
 *  lawful demand; the team's jurisdiction, in whose zone a day is read; the context of the scheduler's own calls, which
 *  sees every project, for what is so and is shown to nobody; the clock and the randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type EscalationStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly items: ItemHold;
  readonly stances: ProjectStances;
  readonly actions: Actions;
  readonly dates: ActionDates;
  readonly determinations: Determinations;
  readonly effects: BreachEffects;
  readonly organisations: Organisations;
  readonly entities: Entities;
  readonly time: Time;
  readonly profiles: JurisdictionReader;
  readonly contribute: ContributeReader;
  readonly joined: JoinedReader;
  readonly owners: ProjectReader;
  readonly counselMatter: CounselMatterReader;
  readonly demandKinds: DemandKindReader;
  readonly jurisdiction: () => Jurisdiction;
  readonly whole: () => CallContext;
  readonly clock: Clock;
  readonly randomness: Randomness;
};
/** Takes what escalation is given; registers with the record its type and the project each escalation names as the
 *  reader of its focus; registers its producer of items; provides every op below; and returns the handle, or refuses.
 *  Called once by the composition root, at startup. It registers nothing with the scheduler: whatever is due is worked
 *  out when it is read. An escalation cites the determination it was opened on, and how its line stands is read anew
 *  each time: no flag of the record tells it. The actions attached are named in rows and by no edge, since one of
 *  another project would show in the record's own reads.
 *
 *  Every op that looks admits a member's session and the assistant. Every authored op admits the session of a member
 *  who holds contribute and has joined the determination's project, and nobody else: none admits the assistant. */
// canon:7bv7sp — An escalation is opened by a member, never the machine, and is refused without a live noncompliant determination
// canon:maxbp9 — Nothing the machine writes moves an escalation, and every escalation act is kept with who, when and why, never edited
// canon:3vfby0 — The proposal is computed from the record at the time of reading
// canon:6yerxn — A member takes every act that commits the team
export const startEscalation: (
  start: EscalationStart,
) => Outcome<
  Escalations,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startEscalationImpl;
/** The most items one page of a read holds. A larger limit is read as this one, and one that is no positive whole
 *  number as 1. */
export const ESCALATION_PAGE_MAX: 200 = ESCALATION_PAGE_MAXImpl;
/** A page of a read: its items, and the opaque position to read the next page after, or `null` when nothing more that
 *  the call may see follows. */
// canon:m3nb22 — A count is a disclosure
export type EscalationPage<T> = { readonly items: readonly T[]; readonly next: string | null };
/** The id of one act on an escalation, or of one decline to escalate, opaque: it counts nothing. */
export type EscalationActId = Branded<string, "EscalationActId">;
/** Something a member wrote: the act that wrote it; the words, or `null` with why they are gone, expunged, or kept from
 *  a call that a published case alone let in, since they would tell of a source; and the mark of the draft they began
 *  as, of one kept before a reason was given bare, `null` for any other. A reason is held to `ACTION_TEXT_MAX.long` of `slice/action`. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
export type Written = {
  readonly act: EscalationActId;
  readonly words: string | null;
  readonly gone: Exclude<WordsGone, "withdrawn"> | null;
  readonly drafted: DraftMark | null;
};
/** Why a member does something, in their own words: the team's machine drafts none, so `drafted` is always `null`. */
// canon:4kb8pd — No draft is ever placed in a field that states a member's reason for an act
export type Reason = { readonly words: string; readonly drafted: null };
/** No escalation has the id, or the call may not see it; the two answer alike. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type EscalationUnknown = "escalation_unknown";
/** How an escalation read when a member looked at it, opaque; given back with an act that moves it. It stands for the
 *  stage and when it was entered, the state, the evaluation in force and, for `evaluateResponse` alone, the replies
 *  that wait; that something withheld changed is told by nothing in it. */
// canon:343836 — A write over a stale base is never silently applied
export type EscalationSeen = Branded<string, "EscalationSeen">;
/** Something that `EscalationSeen` stands for changed since the member read the escalation: its stage, its state, the
 *  evaluation in force or, for `evaluateResponse`, the replies that wait; or, for an act that ends it, what its ending
 *  asks. Nothing is written: they read it again. */
// canon:343836 — A write over a stale base is never silently applied
export type EscalationMoved = "escalation_moved";
/** What a refusal of any act here begins with. */
type ActRefused = ArgumentsMalformed | NotASession | CapabilityMissing | PositionCode | TextMalformed;

// ---- opening one, or saying why not ----

/** The breach has an escalation open or suspended, of this determination or another of its line; the items name it. */
// canon:7bv7sp — An escalation is opened by a member, never the machine, and is refused without a live noncompliant determination
export type AlreadyEscalated = "already_escalated";
/** An escalation ended on this very determination. A new breach is a new determination, and so is one that takes this
 *  one's place. */
// canon:v2vz12 — Ending is a member's act, refused unless every breach pursued is shown put right and the consequences read addressed, or there was no breach
export type BreachEnded = "breach_ended";
/** How a norm that the act is about reads is withheld from the caller, who may not see a document it rests on, or for whom
 *  the act's event was withdrawn, as recorded by mistake, and who sees nothing else of it: any norm of
 *  the determination, to open or to decline; any of the line from the one it was opened on, to reopen or to end. It says
 *  neither which, nor what the norm reads, nor whether it is pursued, and comes in place of every code that turns on that
 *  (`NotABreach`, `DeterminationUnsettled`, what an ending wants), so that none of those tells it: somebody who may see it
 *  takes the act. */
// canon:7bv7sp — An escalation is opened by a member, never the machine, and is refused without a live noncompliant determination
// canon:m3nb22 — A count is a disclosure
export type BreachWithheld = "breach_withheld";
/** Why a determination is not one to escalate, nor to say that it is not escalated now. `not_a_breach`: Civicsmith states
 *  of no norm of it that it was not followed. */
// canon:7bv7sp — An escalation is opened by a member, never the machine, and is refused without a live noncompliant determination
// canon:299cvm — A member may record why the team is not pursuing a live noncompliant determination now
export type NotToEscalate =
  | DeterminationUnknown
  | BreachWithheld
  | DeterminationSuperseded
  | DeterminationUnsettled
  | NotABreach
  | AlreadyEscalated
  | BreachEnded;
/** What the record holds that a member may draw on for why the breach is worth pursuing, put together by the system, whose
 *  work it is: ids alone, and no words for a reason, which is the member's to write. The act, its event `null` where the
 *  call may not see it; the norms that read as not followed, each with the `part` of it that this speaks of and what wasn't
 *  looked at, `null` for all of it; each action resting on a determination of the line that the
 *  call may see, when the first thing was sent under it and which of its dates passed; the parts of what the breach did;
 *  and the cures that stand, each by what cured it. `removed` tells, in this member's own sight, what went of when the act
 *  was, of whether a norm not followed was in force and binds the office, or of a calculation of what was done, a passage of
 *  a letter, or a document, removed since; nothing keeps it. That an action or a cure is out of the call's sight is told by
 *  nothing (rule: what is withheld). It weighs nothing. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:wd1f1s — Opening an escalation takes the member's reason in their own words; the system may show what the record holds, and never offers the reason
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
// canon:71w4ha — Whether a matter warrants action, and how urgently, is a member's judgment recorded only in acts and their reasons
// canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
// canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
export type OpeningFacts = {
  readonly act: { readonly event: EventId | null; readonly office: EntityId };
  readonly norms: readonly (Pick<NormShown, "norm" | "portion"> & { readonly part: ListPart | null })[];
  readonly actions: readonly {
    readonly action: ActionId;
    readonly sent: EntryId | null;
    readonly passed: readonly ClockId[];
  }[];
  readonly consequences: readonly ConsequenceId[];
  readonly cures: readonly Pick<CureShown, "cure" | "norm" | "portion" | "part" | "by">[];
  readonly removed: readonly RemovedNote[];
  readonly withheld: boolean;
};
/** Takes a determination, and answers every code by which opening an escalation of it, or declining to, would be
 *  refused, and what the record holds for the reason, `null` where Civicsmith states no breach, or that
 *  is withheld. */
// canon:wd1f1s — Opening an escalation takes the member's reason in their own words; the system may show what the record holds, and never offers the reason
export const beforeEscalating: Op<
  { readonly determination: string },
  { readonly refusedFor: readonly (NotToEscalate | PositionCode)[]; readonly facts: OpeningFacts | null },
  ArgumentsMalformed | DeterminationUnknown,
  "look"
> = beforeEscalatingImpl;
/** Takes a determination and why the breach is worth pursuing, and opens its escalation at `documentation`, for every
 *  norm of it that reads as not followed, and each that comes to while this goes on (rule: the norms pursued). Any one
 *  member may, alone. Rung: reasoned. */
// canon:7bv7sp — An escalation is opened by a member, never the machine, and is refused without a live noncompliant determination
// canon:s0wwq3 — An escalation pursues one noncompliant determination, and each determined breach keeps its own
// canon:wd1f1s — Opening an escalation takes the member's reason in their own words; the system may show what the record holds, and never offers the reason
export const openEscalation: Op<
  { readonly determination: string; readonly reason: Reason },
  { readonly escalation: EscalationShown },
  ActRefused | NotToEscalate,
  "authored"
> = openEscalationImpl;
/** That a member said why the team does not pursue a breach now. */
// canon:299cvm — A member may record why the team is not pursuing a live noncompliant determination now
export type Declined = { readonly by: Actor; readonly at: Instant; readonly why: Written };
/** Takes a determination and why the team does not pursue the breach now, and records it. A later decline, or a later
 *  opening, stands in its place; every one stays readable. Rung: reasoned. */
// canon:299cvm — A member may record why the team is not pursuing a live noncompliant determination now
export const declineToEscalate: Op<
  { readonly determination: string; readonly reason: Reason },
  { readonly declined: Declined },
  ActRefused | NotToEscalate,
  "authored"
> = declineToEscalateImpl;

// ---- attaching an action ----

/** What an action is for at the last stage: asking an elected office to act on the breach; asking for oversight; asking
 *  for an audit; testifying; or supporting legislation that restores or enforces an existing requirement. */
// canon:8fq4m4 — At stage 7 each attachment states one of five purposes and a pursued norm, and requests to the wrong office are refused
// canon:xhkyqk — What political accountability means, and lobbying only for legislation restoring an existing requirement
export type AccountabilityPurpose =
  "official_request" | "oversight_request" | "audit_request" | "testimony" | "enforcing_legislation";
/** Whether an office is elected, or has oversight of the office that acted, and by what: a line the record holds, valid
 *  on the day of the attachment, which governs, else the profile's word, which alone says whether one is elected; or
 *  `undetermined`, where neither says, the line can't be placed on that day, or no profile gave the office. A line is
 *  one of oversight to the office that acted, and not to its body. Where the call may not see it, it reads `null`, and
 *  the answer says that something is withheld; `undetermined` with `null` and nothing withheld is that no line says. */
// canon:8fq4m4 — At stage 7 each attachment states one of five purposes and a pursued norm, and requests to the wrong office are refused
// canon:8ghvb1 — Undetermined is a first-class answer
export type OfficeStanding =
  | { readonly is: boolean; readonly by: "profile" }
  | { readonly is: true; readonly by: LineId | null }
  | { readonly is: "undetermined"; readonly by: LineId | null };
/** What attaching an action states, unchecked: the escalation; the action; at the last stage, and there alone, its
 *  purpose and the norms it seeks enforced, else `null` and none; and why. */
// canon:jytemd — A member attaches a breach action to its escalation with a reason, only at stage 2, 5 or 7, and once
// canon:8fq4m4 — At stage 7 each attachment states one of five purposes and a pursued norm, and requests to the wrong office are refused
export type AttachAsked = {
  readonly escalation: string;
  readonly action: string;
  readonly purpose: AccountabilityPurpose | null;
  readonly norms: readonly { readonly norm: string; readonly portion: string | null }[];
  readonly reason: Reason;
};
/** The escalation has ended or was stopped. */
export type EscalationOver = "escalation_over";
/** Actions are attached at `notification`, `legal_tools` and `political_accountability` alone. */
// canon:jytemd — A member attaches a breach action to its escalation with a reason, only at stage 2, 5 or 7, and once
export type StageTakesNone = "stage_takes_none";
/** The action rests on no determination of this escalation's line; or its kind only seeks evidence, whatever it carries, or
 *  thanks. A letter of facts and what is asked for is attached like one that carries Civicsmith's statement: where that
 *  can't be given to the office, the team presses the breach without it. */
// canon:jytemd — A member attaches a breach action to its escalation with a reason, only at stage 2, 5 or 7, and once
// canon:62dj9f — Which escalation acts are public in a published record of actions, and evidence-seeking actions shown as context
export type NotOfThisBreach = "not_of_this_breach";
/** The action is attached already, to this escalation or to another that the caller may see. Where one they may not see
 *  has it, it is attached here all the same, since to refuse would tell of that one. */
// canon:jytemd — A member attaches a breach action to its escalation with a reason, only at stage 2, 5 or 7, and once
// canon:bhb6we — Every read of an escalation honors the reader's sight, withholding an unseen attached action whole
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type AlreadyAttached = "already_attached";
/** At `notification`, the action is addressed to another office than the one that acted. */
// canon:ksjztj — Each stage: how it is entered, its acts, and the trigger to the next
export type NotTheOffice = "not_the_office";
/** The purpose is missing at the last stage, or given at another. */
// canon:8fq4m4 — At stage 7 each attachment states one of five purposes and a pursued norm, and requests to the wrong office are refused
export type PurposeRefused = "purpose_refused";
/** No norm is named at the last stage, one is named at another, or one is not a norm that the escalation pursues (rule:
 *  the norms pursued), or is one of which the call isn't told how it reads, which answers alike. */
// canon:8fq4m4 — At stage 7 each attachment states one of five purposes and a pursued norm, and requests to the wrong office are refused
export type NormNotPursued = "norm_not_pursued";
/** An elected office is asked to act, and the profile says that the one addressed is not elected. */
// canon:8fq4m4 — At stage 7 each attachment states one of five purposes and a pursued norm, and requests to the wrong office are refused
export type OfficeNotElected = "office_not_elected";
/** Oversight or an audit is asked of an office with no line of oversight to the one that acted, which the profile says
 *  is no oversight body. */
// canon:8fq4m4 — At stage 7 each attachment states one of five purposes and a pursued norm, and requests to the wrong office are refused
export type OfficeNotOversight = "office_not_oversight";
/** Why an attachment is refused. */
export type AttachRefused =
  | EscalationOver
  | StageTakesNone
  | ActionUnknown
  | NotOfThisBreach
  | AlreadyAttached
  | NotTheOffice
  | PurposeRefused
  | NormNotPursued
  | OfficeNotElected
  | OfficeNotOversight;
/** An attached action: which, at what stage, by whom, when and why; at the last stage its purpose, the norms, and how
 *  the office addressed stands to that purpose, `null` for a purpose that asks nothing of it; the statements of
 *  Civicsmith's it carries of a determination of the line, each with how it stands now; and its dated entries, the earliest due first, each with its basis, but for one taken back. The
 *  dates of the actions attached at a stage are that stage's only timeline: where there are none, none is stated, and
 *  the page says so. */
// canon:jytemd — A member attaches a breach action to its escalation with a reason, only at stage 2, 5 or 7, and once
// canon:vgb53y — A stage's timeline is the clock entries on its attached actions, each with its basis; a stage with none says so
export type Attached = {
  readonly action: ActionId;
  readonly stage: Stage;
  readonly by: Actor;
  readonly at: Instant;
  readonly why: Written;
  readonly purpose: AccountabilityPurpose | null;
  readonly norms: readonly { readonly norm: NormId; readonly portion: PortionPath | null }[];
  readonly office: OfficeStanding | null;
  readonly states: readonly StatementShown[];
  readonly dates: readonly Omit<ClockHeld, "action" | "reminder" | "replied">[];
};
/** Takes an attachment as it would be made, but for its reason, and answers every code it would be refused with; how
 *  the office addressed stands to the purpose, or `null`; the offices the record says oversee the one that acted, each
 *  with its line, but for a line that the call may not see; whether anything is withheld; and, as `removed`, what the
 *  call is told went of the lines at the office that acted, with a passage of a letter, or a document, removed since, and the day
 *  (`LinesConcerning` of `substrate/organisations`), so that who oversees it, or that nobody does, is what is left. It
 *  is empty for anybody else, and no attachment keeps it. It chooses none. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:8fq4m4 — At stage 7 each attachment states one of five purposes and a pursued norm, and requests to the wrong office are refused
// canon:33xz5s — Every act has four beats: choose, see what it will refuse, author the reason, get a receipt
export const beforeAttaching: Op<
  Omit<AttachAsked, "reason">,
  {
    readonly refusedFor: readonly (AttachRefused | PositionCode)[];
    readonly office: OfficeStanding | null;
    readonly overseers: readonly { readonly office: EntityId; readonly line: LineId }[];
    readonly withheld: boolean;
    readonly removed: readonly RemovedNote[];
  },
  ArgumentsMalformed | EscalationUnknown | ActionUnknown,
  "look"
> = beforeAttachingImpl;
/** Takes an attachment and makes it at the escalation's stage. An action is attached to one escalation, at one stage,
 *  as far as anybody who may see both can tell, and stays so. Rung: reasoned. */
// canon:jytemd — A member attaches a breach action to its escalation with a reason, only at stage 2, 5 or 7, and once
// canon:8fq4m4 — At stage 7 each attachment states one of five purposes and a pursued norm, and requests to the wrong office are refused
export const attachAction: Op<
  AttachAsked,
  { readonly escalation: EscalationShown },
  ActRefused | EscalationUnknown | AttachRefused,
  "authored"
> = attachActionImpl;

// ---- judging a response, and moving ----

/** What a member finds a response to be: the office complied, did in part, denied; or nothing came back by the
 *  clock. */
// canon:jd70fs — At stage 4 a member evaluates each response, with a reason, and evaluations are never edited
// canon:23vax9 — Three vocabularies kept distinct: an action's resolution, a correspondence outcome, an escalation's evaluation
export type Evaluation = "complied" | "partial" | "denied" | "none";
/** The escalation is not at `response_evaluation`. */
// canon:jd70fs — At stage 4 a member evaluates each response, with a reason, and evaluations are never edited
export type NotEvaluating = "not_evaluating";
/** A reply is named with `none`, or none with another finding; or one named is no reply that stands, in the office's
 *  own words, to an action attached here. One judged before may be judged again. */
export type ResponseRefused = "response_refused";
/** `none` is found, and it is not so as far as the caller may see: a reply waits (rule: which replies wait), which the
 *  items name; or of no sending of an attached action after which no reply came in the office's own words
 *  (`repliesAfter` of `slice/action-dates`), whichever letter one is said to answer, does a recorded silence, or a date
 *  the office owes that passed for certain (`overdue`), say that nothing came by the clock. A date that
 *  names no letter says so only where no such reply came at all. One whose addressee owes no reply never counts. */
// canon:jd70fs — At stage 4 a member evaluates each response, with a reason, and evaluations are never edited
// canon:5j4vm2 — An action to a body that owes no reply never records silence as non-response
export type NotUnanswered = "not_unanswered";
/** Takes an escalation at `response_evaluation`, how it read, what the member finds, the replies they judge by it, none
 *  for `none`, and why, and records it after any before it. It judges the replies it names and no other: one left out
 *  waits still (rule: which replies wait). The latest is in force, until `response_evaluation` is entered again on a
 *  new reply. Compliance in part neither stops the clock nor ends anything. Rung: reasoned. */
// canon:jd70fs — At stage 4 a member evaluates each response, with a reason, and evaluations are never edited
// canon:x4e94f — Partial compliance is documented and does not stop the clock
export const evaluateResponse: Op<
  {
    readonly escalation: string;
    readonly seen: string;
    readonly found: Evaluation;
    readonly responses: readonly string[];
    readonly reason: Reason;
  },
  { readonly escalation: EscalationShown },
  | ActRefused
  | EscalationUnknown
  | EscalationMoved
  | EscalationOver
  | NotEvaluating
  | EntryUnknown
  | ResponseRefused
  | NotUnanswered,
  "authored"
> = evaluateResponseImpl;
/** What meets the condition of a move: the determination, a sending or reply, silence recorded, a date that passed, or
 *  an evaluation. */
export type MetBy =
  | { readonly determination: DeterminationId }
  | { readonly entry: EntryId }
  | { readonly clock: ClockId }
  | { readonly evaluation: EscalationActId };
/** What the condition of a move still lacks (rule: the stages): a live determination; an action attached at this stage;
 *  a sending of one; a reply, or a recorded silence; a date the action runs under, a date the other side owes, or one
 *  that has passed; an evaluation in force; or one that finds other than that the office complied. `no_reply_owed` says
 *  that time alone never meets it, and `date_uncertain` that whether the date passed can't be told. */
// canon:ksjztj — Each stage: how it is entered, its acts, and the trigger to the next
// canon:5j4vm2 — An action to a body that owes no reply never records silence as non-response
export type StillLacks =
  | "live_determination"
  | "attached_action"
  | "sending"
  | "reply"
  | "stated_date"
  | "date_of_theirs"
  | "date_passed"
  | "evaluation"
  | "found_short"
  | "no_reply_owed"
  | "date_uncertain";
/** One edge from the stage an escalation stands at, worked out from the record at each read, by the server's own clock
 *  (rule: the stages): where it leads; whether its condition is met, by what, and what it lacks; the local day of the
 *  earliest of those that still meets it (rule: days and offices), never before the day the stage was entered nor after
 *  today, `null` where that can't be told, and how many days ago, which is the proposal's age; whether it is proposed,
 *  as it is only while the escalation is open; and each decline that stands, with those of the facts it answers that
 *  still meet the edge (`of`; rule: a proposal declined). `removed` is what the call is told went of the events that the
 *  dates meeting it go by (`ClockShown` of `slice/action-dates`): one may have passed by an older day alone. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:ksjztj — Each stage: how it is entered, its acts, and the trigger to the next
// canon:nrznn4 — A met trigger proposes the next stage, and a member advances or declines it with a reason; the protocol never advances itself
// canon:3vfby0 — The proposal is computed from the record at the time of reading
// canon:41geq4 — The feed is judged at the server's own time
// canon:rctqk2 — Where the due date is uncertain, an occurrence is overdue only after the latest candidate date
// canon:bhb6we — Every read of an escalation honors the reader's sight, withholding an unseen attached action whole
// canon:1kkavw — Each stage has defined entry conditions, actions, timelines and trigger conditions for the next
// canon:s0wwq3 — An escalation pursues one noncompliant determination, and each determined breach keeps its own
export type EdgeShown = {
  readonly to: Stage;
  readonly met: boolean;
  readonly by: readonly MetBy[];
  readonly lacks: readonly StillLacks[];
  readonly since: string | null;
  readonly days: number | null;
  readonly proposed: boolean;
  readonly declined: readonly (Declined & { readonly of: readonly MetBy[] })[];
  readonly removed: readonly RemovedNote[];
};
/** The escalation is not open: one suspended is resumed first, and one ended or stopped does not move. */
// canon:0qs7q8 — Advancing or declining is refused unless the escalation is open, with its own sentence
export type EscalationNotOpen = "escalation_not_open";
/** No edge leads there from the stage it stands at. */
// canon:0r1tpf — A member moves an escalation only along an edge of the stage table, and no stage is skipped
export type StageUnreachable = "stage_unreachable";
/** The edge's condition is not met as far as the caller may see; a fact says each thing it lacks (`lacks`, a code of
 *  `StillLacks`). */
// canon:nrznn4 — A met trigger proposes the next stage, and a member advances or declines it with a reason; the protocol never advances itself
export type StageNotProposed = "stage_not_proposed";
/** Takes an escalation, how it read, whether the member moves it or declines to for now, the stage and why; and moves
 *  it, or keeps the decline beside the proposal, which stays with its age. Rung: reasoned. */
// canon:nrznn4 — A met trigger proposes the next stage, and a member advances or declines it with a reason; the protocol never advances itself
// canon:0r1tpf — A member moves an escalation only along an edge of the stage table, and no stage is skipped
// canon:0qs7q8 — Advancing or declining is refused unless the escalation is open, with its own sentence
export const answerStage: Op<
  {
    readonly escalation: string;
    readonly seen: string;
    readonly answer: "advance" | "decline";
    readonly to: string;
    readonly reason: Reason;
  },
  { readonly escalation: EscalationShown },
  ActRefused | EscalationUnknown | EscalationMoved | EscalationNotOpen | StageUnreachable | StageNotProposed,
  "authored"
> = answerStageImpl;

// ---- waiting, stopping, ending ----

/** What a member does with an escalation as a whole: suspends it; resumes a suspended one at the same stage; stops
 *  pursuing one open or suspended; or reopens a stopped one at the stage where it stopped. */
// canon:23xnnv — A member may suspend an escalation with a reason and resume it at the same stage; its clocks keep running
// canon:414594 — An open or suspended escalation may be stopped directly; stopping one ended or stopped is refused with its own sentence
// canon:sp6zyd — A stopped escalation may be reopened by a member, with a reason, at the stage where it stopped
export type PursuitChange = "suspend" | "resume" | "stop" | "reopen";
/** The escalation does not stand where the change starts from: it is suspended only while open, resumed only while
 *  suspended, and reopened only once stopped. */
// canon:c9dcdt — State and its transitions are legal for the type
export type PursuitNotSo = "pursuit_not_so";
/** Takes an escalation, how it read, the change and why, and makes it. Stopping one that has ended or was stopped is
 *  refused by `escalation_over`; reopening one, as an opening is, where its breach has another by now or one ended on
 *  its determination. While it is suspended nothing is proposed as due, and the clocks of its actions run on. None of
 *  these ends it, and none is shown as success. Rung: reasoned. */
// canon:23xnnv — A member may suspend an escalation with a reason and resume it at the same stage; its clocks keep running
// canon:fqqb1f — An escalation may be stopped
// canon:414594 — An open or suspended escalation may be stopped directly; stopping one ended or stopped is refused with its own sentence
// canon:sp6zyd — A stopped escalation may be reopened by a member, with a reason, at the stage where it stopped
export const changePursuit: Op<
  { readonly escalation: string; readonly seen: string; readonly change: PursuitChange; readonly reason: Reason },
  { readonly escalation: EscalationShown },
  | ActRefused
  | EscalationUnknown
  | EscalationMoved
  | EscalationOver
  | PursuitNotSo
  | BreachWithheld
  | AlreadyEscalated
  | BreachEnded,
  "authored"
> = changePursuitImpl;
/** That there was no breach of a norm after all: what it reads, and on which part of it, `null` for all of it; since when;
 *  and each change by which it came to, from the
 *  last time it read as not followed on, the newest first, as `OutcomeHad` of `slice/norm-answers` tells it: which outcome
 *  it had until then, on which part, whether an answer, the norm or its list then changed, and which answers by which documents, an
 *  answer corrected being one thing left out and another laid. */
// canon:kx7enk — An escalation can end with "no breach", which says what the evidence now shows, by what, and since when
export type ShownNoBreach = {
  readonly reads: Extract<NormShown["reads"], "followed" | "asked_nothing">;
  readonly part: ListPart | null;
  readonly since: Instant;
  readonly changes: readonly Pick<NormShown["had"][number], "outcome" | "part" | "until" | "moved" | "by">[];
};
/** What an escalation still wants before it may end. For each norm pursued: how it reads now, `null` where nothing is
 *  stated of it; the part of it that this speaks of, `null` for all of it and where nothing is stated; and what settles it (rule: how a norm pursued is settled), a cure with what it is by, or that there was
 *  no breach, or `null`. One that the last determination leaves out reads `undetermined` while that one does, but where it
 *  wasn't followed. A cure that the call may not see is as none. Then whether all that the breach did was put right, over
 *  the parts of the norms pursued, wherever in the line they are read, as the call sees them (`addressedSeen` of
 *  `breachEnded`), with nothing recorded reading as that. Harm recorded for a norm of which there was no breach is settled
 *  first, as measuring zero (`reviseConsequence` of `slice/breach-effects`). And which ending it may have as far as the call
 *  sees, `null` for neither, and while it is stopped: never both, since `restored` asks for a cure and `no_breach` for none.
 *
 *  Norms and consequences are never joined into one, and the page says of each norm what settled it, never that the office
 *  put right one it hadn't broken. Of an escalation that ended it is what settled each norm then, whatever became of that
 *  since, but for what the call may not see now, or the record holds no more; `consequences` is `null` where it ended with
 *  "no breach", which asks nothing of them; and `mayEnd` is `null`. Where how a norm of the line reads is withheld,
 *  `consequences` is never told as put right, nor `null` (rule: what is withheld). */
// canon:v2vz12 — Ending is a member's act, refused unless every breach pursued is shown put right and the consequences read addressed, or there was no breach
// canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
export type ExitShown = {
  readonly norms: readonly {
    readonly norm: NormId;
    readonly portion: PortionPath | null;
    readonly now: NormShown["reads"];
    readonly part: ListPart | null;
    readonly settled:
      | { readonly cured: Pick<CureShown, "cure" | "part" | "by"> }
      | { readonly noBreach: ShownNoBreach }
      | null;
  }[];
  readonly consequences: AllAddressed | null;
  readonly mayEnd: EscalationEnding | null;
};
/** To end it as restored: a norm pursued is not settled, the items naming each; or every one is, and none by a cure, a
 *  fact then saying `no_breach` (`ending`), the ending that it may have. */
// canon:v2vz12 — Ending is a member's act, refused unless every breach pursued is shown put right and the consequences read addressed, or there was no breach
export type ComplianceNotRestored = "compliance_not_restored";
/** To end it as restored: what the breach did is not all put right: a part is not, is undetermined or unproven, or none
 *  is recorded; a fact says which (`consequences`, a code of `AllAddressed` of `slice/breach-effects`). A team that
 *  finds no harm records a part that measures zero. It is never asked of "no breach". */
// canon:v2vz12 — Ending is a member's act, refused unless every breach pursued is shown put right and the consequences read addressed, or there was no breach
export type ConsequencesNotAddressed = "consequences_not_addressed";
/** To end it with "no breach": the evidence doesn't show that there was none. A norm pursued reads otherwise than
 *  `followed` or `asked_nothing`, or doesn't read so on every part that was broken, or came to that so
 *  lately that it isn't noted yet, or the last determination of the line isn't live; the items name each such norm, and how
 *  it reads is told by `ExitShown`, with its part. An undetermined outcome shows no ending, and a breach that was cured
 *  was one. */
// canon:kx7enk — An escalation can end with "no breach", which says what the evidence now shows, by what, and since when
export type BreachNotCleared = "breach_not_cleared";
/** Takes an escalation, open or suspended at whatever stage, how it read, which ending the member means and why, and
 *  ends it for good. `restored` asks that every norm pursued be settled, one at least by a cure, and that what the breach
 *  did read as put right; `no_breach` asks that the evidence show of every one that there was no breach, and nothing of the
 *  consequences (`ExitShown`, whose `mayEnd` alone says which may be). The evidence and the cures decide what may be said;
 *  that it ends is the member's act. Both are judged once more in the transaction that ends it, and where that says
 *  otherwise than the member's reading did, it is `escalation_moved`. What settled each norm is kept with it from then on,
 *  whatever the evidence shows later. Rung: terminal; it asks for no password. */
// canon:v2vz12 — Ending is a member's act, refused unless every breach pursued is shown put right and the consequences read addressed, or there was no breach
// canon:pra5kr — An escalation ends only when compliance is restored and the consequences are addressed, or when there was no breach after all
// canon:kx7enk — An escalation can end with "no breach", which says what the evidence now shows, by what, and since when
export const endEscalation: Op<
  {
    readonly escalation: string;
    readonly seen: string;
    readonly ending: EscalationEnding;
    readonly reason: Reason;
  },
  { readonly escalation: EscalationShown },
  | ActRefused
  | EscalationUnknown
  | EscalationMoved
  | EscalationOver
  | BreachWithheld
  | ComplianceNotRestored
  | ConsequencesNotAddressed
  | BreachNotCleared,
  "authored"
> = endEscalationImpl;
/** Takes an open or suspended escalation, and puts the caller down as whoever its proposals go to from now on, in place
 *  of whoever that was. Nobody can put another down. Rung: reversible. */
// canon:149fhq — Any member who can see an item may take it up by one act, which routes its to-dos to them
export const takeUpEscalation: Op<
  { readonly escalation: string },
  { readonly escalation: EscalationShown },
  ActRefused | EscalationUnknown | EscalationOver,
  "authored"
> = takeUpEscalationImpl;

// ---- reading ----

/** An escalation as it is listed: its id and project; the determination it pursues, the last of its line (rule: one
 *  breach, one line), or the one it ended on; whether that finds a breach now, `none_shown` where no norm of it reads as not followed, which says of none
 *  that there was no breach, and `null` where how a norm of the line reads is withheld from the call; the norms
 *  it pursues, without those of which how they read is withheld; its stage and state; each stage and state it came to, with
 *  when, in order, `open` and `documentation` first, one it came to again once more; which ending it was, `null` for one not
 *  ended, and where how a norm of the line reads is withheld, since an ending tells how each of them read; who ended it, when
 *  and why, else `null`; whoever its proposals go to, the first of who took it up last and who opened it that still takes
 *  part in the project, `null` where neither does; and who opened it, when and why. */
// canon:s0wwq3 — An escalation pursues one noncompliant determination, and each determined breach keeps its own
// canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
// canon:kx7enk — An escalation can end with "no breach", which says what the evidence now shows, by what, and since when
export type EscalationListed = {
  readonly escalation: EscalationId;
  readonly project: Id<string>;
  readonly determination: DeterminationId;
  readonly breach: Exclude<BreachStands["is"], "no_breach"> | "none_shown" | null;
  readonly pursues: readonly Pick<NormShown, "norm" | "portion">[];
  readonly stage: Stage;
  readonly state: EscalationState;
  readonly reached: readonly { readonly is: Stage | EscalationState; readonly at: Instant }[];
  readonly ended: EscalationEnding | null;
  readonly endedBy: { readonly by: Actor; readonly at: Instant; readonly why: Written } | null;
  readonly with: Actor | null;
  readonly by: Actor;
  readonly at: Instant;
  readonly why: Written;
};
/** An escalation as its page reads it: what a list shows; since when it stands at its stage; each edge from there; the
 *  attached actions with their dates; the evaluations, the latest first, each with the replies it judged that the call
 *  may see and whether it is the one in force; the replies that wait to be judged; what ending it wants, and of one
 *  that ended what settled each norm then; the actions that seek evidence and rest on a determination of the line, which are never attached and meet no condition,
 *  one that the call may not see being left out with nothing to tell of it; what went of when the act was and of what the
 *  norms pursued rest on, as in `OpeningFacts`; whether anything is withheld; and how it read.
 *
 *  Once `response_evaluation` is entered again no evaluation is in force until a member evaluates (rule: the evaluation
 *  in force), and the page says that the new reply waits. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:q91sqq — The seven stages, and what the protocol shows at any stage
// canon:vgb53y — A stage's timeline is the clock entries on its attached actions, each with its basis; a stage with none says so
// canon:jd70fs — At stage 4 a member evaluates each response, with a reason, and evaluations are never edited
// canon:62dj9f — Which escalation acts are public in a published record of actions, and evidence-seeking actions shown as context
// canon:bhb6we — Every read of an escalation honors the reader's sight, withholding an unseen attached action whole
export type EscalationShown = EscalationListed & {
  readonly stageSince: Instant;
  readonly edges: readonly EdgeShown[];
  readonly attached: readonly Attached[];
  readonly evaluations: readonly {
    readonly found: Evaluation;
    readonly responses: readonly EntryId[];
    readonly inForce: boolean;
    readonly by: Actor;
    readonly at: Instant;
    readonly why: Written;
  }[];
  readonly unjudged: readonly EntryId[];
  readonly exit: ExitShown;
  readonly context: readonly ActionId[];
  readonly removed: readonly RemovedNote[];
  readonly withheld: boolean;
  readonly seen: EscalationSeen;
};
/** Takes an escalation and answers it whole, as far as the call may see. */
// canon:3vfby0 — The proposal is computed from the record at the time of reading
// canon:bhb6we — Every read of an escalation honors the reader's sight, withholding an unseen attached action whole
export const readEscalation: Op<
  { readonly escalation: string },
  { readonly escalation: EscalationShown },
  ArgumentsMalformed | EscalationUnknown,
  "look"
> = readEscalationImpl;
/** Takes a project, a determination, a stage and a state to list by, each `null` for any, a position (or `null`) and a
 *  limit, and answers the escalations the call may see, newest first. To list by something the call may not see answers
 *  none, as by an id that names nothing. */
// canon:m3nb22 — A count is a disclosure
export const escalations: Op<
  {
    readonly project: string | null;
    readonly determination: string | null;
    readonly stage: Stage | null;
    readonly state: EscalationState | null;
    readonly after: string | null;
    readonly limit: number;
  },
  EscalationPage<EscalationListed>,
  ArgumentsMalformed | PositionMalformed,
  "look"
> = escalationsImpl;
/** Takes a determination, and answers whether the team pursues it, by the latest of the openings, reopenings and
 *  declines of its line: it was escalated, declined, or neither; and every decline, the latest first. */
// canon:299cvm — A member may record why the team is not pursuing a live noncompliant determination now
export const whetherEscalated: Op<
  { readonly determination: string },
  { readonly stands: "escalated" | "declined" | "neither"; readonly declines: readonly Declined[] },
  ArgumentsMalformed | DeterminationUnknown,
  "look"
> = whetherEscalatedImpl;
/** One act in an escalation's history: its id; what was done, `expunged` being that words of it were removed; from
 *  which stage to which, `null` for one that moves none; the action attached or `null`; what met the condition of an
 *  advance; which ending, `null` for any other act, and for an end of which it is withheld; by whom, when and why, `null` for taking it up, which needs no
 *  reason; and whether something it names is withheld. */
// canon:maxbp9 — Nothing the machine writes moves an escalation, and every escalation act is kept with who, when and why, never edited
// canon:kx7enk — An escalation can end with "no breach", which says what the evidence now shows, by what, and since when
export type EscalationAct = {
  readonly act: EscalationActId;
  readonly did:
    | "opened"
    | "attached"
    | "evaluated"
    | "advanced"
    | "declined"
    | PursuitChange
    | "ended"
    | "taken_up"
    | "expunged";
  readonly stages: { readonly from: Stage; readonly to: Stage } | null;
  readonly action: ActionId | null;
  readonly metBy: readonly MetBy[];
  readonly ending: EscalationEnding | null;
  readonly by: Actor;
  readonly at: Instant;
  readonly why: Written | null;
  readonly withheld: boolean;
};
/** Takes an escalation, a position (or `null`) and a limit, and answers what was done to it, the newest first. The
 *  attaching of an action the call may not see is left out, which the page alone tells (`EscalationShown.withheld`),
 *  and `metBy` leaves out its entries and dates. */
// canon:maxbp9 — Nothing the machine writes moves an escalation, and every escalation act is kept with who, when and why, never edited
// canon:bhb6we — Every read of an escalation honors the reader's sight, withholding an unseen attached action whole
export const escalationHistory: Op<
  { readonly escalation: string; readonly after: string | null; readonly limit: number },
  EscalationPage<EscalationAct>,
  ArgumentsMalformed | EscalationUnknown | PositionMalformed,
  "look"
> = escalationHistoryImpl;

// ---- removing what may not be held ----

/** Takes the acts that wrote what is to go, a decline to escalate among them, the ground and why, and removes those
 *  words for good, leaving a tombstone. Who did what and when stays, and so does every move.
 *
 *  While a litigation hold covers the escalation, or the determination that was declined, or its project, or that
 *  can't be told, the confidential ground waits, and the other three go on. What is named of several goes one by one,
 *  each in one commit, and every hold is asked before anything goes; one placed after that stops what is left. What is
 *  gone already is passed over, so the act is repeated after an interruption. Its reason can't be cut later: one that
 *  begins with a web address is `text_malformed`. It asks for the member's password. Rung: terminal, and never
 *  undone. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:21ce86 — The rungs, in order: reversible, reasoned, terminal, attested, irreversible
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
export const expungeFromEscalation: Op<
  { readonly acts: readonly string[]; readonly ground: AsData<ExpungeGround>; readonly reason: string },
  { readonly expunged: true },
  ActRefused | NothingThere | GroundIncomplete | DemandKindUnlisted | HoldInPlace | HoldUnknown,
  "authored"
> = expungeFromEscalationImpl;

// ---- what members are told ----

/** What an item about an escalation says: that a next stage is proposed. */
export type StageProposedCode = "stage_proposed";
/** The kind of item escalation puts before members, for the composition root to bind to the catalog: one To-do for each
 *  open escalation with a stage proposed on a fact that no decline answers (rule: a proposal declined). With its code
 *  it gives the escalation, each such stage, each such fact and since which day. The stage that a member just passed
 *  over asks nobody: from `legal_tools` the page shows `political_accountability` as proposed, on the evaluation they
 *  moved on by, and no To-do does.
 *
 *  It goes to the first of these who takes part in the project still, may see what each norm of the line rests on and,
 *  where the action that met it is of a project, takes part in that one too: whoever took the escalation up last; whoever opened it; the project's active owners who do. Where
 *  none does, it is with nobody yet, and shown so to every member of the project who may see what met it. It leaves by
 *  `answerStage`, or by itself once no such fact meets the edge or the escalation isn't open. */
// canon:nrznn4 — A met trigger proposes the next stage, and a member advances or declines it with a reason; the protocol never advances itself
// canon:41geq4 — The feed is judged at the server's own time
// canon:149fhq — Any member who can see an item may take it up by one act, which routes its to-dos to them
// canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
export const ESCALATION_ITEMS: readonly [ItemKind<StageProposedCode>] = ESCALATION_ITEMSImpl;

// ---- for the packages above, and readers the root hands on ----

/** Takes the handle, the call's context and a determination, and returns the escalations of its line that the call may
 *  see, the newest first, for `slice/plans`. It answers at once, and moves nothing. One that ended with "no breach"
 *  (`ended`) is never read as a breach put right. */
// canon:e7erc9 — The plan never moves an escalation
// canon:kx7enk — An escalation can end with "no breach", which says what the evidence now shows, by what, and since when
export const escalationsOf: (
  escalations: Escalations,
  ctx: CallContext,
  determination: Id<string>,
) => readonly EscalationListed[] = escalationsOfImpl;
/** Takes the handle, and returns the source `slice/action-dates` asks for a case's record of actions
 *  (`registerOutwardActSource`, under `escalation`). `read` answers what is public of the project's escalations (rule:
 *  what is public), each act with its day, under its escalation's id. What was done is said in one of this package's own fixed sentences, one for
 *  each kind of act, each stage and each ending, with the office's label in `substrate/entities`, of the office so read
 *  when the escalation was opened (rule: days and offices): no act changes a label, and a correction made since alters
 *  no sentence. No word that a member wrote is in it, a stop's reason is `null`, and an end with "no breach" says that
 *  the evidence had shown none, with the day since which it did, the part of each norm that this speaks of with what
 *  wasn't looked at, and the day of the end, and never that anything was put
 *  right, by whom or by which document. An end as restored doesn't say what cured which norm: the case does. It is `null` where any
 *  part can't be read. `sees` answers whether the call may see each escalation asked about, or, for no call, whether
 *  anything of it is public.
 *
 *  `movedAfter` tells whether that changed: by a public act; where the determination came to rest, or rests no longer,
 *  on a finding not yet published, or Civicsmith's statement came to be one that can be given outside, or can be no longer
 *  (`determinationsChangedAfter` of `slice/determinations`, `restated` and `answered` among what it tells, of a later act
 *  that cured a breach too); and where the attaching of an action came to be public or is so no longer
 *  (`actionsChangedAfter` of `slice/action`). Nothing else changes what `read` gives but a document that came to be one that
 *  may stand outside, or may no longer, which no feed tells: that is found by another answer alone. Nothing else moves it,
 *  since what moves voids a held check for good; but that one of these came and went between two readings can't always be
 *  told, and is then taken as moved. No words it gives are ever
 *  removed (`expunged`): each sentence is this package's own. */
// canon:62dj9f — Which escalation acts are public in a published record of actions, and evidence-seeking actions shown as context
// canon:nnqd0j — A published record of actions shows "stopped pursuing" with its date, the reason staying inside
// canon:htx6k7 — A confidential act is seen inside the team and never in anything published
// canon:mdzrps — A published case's record of actions holds the team's outward acts only
// canon:m6s7s4 — Holding has no time limit, is shown as a state, and nothing of it is public
// canon:p61btm — Action's records live in a team-wide scope, each naming its project, and who sees the project sees them
// canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
// canon:kx7enk — An escalation can end with "no breach", which says what the evidence now shows, by what, and since when
export const escalationActs: (escalations: Escalations) => OutwardActSource = escalationActsImpl;
/** Takes the handle, and returns the lane of the timeline (`registerTimelineSource`, under `escalations`): the acts
 *  that the rule "what is public" gives the timeline, among what the team did, for whatever is asked of the
 *  determination's event or office, under the call's sight. Each item names its escalation and, as its kind, what was
 *  done, an end by its ending. */
// canon:xcmqr9 — The team's own acts and the record's own acts are not events, and are read beside world events in the "what we did" lane
// canon:62dj9f — Which escalation acts are public in a published record of actions, and evidence-seeking actions shown as context
export const escalationTimeline: (escalations: Escalations) => TimelineSource = escalationTimelineImpl;
/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns this package's own
 *  expungings that went on under a hold, for `slice/litigation-holds` (`registerRemovedUnderHold`), in order, each act
 *  once for each escalation or decline: `over` is what the hold was asked of, the escalation or the determination
 *  declined; and `next` the position to read after, the one given where nothing followed. Internal: it applies no
 *  sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const escalationsExpungedUnderHold: (
  escalations: Escalations,
  after: string | null,
  limit: number,
) => ReturnType<RemovedUnderHoldSource> = escalationsExpungedUnderHoldImpl;
