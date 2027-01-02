// The contract of `slice/action`: what the team does toward an office, the press, an organization or an audience, as
// its members do it. A member starts an action, says whom it speaks to, what it asks, what it rests on, under which
// laws and with how much legal risk; puts Civicsmith's own statement of what the evidence shows on it, or leaves that
// off; changes and moves it; and records what was sent, what came back and what never came.
//
// Nothing here sends anything. A member sends by the venue's own means and records that they did; recording what
// happened is never refused for what it was. Nothing rates an ending, a reply or an office. The text of what is sent is
// `slice/filings`', pressing an office through stages `slice/escalation`'s, and choosing among options `slice/plans`'.
//
// The actions are kept by `slice/action-keeping`, beneath, which writes them, says who sees each and how each stands,
// and is given to no other package: what others take of it is passed on here. The dates an action runs under, its page
// and the lists are `slice/action-dates`'; litigation holds, and pressure that came outside any action, are
// `slice/litigation-holds`'. Both stand above, and this package knows neither but by a slot. It lives in the meaning
// scope.
//
// Rule: who may act. Every op that looks admits a member's session and the assistant. Every authored op admits the
// session of a member who holds contribute, sees the action as `sees` (`sightOf`: never one let in by a published case)
// and, for an action made in a project, has joined it (`gate` of `slice/project-stances`, asked again in the
// transaction that writes). None admits a caller with no credential.
//
// Rule: how an act is written. It reads and judges, waits for what must be waited for, and then in one transaction
// reads again without waiting and writes by the one way there is (`slice/action-keeping`). So of two members' acts on
// one action each that only records lands, and of two that change what it says the second is refused, `action_moved`;
// what a determination allowed as the member looked is judged again as it is written; and an entry that somebody took
// back meanwhile is `entry_unknown`.
//
// Rule: what an act within another package's transaction does. An item that takes a `Transaction` joins the one its
// caller has open in the meaning scope, on the context of a member's own act there. It judges everything the op of the
// same act would, waits for nothing, and either writes all of it or refuses having written nothing. The caller's act is
// then refused with that code, its transaction undone, so that nothing lands in any of the packages; and what its own
// op would have refused before, such as who may act, is judged here too.
//
// Rule: what a refusal tells. Beyond its code each says what it concerns, and nothing that the caller may not see: an
// action, an entry, a date and a document by their ids; and as facts (`RefusalFact` of `kernel/ops`) which part of what
// was given is wrong (`field`), a text's length and its bound (`size`, `bound`), how many were given and how many may
// be, and what may be done instead (`ground`). What a package beneath told of its own refusal is passed on whole.

import type { Jurisdiction, When } from "@civicsmith/found-civil-time";
import type { LawLevel } from "@civicsmith/found-jurisdictions";
import type {
  ActiveMemberReader,
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  NotASession,
  PositionCode,
} from "@civicsmith/kernel-authority";
import type { Branded, Id, Outcome } from "@civicsmith/kernel-grammar";
import type { LastDepartureReader } from "@civicsmith/kernel-members";
import type { ItemHold, ItemKind } from "@civicsmith/kernel-notice";
import type {
  CallContext,
  DryRunMismatch,
  OffendingItems,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
  WouldRefuse,
} from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import type { RecordHold } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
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
import type {
  ActionActId,
  ActionHeld,
  ActionId,
  ActionMoved,
  ActionUnknown,
  ActionWordsAsked,
  AddresseeFixed,
  AnsweredAlready,
  BasisShown,
  Bearing,
  DecidedAsked,
  DisclosureHeld,
  EntryHeld,
  EntryShown,
  EntryUnknown,
  HeldActions,
  HeldActionsWriter,
  KindShown,
  LawForOffice,
  LawKey,
  MoveIllegal,
  NoReplyOwed,
  NothingChanged,
  NothingThere,
  OfficeLevel,
  PressTerms,
  PressureShown,
  PromiseKind,
  PromiseShown,
  PromiseUnknown,
  Reason,
  ReceivedStage,
  RegistrationRefused,
  Resolution,
  SentStage,
  StatementKept,
  StatementShown,
  VenueForOffice,
  Wording,
} from "@civicsmith/slice-action-keeping";
import type { RiskTier } from "@civicsmith/slice-case-facts";
import type { Citing, QuestionOpener } from "@civicsmith/slice-citing";
import type {
  CureShown,
  Determinations,
  DeterminationUnknown,
  NoStatement,
  Statement,
} from "@civicsmith/slice-determinations";
import type { PressureKind } from "@civicsmith/slice-docket";
import type { ActionKindReader, JurisdictionReader } from "@civicsmith/slice-guides";
import type { Inquiries, PersonUnacknowledged, QuestionId, QuestionUnknown } from "@civicsmith/slice-inquiry";
import type { ProjectStances } from "@civicsmith/slice-project-stances";
import type { StepNotStarted, Steps, StepUnknown } from "@civicsmith/slice-steps";
import type { Successes, SuccessUnknown } from "@civicsmith/slice-success-records";
import type { Calendar, ProgressionUnknown, StageUnknown } from "@civicsmith/substrate-calendar";
import type { Entities, EntityId, EntityUnknown } from "@civicsmith/substrate-entities";
import type { Norms, NormUnknown } from "@civicsmith/substrate-norms";
import type { Organisations } from "@civicsmith/substrate-organisations";
import {
  actionKinds as actionKindsImpl,
  askFromAction as askFromActionImpl,
  changeAction as changeActionImpl,
  changeWithReason as changeWithReasonImpl,
  createAction as createActionImpl,
  endPromise as endPromiseImpl,
  layOutReply as layOutReplyImpl,
  linkArisen as linkArisenImpl,
  markReplyPressure as markReplyPressureImpl,
  moveAction as moveActionImpl,
  recordNoResponse as recordNoResponseImpl,
  recordPromise as recordPromiseImpl,
  recordReceipt as recordReceiptImpl,
  sayNotQuotable as sayNotQuotableImpl,
  suggestOffices as suggestOfficesImpl,
  takeBackEntry as takeBackEntryImpl,
} from "./src/declare.ts";
import {
  actionKindReader as actionKindReaderImpl,
  armActions as armActionsImpl,
  changeIn as changeInImpl,
  copiesEmptied as copiesEmptiedImpl,
  createFor as createForImpl,
  curesOutside as curesOutsideImpl,
  entryIn as entryInImpl,
  expungeActionWords as expungeActionWordsImpl,
  isCuredApart as isCuredApartImpl,
  judgeAddressee as judgeAddresseeImpl,
  judgeStated as judgeStatedImpl,
  linkMatter as linkMatterImpl,
  receivedIn as receivedInImpl,
} from "./src/for-above.ts";
import { ACTION_ITEMS as ACTION_ITEMSImpl } from "./src/items.ts";
import { ACTION_PACKAGE as ACTION_PACKAGEImpl } from "./src/package.ts";
import { ACTION_READINGS as ACTION_READINGSImpl, actionRebuild as actionRebuildImpl } from "./src/readings.ts";
import {
  registerLawCites as registerLawCitesImpl,
  registerWordsCopied as registerWordsCopiedImpl,
  startActions as startActionsImpl,
} from "./src/start.ts";
import { MAX as ACTION_MAXImpl, TEXT_MAX as ACTION_TEXT_MAXImpl } from "./src/values.ts";

export type {
  ActionActId,
  ActionBrief,
  ActionChanged,
  ActionDeed,
  ActionField,
  ActionHeld,
  ActionId,
  ActionKind,
  ActionMoved,
  ActionOutline,
  ActionPage,
  ActionPosition,
  ActionSeen,
  ActionState,
  ActionsBy,
  ActionUnknown,
  Addressee,
  AddresseeFixed,
  AnsweredAlready,
  BasisShown,
  Bearing,
  BreachShown,
  DecidedAsked,
  DisclosureHeld,
  EntryHeld,
  EntryId,
  EntryIs,
  EntryShown,
  EntryUnknown,
  ExpungedInAction,
  FeeQuote,
  ForOfficeUntold,
  HeldAs,
  KindShown,
  LawForOffice,
  LawKey,
  LawShown,
  MoveIllegal,
  NoReplyOwed,
  NormTold,
  NothingChanged,
  NothingThere,
  OfficeLevel,
  OwnActionKind,
  PositionMalformed,
  PressTerms,
  PressureShown,
  PromiseKind,
  PromiseShown,
  PromiseUnknown,
  Reason,
  ReceivedStage,
  RegistrationRefused,
  ReplyOutcome,
  Resolution,
  ResponseRecorded,
  ResponseShown,
  SaidBy,
  Seeks,
  SentStage,
  StatementKept,
  StatementShown,
  StatementStands,
  ThanksFor,
  TierShown,
  VenueForOffice,
  WhoseMove,
  Wording,
  Written,
} from "@civicsmith/slice-action-keeping";
export {
  ACTION_ID,
  ACTION_PAGE_MAX,
  actionOf,
  actionOfAct,
  actionsChangedAfter,
  actionsExpungedUnderHold,
  actionsHeld,
  actionsNaming,
  caseStating,
  correspondence,
  deedsOf,
  ENTRY_ID,
  entriesOf,
  entryOf,
  kindForOffice,
  kindNow,
  linkedTo,
  mayGoOut,
  mayStandOutside,
  placeOf,
  projectActions,
  repliesMarked,
  responseOf,
  responsesAfter,
  responsesOf,
  ruleForOffice,
  sightOf,
  statementsCarried,
  toldOfAction,
} from "@civicsmith/slice-action-keeping";

// ---- binding ----

/** What action declares to the store and to ops: its name, the meaning scope, its tables and its dependencies. Its
 *  one table says how far it has come with tying replies to steps. It is worked out from the actions, and leaves
 *  with no copy. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:p61btm — Action's records live in a team-wide scope, each naming its project, and who sees the project sees them
export const ACTION_PACKAGE: PackageDeclaration<MeaningScope> = ACTION_PACKAGEImpl;

/** What its rows name, for an export. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const ACTION_READINGS: OwnerReadings = ACTION_READINGSImpl;

/** Action's handle, given by the composition root to the packages that depend on it. It is a reading hold of
 *  `slice/action-keeping` too, so that every item passed on from there takes it. */
export type Actions = HeldActions & { readonly acts: Branded<object, "Actions"> };

/** What action is given at startup: the two holds of `slice/action-keeping`, which writes for no other; its store
 *  handle; its holds on ops, the record, the scheduler and items, bound with `ACTION_ITEMS`; its hold on questions
 *  it opens, and the handle by which what such a question owes is armed for; the handles it judges by; authority's
 *  readers; the active profiles read as one; the team's
 *  jurisdiction, in whose zone the day of an act is read; the context of the scheduler's own calls, which sees every
 *  project, for what is so and is shown to nobody; the clock and the randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type ActionStart = {
  readonly held: HeldActions;
  readonly writing: HeldActionsWriter;
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly items: ItemHold;
  readonly opener: QuestionOpener;
  readonly citing: Citing;
  readonly determinations: Determinations;
  readonly successes: Successes;
  readonly inquiries: Inquiries;
  readonly steps: Steps;
  readonly norms: Norms;
  readonly calendar: Calendar;
  readonly entities: Entities;
  readonly organisations: Organisations;
  readonly contribute: ContributeReader;
  readonly stances: ProjectStances;
  readonly activeMember: ActiveMemberReader;
  readonly lastDeparture: LastDepartureReader;
  readonly profiles: JurisdictionReader;
  readonly jurisdiction: () => Jurisdiction;
  readonly whole: () => CallContext;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** What action registers with the scheduler. Each takes a bounded batch a firing, writes what it found before it moves
 *  its position, doubles nothing on a second run, and wants no wake with nothing to do. What has waited longer than a
 *  whole cadence goes first, then what has waited longest. None makes a request to an outside host or asks an AI. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:rmtktn — The consequences of a change are written before the record of the change
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
// canon:aqe6nw — What a consumer costs a team
export type ActionConsumer =
  /** Ties what came back to a records request to the step it was started for, again until `slice/steps` answers, or
   *  gives up where that step is gone; and withdraws the tie (`productWithdrawn`) once the reply is taken back. */
  // canon:tbh9sh — A records request a step needs is started as an action, and what comes back is the step's product
  "action-step-products";

/** Takes what action is given; registers its consumer and the producer of `ACTION_ITEMS`; provides every op declared
 *  below; and returns the handle, or refuses. Called once by the composition root, at startup, after
 *  `startActionKeeping`. */
// canon:trykz1 — Asking and asserting
// canon:6yerxn — A member takes every act that commits the team
export const startActions: (
  start: ActionStart,
) => Outcome<
  Actions,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startActionsImpl;

/** Takes the handle, and returns what action does over its own rows once a team's copy is put back: the tying of
 *  replies to steps starts anew, which ties nothing twice. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const actionRebuild: (actions: Actions) => OwnerRebuild = actionRebuildImpl;

/** What an item about an action's basis says: that a determination it rests on reads undetermined, was superseded,
 *  or that a statement the action carries reads another outcome now, or none. */
export type BasisMovedCode = "basis_undetermined" | "basis_superseded" | "statement_moved";

/** The kind of item action puts before members, for the composition root to bind to the catalog: a Status for an
 *  action under way whose basis moved, to whoever is told of it (`toldOfAction`), of those who may see what moved, and
 *  for a statement never to one from whom its norm's answers are withheld. It names no outcome.
 *  It leaves by `changeAction`, `changeWithReason` or `moveAction`, or by itself once the determination reads as it
 *  did. Nothing is sent outside the queue. */
// canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
// canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
// canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
export const ACTION_ITEMS: readonly [ItemKind<BasisMovedCode>] = ACTION_ITEMSImpl;

// ---- shared by the acts ----

/** The longest texts, in characters: what an action asks for, a reason, an account of what was sent or came, a stake or
 *  an outcome; a name for an action, a note, a described audience, a promise or an office's words; a role, a means of
 *  sending or a law's citation. */
export const ACTION_TEXT_MAX: { readonly long: 2000; readonly note: 500; readonly name: 200 } = ACTION_TEXT_MAXImpl;

/** The most a member states of each for one action: offices copied; partners; laws; things it rests on; statements it
 *  carries; records it seeks; claims laid out for one reply. What the action names already that the member may not see is kept beside them
 *  and isn't counted, since a refusal would tell how much there is of it. */
export const ACTION_MAX: {
  readonly copied: 20;
  readonly partners: 20;
  readonly laws: 12;
  readonly rests: 50;
  readonly states: 12;
  readonly seeks: 12;
  readonly claims: 50;
} = ACTION_MAXImpl;

/** One of those bounds is passed, or something is given twice; facts name which (`field`), and of a bound how many
 *  were given and how many may be (`size`, `bound`). */
export type TooMany = "too_many";

/** A text is blank, longer than its bound, or not one a document can carry; or none is given where the act needs a
 *  reason. It is never cut; facts name the text (`field`) and, for one too long, its length and its bound (`size`,
 *  `bound`). */
export type TextMalformed = "text_malformed";

/** A day is not a calendar day, `YYYY-MM-DD`, or lies on the wrong side of today for the act. */
export type DayMalformed = "day_malformed";

/** What a refusal of any act on an action begins with. */
export type ActRefused =
  ArgumentsMalformed | NotASession | CapabilityMissing | ActionUnknown | PositionCode | TextMalformed;

/** What something is held as, unchecked: the document that holds it, which is captured first; or, where there is none,
 *  the member's own account of it. */
// canon:j7jxx2 — A response is recorded wherever it is found
export type HeldAsAsked = { readonly document: string } | { readonly account: Wording };

/** The record holds no such document that the call may see. */
export type DocumentUnknown = "document_unknown";

// ---- whom it speaks to ----

/** Whom an action is addressed to, unchecked: an office, by its entity; a reporter, by their role and the outlet,
 *  whose name may be given and stays inside the team; an organization or another civic team, by a role in it; a
 *  described audience; or nobody yet, with why. No name is typed in the place of an office or an organization: it is
 *  registered as an entity first. A venue is no addressee: where a filing is delivered is the venue's own fact. */
// canon:01a54q — An action is addressed to a role, never to a private individual
// canon:dw24zk — The addressee comes from the record's register of offices, never from a typed name
// canon:d730yd — One action is made per office addressed, and a venue's delivery point is held on the venue
// canon:6rk4cv — A reporter's name is kept inside the team as the role's holder and never published by the system
export type AddresseeAsked =
  | { readonly is: "office"; readonly office: string }
  | { readonly is: "press"; readonly role: string; readonly outlet: string; readonly name: string | null }
  | { readonly is: "organization" | "civic_team"; readonly role: string; readonly of: string }
  | { readonly is: "audience"; readonly described: Wording }
  | { readonly is: "undetermined"; readonly why: Reason };

/** What is named is not what its place takes: an office that is no office, an outlet or a partner that is a person,
 *  or a copied office that is the addressee. An action is never addressed to a private individual. */
// canon:01a54q — An action is addressed to a role, never to a private individual
// canon:gp7765 — Partners on a joint action are organizations by role
export type AddresseeRefused = "addressee_refused";

/** Takes the handle, the call's context and an addressee as a member states it, and returns that an action may be
 *  addressed so, or refuses as `createAction` would. It answers at once. */
// canon:01a54q — An action is addressed to a role, never to a private individual
// canon:dw24zk — The addressee comes from the record's register of offices, never from a typed name
export const judgeAddressee: (
  actions: Actions,
  ctx: CallContext,
  to: AddresseeAsked,
) => Outcome<true, AddresseeRefused | EntityUnknown | TextMalformed, OffendingItems> = judgeAddresseeImpl;

/** An office the record says keeps or answers for something, and the line that says so. */
// canon:dw24zk — The addressee comes from the record's register of offices, never from a typed name
export type OfficeSuggested = {
  readonly office: EntityId;
  readonly because: "custodian_of" | "responsible_for" | "itself";
  readonly line: Id<string> | null;
};

/** Takes an entity, or something the record holds, and answers the offices that keep it or answer for it today, as
 *  suggestions; none says that the record names none. For an office since corrected, the one the record reads in its
 *  place is given. It chooses nobody. `removed` is what the call is told went of the lines at what was asked, with a
 *  passage of a letter, or a document, removed since, and the day (`LinesConcerning` of `substrate/organisations`): the offices given,
 *  or that there is none, are then what is left. It is empty for anybody else, and nothing keeps it. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:dw24zk — The addressee comes from the record's register of offices, never from a typed name
export const suggestOffices: Op<
  { readonly about: string },
  { readonly offices: readonly OfficeSuggested[]; readonly removed: readonly RemovedNote[] },
  ArgumentsMalformed | EntityUnknown,
  "look"
> = suggestOfficesImpl;

// ---- its kind and its laws ----

/** No kind of that key is the product's or an active profile's. */
// canon:3c0nw4 — An action's kinds, venues, templates, offices, deadlines, holidays and legal stages come from a jurisdiction profile
export type KindUnknown = "kind_unknown";

/** A kind of action as it is offered for whom it would speak to: what `KindShown` says of it; the level of the body it
 *  is judged by (`kindForOffice`), `null` where it isn't known; its venue there; and the records laws it goes under, a
 *  member's to state on the action. That body is the office's; of a kind that takes a records request to a court or the
 *  like it is the one whose records were asked for, by the request that the action follows. A venue or a law of another
 *  body's is left out. One that can't be told to be that body's says why (`untold`), and isn't offered as its. Where no
 *  office is spoken to, it reads as for one whose level isn't known. */
// canon:ws0537 — See what actions are available against an office
// canon:70tr0q — A records request's due date cites a governing law, and every law that governs the body and the request is named
// canon:8ghvb1 — Undetermined is a first-class answer
export type KindOffered = Omit<KindShown, "venue"> & {
  readonly level: OfficeLevel | null;
  readonly venue: VenueForOffice | null;
  readonly laws: readonly LawForOffice[];
};

/** Takes an office or `null`, and answers the kinds of action a member can start, by risk, those whose
 *  venue is that office first, each as it is offered for that office. A venue is that office where the profile names it
 *  as the venue's, by the entry that the office was made from, or the one it was corrected to; its name tells nothing. */
// canon:ws0537 — See what actions are available against an office
export const actionKinds: Op<
  { readonly office: string | null },
  { readonly kinds: readonly KindOffered[] },
  ArgumentsMalformed | EntityUnknown,
  "look"
> = actionKindsImpl;

/** A law that governs an action, unchecked: its level, its citation as the member writes it, and the norm the record
 *  holds of it, or `null`. */
// canon:70tr0q — A records request's due date cites a governing law, and every law that governs the body and the request is named
export type LawAsked = { readonly level: LawLevel; readonly citation: Wording; readonly norm: string | null };

/** A law on the action's list, by its key, that stays as it stands. It is how one stays whose citation was removed for
 *  good, since nobody can write its words again. */
// canon:70tr0q — A records request's due date cites a governing law, and every law that governs the body and the request is named
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export type LawKept = { readonly law: string };

/** The level is not one of the levels a law is made at. */
export type LevelUnknown = "level_unknown";

// ---- what it rests on ----

/** One thing an action rests on or advances, unchecked: a determination, a success record, a question or a document. */
// canon:gvzb94 — An action uses five kinds of link, from a closed list
// canon:jehzrp — An action rests on the record, a breach action on a case, and evidence-seeking actions may be taken at any point
export type BasisAsked = {
  readonly on:
    | { readonly determination: string }
    | { readonly success: string }
    | { readonly question: string }
    | { readonly document: string };
  readonly as: "rests_on" | "advances";
};

/** Why something it is to rest on is refused; the detail names it. */
export type BasisRefused = DeterminationUnknown | SuccessUnknown | QuestionUnknown | DocumentUnknown;

/** One of Civicsmith's statements that an action is to carry, unchecked: of which determination and which norm of it,
 *  `portion` being `null` for the whole. It has no place for an outcome, nor for words. */
// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
export type StatesAsked = {
  readonly determination: string;
  readonly norm: string;
  readonly portion: string | null;
};

/** The determination names no such norm and portion, for the call; the items name what was given. */
export type StatementUnknown = "statement_unknown";

/** Why a statement is not put on an action; the items name its determination and norm, and a fact gives the
 *  `portion` it was asked of, as given, and none where that was the whole norm. For `no_statement` a fact gives the
 *  `reason`: as `statementOf` of `slice/determinations` has it, asked with `mayStandOutside`, `not_live`, `not_stated`,
 *  `withheld` or `not_publishable`; or `another_project`, where the determination is of another project than the action, or
 *  the action of none, since whoever sees the action reads what it states; or, where the outcome is `not_followed`, as
 *  `curesOutside` has it, `cure_withdrawn` among them; or, asked last, `no_case`, where the outcome is
 *  `not_followed` and no case states the same of the act (`caseStating`), which tells that outcome and so is told to a call
 *  alone that is told it. `not_publishable` alone names in the items,
 *  after these, each document that counts there and may not stand outside, and none where it is something else that can't
 *  be told there, as that a document is still unread; `statementOf` tells it only to a call that may see all that counts;
 *  any other call is told `withheld`, and nothing more. The member sends facts and what is asked for without it, or
 *  somebody who may opens the document; or they prepare the case, which states the rule once its owners put it in, and add
 *  the statement then. */
// canon:jehzrp — An action rests on the record, a breach action on a case, and evidence-seeking actions may be taken at any point
// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
export type StatementRefused = StatementUnknown | NoStatement;

/** What put a breach right, as it is told beside Civicsmith's statement of that breach outside the team: the piece of the
 *  office's own document that shows the act undone, with the day `on` which that document gives of itself, `null` where
 *  that can't be told now; or Civicsmith's statement of the later act that followed the norm, whole. */
// canon:c3fsvd — Cure
export type CureBeside = Extract<CureShown["by"], { readonly undone: unknown }> | { readonly followed: Statement };
/** The cures that go beside such a statement, none where nothing put the breach right; or why it isn't given: the event
 *  behind a cure was withdrawn as recorded by mistake, until somebody brings it back or ends that cure
 *  (`cure_withdrawn`); none of the cures that stand may be told outside, with the documents in the way; or something of
 *  this is withheld from the call. */
// canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
export type CuresOutside =
  | { readonly cures: readonly CureBeside[] }
  | { readonly none: "cure_withdrawn" | "not_publishable" | "withheld"; readonly inTheWay: readonly Id<string>[] };
/** Takes the handle, the call's context and a norm of a determination that reads `not_followed`, and returns that, at
 *  once: for whoever places Civicsmith's statement of it outside the team. Which cures count is the rule of
 *  `slice/success-records` (`curesBeside`): those that the whole project sees. */
// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
export const curesOutside: (
  actions: Actions,
  ctx: CallContext,
  of: Pick<StatementKept, "determination" | "norm" | "portion">,
) => CuresOutside = curesOutsideImpl;
/** Takes the same, and returns whether the call sees a cure of that breach that not all its project sees, or of which nothing tells
 *  any more whether it put the breach right (`apart` of `curesBeside`), where none stands that all see, so that nothing that
 *  goes out says anything of any. It is told to that call alone. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const isCuredApart: (
  actions: Actions,
  ctx: CallContext,
  of: Pick<StatementKept, "determination" | "norm" | "portion">,
) => boolean = isCuredApartImpl;

/** An action that carries a statement that a norm was not followed is addressed to an office. One to an
 *  office stays with an office too where what a statement on it gave is withheld from the member, whatever that was, so
 *  that this never tells them that a norm was not followed: somebody who sees all of it names another addressee. */
// canon:e75rf0 — An action that carries Civicsmith's statement that a rule was not followed is addressed to an office, and one about a person's statutory duty to the office that enforces it
export type BreachNeedsOffice = "breach_needs_office";

// ---- starting one ----

/** What a records request seeks that a flow the record follows is waiting for: the flow, its entity and its stage. An
 *  answer that no such record exists then meets the stage. */
export type SeeksAsked = { readonly progression: string; readonly of: string; readonly stage: string };

/** What an action states when it is started, unchecked: the project it is made in, or `null`; its kind; a name for it;
 *  what it asks, or `null`; its addressee; what it rests on; the statements of Civicsmith's that it carries, which one of
 *  any kind may, and which may be none or left out, since a letter says nothing else of whether a norm was followed;
 *  whether whoever it is addressed to owes the team a
 *  reply, or `null` where the member doesn't say; the action, and the reply, it follows, or `null`; and the step it is
 *  started for, or `null`. Its risk is undetermined and its laws are none until a member states them. */
// canon:mydh7q — Action
// canon:jehzrp — An action rests on the record, a breach action on a case, and evidence-seeking actions may be taken at any point
// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
// canon:vrby7r — Reconsideration is a stage on the request; mediation, an ethics complaint and a court petition are new linked actions
// canon:tbh9sh — A records request a step needs is started as an action, and what comes back is the step's product
export type ActionAsked = {
  readonly project: string | null;
  readonly kind: string;
  readonly name: Wording;
  readonly asks: Wording | null;
  readonly to: AddresseeAsked;
  readonly rests: readonly BasisAsked[];
  readonly states?: readonly StatesAsked[];
  readonly replyOwed: boolean | null;
  readonly follows: { readonly action: string; readonly entry: string | null } | null;
  readonly forStep: string | null;
};

/** Why what an action states is refused. */
export type StatedRefused =
  | KindUnknown
  | EntityUnknown
  | AddresseeRefused
  | BasisRefused
  | StatementRefused
  | BreachNeedsOffice
  | EntryUnknown
  | StepUnknown
  | StepNotStarted
  | TooMany;

/** Takes the handle, the call's context and what an action states, and returns what starting it would come to, before
 *  anything is written: every code it would be refused with, not the first alone, each with what it concerns (rule:
 *  what a refusal tells); its kind, as it is offered for the office it is addressed to, or `null`; how each thing it
 *  rests on stands; each statement it would carry, with the outcome that gives; what everything prepared from it would
 *  disclose; and the actions under way with the same office that
 *  the call may see. It answers at once, and is the one judge of what an action states: `createAction` and `createFor`
 *  go by it, and `beforeStarting` of `slice/action-dates` shows it. */
// canon:jehzrp — An action rests on the record, a breach action on a case, and evidence-seeking actions may be taken at any point
export const judgeStated: (
  actions: Actions,
  ctx: CallContext,
  states: ActionAsked,
) => Outcome<
  {
    readonly refusedFor: readonly WouldRefuse<StatedRefused>[];
    readonly kind: KindOffered | null;
    readonly rests: readonly BasisShown[];
    readonly states: readonly StatementShown[];
    readonly discloses: readonly DisclosureHeld[];
    readonly openWithOffice: readonly ActionId[];
  },
  ActionUnknown | PositionCode | TextMalformed,
  OffendingItems
> = judgeStatedImpl;

/** Takes what an action states and starts it, as `planned`. Seeking evidence is held back by nothing, before any case
 *  exists. It waits for no other member and sends nothing. Rung: reversible. */
// canon:jehzrp — An action rests on the record, a breach action on a case, and evidence-seeking actions may be taken at any point
// canon:v54d2e — Outward acts are classed by what their text does, and asking, seeking evidence and enforcing the team's own request are never held back
// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
// canon:6yerxn — A member takes every act that commits the team
export const createAction: Op<ActionAsked, { readonly action: ActionHeld }, ActRefused | StatedRefused, "authored"> =
  createActionImpl;

// ---- changing what it says ----

/** One thing changed about an action that needs no reason. `asks`, `to`, `copied` (offices sent a copy), `partners`
 *  (organizations acting with the team, by a role in each), `contact` (the member who answers for it, which gives them
 *  nothing), `press` (the terms of a press action: whether on the record, until when it is held back, when it may be
 *  released), `seeks`, for a records request, `stake`, the team's stake in this matter beyond its usual one, `null` for
 *  none; `rests`, the whole of what it rests on, by which one that lost its determination is given another, one of which
 *  it carries a statement staying whether named or not; and `states`, the whole of the statements it carries, each then
 *  giving what it gives now: so one that moved is taken as it is, one whose determination another took the place of is
 *  named by that, and none takes them off. One of whose norm the answers are withheld from the member stays as it stands,
 *  where they name it. It needs no reason, since no member says anything by it. */
// canon:gp7765 — Partners on a joint action are organizations by role
// canon:d730yd — One action is made per office addressed, and a venue's delivery point is held on the venue
// canon:0zcpjb — Press terms are noted on each press action
// canon:63yjks — No member is named spokesperson
// canon:xn8hzq — A team may also declare a stake in one matter, and is asked about it before a higher-stakes action
export type ActionChange =
  | { readonly set: "name"; readonly name: Wording }
  | { readonly set: "asks"; readonly asks: Wording | null }
  | { readonly set: "to"; readonly to: AddresseeAsked }
  | { readonly set: "copied"; readonly copied: readonly string[] }
  | { readonly set: "partners"; readonly partners: readonly { readonly role: string; readonly of: string }[] }
  | { readonly set: "contact"; readonly contact: string | null }
  | {
      readonly set: "press";
      readonly terms: PressTerms | null;
    }
  | { readonly set: "seeks"; readonly seeks: readonly SeeksAsked[] }
  | { readonly set: "stake"; readonly stake: Wording | null }
  | { readonly set: "rests"; readonly rests: readonly BasisAsked[] }
  | { readonly set: "states"; readonly states: readonly StatesAsked[] };

/** The change is not one for this kind of action: press terms on one to no press, or what a records request seeks on
 *  another kind. */
export type NotForThisKind = "not_for_this_kind";

/** The member named as contact is no active member, or whoever is said to have spoken for the team never was one. */
export type ContactUnknown = "contact_unknown";

/** Takes an action, how it read and one change, and makes it, what stood before staying in the history. Rung:
 *  reversible. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
// canon:0zcpjb — Press terms are noted on each press action
export const changeAction: Op<
  { readonly action: string; readonly seen: string; readonly change: ActionChange },
  { readonly action: ActionHeld },
  | ActRefused
  | ActionMoved
  | NotForThisKind
  | ContactUnknown
  | EntityUnknown
  | AddresseeRefused
  | AddresseeFixed
  | BasisRefused
  | StatementRefused
  | BreachNeedsOffice
  | ProgressionUnknown
  | StageUnknown
  | DayMalformed
  | TooMany,
  "authored"
> = changeActionImpl;

/** One thing changed about an action that needs the member's reason. `tier`, the risk they judge it to carry.
 *  `laws`, the whole list of those that govern it, whichever were offered (`KindOffered`), one that names a key the
 *  list hasn't got refused as `action_moved`, since the list isn't as the member read it. `confidential`, whether it is kept
 *  inside the team: it is then in nothing published from then on, and what was published stays. `reply_owed`, whether
 *  whoever it is addressed to owes the team a reply: until a member says that they do, their silence is never recorded
 *  as a refusal to answer; and once said of an action whose last sending nobody answered, it awaits the reply. */
// canon:bdt86h — A kind's tier comes from the profile, an action's is set by a member, the stricter governs, and undetermined is never tier 1
// canon:70tr0q — A records request's due date cites a governing law, and every law that governs the body and the request is named
// canon:4fg23w — Three scopes of confidentiality, each set and removed by a member's act with a reason, never retroactive
// canon:htx6k7 — A confidential act is seen inside the team and never in anything published
// canon:5j4vm2 — An action to a body that owes no reply never records silence as non-response
export type ReasonedChange =
  | { readonly set: "tier"; readonly tier: RiskTier }
  | { readonly set: "laws"; readonly laws: readonly (LawAsked | LawKept)[] }
  | { readonly set: "confidential"; readonly confidential: boolean }
  | { readonly set: "reply_owed"; readonly owed: boolean };

/** A date of the action cites the law, so it can't be taken off the list; the items name the date. While that can't
 *  be told, a law on the list reads as cited, and the items name none. */
// canon:70tr0q — A records request's due date cites a governing law, and every law that governs the body and the request is named
export type LawCited = "law_cited";

/** Takes an action, how it read, one change and why, and makes it, what stood before staying in the history with its
 *  reason. Rung: reasoned. */
// canon:4fg23w — Three scopes of confidentiality, each set and removed by a member's act with a reason, never retroactive
// canon:bdt86h — A kind's tier comes from the profile, an action's is set by a member, the stricter governs, and undetermined is never tier 1
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export const changeWithReason: Op<
  { readonly action: string; readonly seen: string; readonly change: ReasonedChange; readonly reason: Reason },
  { readonly action: ActionHeld },
  ActRefused | ActionMoved | NothingChanged | LevelUnknown | NormUnknown | LawCited | TooMany,
  "authored"
> = changeWithReasonImpl;

// ---- moving it ----

/** Where a member moves an action: to an end, with the resolution and what came of it in their words or `null`, or
 *  abandoned; or on, or back from an end that did not hold. */
// canon:59z3wa — An action's states
export type MoveAsked =
  | { readonly to: "resolved"; readonly as: Resolution; readonly outcome: Wording | null }
  | { readonly to: "active" | "awaiting" | "abandoned" };

/** Takes an action, how it read, where to and why, and moves it. Recording what was sent, or what came back, moves
 *  it between `active` and `awaiting` by itself, so this is for the rest; one that has ended moves by this alone.
 *  Ending it leaves its dates (`slice/action-dates`) as they stand, and none that passes is told of; a member's own
 *  reminder still comes as they asked. Rung: reasoned. */
// canon:dt26kx — A deadline reminder is the member's own request, set when the option is chosen, and fires as asked
// canon:mqv3vn — What the team chose changes only by a member's act
// canon:59z3wa — An action's states
// canon:6yerxn — A member takes every act that commits the team
export const moveAction: Op<
  { readonly action: string; readonly seen: string; readonly move: MoveAsked; readonly reason: Reason },
  { readonly action: ActionHeld },
  ActRefused | ActionMoved | MoveIllegal,
  "authored"
> = moveActionImpl;

// ---- what was sent, what came back ----

/** The stage is given on another kind of action; or, of what the team sends, the law the request goes under has no such
 *  stage. What came back is recorded all the same, and `EntryShown.stageInLaw` says that the law has none. */
// canon:3c0nw4 — An action's kinds, venues, templates, offices, deadlines, holidays and legal stages come from a jurisdiction profile
export type StageRefused = "stage_refused";

/** When what was sent was received or served, unchecked: the moment; which; by what means; on whom, or `null`; and what
 *  shows it, which may be the member's own account. */
// canon:6yqh7m — Receipt is recorded as a fact where the law counts from it
export type ReceiptAsked = {
  readonly at: When;
  readonly how: "received" | "served";
  readonly means: string;
  readonly on: string | null;
  readonly held: HeldAsAsked;
};

/** What a sending states, unchecked: the action; the day or moment it was sent; by what means; what was sent; its
 *  stage, or `null`; the member who spoke or signed for the team, though they have left it since, or `null`; the reply
 *  it answers, or `null`; and when it was received, where the member knows, else `null`. The date the next stage is due
 *  by is stated beside it, to `recordSent` of `slice/action-dates`, by which a member records a sending. */
// canon:30y5b7 — At a meeting a member speaks for the team, held to every rule here, or as themselves in their own notes
export type SentAsked = {
  readonly action: string;
  readonly at: When;
  readonly by: string;
  readonly held: HeldAsAsked;
  readonly stage: SentStage | null;
  readonly spokenBy: string | null;
  readonly answers: string | null;
  readonly receipt: ReceiptAsked | null;
};

/** Why a sending is refused. */
export type LetterRefused = DocumentUnknown | EntryHeld | EntryUnknown | StageRefused | ContactUnknown | DayMalformed;

/** Takes the handle, an open transaction, the context of a member's own act and what a sending states, and records
 *  that a member sent it, with its receipt where they know it (rule: what an act within another package's
 *  transaction does). It moves an action that has not ended to `awaiting` where a member said that a reply is owed;
 *  else the first moves it to `active`. Nothing refuses it for what was sent or to whom: it happened. It is the one
 *  way a sending is recorded: `recordSent` and `recordSentFor` of `slice/action-dates` write by it, with the date of
 *  the next stage in the same commit. */
// canon:1j8n2m — A records request and its reply are one round trip
// canon:edrpre — Who does what in Action: the member, the assistant and the system
export const entryIn: (
  actions: Actions,
  tx: Transaction,
  ctx: CallContext,
  states: SentAsked,
) => Outcome<EntryShown, ActRefused | LetterRefused, OffendingItems> = entryInImpl;

/** No active profile lists that status for the kind of action. */
// canon:3c0nw4 — An action's kinds, venues, templates, offices, deadlines, holidays and legal stages come from a jurisdiction profile
export type StatusUnknown = "status_unknown";

/** The amount is no exact decimal, or the currency no code. */
export type AmountMalformed = "amount_malformed";

/** Whose words a reply is, unchecked: those of whoever the action is addressed to, a press quote of them included;
 *  somebody else's, by their entity; or that it can't be told, with why. */
// canon:jz96b0 — Response
// canon:8ghvb1 — Undetermined is a first-class answer
export type SaidByAsked = "addressee" | { readonly other: string } | { readonly undetermined: Wording };

/** What a member says of something as pressure, unchecked: its kind and a note. */
// canon:nvz8ed — Pressure
export type PressureAsked = { readonly kind: PressureKind; readonly note: Wording };

/** What came back, unchecked: the action it answers; when it came; whose words it is; whether it came to the team or
 *  was found elsewhere, as in the press, a report or a decision; how it is held, which for one found elsewhere is a
 *  document; the entry it answers, or `null` where none is named, when it answers the last sending no later than it
 *  came that counts; its stage; what it decided, or `null`; a fee quoted, or `null`; and whether it is pressure. The
 *  date of the next stage is stated beside it, to `recordReceived` of `slice/action-dates`, by which a member records a
 *  reply. */
// canon:jz96b0 — Response
// canon:j7jxx2 — A response is recorded wherever it is found
export type ReceivedAsked = {
  readonly action: string;
  readonly at: When;
  readonly saidBy: SaidByAsked;
  readonly came: "to_us" | "found_elsewhere";
  readonly held: HeldAsAsked;
  readonly answers: string | null;
  readonly stage: ReceivedStage | null;
  readonly decided: DecidedAsked | null;
  readonly fee: {
    readonly amount: string;
    readonly currency: string;
    readonly basis: string | null;
    readonly revises: string | null;
  } | null;
  readonly pressure: PressureAsked | null;
};

/** Something found elsewhere is held as a document. */
export type DocumentMissing = "document_missing";

/** Why a reply is refused. */
export type ReplyRefused =
  | DocumentUnknown
  | DocumentMissing
  | EntityUnknown
  | EntryHeld
  | EntryUnknown
  | StageRefused
  | StatusUnknown
  | AmountMalformed
  | DayMalformed;

/** Takes the handle, an open transaction, the context of a member's own act and what came back, and records it as
 *  evidence, whoever said it and wherever it was found (rule: what an act within another package's transaction
 *  does). One by whoever the action is addressed to, answering the last sending, moves it from `awaiting` to
 *  `active`; an action that has ended stays so until a member moves it. It changes no option, and moves no finding:
 *  it is told to whoever re-examines (`responsesAfter`), and a member cites it, opens a question of it, or puts it
 *  on a case's docket by `fileToDocket` of `slice/docket`, an act of its own, since of a letter that came more than
 *  one way the member is asked which arrival it was, and recording a reply is never refused for that. It is the one
 *  way a reply is recorded: `recordReceived` of `slice/action-dates` writes by it, and calls `armActions` once its
 *  transaction has committed, so that a reply to an action started for a step is tied to it. */
// canon:j7jxx2 — A response is recorded wherever it is found
// canon:zs5006 — The body's response is evidence, and the team's own act never is
// canon:5x14zt — The case changes only through evidence, and a member's act puts a relevant reply on the docket at once
// canon:mqv3vn — What the team chose changes only by a member's act
export const receivedIn: (
  actions: Actions,
  tx: Transaction,
  ctx: CallContext,
  states: ReceivedAsked,
) => Outcome<EntryShown, ActRefused | ReplyRefused, OffendingItems> = receivedInImpl;

/** Takes the handle, and leaves the alarm armed at what this package's consumer wants. Called, in no transaction, by the
 *  package whose own one has committed that `receivedIn` joined; an op here arms by itself. A reply never armed for is
 *  still found at the next start, at the next firing, or at a request. */
// canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
export const armActions: (actions: Actions) => Promise<void> = armActionsImpl;

/** Takes an action, the day of it, the sending nobody answered and a note or `null`, and records that no reply came.
 *  It is a fact, and no finding that anything was broken, and moves nothing: the action awaits until a member moves
 *  it, or a reply comes after all, and both then stand. Rung: reversible. */
// canon:5j4vm2 — An action to a body that owes no reply never records silence as non-response
// canon:gvzb94 — An action uses five kinds of link, from a closed list
// canon:dsrz04 — A slow or unwelcome reply is not by itself an infraction; a missed date a rule sets may be determined noncompliant
export const recordNoResponse: Op<
  { readonly action: string; readonly on: string; readonly to: string; readonly note: Wording | null },
  { readonly entry: EntryShown },
  ActRefused | EntryUnknown | NoReplyOwed | AnsweredAlready | DayMalformed,
  "authored"
> = recordNoResponseImpl;

/** Takes a sending and its receipt, and records that as a fact, from which the law may count. A later
 *  one stands in place of an earlier. Rung: reversible. */
// canon:6yqh7m — Receipt is recorded as a fact where the law counts from it
// canon:687gyk — "Received" is defined once: the counterparty's receipt of the team's request
export const recordReceipt: Op<
  { readonly entry: string; readonly receipt: ReceiptAsked },
  { readonly entry: EntryShown },
  ActRefused | EntryUnknown | DocumentUnknown | DayMalformed,
  "authored"
> = recordReceiptImpl;

/** Takes an entry recorded by mistake and why, and marks it so. It stays readable, and counts for nothing from then on:
 *  nothing published says it; a date it carries, or one it states for the other side, reads `taken_back`
 *  (`slice/action-dates`); a text recorded as sent by it is unsent again (`slice/filings`); a mark of pressure on it
 *  asks for no litigation hold any more; and a reply is the product of the step it was tied to no longer, once
 *  `action-step-products` has run. What a member opened from it, a question, a project or a docket filing, stays. An
 *  action that has not ended is `planned` again where this was the one thing sent that was left, though a member had
 *  moved it, and may be addressed anew; else it stands as the entries left and its moves put it. Rung: reasoned. */
// canon:59z3wa — An action's states
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
// canon:tbh9sh — A records request a step needs is started as an action, and what comes back is the step's product
export const takeBackEntry: Op<
  { readonly entry: string; readonly reason: Reason },
  { readonly entry: EntryShown },
  ActRefused | EntryUnknown,
  "authored"
> = takeBackEntryImpl;

/** One claim of a request for comment as a reply bears on it, unchecked: a question the action rests on or advances,
 *  how it fares, and a note or `null`. */
// canon:37bgcp — A reply to a request for comment is laid out claim by claim by a member, and nothing rates it
export type ClaimAsked = { readonly claim: string; readonly bearing: Bearing; readonly note: Wording | null };

/** The entry is no reply to a request for comment. */
export type NotAReplyToComment = "not_a_reply_to_comment";

/** A claim is not one of the questions the action rests on or advances. */
// canon:gvzb94 — An action uses five kinds of link, from a closed list
export type ClaimUnknown = "claim_unknown";

/** Takes a reply to a request for comment, how its action read, and each claim as the member finds it, and lays the
 *  reply out so, in place of any layout before. It rates nothing. Rung: reversible. */
// canon:37bgcp — A reply to a request for comment is laid out claim by claim by a member, and nothing rates it
export const layOutReply: Op<
  { readonly entry: string; readonly seen: string; readonly claims: readonly ClaimAsked[] },
  { readonly entry: EntryShown },
  ActRefused | ActionMoved | EntryUnknown | NotAReplyToComment | ClaimUnknown | TooMany,
  "authored"
> = layOutReplyImpl;

/** Takes a reply to a request for comment, and the reply's own words that say it may not be quoted, or `null` that
 *  it may after all, and records that. A request says that its reply may be quoted unless it says otherwise. Rung:
 *  reversible. */
// canon:1qqb0q — A request for comment states that the reply may be quoted unless it says otherwise
export const sayNotQuotable: Op<
  { readonly entry: string; readonly says: string | null },
  { readonly entry: EntryShown },
  ActRefused | EntryUnknown | NotAReplyToComment,
  "authored"
> = sayNotQuotableImpl;

/** What arose from a reply: a project, or a question; or a matter of a plan, which `slice/plans` links. */
// canon:j4zh0b — A response that may itself be an infraction becomes a new suspected matter, linked both ways
export type ArisenAsked = { readonly project: string } | { readonly question: string };

/** Takes a reply and what arose from it, and links the two, read from either end by whoever may see both. A project so
 *  linked is re-examined with this one from then on. Rung: reversible. */
// canon:j4zh0b — A response that may itself be an infraction becomes a new suspected matter, linked both ways
// canon:gvzb94 — An action uses five kinds of link, from a closed list
// canon:dswz3g — Each recorded response sets off a re-examination of every action with the same or a linked project as its focus
export const linkArisen: Op<
  { readonly entry: string; readonly arisen: ArisenAsked },
  { readonly entry: EntryShown },
  ActRefused | EntryUnknown | QuestionUnknown,
  "authored"
> = linkArisenImpl;

/** Takes an action with one entry of it or `null`, the words of a question, and the persons in no public role the
 *  member means to name, and opens it as a question of the same project, or of none, linked to the entry, in one
 *  commit. It is how silence past a date, a reply that may break a norm itself, or a reply that is pressure becomes
 *  something to look into. Of pressure recorded outside any action the same is asked by `askFromPressure` of
 *  `slice/litigation-holds`. Rung: reversible. */
// canon:756rbf — Pressure against the team or its supporters is recorded as evidence wherever it arrives
// canon:j4zh0b — A response that may itself be an infraction becomes a new suspected matter, linked both ways
// canon:4vgeqc — A missed date is shown as a question with its derivation until a determination shows that the norm was not followed
// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
export const askFromAction: Op<
  {
    readonly from: { readonly action: string; readonly entry: string | null };
    readonly asks: Wording;
    readonly acknowledged: readonly string[];
  },
  { readonly question: QuestionId },
  ActRefused | EntryUnknown | PersonUnacknowledged,
  "authored"
> = askFromActionImpl;

/** Takes a reply and the kind of pressure it is with a note, or `null` that it is none after all, and marks it, in
 *  place of any mark before, which stays in the history. What came stays evidence as it was. Pressure recorded
 *  outside any action is marked by `markRecordedPressure` of `slice/litigation-holds`, and a docket's filing by
 *  `markPressure` of `slice/docket`. Rung: reversible. */
// canon:756rbf — Pressure against the team or its supporters is recorded as evidence wherever it arrives
// canon:2ch1t7 — Pressure is evidence
export const markReplyPressure: Op<
  {
    readonly entry: string;
    readonly pressure: PressureAsked | null;
  },
  { readonly marked: PressureShown | null },
  ActRefused | EntryUnknown,
  "authored"
> = markReplyPressureImpl;

// ---- what the team promised ----

/** Takes an action, the kind of a promise and its words, and records it. Rung: reversible. */
// canon:6xgg83 — Promises the team made to people are notes on the action that every participant sees
export const recordPromise: Op<
  { readonly action: string; readonly kind: PromiseKind; readonly says: Wording },
  { readonly promise: PromiseShown },
  ActRefused,
  "authored"
> = recordPromiseImpl;

/** Takes a promise and why it no longer binds, and ends it. Rung: reasoned. */
export const endPromise: Op<
  { readonly promise: string; readonly why: Reason },
  { readonly promise: PromiseShown },
  ActRefused | PromiseUnknown,
  "authored"
> = endPromiseImpl;

// ---- removing what may not be held ----

/** The ground is a lawful demand of a kind no active profile lists. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type DemandKindUnlisted = "demand_kind_unlisted";

/** Empties, for good, every file of one package that carries words those acts wrote, as an approved text does that
 *  prints a stake: on the ground given, as the act of the member whose context it is given,
 *  each file's own litigation hold asked by that package. What is gone already it passes over. A refusal names what
 *  is held. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
export type WordsCopied = (
  ctx: CallContext,
  acts: readonly ActionActId[],
  ground: ExpungeGround,
  reason: string,
) => Promise<Outcome<true, HoldInPlace | HoldUnknown, OffendingItems>>;

/** Takes the handle, a package's name and what empties its copies, and registers it: `slice/filings`', whose
 *  approved files print words of an action. A package that copies such words elsewhere judges, in the transaction
 *  that makes the copy, that they are still held (`actionOf`). */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export const registerWordsCopied: (actions: Actions, name: string, empty: WordsCopied) => Outcome<true, SlotFilled> =
  registerWordsCopiedImpl;

/** Takes the handle, the context of a member's own act of expunging, and words of one action, and has every package
 *  registered empty its copies of them, one after another; or refuses with the first that refuses. It is asked
 *  before anything is removed here, and once more after, for a copy made between the two: so words are never gone
 *  from the action while an approved file still prints them, but where a stop falls between, and the act repeated
 *  then goes on where it was. It is for `slice/action-dates`, whose `expungeFromAction` is the act. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export const copiesEmptied: (
  actions: Actions,
  ctx: CallContext,
  asked: ActionWordsAsked,
) => Promise<Outcome<true, NothingThere | HoldInPlace | HoldUnknown, OffendingItems>> = copiesEmptiedImpl;

/** Takes the handle, an open transaction, the context of a member's own act, words of one action, and what the
 *  litigation hold's check answered of that action, and removes them for good, as `expungeFromAction` of
 *  `slice/action-dates` says, in the commit in which that removes its own; or refuses, having written nothing. What
 *  is gone already is passed over. Rung: terminal. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const expungeActionWords: (
  actions: Actions,
  tx: Transaction,
  ctx: CallContext,
  asked: ActionWordsAsked,
  hold: HoldAnswer,
) => Outcome<true, NothingThere | GroundIncomplete | HoldInPlace | HoldUnknown, OffendingItems> =
  expungeActionWordsImpl;

// ---- for the packages above ----

/** Takes the handle, the open transaction of a package of the meaning scope, which it joins, the context of a
 *  member's own act, what an action states, and the plan and option it is started from, and starts it as
 *  `createAction` does, so that the option and its action land together (rule: what an act within another package's
 *  transaction does). It is for `slice/plans`. */
// canon:99rc80 — How the parts of Action connect
export const createFor: (
  actions: Actions,
  tx: Transaction,
  ctx: CallContext,
  states: ActionAsked,
  from: { readonly plan: Id<string>; readonly option: string },
) => Outcome<ActionId, ActRefused | StatedRefused, OffendingItems> = createForImpl;

/** What `changeIn` makes of an action: any one change a member makes with or without a reason, or how a reply bears
 *  on each claim. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export type ChangeIn =
  | ActionChange
  | ReasonedChange
  | { readonly set: "layout"; readonly entry: string; readonly claims: readonly ClaimAsked[] };

/** Takes the handle, an open transaction, the context of a member's own act, an action, how it read, one change and
 *  the member's reason, or `null` for a change that needs none, and makes it as `changeAction`, `changeWithReason`
 *  or `layOutReply` would (rule: what an act within another package's transaction does), so that a proposal is
 *  marked taken up in the commit that carries it out. It is for `slice/action-dates`. */
// canon:343836 — A write over a stale base is never silently applied
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const changeIn: (
  actions: Actions,
  tx: Transaction,
  ctx: CallContext,
  asked: {
    readonly action: string;
    readonly seen: string;
    readonly change: ChangeIn;
    readonly reason: Reason | null;
  },
) => Outcome<
  ActionHeld,
  | ActRefused
  | ActionMoved
  | NothingChanged
  | NotForThisKind
  | ContactUnknown
  | EntityUnknown
  | AddresseeRefused
  | AddresseeFixed
  | BasisRefused
  | StatementRefused
  | BreachNeedsOffice
  | ProgressionUnknown
  | StageUnknown
  | LevelUnknown
  | NormUnknown
  | LawCited
  | DayMalformed
  | EntryUnknown
  | NotAReplyToComment
  | ClaimUnknown
  | TooMany,
  OffendingItems
> = changeInImpl;

/** Takes the handle, an open transaction, the context of a member's own act, a reply and a matter of a plan, and links
 *  the matter as having arisen from the reply. It is for `slice/plans`. */
// canon:j4zh0b — A response that may itself be an infraction becomes a new suspected matter, linked both ways
export const linkMatter: (
  actions: Actions,
  tx: Transaction,
  ctx: CallContext,
  entry: Id<string>,
  matter: Id<string>,
) => Outcome<true, ActRefused | EntryUnknown, OffendingItems> = linkMatterImpl;

// ---- a slot a higher package fills ----

/** A slot already has what fills it. */
export type SlotFilled = "slot_filled";

/** Answers which dates of an action cite a law of its list, by their ids, a date taken back among them as long as it
 *  is kept; none where none does; or `null` where that can't be told. It is asked in the transaction that takes the
 *  law off, waits for nothing, and is shown to whoever sees the action. */
// canon:70tr0q — A records request's due date cites a governing law, and every law that governs the body and the request is named
export type LawCites = (action: ActionId, law: LawKey) => readonly Id<string>[] | null;

/** Takes the handle and the reader of the package that keeps the dates, and registers it; there is one,
 *  `slice/action-dates`'. Until it is, and while it can't tell, a law on the list reads as cited, and is not taken
 *  off. */
// canon:70tr0q — A records request's due date cites a governing law, and every law that governs the body and the request is named
export const registerLawCites: (actions: Actions, cites: LawCites) => Outcome<true, SlotFilled> = registerLawCitesImpl;

// ---- a reader the root hands on ----

/** Takes the handle, and returns the reader `slice/guides` is started with: the kinds of action a member can start. */
// canon:d8jx0s — The product's own kinds of action are only records request, request for comment and other
export const actionKindReader: (actions: Actions) => ActionKindReader = actionKindReaderImpl;
