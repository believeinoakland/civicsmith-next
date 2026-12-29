// The contract of `slice/action-keeping`: a team's actions as they are held, and the one way to write them. What an
// action says, to whom and on what basis; how it stands; every letter that went out and came back; what the team
// promised; and its history. This package keeps them, says who sees each and what follows from what is held, and
// answers the packages beneath that ask what the team sent.
//
// It decides nothing and asks no member for anything: its ops only read. What an action may say, and what a member
// records, is judged by `slice/action`, which alone is given the hold that writes, and which passes on to everybody
// else what they take of this package. An action's dates and its page are `slice/action-dates`'; litigation holds are
// `slice/litigation-holds`'. This package knows neither. It lives in the meaning scope.
//
// An action made in a project is seen by those who may see that project's thinking; one made in none, by every member.
// To any other call it answers exactly as one that does not exist, with its entries, and it is left out of every list,
// count and refusal. A member invited to the project who has not joined sees its actions in the short form of
// `projectActions` alone. Whoever sees an action and may not see something it names is told that something is withheld,
// and not what or how many.
//
// Rule: who sees an action. `sightOf` is the one judge, and every other item that takes a context answers by it. How a
// caller reads a project's thinking, and how far a published case opened it, is told by `gate` of
// `slice/project-stances`, which it asks and judges no further.
//
// | The call | It answers | What that opens |
// |---|---|---|
// | takes part in the project or sees it in full, or the action is of no project | `sees` | every look; and an act, if the member may make it |
// | is let in by a published case alone | `opened` | looks alone, never of a counsel matter's nor a member's own reminders, and what would tell of a source is withheld, and said to be: `tellsOfSource` is asked of each act whose words would be shown, by its id, and of each thing named; no act of this or any package above, a litigation hold's placing and release among them |
// | anything else, or that can't be told | `null` | nothing: `action_unknown` |
//
// Rule: how an action stands. Its state is worked out from what was recorded, in the order it was recorded, and written
// in the commit that changes it. No other package works it out.
//
// | What is recorded | From | To |
// |---|---|---|
// | something sent, a reply being owed | `planned`, `active`, `awaiting` | `awaiting` |
// | something sent, no reply owed or nobody having said | `planned` | `active` |
// | that a reply is owed, the last sending being unanswered | `active` | `awaiting` |
// | that none is owed | `awaiting` | `active` |
// | the addressee's own reply to the last sending | `awaiting` | `active` |
// | a member's move | `planned`, `active`, `awaiting` | `active`, `awaiting`, `resolved` or `abandoned`, never where it stands |
// | a member's move | `resolved`, `abandoned` | `active` alone; what is recorded from then on counts from there |
// | a sending taken back, nothing sent being left | `active`, `awaiting` | `planned`, though a member had moved it; what is recorded from then on counts from there |
// | any other entry, taken back | `planned`, `active`, `awaiting` | what the entries left and the moves come to |
// | anything else, a silence among it; or anything but a move once it has ended | any | no change |
//
// Rule: what an action carries of Civicsmith's own statements. That a norm was not followed stands in what the team
// sends only as Civicsmith's statement of what the evidence shows (`statementOf` of `slice/determinations`), whole, or
// not at all; and only while a case states the same (`caseStating`), which `slice/action` asks as a member puts one on.
// An action names the statements it carries, each by its determination, norm and portion, and keeps the outcome that
// each gave as a member put it there (`gave`), with the part of the norm it speaks of (`part`), without which no outcome
// is told; their words are `slice/filings`' to place. It rests on every
// determination of which it carries a statement, whether or not a member named that one too. How a statement stands is
// worked out at each read:
//
// | It | When | Moved on by |
// |---|---|---|
// | `stands` | its determination is live, and the norm reads there as it gave, on the same part | |
// | `moved` | its determination is live, and the norm reads another outcome, or is told of another part | the evidence, which can bring the first one back; a member who names it anew, or takes it off |
// | `gone` | its determination is undetermined, or another took its place; or no outcome is stated of the norm | the same |
//
// What was sent stays as it was, and the action says beside it how the statement stands now. An action tells of a breach
// where a statement it carries gave `not_followed`, whatever that reads since. To a call from which that norm's answers
// are withheld, a statement gives neither the outcome nor how it stands, and `withheld` says that something is; one whose
// determination or norm the call may not see is left out whole, and `withheld` says the same.
//
// Rule: which entries count. One taken back counts for nothing, wherever an item here speaks of what was sent or came;
// one whose words were expunged still counts. A reply is the addressee's own where `saidBy` says so and by nothing
// else. A reply or a silence answers the sending it names, else the last that counts of those sent no later than it
// came, whenever each was recorded, and none where there is none; and of one sending it is so at any moment that it
// waits, that it was answered, or that it was recorded as unanswered, a later reply counting before a silence.
//
// Rule: what a refusal tells. Beyond its code each says what it concerns, and nothing that the caller may not see: an
// action, an entry, a promise and a document by their ids; and as facts (`RefusalFact` of `kernel/ops`) how the action
// stands (`state`) and what stands in the way (`why`).

import type { When } from "@civicsmith/found-civil-time";
import type { GuideState, LawLevel } from "@civicsmith/found-jurisdictions";
import type { PortionPath } from "@civicsmith/found-passages";
import type { ActNamed, ListPart, OutcomeKind } from "@civicsmith/found-rule-questions";
import type { InformationId } from "@civicsmith/intake-capture";
import type { Sources } from "@civicsmith/intake-sources";
import type { RestingReader } from "@civicsmith/intake-withholding";
import type {
  ActiveMemberReader,
  ArgumentsMalformed,
  CounselMatterReader,
  JoinedReader,
  PositionCode,
  ProjectReader,
} from "@civicsmith/kernel-authority";
import type { Branded, Id, IdKind, Instant, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { PlaceBasis } from "@civicsmith/kernel-instance";
import type {
  CallContext,
  DryRunMismatch,
  OffendingItems,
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
  HoldAnswer,
  HoldInPlace,
  HoldUnknown,
  MeaningScope,
  OwnerReadings,
  OwnerRebuild,
  PackageDeclaration,
  PackageStore,
  Randomness,
  Transaction,
} from "@civicsmith/kernel-store";
import type { DraftMark } from "@civicsmith/kernel-work";
import type { PursuitSource } from "@civicsmith/slice-aspirations";
import type { RiskTier } from "@civicsmith/slice-case-facts";
import type { BreachStands, DeterminationId, Determinations, RestsOnHeld } from "@civicsmith/slice-determinations";
import type { PressureKind } from "@civicsmith/slice-docket";
import type { TeamText } from "@civicsmith/slice-find";
import type { JurisdictionReader } from "@civicsmith/slice-guides";
import type { QuestionId } from "@civicsmith/slice-inquiry";
import type { ProjectStances } from "@civicsmith/slice-project-stances";
import type { NoneExistsReader } from "@civicsmith/slice-projects";
import type { StepId, Steps } from "@civicsmith/slice-steps";
import type { OwnActsReader, Successes, SuccessId } from "@civicsmith/slice-success-records";
import type { ProgressionKey } from "@civicsmith/substrate-calendar";
import type { AsJson, Entities, EntityId, EntityUnknown } from "@civicsmith/substrate-entities";
import type { NormId } from "@civicsmith/substrate-norms";
import type { Obligations, TriggerSource } from "@civicsmith/substrate-obligations";
import type { Organisations } from "@civicsmith/substrate-organisations";
import type { TextOriginCheck } from "@civicsmith/substrate-policies";
import type { TimelineSource } from "@civicsmith/substrate-time";
import {
  actionOfAct as actionOfActImpl,
  actionOf as actionOfImpl,
  actionsChangedAfter as actionsChangedAfterImpl,
  actionsExpungedUnderHold as actionsExpungedUnderHoldImpl,
  actionsHeld as actionsHeldImpl,
  actionsNaming as actionsNamingImpl,
  caseStating as caseStatingImpl,
  claimStands as claimStandsImpl,
  deedsOf as deedsOfImpl,
  determinationShown as determinationShownImpl,
  entriesOf as entriesOfImpl,
  entryOf as entryOfImpl,
  expungeHeldWords as expungeHeldWordsImpl,
  kindForOffice as kindForOfficeImpl,
  kindNow as kindNowImpl,
  linkedTo as linkedToImpl,
  mayGoOut as mayGoOutImpl,
  mayStandOutside as mayStandOutsideImpl,
  openAction as openActionImpl,
  placeOf as placeOfImpl,
  repliesMarked as repliesMarkedImpl,
  responseOf as responseOfImpl,
  responsesAfter as responsesAfterImpl,
  ruleForOffice as ruleForOfficeImpl,
  sightOf as sightOfImpl,
  statementsCarried as statementsCarriedImpl,
  toldOfAction as toldOfActionImpl,
  writeAction as writeActionImpl,
} from "./src/bound.ts";
import { ACTION_TEAM_TEXTS as ACTION_TEAM_TEXTSImpl } from "./src/bundle.ts";
import {
  ACTION_ID as ACTION_IDImpl,
  ACTION_KEEPING_PACKAGE as ACTION_KEEPING_PACKAGEImpl,
  ACTION_TYPES as ACTION_TYPESImpl,
  correspondence as correspondenceImpl,
  ENTRY_ID as ENTRY_IDImpl,
  PAGE_MAX,
  projectActions as projectActionsImpl,
  responsesOf as responsesOfImpl,
} from "./src/declare.ts";
import {
  actionsResting as actionsRestingImpl,
  actionTimeline as actionTimelineImpl,
  noneExistsReader as noneExistsReaderImpl,
  ownActsReader as ownActsReaderImpl,
  ownSendingCheck as ownSendingCheckImpl,
  requestsPursued as requestsPursuedImpl,
  requestsSent as requestsSentImpl,
} from "./src/readers.ts";
import {
  ACTION_KEEPING_READINGS as ACTION_KEEPING_READINGSImpl,
  actionKeepingRebuild as actionKeepingRebuildImpl,
} from "./src/readings.ts";
import { startActionKeeping as startActionKeepingImpl } from "./src/start.ts";

// ---- binding ----

/** What this package declares to the store and to ops: its name, the meaning scope, its tables, its id kinds and its
 *  dependencies. Actions, their entries, promises and marks of pressure, and the history leave with a copy of either
 *  kind, each marked with its project; the feed's positions and what is worked out from the rest never do. None asks
 *  who gave the team something, so none is a source's. A purge clears what belongs to the bundle purged. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:p61btm — Action's records live in a team-wide scope, each naming its project, and who sees the project sees them
export const ACTION_KEEPING_PACKAGE: PackageDeclaration<MeaningScope> = ACTION_KEEPING_PACKAGEImpl;

/** What its rows name, for an export. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const ACTION_KEEPING_READINGS: OwnerReadings = ACTION_KEEPING_READINGSImpl;

/** An action's id kind: prefix `ACTN`, opaque, so that no gap tells of one somebody may not see. */
// canon:dcw5xt — An id carries no count and is never issued again
export const ACTION_ID: IdKind<"ACTN"> = ACTION_IDImpl;

/** An action's id. */
export type ActionId = Id<"ACTN">;

/** The id kind of one entry of an action's correspondence: prefix `CORR`, opaque. It is registered with the record as a
 *  kind of row, seen as its action is, so that an edge, a timeline or an obligation's trigger can name the entry. */
// canon:gvzb94 — An action uses five kinds of link, from a closed list
// canon:dcw5xt — An id carries no count and is never issued again
export const ENTRY_ID: IdKind<"CORR"> = ENTRY_IDImpl;

/** The id of an entry of an action's correspondence. */
export type EntryId = Id<"CORR">;

/** Where an action stands. `planned`: nothing was sent. `active`: it is under way, and the next move is the team's.
 *  `awaiting`: a reply is awaited. `resolved` and `abandoned` end it. Overdue is no state: it is a date's. */
// canon:59z3wa — An action's states
export type ActionState = "planned" | "active" | "awaiting" | "resolved" | "abandoned";

/** An action's bundle type, with those states. It moves from `planned` to `active` or `awaiting`, between those two
 *  either way, from any of the three to an end, from an end back to `active`, and back to `planned` when the one thing
 *  sent is taken back. */
// canon:59z3wa — An action's states
export const ACTION_TYPES: readonly BundleType[] = ACTION_TYPESImpl;

/** What of an action a search of the team's texts may find (`registerTeamText`): its name, what it asks and what
 *  came of it. An entry, a promise, a stake and a reporter's name are read on their pages alone. */
// canon:5besgf — Fields and arms are resolved from registries, and the vocabulary a member can use is published
export const ACTION_TEAM_TEXTS: readonly TeamText[] = ACTION_TEAM_TEXTSImpl;

/** The hold by which held actions are read. `slice/action`'s handle is one, so that whoever is given that reads by
 *  it. */
export type HeldActions = Branded<object, "HeldActions">;

/** The hold by which held actions are written. `slice/action` alone is given it. */
export type HeldActionsWriter = Branded<object, "HeldActionsWriter">;

/** One outcome that a case states, for a package that asks whether one does: of which determination, norm, portion and
 *  part, which outcome, and in which case: the newest edition of one published and not withdrawn, or a prepared one whose
 *  check is held. A proposed determination that a member agreed to would be one too: who stated it isn't told here. */
// canon:jehzrp — An action rests on the record, a breach action on a case, and evidence-seeking actions may be taken at any point
export type RuleInCases = {
  readonly determination: DeterminationId;
  readonly norm: NormId;
  readonly portion: PortionPath | null;
  readonly part: ListPart | null;
  readonly reads: OutcomeKind;
  readonly in:
    | { readonly published: { readonly case: Id<"CASE">; readonly edition: number } }
    | { readonly held: Id<"PREP"> };
};
/** What says which outcomes of a norm the cases state now, for a project: each published, whichever project's, by its
 *  newest edition, and each prepared one of that project that is held. One void, or of which it can't be told, is none.
 *  It answers at once, and applies no sight. */
export type CasesStating = (project: Id<string>, norm: NormId) => readonly RuleInCases[];
/** Another team's published case of which this team accepted the findings: whose it is, by the name its team publishes
 *  under; the edition; those findings; and the stake its team declares in the matter, as last read. */
// canon:hy2tqr — Everything resting on accepted findings names them, with that team's identity and declared stake
export type AcceptedCase = {
  readonly team: string;
  readonly case: Id<"CASE">;
  readonly edition: number;
  readonly findings: readonly Extract<RestsOnHeld, { readonly from: "accepted" }>["finding"][];
  readonly stake: { readonly says: string } | "none_declared" | "not_read";
};
/** One outcome that such a case states: the act as it tells it; the published list by which the outcome was worked out,
 *  by its digest, which names the rule for every team; the part of the rule; the outcome; and the case, with the findings
 *  that the outcome rests on. */
export type OutcomeAccepted = {
  readonly act: ActNamed;
  readonly list: { readonly list: string; readonly sha256: string };
  readonly part: ListPart | null;
  readonly reads: OutcomeKind;
  readonly in: AcceptedCase;
};
/** What says which outcomes the cases of other teams state now that this team relies on: each of the newest edition known
 *  of a case, not withdrawn, where the acceptance of every finding that the outcome rests on is in force, and it rests on
 *  no other edition's. It answers at once, and applies no sight: an accepted case is seen by every member. */
// canon:tzstsc — A leg on another team's finding is refused unless an acceptance of the named edition is in force
export type CasesAccepted = () => readonly OutcomeAccepted[];

/** What this package is given at startup: its store handle; its holds on ops and on the record, bound with
 *  `ACTION_TYPES`; the handles by which it says how what an action names stands, and that of obligations, by which it
 *  tells whom a duty is of and which rule sets its day (`requestsSent`); that on sources, by which it tells what may stand
 *  outside the team (`mayStandOutside`), without which nothing may; what says which outcomes the cases state (`cases`),
 *  without which no case states any; which outcomes the accepted cases of other teams state (`accepted`), without which
 *  none does; authority's readers; what says, for a call that sees
 *  a document, what was taken out of it since it came (`EntryShown`), `null` for nothing; the active profiles read as
 *  one; the context of the scheduler's own calls, which sees every project, for what is so and is
 *  shown to nobody; the clock and the randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type ActionKeepingStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly determinations: Determinations;
  readonly successes: Successes;
  readonly steps: Steps;
  readonly obligations: Obligations;
  readonly entities: Entities;
  readonly organisations: Organisations;
  readonly sources?: Sources;
  readonly cases?: CasesStating;
  readonly accepted?: CasesAccepted;
  readonly stances: ProjectStances;
  readonly joined: JoinedReader;
  readonly owners: ProjectReader;
  readonly activeMember: ActiveMemberReader;
  readonly counselMatter: CounselMatterReader;
  readonly passagesRemoved: (ctx: CallContext, document: InformationId) => EntryShown["passageRemoved"];
  readonly profiles: JurisdictionReader;
  readonly whole: () => CallContext;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** A registration with another package was refused; the detail names the package and carries its code. */
export type RegistrationRefused = "registration_refused";

/** Takes what this package is given; registers with the record its type, the edge kinds `action_basis`,
 *  `responds_to` and `references`, an entry as a kind of row, the checks that no action claiming a breach is held
 *  without a ground, and that neither one that does nor one that tells of one is held to anyone but an office, and the project each action names as the reader of its focus;
 *  provides the ops below, which admit a member's session and the assistant; and returns the two holds, or refuses.
 *  Called once by the composition root, at startup, before `slice/action` starts.
 *
 *  What an action rests on is an edge of its own bundle, and so is which request a reply or a silence answers. What
 *  arose from a reply is a row here, read from both ends, since only the owner of the project, the question or the
 *  matter could write an edge on it. */
// canon:gvzb94 — An action uses five kinds of link, from a closed list
// canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
// canon:trykz1 — Asking and asserting
export const startActionKeeping: (
  start: ActionKeepingStart,
) => Outcome<
  { readonly held: HeldActions; readonly writing: HeldActionsWriter },
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startActionKeepingImpl;

/** Takes the hold, and returns what this package does over its own rows once a team's copy is put back: the feeds go
 *  on past the last position given, and what is worked out from the entries is made again. Every action, entry,
 *  promise and act is as it was. It is put back before `slice/action`. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const actionKeepingRebuild: (held: HeldActions) => OwnerRebuild = actionKeepingRebuildImpl;

/** The most items one page of a read holds. A larger limit is read as this one, and one that is no positive whole
 *  number as 1. */
export const ACTION_PAGE_MAX: 200 = PAGE_MAX;

/** A page of a read: its items, and the opaque position to read the next page after, or `null` when nothing more that
 *  the call may see follows. */
// canon:m3nb22 — A count is a disclosure
export type ActionPage<T> = { readonly items: readonly T[]; readonly next: string | null };

/** The position is not one the read gave. */
export type PositionMalformed = "position_malformed";

// ---- words, acts and what is not there ----

/** What a member writes, with the mark of the machine's draft it began as, `null` for none. */
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
export type Wording = { readonly words: string; readonly drafted: DraftMark | null };

/** Why a member does something, in their own words. No machine drafts one, so `drafted` is always `null`: a reason
 *  given with a draft's mark is `arguments_malformed`. A mark that one was kept with before stays beside it. */
// canon:4kb8pd — No draft is ever placed in a field that states a member's reason for an act
// canon:dfk3b4 — Whether a draft is a justification is decided by the field it is for, not by the kind of draft
export type Reason = { readonly words: string; readonly drafted: null };

/** The id of one act on an action, opaque. Everything a member wrote was written by an act, and is named by it. */
export type ActionActId = Branded<string, "ActionActId">;

/** Something a member wrote: the act that wrote it, the words, `null` once they are expunged, and the draft's mark. */
export type Written = { readonly act: ActionActId; readonly words: string | null; readonly drafted: DraftMark | null };

/** No action has the id, or the call may not see it; the two answer alike. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type ActionUnknown = "action_unknown";

/** How an action read when a member looked at it, how its replies are laid out with it, opaque; given back with an
 *  act that puts something in the place of what stood. An entry, a date or a promise recorded since changes it only
 *  where the state or a layout changed with it. */
// canon:343836 — A write over a stale base is never silently applied
export type ActionSeen = Branded<string, "ActionSeen">;

/** The action changed since the member read it. Nothing is written: they read it again. An act that only adds an entry,
 *  a date or a promise asks nothing of this, so two members can record at once. */
// canon:343836 — A write over a stale base is never silently applied
export type ActionMoved = "action_moved";

/** No such entry stands that the call may see, or it is of another action than the act names. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type EntryUnknown = "entry_unknown";

/** No such promise stands on an action the call may see. */
export type PromiseUnknown = "promise_unknown";

/** The same as it is read; the document is `null` where the call may not see it. */
export type HeldAs = { readonly document: InformationId | null } | { readonly account: Written };

/** Something shown, as a member has just written it: each text of it with its words and the mark of the draft it
 *  began as, in place of the act that wrote it. */
export type AsWritten<T> = T extends Written
  ? Wording
  : T extends string | number | boolean | null
    ? T
    : T extends readonly (infer Each)[]
      ? readonly AsWritten<Each>[]
      : { readonly [Part in keyof T]: AsWritten<T[Part]> };

// ---- what an action says ----

/** The same as it is read, with whoever holds the office on the day asked, `null` where the record names nobody or the
 *  call may not see it; and as `holderRemoved` what the call is told went of who held it, with a passage of a letter,
 *  or a document, removed since, and the day (`HolderAt` of `substrate/organisations`), so that whoever is named holds it by what is
 *  left. It is empty for anybody else, and no action keeps it. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:dw24zk — The addressee comes from the record's register of offices, never from a typed name
// canon:mfvt1j — Offices are addressed by their role, showing who holds the office that day, never a person
// canon:6rk4cv — A reporter's name is kept inside the team as the role's holder and never published by the system
export type Addressee =
  | {
      readonly is: "office";
      readonly office: EntityId;
      readonly heldBy: EntityId | null;
      readonly holderRemoved: readonly RemovedNote[];
    }
  | { readonly is: "press"; readonly role: Written; readonly outlet: EntityId; readonly name: Written | null }
  | { readonly is: "organization" | "civic_team"; readonly role: Written; readonly of: EntityId }
  | { readonly is: "audience"; readonly described: Written }
  | { readonly is: "undetermined"; readonly why: Written };

/** A kind of action, by its key: one of the product's own, or one an active profile gives. */
// canon:d8jx0s — The product's own kinds of action are only records request, request for comment and other
// canon:3c0nw4 — An action's kinds, venues, templates, offices, deadlines, holidays and legal stages come from a jurisdiction profile
export type ActionKind = Branded<string, "ActionKind">;

/** A kind a member can start: its key; what the active profiles call it (`label`), as the first that gives the kind
 *  has it, `null` where they call it differently or none names it, as one of the product's own may be; its risk, as
 *  the profile has it, `undetermined` where it is silent or the profiles disagree; whether it seeks evidence, as the
 *  product's two requests do, and any kind a profile gives as a records request; whether the profile says that it
 *  thanks; the name of its venue, whosever body that is for, or `null` where none is named; and whether a guide is
 *  held for it. It is a fact about the place, and recommends nothing. What of it is for one office is
 *  `kindForOffice`'s to say. */
// canon:ws0537 — See what actions are available against an office
// canon:bdt86h — A kind's tier comes from the profile, an action's is set by a member, the stricter governs, and undetermined is never tier 1
// canon:v54d2e — Outward acts are classed by what their text does, and asking, seeking evidence and enforcing the team's own request are never held back
export type KindShown = {
  readonly kind: ActionKind;
  readonly label: string | null;
  readonly tier: RiskTier;
  readonly evidenceSeeking: boolean;
  readonly recognition: boolean;
  readonly venue: string | null;
  readonly guide: GuideState | null;
};

/** Takes the hold and a kind's key, and returns what the product or the active profiles say of it now: what a member
 *  is shown; by which of the product's own rules it goes (`own`), or `null`; the stages a law gives it, in the words of
 *  `SentStage` and `ReceivedStage`, and its words for how a request stands, by key, each `null` where the profile is
 *  silent; or `null` for a kind that neither has. A kind whose `shape` a profile gives as `records_request`, as a
 *  request to a federal agency is, goes by the rules of a records request, under its own laws, stages and dates. An
 *  action whose kind is listed no more is read all the same, with its tier and its stages undetermined. Nothing else
 *  compares a kind's word, `records_request` included. */
// canon:3c0nw4 — An action's kinds, venues, templates, offices, deadlines, holidays and legal stages come from a jurisdiction profile
// canon:bdt86h — A kind's tier comes from the profile, an action's is set by a member, the stricter governs, and undetermined is never tier 1
export const kindNow: (
  held: HeldActions,
  kind: string,
) =>
  | (KindShown & {
      readonly own: OwnActionKind | null;
      readonly stages: readonly string[] | null;
      readonly statuses: readonly string[] | null;
    })
  | null = kindNowImpl;

/** The kinds whose rules the product keeps itself. What a package above asks of a kind it asks of `kindNow`: by the
 *  rules of which of these it goes (`own`), and whether it seeks evidence. */
// canon:d8jx0s — The product's own kinds of action are only records request, request for comment and other
export type OwnActionKind = "records_request" | "request_for_comment" | "other";

/** The level of the body that an office is of, as the active profiles name the offices a team deals with. They name no
 *  federal one. */
export type OfficeLevel = "state" | "county" | "city" | "district";

/** Whom an action of a kind speaks to, as far as is known: the office it is addressed to, and the action it follows, as
 *  a petition to a court follows the request it enforces; each `null` for none. */
export type SpokenTo = { readonly office: EntityId | null; readonly follows: string | null };

/** Why it can't be told whether something that a profile states of a kind is for the body it is judged by
 *  (`kindForOffice`). `office_level_unknown`: neither the registry nor the profiles say of what level that body is, and
 *  the thing isn't for every body that the kind's records laws bind. `request_unknown`: whose records were asked for
 *  isn't known. `bodies_untold`: whose body the thing is for isn't told, as where the profiles disagree on it. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type ForOfficeUntold = "office_level_unknown" | "request_unknown" | "bodies_untold";

/** Takes the hold, the call's context, a kind's key, whom an action of it speaks to, and a rule of the active profiles
 *  for that kind, by its key; and returns whether the rule is for the body that the kind is judged by, as
 *  `kindForOffice` has it, or why that can't be told. One that says no bodies, on a kind that no records law governs, is
 *  for every office. */
// canon:70tr0q — A records request's due date cites a governing law, and every law that governs the body and the request is named
// canon:3c0nw4 — An action's kinds, venues, templates, offices, deadlines, holidays and legal stages come from a jurisdiction profile
// canon:8ghvb1 — Undetermined is a first-class answer
export const ruleForOffice: (
  held: HeldActions,
  ctx: CallContext,
  kind: string,
  to: SpokenTo,
  rule: string,
) => "theirs" | "not_theirs" | ForOfficeUntold = ruleForOfficeImpl;

/** Where an action of a kind goes: the venue's name; or, of a venue that the profile can't know, why, in its words, with
 *  its citation; or why it can't be told whether the kind's venue is the one (`untold`). It is then named only for a
 *  kind that takes a records request to a court or the like, since that is no office's own: with the levels of the
 *  bodies whose records it is for, or `null` where that isn't told. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type VenueForOffice =
  | { readonly name: string }
  | { readonly undetermined: string; readonly citation: string | null }
  | {
      readonly untold: ForOfficeUntold;
      readonly named: { readonly name: string; readonly bodies: readonly (OfficeLevel | "federal")[] | null } | null;
    };

/** A records law that a kind goes under, as the profile states it: its name, level and citation; whom it binds, in
 *  words, or `null`; and `null` where it binds the body that the kind is judged by, else why that can't be told
 *  (`untold`), when it is not offered as one that does; and as `bases` what its entry rests on in each profile that
 *  gives it so, such as where and on what day the law was read. What the profile says of whom it binds has a basis of its
 *  own, which is not among them. */
// canon:e9s7mm — Each entry of a shipped layer shows how current it is, and Civicsmith promises only the date it read
// canon:70tr0q — A records request's due date cites a governing law, and every law that governs the body and the request is named
export type LawForOffice = {
  readonly name: string;
  readonly level: LawLevel;
  readonly citation: string;
  readonly binds: string | null;
  readonly untold: ForOfficeUntold | null;
  readonly bases: readonly PlaceBasis[];
};

/** Takes the hold, the call's context, a kind's key and whom an action of it speaks to, and returns what the active
 *  profiles say of that kind there, judged by one body: that of the office addressed; but where a records law governs a
 *  kind that is no records request itself, as a petition to a court, the body whose records were asked for, which is
 *  that of the office that the request it follows is addressed to, as far as the call sees it. Nothing then says that a
 *  law binds the court.
 *
 *  It gives the level of that body, `null` where it isn't known; the kind's venue, `null` where they give none or it is
 *  for other bodies; and the records laws it goes under, those that don't bind that body left out. No law is given
 *  where the profiles name none, or name some that bind no body in common. A body whose level isn't known has what is
 *  for every body that the kind's records laws bind, since it is one of them. `null` for a kind that neither the
 *  profiles nor the product have.
 *
 *  An office's level is that of the profile's entry it was made from (`seededOffice`), read for the office that it was
 *  corrected to where it was (`officeReadAs`). Its name tells none: another place's office may have the same. */
// canon:70tr0q — A records request's due date cites a governing law, and every law that governs the body and the request is named
// canon:vrby7r — Reconsideration is a stage on the request; mediation, an ethics complaint and a court petition are new linked actions
// canon:3c0nw4 — An action's kinds, venues, templates, offices, deadlines, holidays and legal stages come from a jurisdiction profile
export const kindForOffice: (
  held: HeldActions,
  ctx: CallContext,
  kind: string,
  to: SpokenTo,
) => {
  readonly level: OfficeLevel | null;
  readonly venue: VenueForOffice | null;
  readonly laws: readonly LawForOffice[];
} | null = kindForOfficeImpl;

/** How much lasting harm a wrong filing could do: what the kind's profile says; what a member stated of this action,
 *  `undetermined` while nobody has; and what governs a filing: `not_without_counsel` where either says so, since
 *  nothing is stricter; else `undetermined` while the member's is; else the stricter of the two, the member's alone
 *  where the profile is silent. It is never read as the first tier for want of a statement. */
// canon:bdt86h — A kind's tier comes from the profile, an action's is set by a member, the stricter governs, and undetermined is never tier 1
// canon:372vkk — The three risk tiers and what Civicsmith prepares at each
export type TierShown = {
  readonly ofKind: RiskTier;
  readonly stated: RiskTier;
  readonly governs: RiskTier;
};

/** A law's key within its action, the same for as long as the law is on it. */
export type LawKey = Branded<string, "LawKey">;

/** The same as it is read: with it, the key by which an entry names it. */
// canon:70tr0q — A records request's due date cites a governing law, and every law that governs the body and the request is named
export type LawShown = {
  readonly law: LawKey;
  readonly level: LawLevel;
  readonly citation: Written;
  readonly norm: NormId | null;
};

/** One thing an action rests on or advances, as it is kept. */
// canon:gvzb94 — An action uses five kinds of link, from a closed list
export type BasisKept = {
  readonly on:
    | { readonly determination: DeterminationId }
    | { readonly success: SuccessId }
    | { readonly question: QuestionId }
    | { readonly document: InformationId };
  readonly as: "rests_on" | "advances";
};

/** A norm of a determination whose outcome is told, `portion` being `null` for the whole norm, with the `part` of it that the
 *  outcome speaks of and what wasn't looked at, `null` for all of it. Wherever the outcome is shown, that stands beside it. */
// canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
export type NormTold = {
  readonly norm: NormId;
  readonly portion: PortionPath | null;
  readonly part: ListPart | null;
};
/** Whether a determination finds a breach now (`BreachStands` of `slice/determinations`), each norm broken with its part. */
export type BreachShown =
  { readonly is: "live"; readonly norms: readonly NormTold[] } | Exclude<BreachStands, { readonly is: "live" }>;

/** The same as it is read; a determination with whether it finds a breach now, by those norms of it alone of which the call
 *  is told that, `null` where it is told that of none and how one reads is withheld from it; and with what the call is told went of when the act was, of whether its norms
 *  applied and of what was done (`ActShown`, `NormThen` and `Row` of what it rests on), a passage of a letter removed since,
 *  which nothing here keeps. One of which the action carries a statement is among them (rule: what an action carries of
 *  Civicsmith's own statements). */
// canon:tnxf4b — The removal of cited material is never silent
// canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
export type BasisShown = {
  readonly on:
    | {
        readonly determination: DeterminationId;
        readonly breach: BreachShown | null;
        readonly removed: readonly RemovedNote[];
      }
    | { readonly success: SuccessId }
    | { readonly question: QuestionId }
    | { readonly document: InformationId };
  readonly as: "rests_on" | "advances";
};

/** One of Civicsmith's statements that an action carries, as it is kept: of which determination and norm, `portion` being
 *  `null` for the whole norm; and the outcome it gave as a member put it there, with the `part` of the norm that it speaks
 *  of and what wasn't looked at, `null` for all of the norm. No member writes an outcome. */
// canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
export type StatementKept = {
  readonly determination: DeterminationId;
  readonly norm: NormId;
  readonly portion: PortionPath | null;
  readonly gave: OutcomeKind;
  readonly part: ListPart | null;
};

/** How a statement that an action carries stands (rule: what an action carries of Civicsmith's own statements). */
export type StatementStands = "stands" | "moved" | "gone";

/** The same as it is read: what it gave, on which part, and how it stands, all `null` where that norm's answers are
 *  withheld from the call. */
export type StatementShown = Omit<StatementKept, "gave" | "part"> & {
  readonly gave: OutcomeKind | null;
  readonly part: ListPart | null;
  readonly stands: StatementStands | null;
};

/** The same as it is read. */
// canon:5b700g — Without a determination, an act asserting a breach proceeds only on one of two grounds, with the member's reason
export type OverrideGround =
  | { readonly ground: "legal_deadline"; readonly cites: Written; readonly day: string }
  | { readonly ground: "irreversible_act"; readonly what: Written; readonly when: Written };

/** The same as it is read: who, when, and whether a determination made since carries the claim, when it stays as
 *  history. */
// canon:mdja54 — The ground and the reason are disclosed on the action and on everything prepared from it
// canon:mpqwbt — An action sent on the override grounds may join its escalation once a determination is made, the override staying in its history
export type OverrideShown = {
  readonly ground: OverrideGround;
  readonly reason: Written;
  readonly by: Actor;
  readonly at: Instant;
  readonly carriedSince: boolean;
};

/** What everything prepared from an action says of what it rests on, as far as it can be answered at once: the
 *  ground and reason of an override, for as long as the action claims the breach, a determination made since or not;
 *  that a finding was checked for publication on a day and is not yet published; or that a determination rests on
 *  another team's finding, by the determination alone, whose that is, and their stake, being told by `Disclosure` of
 *  `slice/action-dates`; or that a statement it carries stands by another team's case (`caseStating`), with whose that is
 *  and their stake. Published findings of the team's own add none. */
// canon:mdja54 — The ground and the reason are disclosed on the action and on everything prepared from it
// canon:pqeqn9 — A determination may rest on findings of a held case, and says so
// canon:hy2tqr — Everything resting on accepted findings names them, with that team's identity and declared stake
export type DisclosureHeld =
  | ({ readonly discloses: "override" } & OverrideShown)
  | { readonly discloses: "checked_not_published"; readonly checkedAt: Instant }
  | { readonly discloses: "another_team"; readonly determination: DeterminationId }
  | ({ readonly discloses: "another_teams_case" } & AcceptedCase);

/** The same as it is read. */
export type Seeks = { readonly progression: ProgressionKey; readonly of: EntityId; readonly stage: string };

/** The terms of a press action: whether it is on the record; until when it is held back; and when it may be
 *  released; each day `null` for none. */
// canon:0zcpjb — Press terms are noted on each press action
export type PressTerms = {
  readonly record: "on_record" | "background" | "off_record";
  readonly embargoUntil: string | null;
  readonly releaseAt: string | null;
};

/** How an action ended, as the member who ended it picks it and shows nothing for it: the office complied; it denied;
 *  the matter was escalated; the team withdrew it; or it was carried out, whatever anybody answered. So outside the team
 *  it is told as what the team did, and never as what the office did. It is no rating, and says nothing of what changed
 *  in the world, which a success record says and shows. */
// canon:23vax9 — Three vocabularies kept distinct: an action's resolution, a correspondence outcome, an escalation's evaluation
// canon:pdvwdd — No ending is rated, and a matter's progress is a plain state
export type Resolution = "complied" | "denied" | "escalated" | "withdrawn" | "completed";

/** What the team promised a person: to hold a story back, to keep a source unnamed, or something else. */
// canon:6xgg83 — Promises the team made to people are notes on the action that every participant sees
export type PromiseKind = "embargo" | "anonymity" | "other";

/** A promise as everyone who sees the action sees it: its kind and words, who recorded it and when, and when it ended
 *  with why, or `null`. It is in nothing published. */
// canon:6xgg83 — Promises the team made to people are notes on the action that every participant sees
export type PromiseShown = {
  readonly promise: ActionActId;
  readonly kind: PromiseKind;
  readonly says: Written;
  readonly by: Actor;
  readonly at: Instant;
  readonly ended: { readonly by: Actor; readonly at: Instant; readonly why: Written } | null;
};

/** Whose move it is, by the state alone: the team's, while it is planned or active; the other side's, while a reply
 *  is awaited; or nobody's, once it has ended. */
// canon:9egx2d — The Action dashboard
export type WhoseMove = "ours" | "theirs" | "nobody";

/** An action as a list has it, but for its dates and holds: its id; its project, or `null`; its kind, with what the
 *  profiles call that (`label` of `KindShown`), and its name; whom it speaks to; how it stands and whose move it is;
 *  how it was resolved, or `null`; its risk; whether it is confidential; whether something it rests on, that the call
 *  may see, is undetermined or superseded or no longer finds a breach the action claims, or a statement it carries stands
 *  no more, of anything withheld from the call `withheld` alone being said; whether any part is withheld; and who started it, and when. */
// canon:mydh7q — Action
// canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
// canon:9egx2d — The Action dashboard
export type ActionBrief = {
  readonly action: ActionId;
  readonly project: Id<string> | null;
  readonly kind: ActionKind;
  readonly label: string | null;
  readonly name: Written;
  readonly to: Addressee;
  readonly state: ActionState;
  readonly move: WhoseMove;
  readonly resolution: Resolution | null;
  readonly tier: TierShown;
  readonly confidential: boolean;
  readonly basisMoved: boolean;
  readonly withheld: boolean;
  readonly by: Actor;
  readonly at: Instant;
};

/** What a letter of thanks is for, the first that fits:
 *
 *  - `compliant`: a norm that was followed, by a live determination the action rests on, or by that of a later act that
 *    cured the breach it rests on; never by one of which another norm reads `not_followed`;
 *  - `undone`: the office undid the act by which a norm was broken, never told as the norm followed;
 *  - `success`: a success record;
 *  - `promise_only`: only what was promised.
 *
 *  The first two name in `norms` each norm they go by, one at least, with the part of it that was followed, or was broken by
 *  the act undone, and the determination that shows it: of a cure by a later act, the later one's. */
// canon:kcwkwe — Recognition is an action, resting on a compliant determination, a success record, or a cure by which the office undid the act
// canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
export type ThanksFor =
  | {
      readonly is: "compliant" | "undone";
      readonly norms: readonly (NormTold & { readonly determination: DeterminationId })[];
    }
  | { readonly is: "success" | "promise_only" };

/** An action whole, but for its dates and holds, which `slice/action-dates` and `slice/litigation-holds` keep: what
 *  a list shows; what it asks; whom it copies, its partners, its contact and its press terms; its laws; what it
 *  rests on; the statements it carries, in the order a member gave them; whether a member claims a breach by it, with the
 *  override or `null`; what everything prepared from it discloses; for a kind that thanks, what for, and `null` too where
 *  that turns on what is withheld from the call, a norm that may read `not_followed` among it; what a records request seeks; whether a reply is owed, `null` until a member says; its stake; the
 *  action it follows and those that follow it; the step it was started for; the plan and option it came from; its
 *  promises; what came of it, in words; and how it read. All of it is answered at once, as the call may see it. */
// canon:xh9rrm — Action
// canon:mdja54 — The ground and the reason are disclosed on the action and on everything prepared from it
// canon:kcwkwe — Recognition is an action, resting on a compliant determination, a success record, or a cure by which the office undid the act
export type ActionHeld = ActionBrief & {
  readonly asks: Written | null;
  readonly copied: readonly EntityId[];
  readonly partners: readonly { readonly role: Written; readonly of: EntityId }[];
  readonly contact: Actor | null;
  readonly press: PressTerms | null;
  readonly laws: readonly LawShown[];
  readonly rests: readonly BasisShown[];
  readonly states: readonly StatementShown[];
  readonly claimsBreach: boolean;
  readonly override: OverrideShown | null;
  readonly discloses: readonly DisclosureHeld[];
  readonly thanksFor: ThanksFor | null;
  readonly seeks: readonly Seeks[];
  readonly replyOwed: boolean | null;
  readonly stake: Written | null;
  readonly follows: { readonly action: ActionId; readonly entry: EntryId | null } | null;
  readonly followedBy: readonly ActionId[];
  readonly step: StepId | null;
  readonly from: { readonly plan: Id<string>; readonly option: string } | null;
  readonly promises: readonly PromiseShown[];
  readonly outcome: Written | null;
  readonly seen: ActionSeen;
};

// ---- what was sent, what came back ----

/** The stage of a records request an entry is, `null` for one that is none: what the team sent, or what came back.
 *  Asking again of the same office is a stage of the same request; mediation, an ethics complaint and a petition to a
 *  court are actions of their own that follow it. */
// canon:1j8n2m — A records request and its reply are one round trip
// canon:vrby7r — Reconsideration is a stage on the request; mediation, an ethics complaint and a court petition are new linked actions
export type SentStage = "request" | "fee_waiver_request" | "reconsideration";

/** The stage of a records request that a reply is. */
// canon:1j8n2m — A records request and its reply are one round trip
export type ReceivedStage =
  | "acknowledgment"
  | "fee_estimate"
  | "fee_waiver_decision"
  | "extension"
  | "production"
  | "denial"
  | "reconsideration_decision";

/** What an office decided, in the fixed words, with its own words beside; `none_stated` where it said nothing of it. */
// canon:23vax9 — Three vocabularies kept distinct: an action's resolution, a correspondence outcome, an escalation's evaluation
// canon:8sn115 — A response's outcome is recorded in the fixed vocabulary, with the office's own wording quoted beside it
export type ReplyOutcome = "granted" | "denied" | "partial" | "reversed" | "affirmed" | "none_stated";

/** What a reply says it decided, unchecked: the outcome; the office's own words for how it stands; the profile's status
 *  for them, or `null`; the exemptions it claims, or `null`; and whether it says that no such record exists. */
// canon:8sn115 — A response's outcome is recorded in the fixed vocabulary, with the office's own wording quoted beside it
export type DecidedAsked = {
  readonly outcome: ReplyOutcome;
  readonly officeSays: string | null;
  readonly status: string | null;
  readonly exemptions: string | null;
  readonly noneExists: boolean;
};

/** A fee an office quoted: the amount as an exact decimal and its currency by its three-letter code; how it was worked
 *  out, in its words; and the earlier quote it revises, or `null`. It is evidence of what was asked, and no fact that
 *  anything was paid. */
// canon:5we7sp — A fee quote is held as evidence and stays the team's correspondence
export type FeeQuote = {
  readonly amount: string;
  readonly currency: string;
  readonly basis: string | null;
  readonly revises: EntryId | null;
};

/** The same as it is read, the entity `null` where the call may not see it. */
// canon:jz96b0 — Response
export type SaidBy = "addressee" | { readonly other: EntityId | null } | { readonly undetermined: Written };

/** How a request's own claim fares in a reply: new evidence on it; disputed without evidence; or not addressed. */
// canon:37bgcp — A reply to a request for comment is laid out claim by claim by a member, and nothing rates it
export type Bearing = "new_evidence" | "disputed_without_evidence" | "not_addressed";

/** That something was marked or recorded as pressure: of what kind, with what note, who and when. */
// canon:nvz8ed — Pressure
export type PressureShown = {
  readonly kind: PressureKind;
  readonly note: Written;
  readonly by: Actor;
  readonly at: Instant;
};

/** Whether an entry was sent by the team, was received, or says that nothing came. */
export type EntryIs = "sent" | "received" | "no_response";

/** One entry of an action's correspondence as it is read. `saidBy`, `came`, `decided`, `fee`, `pressure`, `claims`
 *  and `notQuotable` are of a reply; `receipt`, `spokenBy` and `by`, the means, of a sending; each `null` where it
 *  does not apply or nothing was stated. Its dates are `slice/action-dates`', which name it. `stands` is `false` for
 *  one taken back, and it is then pressure no more. `expunged` says that some of its words or names were removed for
 *  good, those of a receipt or a mark stated since among them: each that was reads `null`, and any other as it is.
 *  `withheld` says that something of it is kept from the call: a claim or what arose from it is then left out, and
 *  words or a thing read `null`. `passageRemoved` says, of a sending held by a document out of which a passage was taken
 *  for good, that being of another document since expunged, on which days one was, by UTC, and the digest of the file as
 *  it was sent, by which that is told again, `null` once the entry was taken back, since nothing was sent; else `null`, as where the call may not see the document, which keeps its
 *  id. */
// canon:ej45e4 — A member sends by the venue's own means, and records the sending with the bytes sent
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:svwcqz — Record correspondence: sent, received, no response, fee quotes
// canon:8sn115 — A response's outcome is recorded in the fixed vocabulary, with the office's own wording quoted beside it
// canon:5we7sp — A fee quote is held as evidence and stays the team's correspondence
export type EntryShown = {
  readonly entry: EntryId;
  readonly action: ActionId;
  readonly is: EntryIs;
  readonly at: AsJson<When>;
  readonly by: string | null;
  readonly held: HeldAs | null;
  readonly note: Written | null;
  readonly stage: SentStage | ReceivedStage | null;
  readonly stageInLaw: boolean | "undetermined" | null;
  readonly answers: EntryId | null;
  readonly spokenBy: Actor | null;
  readonly receipt: {
    readonly at: AsJson<When>;
    readonly how: "received" | "served";
    readonly means: string | null;
    readonly on: string | null;
    readonly held: HeldAs;
  } | null;
  readonly saidBy: SaidBy | null;
  readonly came: "to_us" | "found_elsewhere" | null;
  readonly decided: DecidedAsked | null;
  readonly fee: FeeQuote | null;
  readonly pressure: PressureShown | null;
  readonly claims:
    | readonly {
        readonly claim: QuestionId;
        readonly bearing: Bearing;
        readonly note: Written | null;
      }[]
    | null;
  readonly notQuotable: string | null;
  readonly arisen: readonly (
    | { readonly project: Id<string> }
    | { readonly question: QuestionId }
    | { readonly matter: Id<string> }
  )[];
  readonly stands: boolean;
  readonly takenBack: { readonly by: Actor; readonly at: Instant; readonly why: Written } | null;
  readonly expunged: boolean;
  readonly passageRemoved: { readonly came: Sha256Hex | null; readonly removedOn: readonly string[] } | null;
  readonly withheld: boolean;
  readonly recordedBy: Actor;
  readonly recordedAt: Instant;
};

/** Takes an action, a position (or `null`) and a limit, and answers its correspondence in the order things happened. */
// canon:svwcqz — Record correspondence: sent, received, no response, fee quotes
export const correspondence: Op<
  { readonly action: string; readonly after: string | null; readonly limit: number },
  ActionPage<EntryShown>,
  ArgumentsMalformed | ActionUnknown | PositionMalformed,
  "look"
> = correspondenceImpl;

/** One reply as it stands among those of an office: its entry and action, when the team asked and when it came, what it
 *  decided, the fee it quoted, and what arose from it; and whether something of that is withheld. */
// canon:ypzfpq — Responses to one body are shown as facts, and a pattern is never a verdict
export type ResponseShown = {
  readonly entry: EntryId;
  readonly action: ActionId;
  readonly asked: AsJson<When> | null;
  readonly came: AsJson<When>;
  readonly decided: DecidedAsked | null;
  readonly fee: FeeQuote | null;
  readonly arisen: EntryShown["arisen"];
  readonly withheld: boolean;
};

/** Takes an office, a position (or `null`) and a limit, and answers every reply to the team's actions in that office's
 *  own words that the call may see, newest first; with how many there are, how many replies to actions addressed to it
 *  are in words that can't be told to be its own, how many sendings still wait and how many were recorded as
 *  unanswered. They are facts: nothing says that they make a pattern, and what one reply led to is shown and not
 *  counted. A counsel matter's are answered to those who take part in it alone. */
// canon:ypzfpq — Responses to one body are shown as facts, and a pattern is never a verdict
// canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
// canon:5we7sp — A fee quote is held as evidence and stays the team's correspondence
export const responsesOf: Op<
  { readonly office: string; readonly after: string | null; readonly limit: number },
  ActionPage<ResponseShown> & {
    readonly replies: number;
    readonly speakerUndetermined: number;
    readonly waiting: number;
    readonly unanswered: number;
  },
  ArgumentsMalformed | EntityUnknown | PositionMalformed,
  "look"
> = responsesOfImpl;

// ---- reading an action ----

/** Takes the hold, the call's context and an action's or an entry's id from outside, and returns how the call sees
 *  it (rule: who sees an action): `sees`, `opened`, or `null` for one it may not see and one that isn't held, alike.
 *  Whoever lets a member act on an action, or on what concerns it, asks for `sees`. */
// canon:hcfewr — Publishing a case opens what it carries; the rest of a hidden project's thinking is the publisher's choice
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const sightOf: (held: HeldActions, ctx: CallContext, id: unknown) => "sees" | "opened" | null = sightOfImpl;

/** Takes the handle, the call's context and an id from outside, and returns the action without its dates and holds,
 *  or refuses. It answers at once, so that it may be asked within a transaction, and sees what that has written. */
export const actionOf: (held: HeldActions, ctx: CallContext, id: unknown) => Outcome<ActionHeld, ActionUnknown> =
  actionOfImpl;

/** Takes the hold, the call's context and an entry's id from outside, and returns the entry as `correspondence`
 *  shows it, one taken back too, or refuses. It answers at once. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const entryOf: (held: HeldActions, ctx: CallContext, id: unknown) => Outcome<EntryShown, EntryUnknown> =
  entryOfImpl;

/** Takes the hold, the call's context and an action, and returns its whole correspondence in the order things
 *  happened, those taken back with it, or refuses. It answers at once, so that one can ask within a transaction that
 *  no reply came; and what was sent and stands is read off it. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const entriesOf: (
  held: HeldActions,
  ctx: CallContext,
  action: unknown,
) => Outcome<readonly EntryShown[], ActionUnknown> = entriesOfImpl;

/** What actions are listed by, each `null` for any: a project, a kind, a state, whose move it is, an office or
 *  organization they speak to, something they rest on; and whether only those whose basis moved. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type ActionsBy = {
  readonly project: string | null;
  readonly kind: string | null;
  readonly state: ActionState | null;
  readonly move: WhoseMove | null;
  readonly to: string | null;
  readonly restsOn: string | null;
  readonly basisMoved: boolean;
};

/** Takes the hold, the call's context, what to list by, a position (or `null`) and a limit, and returns the actions
 *  the call may see, the newest first, or refuses. To list by something the call may not see answers none, as by an
 *  id that names nothing. It answers at once. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:m3nb22 — A count is a disclosure
export const actionsHeld: (
  held: HeldActions,
  ctx: CallContext,
  by: ActionsBy,
  after: string | null,
  limit: number,
) => Outcome<ActionPage<ActionBrief>, PositionMalformed> = actionsHeldImpl;

/** An action as a member who is invited to its project, and has not joined, sees it: its kind, with
 *  what the profiles call that (`label` of `KindShown`); the office, outlet or organization it speaks to, with no word a
 *  member wrote; and how it stands. */
// canon:9k444v — Skeleton
// canon:7cvd5p — The skeleton excludes the project's own content and participants
export type ActionOutline = {
  readonly action: ActionId;
  readonly kind: ActionKind;
  readonly label: string | null;
  readonly to:
    | Extract<Addressee, { readonly is: "office" }>
    | { readonly is: "press" | "organization" | "civic_team"; readonly of: EntityId }
    | { readonly is: "audience" | "undetermined" };
  readonly state: Exclude<ActionState, "planned">;
};

/** Takes a project the caller is invited to or may read, a position (or `null`) and a limit, and answers the actions
 *  it initiated in that short form, each from the first thing sent under it, while something sent stands: none that
 *  is confidential or a counsel matter's, and nothing prepared, weighed or planned. */
// canon:9k444v — Skeleton
// canon:7cvd5p — The skeleton excludes the project's own content and participants
export const projectActions: Op<
  { readonly project: string; readonly after: string | null; readonly limit: number },
  ActionPage<ActionOutline>,
  ArgumentsMalformed | PositionCode | PositionMalformed,
  "look"
> = projectActionsImpl;

/** Takes the hold and a document, and returns every action that names it, each with its project or `null`: as what
 *  it rests on; or by its correspondence, a receipt and an entry taken back among it, since they stay readable.
 *  Internal: it asks no caller, and what it answers is shown to nobody. By it a litigation hold on an action reaches
 *  the action's documents. */
// canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
// canon:6v3f9w — Nothing named in a litigation hold is purged
export const actionsNaming: (
  held: HeldActions,
  document: Id<string>,
) => readonly { readonly action: ActionId; readonly project: Id<string> | null }[] = actionsNamingImpl;

/** Takes the hold and an action's or an entry's id, and returns its action and that one's project, or `null` for an
 *  id that names neither. Internal: it asks no caller, and what it answers is shown to nobody. */
// canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
export const placeOf: (
  held: HeldActions,
  id: Id<string>,
) => { readonly action: ActionId; readonly project: Id<string> | null } | null = placeOfImpl;

/** Takes the hold, the call's context and an act's id from outside, a promise's among them, and returns the act and the
 *  action it was done on; or `null`, alike, for an id that names no act kept here, as an act on a date or a hold, and
 *  for an act on an action that the call may not see. It answers at once. By it an act that names only what somebody
 *  wrote finds its action: `endPromise` of `slice/action`, and `expungeFromAction` of `slice/action-dates`. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const actionOfAct: (
  held: HeldActions,
  ctx: CallContext,
  act: unknown,
) => { readonly act: ActionActId; readonly action: ActionId } | null = actionOfActImpl;

/** Takes the hold and a project, and returns the projects linked to it by a reply either arose from, itself not
 *  among them. Internal: it applies no sight, and names hidden projects. */
// canon:dswz3g — Each recorded response sets off a re-examination of every action with the same or a linked project as its focus
// canon:j4zh0b — A response that may itself be an infraction becomes a new suspected matter, linked both ways
export const linkedTo: (held: HeldActions, project: Id<string>) => readonly Id<string>[] = linkedToImpl;

/** Takes the hold and an action, and returns what carries its claim that a norm was broken, the first that fits: a
 *  determination it rests on that stands and finds a breach; the ground of an override; or nothing, `ungrounded`, as
 *  after a determination fell, which stops no recording; and `null` for an action that claims none, or isn't held.
 *  What it only advances carries nothing. A statement of Civicsmith's that it carries is no claim: how that stands is told by
 *  `statementsCarried`. It is the one judge of this, for the start and every change, for what is
 *  published, and for `slice/filings`, which approves nothing ungrounded. Internal: it applies no sight. */
// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
// canon:5b700g — Without a determination, an act asserting a breach proceeds only on one of two grounds, with the member's reason
// canon:xqks2a — Start and send
export const claimStands: (
  held: HeldActions,
  action: Id<string>,
) => "determination" | "override" | "ungrounded" | null = claimStandsImpl;

/** Takes the hold, an action, and the context of the call in which it is asked, `null` or absent for none, by which only
 *  what that call worked out is found again; and returns each statement that the action carries, with how it stands (rule:
 *  what an action carries of Civicsmith's own statements), none where it carries none or isn't held. It is the one judge
 *  of that, for the packages above too. It says nothing of whether what a statement rests on may still stand outside:
 *  whoever places one asks `statementOf` of `slice/determinations` anew, with `mayStandOutside`. Internal: it applies no
 *  sight. */
// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
// canon:xqks2a — Start and send
export const statementsCarried: (
  held: HeldActions,
  action: Id<string>,
  within?: CallContext | null,
) => readonly (StatementKept & { readonly stands: StatementStands })[] = statementsCarriedImpl;

/** Takes the hold; a determination, a norm and portion of it, and the part that an outcome speaks of, `null` for all of
 *  the norm; and the context of the call, as `statementsCarried` does; and returns the case that states of the same act
 *  that this was not followed, or `null`: of the same event and office, whichever determination the case names, and the
 *  same part (`samePart` of `found/rule-questions`). A published one is given before a held one, and either before another
 *  team's that this team accepted. That one is given where the details that it and this team's record give of the act
 *  settle that it is the same (`isSameAct`), and the outcome was worked out by the same published list, by its digest,
 *  on the same part; else it is none, and nobody is asked whether two acts are one. It is the one judge of this for an action and a
 *  text, and knows nothing of who stated the outcome that asks. Internal: it applies no sight. */
// canon:bcw5xd — Where another team's case judges the same act by the same norm, the two sets of answers stand side by side
// canon:jehzrp — An action rests on the record, a breach action on a case, and evidence-seeking actions may be taken at any point
// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
export const caseStating: (
  held: HeldActions,
  of: Pick<StatementKept, "determination" | "norm" | "portion" | "part">,
  within?: CallContext | null,
) => RuleInCases["in"] | { readonly accepted: AcceptedCase } | null = caseStatingImpl;

/** Takes the hold, the call's context and a determination's id from outside, and returns it as `BasisShown` has one that an
 *  action rests on, or `null` where the call may not see it. It is for what an action would rest on, before one is held,
 *  asked by a call that takes part in the project it is to be of. */
// canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
export const determinationShown: (
  held: HeldActions,
  ctx: CallContext,
  determination: unknown,
) => Extract<BasisShown["on"], { readonly determination: DeterminationId }> | null = determinationShownImpl;

/** Takes the hold and a document, and returns whether something that Civicsmith states to somebody outside the team, in a
 *  letter or a published record of actions, may rest on it: every member may see it (`openToAll` of
 *  `slice/project-stances`); and either `restsOf` of `intake/sources`, for the public, says `no_source` or `named`, or
 *  something is recorded that shows it genuine (`isShownGenuine`). `undetermined` is as `withheld`. What can't be read is
 *  `false`. It is the one judge of this for an action, a text and an escalation; what a case may carry is judged for that
 *  case. Internal: it applies no sight. */
// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const mayStandOutside: (held: HeldActions, document: Id<string>) => boolean = mayStandOutsideImpl;

/** Takes the hold and an action, and returns whether anything of it may be in what is published, or told to a member
 *  only invited to its project: something sent under it stands, it isn't confidential, and its project is no counsel
 *  matter's, which of an action of no project isn't asked. What can't be read is `false`. It is the one judge of
 *  this, for the packages above too. Internal: it applies no sight. */
// canon:htx6k7 — A confidential act is seen inside the team and never in anything published
// canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
// canon:mdzrps — A published case's record of actions holds the team's outward acts only
// canon:7cvd5p — The skeleton excludes the project's own content and participants
export const mayGoOut: (held: HeldActions, action: Id<string>) => boolean = mayGoOutImpl;

/** Takes the hold and an action, and returns who is told of what happens to it by itself: its contact, else whoever
 *  started it, while they are active and may still see it; else its project's active owners; or `all_who_see`, for
 *  one of no project whose contact and starter have left. Internal: it applies no sight. */
// canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
export const toldOfAction: (held: HeldActions, action: ActionId) => readonly Actor[] | "all_who_see" = toldOfActionImpl;

// ---- writing an action ----

/** What an action says, as it is kept: what a member stated, judged already by whoever writes it. `states` may be left out,
 *  which reads as none, or in a change as what stands. A law that keeps
 *  its key is the one that stands under it, and one without is given a key. A `null` in place of a citation, or of a
 *  partner's role, leaves what that law or that partner has there as it stands, its words removed for good or not. */
// canon:343836 — A write over a stale base is never silently applied
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export type ActionSays = AsWritten<
  Pick<ActionHeld, "name" | "asks" | "copied" | "contact" | "press" | "confidential" | "stake">
> & {
  readonly to:
    | AsWritten<Exclude<Addressee, { readonly is: "office" }>>
    | { readonly is: "office"; readonly office: EntityId };
  readonly partners: readonly { readonly role: Wording | null; readonly of: EntityId }[];
  readonly laws: readonly (AsWritten<Omit<LawShown, "law" | "citation">> & {
    readonly law: LawKey | null;
    readonly citation: Wording | null;
  })[];
  readonly rests: readonly BasisKept[];
  readonly states?: readonly StatementKept[];
  readonly claimsBreach: boolean;
  readonly override: AsWritten<Pick<OverrideShown, "ground" | "reason">> | null;
  readonly tier: RiskTier;
  readonly seeks: readonly Seeks[];
  readonly replyOwed: boolean | null;
};

/** An action to be made: its project, or `null`; its kind; what it says; the action, and the reply, it follows, or
 *  `null`; the step it is for, or `null`; and the plan and option it is started from, or `null`. */
// canon:mydh7q — Action
// canon:99rc80 — How the parts of Action connect
export type ActionOpening = Pick<ActionHeld, "project" | "kind" | "follows" | "step" | "from"> & {
  readonly says: ActionSays;
};

/** Takes the writing hold, the open transaction of the act, which it joins, the act's context and the action to be
 *  made, and makes it, `planned`, with its edges, its line in the history and in the feed. It is the one way to make
 *  one, and is undone with the caller's transaction. It waits for nothing. */
// canon:59z3wa — An action's states
export const openAction: (
  writing: HeldActionsWriter,
  tx: Transaction,
  ctx: CallContext,
  opening: ActionOpening,
) => ActionHeld = openActionImpl;

/** An entry to be recorded, judged already by whoever writes it: every part `null` that is not of its kind. `answers`
 *  is `null` where none was named: which sending it answers then follows from the rule (which entries count). */
// canon:1j8n2m — A records request and its reply are one round trip
// canon:jz96b0 — Response
export type EntryKept = AsWritten<
  Pick<
    EntryShown,
    | "is"
    | "at"
    | "by"
    | "held"
    | "note"
    | "stage"
    | "answers"
    | "spokenBy"
    | "receipt"
    | "saidBy"
    | "came"
    | "decided"
    | "fee"
  >
> & { readonly pressure: AsWritten<Pick<PressureShown, "kind" | "note">> | null };

/** One thing to be written of an action that is held. What each comes to beside its own rows, its line in the
 *  history and in the feed:
 *
 *  | It writes | What else follows in the same commit | Refused |
 *  |---|---|---|
 *  | `says`: other words for the parts given, by the one act named by `set`, with why where the act needs it | the state, where `replyOwed` changed (rule: how an action stands) | `action_moved`; `addressee_fixed`; `nothing_changed`, of an act with a reason |
 *  | `move`: where a member moves it, with why; for an end, the resolution and what came of it | nothing: the items of its passed dates and of its basis are judged by the state as they are read | `action_moved`; `move_illegal` |
 *  | `entry`: a letter, a reply or a silence | the state; the first thing sent fixes whom it is addressed to | `entry_held`; `entry_unknown`, where the entry it answers was taken back; of a silence `no_reply_owed`, `answered_already` |
 *  | `receipt`: when a sending was received or served, in place of any before | nothing | `entry_unknown` |
 *  | `take_back`: that an entry was recorded by mistake | the state; its layout, its mark of pressure and what it said of quoting count no more; once nothing sent is left the action may be addressed anew. What arose from it stays | `entry_unknown` |
 *  | `layout`: how a reply bears on each claim, in place of any before | nothing | `action_moved`; `entry_unknown` |
 *  | `not_quotable`, `pressure`, `arisen`: what a reply says of quoting; what pressure it is, or that it is none; what arose from it | nothing | `entry_unknown` |
 *  | `promise`, `promise_ended` | nothing | `promise_unknown` |
 *
 *  An entry taken back, or of another action, is `entry_unknown` to each of these. */
// canon:343836 — A write over a stale base is never silently applied
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export type ActionWrite =
  | {
      readonly write: "says";
      readonly set: ActionField;
      readonly says: Partial<ActionSays>;
      readonly seen: ActionSeen;
      readonly why: Reason | null;
    }
  | {
      readonly write: "move";
      readonly to: Exclude<ActionState, "planned">;
      readonly as: Resolution | null;
      readonly outcome: Wording | null;
      readonly seen: ActionSeen;
      readonly why: Reason;
    }
  | { readonly write: "entry"; readonly entry: EntryKept }
  | {
      readonly write: "receipt";
      readonly entry: EntryId;
      readonly receipt: Exclude<EntryKept["receipt"], null>;
    }
  | { readonly write: "take_back"; readonly entry: EntryId; readonly why: Reason }
  | {
      readonly write: "layout";
      readonly entry: EntryId;
      readonly claims: AsWritten<Exclude<EntryShown["claims"], null>>;
      readonly seen: ActionSeen;
    }
  | { readonly write: "not_quotable"; readonly entry: EntryId; readonly says: string | null }
  | { readonly write: "pressure"; readonly entry: EntryId; readonly pressure: EntryKept["pressure"] }
  | { readonly write: "arisen"; readonly entry: EntryId; readonly arisen: EntryShown["arisen"][number] }
  | { readonly write: "promise"; readonly kind: PromiseKind; readonly says: Wording }
  | { readonly write: "promise_ended"; readonly promise: ActionActId; readonly why: Reason };

/** The part of an action one act changes. */
export type ActionField =
  | "name"
  | "asks"
  | "to"
  | "copied"
  | "partners"
  | "contact"
  | "press"
  | "seeks"
  | "stake"
  | "rests"
  | "tier"
  | "laws"
  | "claims_breach"
  | "states"
  | "confidential"
  | "reply_owed";

/** Something was sent and not taken back, so whom it is addressed to stands. Another office is another action. One
 *  still undetermined may be named all the same. */
// canon:d730yd — One action is made per office addressed, and a venue's delivery point is held on the venue
export type AddresseeFixed = "addressee_fixed";

/** It is so already. */
export type NothingChanged = "nothing_changed";

/** The action does not move there from where it stands. */
// canon:c9dcdt — State and its transitions are legal for the type
export type MoveIllegal = "move_illegal";

/** The document is given already as another entry of the action that stands; the items name that entry. */
export type EntryHeld = "entry_held";

/** Whoever the action is addressed to owes the team no reply, or no member has said that they do, so their silence is
 *  not recorded as one refused. */
// canon:5j4vm2 — An action to a body that owes no reply never records silence as non-response
export type NoReplyOwed = "no_reply_owed";

/** The sending was answered, or was recorded as unanswered already, so no silence is recorded of it; the items name
 *  the entry that says so. */
// canon:5j4vm2 — An action to a body that owes no reply never records silence as non-response
export type AnsweredAlready = "answered_already";

/** Takes the writing hold, the open transaction of the act, which it joins, the act's context, an action the act's
 *  member sees, and what to write; and writes it, with all the table at `ActionWrite` gives it, in that one commit;
 *  and returns the action as it then stands, the act, and the entry it made, or `null`; or refuses, having written
 *  nothing. It is the one way to write an action that is held, and is undone with the caller's transaction. It reads
 *  the action again itself, so that two recordings side by side both land and the state is that of both, whichever
 *  came first; it judges only what the table names, and waits for nothing. Whether the member may act, and whether
 *  what they state may be said, is judged before by `slice/action`. */
// canon:343836 — A write over a stale base is never silently applied
// canon:c9dcdt — State and its transitions are legal for the type
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export const writeAction: (
  writing: HeldActionsWriter,
  tx: Transaction,
  ctx: CallContext,
  action: ActionId,
  write: ActionWrite,
) => Outcome<
  { readonly action: ActionHeld; readonly act: ActionActId; readonly entry: EntryId | null },
  | ActionMoved
  | AddresseeFixed
  | NothingChanged
  | MoveIllegal
  | EntryHeld
  | EntryUnknown
  | NoReplyOwed
  | AnsweredAlready
  | PromiseUnknown,
  OffendingItems
> = writeActionImpl;

/** Something named never held words here, or the caller may not see it; the two answer alike, and the items name each.
 *  It is no answer for words that were removed already: they are passed over, so that an act stopped midway can be
 *  repeated. */
export type NothingThere = "nothing_there";

/** Which words of one action are to go for good: those that some acts wrote, and those of some entries, whose quoted
 *  words and names go with them; on what ground, and why. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type ActionWordsAsked = {
  readonly action: ActionId;
  readonly acts: readonly string[];
  readonly entries: readonly string[];
  readonly ground: ExpungeGround;
  readonly reason: string;
};

/** Takes the writing hold, the open transaction of the act, which it joins, the act's context, the words to go and
 *  what the litigation hold's check answered of the action (`askHold`), and removes them wherever this package holds
 *  them, the action's earlier versions, its history and what a search finds among it, leaving a tombstone, that
 *  something was sent or came, and when; or refuses, having written nothing. What was removed already is passed
 *  over, so the act is repeated after an interruption. It is undone with the caller's transaction. Rung: terminal. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:21ce86 — The rungs, in order: reversible, reasoned, terminal, attested, irreversible
export const expungeHeldWords: (
  writing: HeldActionsWriter,
  tx: Transaction,
  ctx: CallContext,
  asked: ActionWordsAsked,
  hold: HoldAnswer,
) => Outcome<true, NothingThere | GroundIncomplete | HoldInPlace | HoldUnknown, OffendingItems> = expungeHeldWordsImpl;

// ---- what happened ----

/** One act on an action, as its history keeps it here: its id; what was done; by whom; when; the member's words, or
 *  `null`, which of an act that recorded an entry are the entry's note; the part it changed, or where it moved the
 *  action, or `null`; the entry it concerns, or `null`; the kind of pressure it marked, `null` for one that said it was
 *  none and for any other act; the note of that mark, made with the recording or since, or `null`; and whether any of
 *  its words are withheld from the call, which else read `null` once they are expunged. What was done to its dates and
 *  holds is their packages' to tell. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export type ActionDeed = {
  readonly act: ActionActId;
  readonly did:
    | "started"
    | "changed"
    | "moved"
    | "recorded"
    | "receipt_recorded"
    | "taken_back"
    | "reply_laid_out"
    | "linked"
    | "promised"
    | "promise_ended"
    | "pressure_marked"
    | "expunged";
  readonly what: ActionField | ActionState | null;
  readonly by: Actor;
  readonly at: Instant;
  readonly wrote: Written | null;
  readonly entry: EntryId | null;
  readonly pressure: PressureKind | null;
  readonly marked: Written | null;
  readonly withheld: boolean;
};

/** Takes the hold, the call's context, an action, the act to read before, or `null` for the latest, and a limit, and
 *  returns what was done to it, the newest first, or refuses. It answers at once. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export const deedsOf: (
  held: HeldActions,
  ctx: CallContext,
  action: unknown,
  before: { readonly at: Instant; readonly act: string } | null,
  limit: number,
) => Outcome<readonly ActionDeed[], ActionUnknown> = deedsOfImpl;

/** A position in the feed of what happened to actions. Positions only increase. */
export type ActionPosition = Branded<number, "ActionPosition">;

/** Something that happened to an action: what, which, its project or `null`, the entry it concerns or `null`, the
 *  kind of pressure marked or `null`, and when. Each is a member's own act. */
export type ActionChanged = {
  readonly position: ActionPosition;
  readonly action: ActionId;
  readonly project: Id<string> | null;
  readonly did: ActionDeed["did"];
  readonly entry: EntryId | null;
  readonly pressure: PressureKind | null;
  readonly at: Instant;
};

/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns what happened since,
 *  in order, and `next`, the position to read after: the one given where nothing followed, so that the end is never
 *  read as the start. It is for `slice/litigation-holds`, `slice/filings`, `slice/escalation` and `slice/plans`, and
 *  for `slice/network`, which counts by it the weeks in which a project's members worked. Internal: it applies no
 *  sight. */
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
// canon:mdtadz — The activity level is one of five worded steps, computed from members' real work in the last 13 weeks
export const actionsChangedAfter: (
  held: HeldActions,
  after: ActionPosition | null,
  limit: number,
) => { readonly changes: readonly ActionChanged[]; readonly next: ActionPosition | null } = actionsChangedAfterImpl;

/** A reply recorded, for whoever re-examines what was planned: the entry; its action; its project, or `null`; the
 *  projects linked to it by a reply either arose from; the member whose act recorded it, by whose account the assistant
 *  is paid where the project has none; and when. */
// canon:dswz3g — Each recorded response sets off a re-examination of every action with the same or a linked project as its focus
// canon:g9q390 — When a response arrives: a deterministic re-examination, with the assistant's proposals labeled
export type ResponseRecorded = {
  readonly position: ActionPosition;
  readonly entry: EntryId;
  readonly action: ActionId;
  readonly project: Id<string> | null;
  readonly linked: readonly Id<string>[];
  readonly by: Actor;
  readonly at: Instant;
};

/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns the replies recorded
 *  since, in order, one taken back since left out, for `slice/plans`; and `next`, the position to read after: the
 *  one given where nothing followed. Internal: it applies no sight, and names hidden projects. */
// canon:dswz3g — Each recorded response sets off a re-examination of every action with the same or a linked project as its focus
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export const responsesAfter: (
  held: HeldActions,
  after: ActionPosition | null,
  limit: number,
) => { readonly responses: readonly ResponseRecorded[]; readonly next: ActionPosition | null } = responsesAfterImpl;

/** Takes the hold, an entry to go on after, or `null` for the start, and a limit, and returns the replies that stand
 *  and are marked as pressure now, as they were recorded or since, each with its action, that one's project or `null`,
 *  and the kind; and the entry to go on after, or `null` when none follows. It goes by what is held, not by what
 *  happened, so that every one is found, in a team's copy put back too. It is for `slice/litigation-holds`. Internal:
 *  it applies no sight. */
// canon:756rbf — Pressure against the team or its supporters is recorded as evidence wherever it arrives
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
export const repliesMarked: (
  held: HeldActions,
  after: EntryId | null,
  limit: number,
) => {
  readonly marked: readonly {
    readonly entry: EntryId;
    readonly action: ActionId;
    readonly project: Id<string> | null;
    readonly kind: PressureKind;
  }[];
  readonly next: EntryId | null;
} = repliesMarkedImpl;

/** Takes the hold and an entry, and returns it as `responsesAfter` gives it, with its place in that feed; or `null` for
 *  one that is no reply, or was taken back. It answers at once, so that whoever recorded a reply can hand it on.
 *  Internal: it applies no sight, and names hidden projects. */
// canon:dswz3g — Each recorded response sets off a re-examination of every action with the same or a linked project as its focus
export const responseOf: (held: HeldActions, entry: EntryId) => ResponseRecorded | null = responseOfImpl;

/** Words of an action expunged while a litigation hold covered them, or could not be asked: what the hold was asked
 *  of (`over`), which is the action; the project, or `null`; the ground; by whom and when; and never which words. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export type ExpungedInAction = {
  readonly over: Id<string>;
  readonly project: Id<string> | null;
  readonly ground: ExpungeGround["ground"];
  readonly by: Actor;
  readonly at: Instant;
  readonly hold: "in_place" | "unknown";
};

/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns the acts that expunged
 *  words here while a hold stood over the action, or could not be asked, in order, each once however many words it
 *  took, in the shape `registerRemovedUnderHold` of `slice/litigation-holds` takes; and `next`, the position to read
 *  after: the one given where nothing followed. Internal: it applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const actionsExpungedUnderHold: (
  held: HeldActions,
  after: string | null,
  limit: number,
) => { readonly removed: readonly ExpungedInAction[]; readonly next: string | null } = actionsExpungedUnderHoldImpl;

// ---- readers the root hands on ----

/** Takes the handle, and returns the reader `slice/projects` asks (`registerNoneExists`): the records requests that
 *  sought a stage of an entity's flow and were answered that no such record exists. */
export const noneExistsReader: (held: HeldActions) => NoneExistsReader = noneExistsReaderImpl;

/** Takes the handle, and returns the source `slice/aspirations` asks (`registerPursuitSource`, under `action`): the
 *  requests made by projects that pursue an aspiration, those of one instant never parted. */
// canon:z0917b — Pursuit record
export const requestsPursued: (held: HeldActions) => PursuitSource = requestsPursuedImpl;

/** Takes the handle, and returns the reader `slice/success-records` asks (`registerOwnActs`): which things of the record
 *  are the team's own act, an action, an entry of what it sent, or the document of one. A reply never is. */
// canon:6zes3v — A success record says the team's action caused the change only on evidence other than the team's own act
// canon:zs5006 — The body's response is evidence, and the team's own act never is
export const ownActsReader: (held: HeldActions) => OwnActsReader = ownActsReaderImpl;

/** Takes the handle, and returns the lane of the timeline (`registerTimelineSource`, under `team_acts`): each
 *  sending, reply and recorded silence of an action that concerns something asked for, by its addressee, what it
 *  rests on or what it seeks, among what the team did, on its own day and under the call's sight; none of an action
 *  never sent, a confidential one or a counsel matter's. */
// canon:xcmqr9 — The team's own acts and the record's own acts are not events, and are read beside world events in the "what we did" lane
// canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
export const actionTimeline: (held: HeldActions) => TimelineSource = actionTimelineImpl;

/** Takes the handle, and returns the source obligations asks (`registerTriggerSource`, under `requests_sent`): what
 *  the team asked of an obligation's obligor by an action of a kind its rule applies to, any that goes by the rules of
 *  a records request (`kindNow`) where no rule is stated, on the day it was received or served as recorded, and with no
 *  day while no receipt is recorded, never the day it was sent in its place. What was asked is the first thing sent
 *  under the action that stands, and each whose stage is `request`: a reminder, or a later request to waive the fee or
 *  to reconsider, starts no such duty. A duty due by the rule on the decision of an appeal is started by each that asks
 *  to reconsider, and by nothing else. A day that a document's receipt gives names that document. Asked for one item it answers that one, whatever its day. */
// canon:yref5t — A body's duty to respond is triggered by the team's own request
// canon:8ynaf1 — A deadline in a jurisdiction's profile is a generic obligation, and a records request's clock is one occurrence of the addressed office's obligation
// canon:687gyk — "Received" is defined once: the counterparty's receipt of the team's request
export const requestsSent: (held: HeldActions) => TriggerSource = requestsSentImpl;

/** Takes the handle, and returns the check policies asks (`registerTextOriginCheck`, as `team_sending`): `team_sending`
 *  for the document of something the team sent, else `null`. It answers whatever the call may see, since a narrower
 *  answer would let the team's own letter pass as the body's word; it names no action. */
// canon:xjcen7 — The team's own confirming letter is not the body's confirmation
export const ownSendingCheck: (held: HeldActions) => TextOriginCheck = ownSendingCheckImpl;

/** Takes the hold, and returns the reader `intake/withholding` asks what rests on documents about to be limited to
 *  some projects (`registerRestingReader`): the actions seen by somebody outside those projects that name one of the
 *  documents, as `actionsNaming` has it. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const actionsResting: (held: HeldActions) => RestingReader = actionsRestingImpl;
