// `slice/determinations`: a member's judgment of one government act against the norms that bind the office that did it.
// A determination names the act, the findings it rests on and one or more norms held in the team's record, and states
// for each that the act complied, did not, or is unclear, with questions still open. Here too stand whom a breach
// harmed, by how much, whether by the act and whether it was put right, and what a later act cured. What changed for
// the better, and what a case states of all this, are `slice/success-records`'.
//
// The machine sets what a norm requires beside what was done, and never says the outcome. Nothing here holds a
// significance, severity, priority or score, joins the outcomes of several norms, or adds up computed amounts. What to
// do about a breach is for `slice/action` and `slice/escalation`. No record is edited: a later one takes its place,
// with a reason; the earlier stays readable.
//
// Rule: who sees a record. Each record here names the project it was made in. `gate` of `slice/project-stances` alone
// says who reads that project's thinking, how far a published case opened it, and who may act in it. A cure is of the
// breach's project; to any who doesn't see both its determinations it is as none, on either's page too.
//
// | `gate` answers | Of a record here |
// |---|---|
// | `part` or `sees` | every look; and an act, where the gate lets the member act |
// | `opened` | looks alone; what would tell of a source is withheld (`tellsOfSource`, asked of each act whose words would be shown, by its id, and of each thing named) |
// | a refusal, as for a member invited who has not joined | nothing: it answers as one that does not exist, and no list, total, item or refusal turns on it |
//
// Rule: what is withheld. Whoever sees a record and may not see something it names (`thingsSeen` of
// `slice/project-stances`; of the text of a norm it names, `normDocuments` of `substrate/norms` too; of another
// determination, the rule above) is told by `withheld` that something is, and not what or how many. Where one thing is
// named it reads `null`, a calculation by its id too; one of a list, a row that names it, and a norm of a determination
// are left out whole. Nothing only withheld reads as none, unproven or not established.
//
// Rule: a finding pinned. A determination keeps of each finding it rests on what stood when a member last looked: of an
// accepted one, since when its acceptance held and every move of its publisher's until then (`movesOf` of
// `slice/import`). So what was put back since still counts as moved. Whoever else rests on a finding keeps the same
// (`FindingPin`). What falls by one row falls, though another says it stands.
//
// | Pinned as | It is now | It |
// |---|---|---|
// | held | held | stands |
// | held | void | falls, `check_void`, for good: a new check is another prepared case |
// | held | undetermined, or no such prepared case | falls, `check_unread`, while that is so |
// | held | published | is from then on published, at that edition, by itself, and keeps when it was checked |
// | published | the newest, or a newer one is out | stands; a newer one stirs |
// | published | withdrawn | falls, `edition_withdrawn`, for good |
// | accepted | in force since the same instant, its publisher having moved nothing | stands |
// | accepted | that can't be told, or not since when | falls, `acceptance_unread`, while that is so |
// | accepted | not in force, suspended, expunged, or in force since another instant | falls, `acceptance_ended`, until a member looks |
// | accepted | its publisher withdrew or replaced the edition since, though they took that back or a member kept the acceptance | falls, `source_moved`, until a member looks |
// | published or accepted | a document was deleted from the edition | stands |
//
// Rule: how a determination stands. It is worked out at each read, asks no caller and waits for nothing. A norm falls
// once `determine` would refuse it with the outcome found, and until a member looks, though put back: one that reads as
// it did has fallen where, since the last look, what such a refusal turns on (its force, an event's date, how the office
// is read, what puts it in force for the office unless something that did stood unmoved) was changed more than once.
// What the member found stays beside it, and only a member's act changes that.
//
// | It is | When | Moved on by |
// |---|---|---|
// | `live` | nothing below holds | |
// | `undetermined` | a finding pinned fell, or a norm did (`norm_moved`); with every cause | `reevaluate`, once nothing leaves it so; and by itself, where a check or an acceptance can be read again |
// | `superseded` | another took its place, whatever else holds | nothing |
//
// Rule: the day of the act. A norm is read as it was in force, and as it bound the office, on the day the event gives
// (`dateGiven` of `substrate/time`), in the team's zone. An act dated less exactly is judged at both ends, and
// undetermined where the two differ. For one with no date both are undetermined, and no other day stands in.
//
// Rule: where a breach is read. Determinations that took one another's place are one line. A breach is one norm, and
// one portion of it or the whole, that a determination finds noncompliant; its harm and its cures are read under the
// last of the line that finds so. So with `supersede` they go on, with their ids and what was said of them, to a new
// one that finds the breach too; where it doesn't, they stay with the earlier, can still be acted on there, and go on
// to a third that does.
//
// | Of a breach | Moved by | Comes to |
// |---|---|---|
// | a part of its harm | `reviseConsequence` | replaced, for good; what was said of it stays with it |
// | a cure | `endCure` | ended, for good |
//
// Rule: one spelling. A whole norm and a portion of it are two; a portion is compared by its parsed path; an event is
// as its owner reads it today, since events are merged; an office, the one the record reads in a corrected one's place
// (`officeReadAs` of `substrate/organisations`). An id of another team's finding is never compared with one of ours.
//
// Rule: acts that meet. An act judges first, and in the transaction that writes reads all it rests on again, refusing
// by what it finds. None writes back words expunged meanwhile.
//
// Rule: what a refusal tells. What it concerns stands in its items by its id, and anything else as a fact
// (`RefusalFact` of `kernel/ops`): the `field` at fault, a `size` and its `bound`, a `reason`. What a package beneath
// tells of its refusal is passed on whole. A thing hidden from the caller is refused as one not held, and nothing
// tells of it.

import type { FigureStanding } from "@civicsmith/found-calc";
import type { Jurisdiction } from "@civicsmith/found-civil-time";
import type { PortionPath } from "@civicsmith/found-passages";
import type { Capturing } from "@civicsmith/intake-capture";
import type { AsData } from "@civicsmith/intake-file-safety";
import type { Reviewing } from "@civicsmith/intake-review";
import type { TextKeeping } from "@civicsmith/intake-text";
import type {
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  JoinedReader,
  NotASession,
  PositionCode,
  ProjectReader,
} from "@civicsmith/kernel-authority";
import type { Grade } from "@civicsmith/kernel-dimension";
import type { Branded, Id, IdKind, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { ItemHold, ItemKind } from "@civicsmith/kernel-notice";
import type {
  CallContext,
  DryRunMismatch,
  ForeignCode,
  OffendingItems,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
  StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import type { BundleType, RecordHold } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  Clock,
  ExpungeGround,
  GroundIncomplete,
  HoldInPlace,
  HoldUnknown,
  MeaningScope,
  OwnerReadings,
  OwnerRebuild,
  PackageDeclaration,
  PackageStore,
  Randomness,
} from "@civicsmith/kernel-store";
import type {
  DraftMark,
  OpenProposal,
  OpenProposalsAsked,
  ProposalHeld,
  ProposalSetAside,
  Proposed,
  SettingAside,
  WorkHold,
  WorkKind,
  WorkProposalId,
} from "@civicsmith/kernel-work";
import type { HeldFinding, HeldState } from "@civicsmith/slice-case-preparation";
import type { QuestionOpener } from "@civicsmith/slice-citing";
import type { Contents, ContentUnknown, NotCitableNow, PieceAsked, PieceNamed } from "@civicsmith/slice-content";
import type { SideName, SideShown } from "@civicsmith/slice-contradiction";
import type { ContradictionActs } from "@civicsmith/slice-contradiction-acts";
import type { TeamText } from "@civicsmith/slice-find";
import type { AcceptedWorkFacts, ImportedFindingRef, Importing, NotAccepted } from "@civicsmith/slice-import";
import type { Inquiries, PersonUnacknowledged, QuestionId, QuestionUnknown } from "@civicsmith/slice-inquiry";
import type { DemandKindReader, ProjectStances, WordsGone } from "@civicsmith/slice-project-stances";
import type { EditionRef, EditionUnknown } from "@civicsmith/slice-public-docket";
import type { FindingUnknown, Publication } from "@civicsmith/slice-publication";
import type { QuestionReading } from "@civicsmith/slice-question-reading";
import type { Reevaluating } from "@civicsmith/slice-reevaluation";
import type {
  Analysis,
  CalculationId,
  CalculationStale,
  CalculationUnknown,
  FiguresChosen,
  Value,
} from "@civicsmith/substrate-analysis";
import type { AsJson, Entities, EntityId, EntityUnknown } from "@civicsmith/substrate-entities";
import type { FactStanding, FactUnknown, FactWithdrawn, Money, MoneyFactId } from "@civicsmith/substrate-money";
import type { BindingRead, NormBindings } from "@civicsmith/substrate-norm-binding";
import type {
  InForceAnswer,
  NormId,
  Norms,
  NormUnknown,
  PortionNotInText,
  PortionUnknown,
} from "@civicsmith/substrate-norms";
import type { Organisations } from "@civicsmith/substrate-organisations";
import type { EventId, EventUnknown, Participant, Time } from "@civicsmith/substrate-time";
import * as bundles from "./src/bundles.ts";
import * as comparing from "./src/comparing.ts";
import * as curing from "./src/curing.ts";
import * as declared from "./src/declare.ts";
import * as determining from "./src/determining.ts";
import { expungeFromDeterminations as expungeOp } from "./src/expunging.ts";
import * as feed from "./src/feed.ts";
import * as above from "./src/for-above.ts";
import { DETERMINATIONS_ITEMS as ITEMS } from "./src/items.ts";
import { determinations as listOp } from "./src/listing.ts";
import * as reading from "./src/reading.ts";
import * as built from "./src/rebuild.ts";
import * as recording from "./src/recording.ts";
import { startDeterminations as start } from "./src/start.ts";

// ---- binding ----

/** What determinations declares to the store and to ops: its name, the meaning scope, its tables, its id kinds and its
 *  dependencies. Every record a member made here, with what stood at each look and the comparison it drew on, leaves
 *  with a copy of either kind, marked with its project; comparisons not yet used, what the consumer noted, but that a
 *  norm fell, the feeds' positions and the secret behind `DeterminationSeen` and a `FigurePin` never do. No
 *  table says who gave the team something, so none is a source's. A purge of a project's records clears them with what was done on each. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:p61btm — Action's records live in a team-wide scope, each naming its project, and who sees the project sees them
export const DETERMINATIONS_PACKAGE: PackageDeclaration<MeaningScope> = declared.DETERMINATIONS_PACKAGE;
/** What its rows name, for an export. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const DETERMINATIONS_READINGS: OwnerReadings = built.DETERMINATIONS_READINGS;

/** A determination's id kind: prefix `DETR`, opaque, so that no gap tells of one somebody may not see. */
// canon:dcw5xt — An id carries no count and is never issued again
export const DETERMINATION_ID: IdKind<"DETR"> = declared.DETERMINATION_ID;
/** A determination's id. */
export type DeterminationId = Id<"DETR">;
/** The id kind of one part of what a breach did: prefix `HARM`, opaque. */
// canon:dcw5xt — An id carries no count and is never issued again
export const CONSEQUENCE_ID: IdKind<"HARM"> = declared.CONSEQUENCE_ID;
/** The id of one part of a consequence. */
export type ConsequenceId = Id<"HARM">;

/** The types of its two bundles, each with one state. An action, an escalation or a plan cites one by an edge, so that
 *  whatever moves it reaches them. */
export const DETERMINATIONS_TYPES: readonly BundleType[] = bundles.DETERMINATIONS_TYPES;

/** What of these a search of the team's texts may find (`registerTeamText`): a determination's cause and notes, and
 *  whom a consequence reached in words. A person a document names is found through the document. A note whose
 *  row names what is limited, or kept from any but members (`Row`), is found by nobody. What becomes so later is
 *  taken out at the consumer's next firing, or within a day. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:5besgf — Fields and arms are resolved from registries, and the vocabulary a member can use is published
export const DETERMINATIONS_TEAM_TEXTS: readonly TeamText[] = bundles.DETERMINATIONS_TEAM_TEXTS;

/** Determinations' handle, for the packages that depend on it. */
export type Determinations = Branded<object, "Determinations">;

/** What determinations asks of `slice/case-preparation`, made by the root from its `heldFindings`,
 *  `heldStateOf` and `heldMovedAfter`. `findings` applies the call's sight; `untold` says whether another case
 *  has the finding whose state can't be told; the others apply none. `stands` answers `null` for no such case. */
// canon:zx7qjw — A determination rests on published, held or accepted findings
// canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed, or a norm it names didn't apply
export type HeldCases = {
  readonly findings: (
    ctx: CallContext,
    project: unknown,
    question: unknown,
  ) => { readonly held: readonly HeldFinding[]; readonly untold: boolean };
  readonly stands: (project: Id<string>, preparation: Id<string>) => HeldState | null;
  readonly movedAfter: (
    project: Id<string>,
    after: number | null,
    limit: number,
  ) => {
    readonly moved: readonly { readonly preparation: Id<string>; readonly at: Instant }[];
    readonly next: number | null;
  };
};

/** What determinations is given. `work` is bound with `COMPARISON_WORK`, and `items` with
 *  `DETERMINATIONS_ITEMS`; `demandKinds` reads the kinds of lawful demand the active profiles list; a day is read in
 *  the zone of `jurisdiction`; and `whole` is the scheduler's own call, which sees all, for what is shown to nobody. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type DeterminationsStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly work: WorkHold;
  readonly items: ItemHold;
  readonly opener: QuestionOpener;
  readonly inquiries: Inquiries;
  readonly contradictions: ContradictionActs;
  readonly publication: Publication;
  readonly reevaluating: Reevaluating;
  readonly reading: QuestionReading;
  readonly stances: ProjectStances;
  readonly importing: Importing;
  readonly contents: Contents;
  readonly reviewing: Reviewing;
  readonly text: TextKeeping;
  readonly norms: Norms;
  readonly bindings: NormBindings;
  readonly time: Time;
  readonly entities: Entities;
  readonly organisations: Organisations;
  readonly analysis: Analysis;
  readonly money: Money;
  readonly capturing: Capturing;
  readonly held: HeldCases;
  readonly contribute: ContributeReader;
  readonly joined: JoinedReader;
  readonly owners: ProjectReader;
  readonly demandKinds: DemandKindReader;
  readonly jurisdiction: () => Jurisdiction;
  readonly whole: () => CallContext;
  readonly clock: Clock;
  readonly randomness: Randomness;
};
/** A registration with another package was refused; the detail names the package and carries its code. */
export type RegistrationRefused = "registration_refused";

/** What determinations registers with the scheduler. It reads what moved in the published record, imported cases, each
 *  project's held cases, the norms and whom they bind, the questions (`reevaluationChangedAfter` of
 *  `slice/reevaluation`) and the record's flags, and what stands no longer in a newer copy, once for each pairing. Of
 *  each determination that so came to read undetermined, or came back by itself, it writes a note, the feed's entry and
 *  the To-do together, by how it stands in that transaction, so a look recorded meanwhile wins; a further cause raises
 *  nothing. A batch at a time it also goes through those that stand, for what a lost signal hid, and clears a flag of
 *  which nobody is left to be told.
 *
 *  It takes a bounded batch a firing, the longest waiting first, writes what it found before it moves its positions, and
 *  wants no wake with nothing to read, and asks no AI and no outside host. A read never waits for it, but for a newer
 *  copy. */
// canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed, or a norm it names didn't apply
// canon:89dx9s — The machine's own writes are three mechanical marks that decide nothing
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:rmtktn — The consequences of a change are written before the record of the change
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
// canon:aqe6nw — What a consumer costs a team
export type DeterminationsConsumer = "determination-standing";

/** Takes what determinations is given; registers its types, the edge kind `cures`, the check that only its own acts
 *  write its bundles, the reader of the project each is of, its consumer and its producer of items; provides every op
 *  below; and returns the handle, or refuses. Called once, at startup.
 *
 *  Every op that looks admits a member's session and the assistant. Every authored op admits the session of a member
 *  who holds contribute and has joined the record's project. None admits a caller with no credential. */
// canon:6yerxn — A member takes every act that commits the team
// canon:8cyw13 — The vocabulary of edge kinds is closed
// canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
export const startDeterminations: (
  start: DeterminationsStart,
) => Outcome<
  Determinations,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = start;
/** Takes the handle, and returns what determinations does over its own tables once a team's copy is put back: the feeds
 *  go on past the last position given, and what reads undetermined is noted anew, telling nobody again of what a look
 *  settled. Every record and look is as it was; a comparison not yet used is gone. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const determinationsRebuild: (determinations: Determinations) => OwnerRebuild = built.determinationsRebuild;

/** The most items one page of a read holds. A larger limit is read as this one, and one that is no positive whole
 *  number as 1. */
export const DETERMINATIONS_PAGE_MAX: 200 = declared.DETERMINATIONS_PAGE_MAX;
/** A page of a read: its items, and the opaque position to read the next page after, or `null` when nothing more that
 *  the call may see follows. */
// canon:m3nb22 — A count is a disclosure
export type DeterminationsPage<T> = { readonly items: readonly T[]; readonly next: string | null };
/** The position is not one the read gave. */
export type PositionMalformed = "position_malformed";

// ---- shared by the acts ----

/** The longest texts, in characters: a cause, a statement, a rationale or a reason; a note on a row, whom a consequence
 *  reached, a figure's label or a question. */
export const DETERMINATIONS_TEXT_MAX: { readonly statement: 2000; readonly note: 500 } =
  declared.DETERMINATIONS_TEXT_MAX;
/** The most one record holds: `rows` over all its norms; `questions` for one norm; `evidence` for one statement; and
 *  `parts` of the harm of one determination, those replaced not counted. */
export const DETERMINATIONS_MAX: {
  readonly findings: 50;
  readonly norms: 50;
  readonly rows: 200;
  readonly questions: 20;
  readonly evidence: 50;
  readonly parts: 200;
} = declared.DETERMINATIONS_MAX;
/** One of those bounds is passed (rule: what a refusal tells). */
export type TooMany = "too_many";
/** A text is blank, longer than its bound, or not one a document can carry. It is never cut. */
export type TextMalformed = "text_malformed";
/** A day is not a calendar day, `YYYY-MM-DD`, a period ends before it starts, or something said to have happened lies
 *  ahead. */
export type DayMalformed = "day_malformed";

/** What a member writes, with the mark of the machine's draft it began as, `null` for none. */
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
export type Wording = { readonly words: string; readonly drafted: DraftMark | null };
/** The id of one act on a record here, opaque. Everything a member wrote was written by an act, and is named by it. */
export type DeterminationActId = Branded<string, "DeterminationActId">;
/** Something a member wrote: the act that wrote it; the words, or `null` with why they are gone, expunged, or kept from
 *  a call that a published case alone let in, since they would tell of a source; and the draft's mark. */
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
export type Written = {
  readonly act: DeterminationActId;
  readonly words: string | null;
  readonly gone: Exclude<WordsGone, "withdrawn"> | null;
  readonly drafted: DraftMark | null;
};

type Reasoned = { readonly by: Actor; readonly at: Instant; readonly why: Written };

/** What a statement is shown by, as an op is given it, unchecked: a piece of a document, or a question the team
 *  answered. */
export type EvidenceAsked = { readonly piece: PieceAsked } | { readonly question: string };
/** The same as it is read. */
export type Evidence = { readonly piece: PieceNamed } | { readonly question: QuestionId };
/** Why evidence is not taken: no such piece or question that the call may see, or a piece that
 *  cannot be cited now. */
export type EvidenceRefused = ContentUnknown | NotCitableNow | QuestionUnknown;

/** What a refusal of any act here begins with. */
type ActRefused = ArgumentsMalformed | NotASession | CapabilityMissing | PositionCode | TextMalformed;

// ---- the act judged ----

/** The act a determination judges: the event it is; the office whose duty is judged; and the pieces that show it was
 *  done. An event is recorded first (`substrate/time`), and one the record calls by an older identifier is named by its
 *  event. */
// canon:ca7gvc — The act a determination judges is an event
// canon:c4nwjv — A determination names one act and one or more norms, with an outcome for each norm
// canon:7qve85 — The determination judges the office's duty, and the people who acted are recorded as its actors
export type ActAsked = {
  readonly event: string;
  readonly office: string;
  readonly shownBy: readonly PieceAsked[];
};
/** The act as it is read: with it, the people who decided, signed or carried it out, as its event names them beside the
 *  office. The event is `null` where the call may not see it (rule: what is withheld). `removed` tells what went of when
 *  it happened and who took part, as `Event` of `substrate/time` does: the day it is judged at may be an older one. */
// canon:7qve85 — The determination judges the office's duty, and the people who acted are recorded as its actors
// canon:tnxf4b — The removal of cited material is never silent
export type ActShown = {
  readonly event: EventId | null;
  readonly office: EntityId;
  readonly shownBy: readonly PieceNamed[];
  readonly actors: readonly AsData<Participant>[];
  readonly removed: readonly RemovedNote[];
};
/** What is named as the office is no office: a person, or a body of another kind. */
// canon:7qve85 — The determination judges the office's duty, and the people who acted are recorded as its actors
export type NotAnOffice = "not_an_office";
/** No piece shows the act was done. */
export type ActUnshown = "act_unshown";

// ---- what it rests on ----

/** A finding a determination is to rest on, unchecked: of a case the team published, at an edition; of a case of the
 *  same project that is checked and held; or of another team, as the team accepted it, named as a leg names it. */
// canon:zx7qjw — A determination rests on published, held or accepted findings
export type FindingAsked =
  | { readonly from: "published"; readonly case: string; readonly edition: number; readonly finding: string }
  | { readonly from: "held"; readonly preparation: string; readonly finding: string }
  | { readonly from: "accepted"; readonly imported: string; readonly edition: number; readonly finding: string };
/** Nothing is named that the act rests on. */
export type FindingsMissing = "findings_missing";
/** The edition is withdrawn, or the case has a newer one; the refusal tells which (`reason`: `withdrawn` or
 *  `newer_edition`). A determination is not begun on it. */
export type EditionNotStanding = "edition_not_standing";
/** The caller's project has no such prepared case holding the finding now: its check was never made, or is void. The
 *  checks are run again first. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export type NotHeld = "not_held";
/** A prepared case of the caller's project has the finding, and whether its check still holds can't be told now. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type HeldUntold = "held_untold";
/** Why a finding is not one to rest on. An acceptance that can't be read is `not_accepted`. */
export type FindingRefused = EditionUnknown | FindingUnknown | EditionNotStanding | NotHeld | HeldUntold | NotAccepted;

/** A finding as a determination reads it now. `published`: at the edition pinned, or at the one its held case became,
 *  in which case `checkedAt` says when it was checked first. `held`: checked for publication on that instant and not
 *  yet published, which everything resting on it says. `accepted`: another team's, with what `slice/import` says of
 *  whose it is, their stake, when it was accepted, and what it lacks; it is read as its edition states it, and never as
 *  stronger. */
// canon:zx7qjw — A determination rests on published, held or accepted findings
// canon:pqeqn9 — A determination may rest on findings of a held case, and says so
// canon:t1ys5v — A determination resting on held findings moves to the edition when the case is published
// canon:baeeyv — Accepted findings are read-only, marked as another team's, and never stronger than their edition
// canon:hy2tqr — Everything resting on accepted findings names them, with that team's identity and declared stake
export type RestsOn =
  | {
      readonly from: "published";
      readonly at: EditionRef;
      readonly finding: QuestionId;
      readonly checkedAt: Instant | null;
    }
  | ({ readonly from: "held" } & HeldFinding)
  | {
      readonly from: "accepted";
      readonly finding: ImportedFindingRef;
      readonly work: AsData<AcceptedWorkFacts> | null;
    };
/** The same without what is said of another team's work, which has to be waited for (`acceptedWork` of
 *  `slice/import`). */
export type RestsOnHeld =
  Exclude<RestsOn, { readonly from: "accepted" }> | { readonly from: "accepted"; readonly finding: ImportedFindingRef };
/** A finding with what stood when a member last looked at it (rule: a finding pinned), opaque. */
export type FindingPin = Branded<string, "FindingPin">;

// ---- the outcome for each norm ----

/** What a member finds of an act against one norm. */
// canon:16nmcn — Determination
export type NormOutcome = "compliant" | "noncompliant" | "unclear";

/** What was done, on one row: a piece of a document; or, over many acts, a calculation, which carries what it counted
 *  and out of how many. */
// canon:rq3rct — Measuring conduct against a norm
export type DidAsked = { readonly piece: PieceAsked } | { readonly calculation: string };
/** The same as it is read, with the calculation's result and what it is out of, both `null` where they can't be read
 *  now. */
// canon:rq3rct — Measuring conduct against a norm
export type Did =
  | { readonly piece: PieceNamed }
  | ({ readonly calculation: CalculationId; readonly value: Value | null; readonly outOf: Value | null } & Behind);
/** What stands behind a calculation's result: what was `chosen` of its figures, by its own terms; `standings`, each
 *  standing that one of them has; and `stale`, whether an input changed since. Each is `null` where it can't be read;
 *  the first two for a workbook; and `standings` where the calculation doesn't tell its figures. */
// canon:h8fhyy — Resolution, way of combining and standing are chosen for each calculation, and show with its result
// canon:r2pxqg — When an input changes, the calculation is marked stale and those registered are told once; nothing recomputes by itself
export type Behind = {
  readonly chosen: FiguresChosen | null;
  readonly standings: readonly FigureStanding[] | null;
  readonly stale: boolean | null;
};
/** One row of a comparison, unchecked: `requires` is a piece of the norm's text, where that is held; `did` is `null`
 *  where the record doesn't show what was done; and `reading` is how the two sit. */
// canon:rq3rct — Measuring conduct against a norm
// canon:bjt473 — A comparison prepared before a determination carries rows and never an outcome
export type RowAsked = {
  readonly requires: PieceAsked;
  readonly did: DidAsked | null;
  readonly reading: "aligns" | "diverges" | "open";
  readonly note: Wording | null;
};
/** One row as it is read. Where the norm does not bind the office, one that diverges reads `below_benchmark`, and never
 *  as a breach. A note is `null`, and said to be withheld, for a caller that is no member where the row names a
 *  document that holds a text kept from it (`keptFrom` of `intake/text`). `removed` tells what went of its calculation,
 *  as `calculationRemoved` of `substrate/analysis` does; no mark of a determination turns on it. */
// canon:rq3rct — Measuring conduct against a norm
export type Row = {
  readonly requires: PieceNamed;
  readonly did: Did | null;
  readonly reading: RowAsked["reading"] | "below_benchmark";
  readonly note: Written | null;
  readonly removed: readonly RemovedNote[];
};
/** A row's calculation says nothing of what it is out of, so it is no measure of conduct. */
// canon:rq3rct — Measuring conduct against a norm
export type DenominatorMissing = "denominator_missing";

/** A question an unclear outcome leaves open: one that is held, which must be open, or new words, which the act asks as
 *  a question of the determination's project in the same commit; `acknowledged` names the persons in no public role
 *  that the member means to name. */
// canon:yh2xs7 — An unclear determination names its open questions and sends each back to an inquiry
// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
export type OpenAsked =
  { readonly question: string } | { readonly ask: Wording; readonly acknowledged: readonly string[] };
/** The norm's outcome is unclear and names no question. */
// canon:yh2xs7 — An unclear determination names its open questions and sends each back to an inquiry
export type QuestionsMissing = "questions_missing";
/** The question named is answered, set aside or divided. It is reopened first, or another is asked. */
// canon:yh2xs7 — An unclear determination names its open questions and sends each back to an inquiry
export type QuestionNotOpen = "question_not_open";

/** One norm and what the member finds of the act against it, unchecked: `portion` is `null` for the whole norm, and
 *  `questions` are for an unclear outcome and for no other. */
// canon:c4nwjv — A determination names one act and one or more norms, with an outcome for each norm
// canon:yh2xs7 — An unclear determination names its open questions and sends each back to an inquiry
export type NormAsked = {
  readonly norm: string;
  readonly portion: string | null;
  readonly outcome: NormOutcome;
  readonly rows: readonly RowAsked[];
  readonly questions: readonly OpenAsked[];
};
/** No norm is named, or the same norm and portion twice. */
export type NormsMalformed = "norms_malformed";
/** The norm was not in force on the act's date, or another overrode the portion then. */
// canon:k1g17w — A determination reads each norm it names as in force at the date of the act
export type NormNotInForce = "norm_not_in_force";
/** The norm does not bind the office, so nothing is noncompliant with it: it is a benchmark. */
// canon:fn3v54 — A determination of noncompliance is refused against a benchmark, and against a norm whose binding is undetermined
export type NormNotBinding = "norm_not_binding";
/** Whether the norm binds the office can't be told, so nothing is noncompliant with it until a member settles that
 *  among the norms. */
// canon:fn3v54 — A determination of noncompliance is refused against a benchmark, and against a norm whose binding is undetermined
export type NormBindingUndetermined = "norm_binding_undetermined";
/** Why a norm is refused. */
export type NormRefused =
  NormUnknown | PortionUnknown | NormsMalformed | NormNotInForce | NormNotBinding | NormBindingUndetermined;

/** One norm of a determination as it is read. `outcome` is how it reads now: the member's, or `undetermined` while the
 *  determination is (`Standing`), when `determined` still says what the member found. `inForce` and `binds` are the
 *  norm's own answers for the act's date, read anew (rule: the day of the act), an undetermined one with its reason;
 *  each is `null` where what it turns on is withheld. `disagrees` says that the rows the call sees point the other way
 *  from the outcome, and corrects nothing. `changed` tells whoever may see the change that something about whether the
 *  norm applies was changed since the last look, though undone, or moving no answer; never what. `removed` of either
 *  answer names each letter from which something read that bore on it was removed, on any day the act may have been: the
 *  answer is what is left. It is that call's, and no mark or stamp of a determination turns on it. */
// canon:k1g17w — A determination reads each norm it names as in force at the date of the act
// canon:c4nwjv — A determination names one act and one or more norms, with an outcome for each norm
// canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed, or a norm it names didn't apply
// canon:fgqh1e — A norm that changed since a member last looked is marked beside it, though the determination still holds
// canon:tnxf4b — The removal of cited material is never silent
export type NormShown = {
  readonly norm: NormId;
  readonly portion: PortionPath | null;
  readonly outcome: NormOutcome | "undetermined";
  readonly determined: NormOutcome;
  readonly inForce: AsJson<InForceAnswer> | null;
  readonly binds: AsJson<BindingRead> | null;
  readonly rows: readonly Row[];
  readonly disagrees: boolean;
  readonly questions: readonly QuestionId[];
  readonly changed: boolean;
};

/** Why the act fell short of the norm, as a member states it, with what shows it. A determination with none says that
 *  the cause is not established. It is no recommendation: what should be done is an action. */
// canon:nh6ewp — The published form of an obligation-against-act finding
export type CauseAsked = { readonly says: Wording; readonly shownBy: readonly EvidenceAsked[] };
/** A cause is stated and nothing shows it. */
// canon:nh6ewp — The published form of an obligation-against-act finding
export type CauseUnshown = "cause_unshown";
/** A cause is stated, and no norm is found noncompliant: nothing fell short for it to explain. No case could state one
 *  (`slice/case-judging`). */
// canon:nh6ewp — The published form of an obligation-against-act finding
export type CauseOfNoBreach = "cause_of_no_breach";
/** A norm has no row; or its outcome is not unclear, and no row says what was done. No case could state such a
 *  determination (`slice/case-judging`). */
// canon:nh6ewp — The published form of an obligation-against-act finding
// canon:rq3rct — Measuring conduct against a norm
export type RowsMissing = "rows_missing";

// ---- determining ----

/** What a determination states, unchecked. `comparison` is the one the member drew on, `null` for none. */
// canon:c4nwjv — A determination names one act and one or more norms, with an outcome for each norm
// canon:zx7qjw — A determination rests on published, held or accepted findings
// canon:rkdgqw — A determination is made only against a norm held in the team's own record
export type DeterminationAsked = {
  readonly project: string;
  readonly act: ActAsked;
  readonly findings: readonly FindingAsked[];
  readonly norms: readonly NormAsked[];
  readonly cause: CauseAsked | null;
  readonly comparison: string | null;
};
/** Why what a determination states is refused, for the first thing found, in the order a determination states it. */
export type DeterminationRefused =
  | EventUnknown
  | EntityUnknown
  | NotAnOffice
  | ActUnshown
  | FindingsMissing
  | FindingRefused
  | NormRefused
  | EvidenceRefused
  | PortionNotInText
  | CalculationUnknown
  | CalculationStale
  | DenominatorMissing
  | RowsMissing
  | QuestionsMissing
  | QuestionNotOpen
  | PersonUnacknowledged
  | CauseUnshown
  | CauseOfNoBreach
  | ComparisonUnknown
  | TooMany;

/** Takes what a determination states and records it as the member's. Any outcome asks for the same things and is kept
 *  with the same care. The questions an unclear outcome asks anew are opened in the same commit, or nothing is written.
 *  The same finding named twice is one. A finding that falls as this is written refuses it, or leaves it undetermined
 *  at once. It waits for no other member. Rung: reasoned. */
// canon:c4nwjv — A determination names one act and one or more norms, with an outcome for each norm
// canon:h7kqz5 — A determination is always made by a member of the team itself
// canon:7kx8wp — A compliant determination is recorded with the same care as a noncompliant one, and may start a plan
// canon:yh2xs7 — An unclear determination names its open questions and sends each back to an inquiry
// canon:fn3v54 — A determination of noncompliance is refused against a benchmark, and against a norm whose binding is undetermined
// canon:6yerxn — A member takes every act that commits the team
export const determine: Op<
  DeterminationAsked,
  { readonly determination: DeterminationId },
  ActRefused | DeterminationRefused,
  "authored"
> = determining.determine;

/** No determination has the id, or the call may not see it; the two answer alike. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type DeterminationUnknown = "determination_unknown";
/** Another determination has taken this one's place, and for an act on a breach finds that breach itself (rule: where a
 *  breach is read); the refusal names the newest. */
export type DeterminationSuperseded = "determination_superseded";
/** Takes a determination, what a new one of the same act in the same project states, and why, and records the new one
 *  in its place, whatever the earlier reads. The earlier one stays readable, and what rests on it learns of it from
 *  `determinationsChangedAfter`. The comparison the earlier drew on may be named again.
 *
 *  What becomes of the harm and the cures of a breach is in the rule: where a breach is read. Rung: reasoned. */
// canon:cyhzyr — Matter
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export const supersede: Op<
  { readonly determination: string; readonly by: Omit<DeterminationAsked, "project">; readonly reason: Wording },
  { readonly determination: DeterminationId },
  ActRefused | DeterminationUnknown | DeterminationSuperseded | ActDiffers | DeterminationRefused,
  "authored"
> = determining.supersede;
/** The new determination judges another event or another office. It is made on its own. */
export type ActDiffers = "act_differs";

/** How a determination read when a member looked at it, opaque; given back with an act that judges it again. What was
 *  recorded of its harm or its cures moves it never; a flag on it or on that harm does, a figure of either that moved,
 *  and what the call may not see, of which nothing is said. */
// canon:343836 — A write over a stale base is never silently applied
export type DeterminationSeen = Branded<string, "DeterminationSeen">;
/** Something it rests on changed since the member read it. Nothing is written: they read it again. */
// canon:343836 — A write over a stale base is never silently applied
export type DeterminationMoved = "determination_moved";
/** Takes a determination that something moved under, how it read, the findings it is to rest on from now or `null` for
 *  the same as they stand, and why, and records that the member looked again and that every outcome stands. Each
 *  finding, norm and figure is pinned anew, those of the harm read under it too. It settles what this member was told had
 *  stirred, and nothing else: whatever moved that they weren't told of stays told to others, by another in its place too,
 *  and the record's flags on it and on that harm go once none is left. To change an outcome, supersede.
 *
 *  A finding kept is refused only for what leaves a determination undetermined, so a newer edition refuses none; one
 *  newly named, as in `determine`. So is a norm that `determine` would refuse now, when a member supersedes it; one put
 *  back is not. Rung: reasoned. */
// canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
// canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed, or a norm it names didn't apply
// canon:pqeqn9 — A determination may rest on findings of a held case, and says so
export const reevaluate: Op<
  {
    readonly determination: string;
    readonly seen: string;
    readonly findings: readonly FindingAsked[] | null;
    readonly reason: Wording;
  },
  { readonly determination: DeterminationShown },
  | ActRefused
  | DeterminationUnknown
  | DeterminationSuperseded
  | DeterminationMoved
  | FindingsMissing
  | FindingRefused
  | NormRefused
  | TooMany,
  "authored"
> = determining.reevaluate;

// ---- how it stands, and reading it ----

/** Something that leaves a determination undetermined: why a finding fell, as the table there says (rule: a finding
 *  pinned); or `norm_moved`, that a norm did (rule: how a determination stands). */
// canon:pqeqn9 — A determination may rest on findings of a held case, and says so
// canon:k1g17w — A determination reads each norm it names as in force at the date of the act
// canon:fn3v54 — A determination of noncompliance is refused against a benchmark, and against a norm whose binding is undetermined
export type Unsettled =
  | "check_void"
  | "check_unread"
  | "source_moved"
  | "acceptance_ended"
  | "acceptance_unread"
  | "edition_withdrawn"
  | "norm_moved";
/** Something that moved under a determination since a member last looked, and changes no outcome: a finding was
 *  reopened, or a cause to look at it again stands (`causesOn` of `slice/reevaluation`, as the call reads it), but for
 *  those known as it was first named here; a newer edition of its case was published; something about whether a norm
 *  applies was changed (`NormShown.changed`); the event was placed at another date, or a participant of it corrected; a
 *  piece stands no longer in the newest copy that the call sees, by one that came since; a figure of it, or of its
 *  harm, moved (`figureNow`); or something else that either cites was flagged. Each is told only where the call may
 *  hear of it, until somebody looks who was told; of another nothing is said. */
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
export type Stirred =
  | "finding_reopened"
  | "newer_edition"
  | "norm_reads_otherwise"
  | "event_moved"
  | "piece_moved"
  | "figure_moved"
  | "flagged";
/** How a determination stands (rule: how a determination stands): `live`; `undetermined`, with every cause, but for one
 *  about a thing the call may not see; or `superseded`, by which. */
// canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed, or a norm it names didn't apply
// canon:8ghvb1 — Undetermined is a first-class answer
export type Standing =
  | { readonly is: "live" }
  | { readonly is: "undetermined"; readonly because: readonly Unsettled[] }
  | { readonly is: "superseded"; readonly by: DeterminationId };

/** A determination as it is listed: each norm with its outcome as it reads now, never joined into one; how it stands;
 *  what stirred since the last look at it; and whether any part is withheld from the call, which no move changes. */
export type DeterminationListed = {
  readonly determination: DeterminationId;
  readonly project: Id<string>;
  readonly act: { readonly event: EventId | null; readonly office: EntityId };
  readonly norms: readonly Pick<NormShown, "norm" | "portion" | "outcome" | "determined">[];
  readonly standing: Standing;
  readonly stirred: readonly Stirred[];
  readonly withheld: boolean;
  readonly by: Actor;
  readonly at: Instant;
};
/** A determination as it is held: `cause` is `null` where none is established; `machine` says whether the machine
 *  prepared the comparison it drew on; `supersedes` is the one it took the place of; and `lookedAgain` each time a
 *  member looked again, the oldest first. */
// canon:cyhzyr — Matter
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export type DeterminationHeld = Omit<DeterminationListed, "act" | "norms" | "stirred"> & {
  readonly act: ActShown;
  readonly rests: readonly RestsOnHeld[];
  readonly norms: readonly NormShown[];
  readonly cause: { readonly says: Written; readonly shownBy: readonly Evidence[] } | null;
  readonly comparison: { readonly proposal: WorkProposalId; readonly machine: boolean } | null;
  readonly supersedes: { readonly determination: DeterminationId; readonly why: Written } | null;
  readonly lookedAgain: readonly Reasoned[];
  readonly curedBy: readonly CureShown[];
  readonly cures: readonly CureShown[];
};
/** A determination as its page reads it: as it is held, with what is said of another team's work it rests on, what
 *  stirred since the last look at it, and how it read. */
// canon:cyhzyr — Matter
// canon:hy2tqr — Everything resting on accepted findings names them, with that team's identity and declared stake
export type DeterminationShown = Omit<DeterminationHeld, "rests"> & {
  readonly rests: readonly RestsOn[];
  readonly stirred: readonly Stirred[];
  readonly seen: DeterminationSeen;
};
/** Takes a determination and answers it whole, as far as the call may see. */
// canon:cyhzyr — Matter
export const readDetermination: Op<
  { readonly determination: string },
  { readonly determination: DeterminationShown },
  ArgumentsMalformed | DeterminationUnknown,
  "look"
> = reading.readDetermination;
/** Takes what to list by, each `null` for any (an outcome as the member found it, though it reads undetermined now);
 *  whether superseded ones are listed too; a position (or `null`) and a limit; and answers the determinations the call
 *  may see, newest first. Compliant ones are listed like any other. To list by something the call may not see answers
 *  none, as by an id that names nothing. What moved under each finding of ours is worked out at every read, in one
 *  reading for a page (`causesOnEach`), which costs as much as the legs of those findings are many. So a page ends
 *  before its limit where one more would have it rest on over 200 that the call sees. */
// canon:7kx8wp — A compliant determination is recorded with the same care as a noncompliant one, and may start a plan
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:m3nb22 — A count is a disclosure
export const determinations: Op<
  {
    readonly project: string | null;
    readonly event: string | null;
    readonly office: string | null;
    readonly norm: string | null;
    readonly finding: string | null;
    readonly outcome: NormOutcome | null;
    readonly superseded: boolean;
    readonly after: string | null;
    readonly limit: number;
  },
  DeterminationsPage<DeterminationListed>,
  ArgumentsMalformed | PositionMalformed,
  "look"
> = listOp;

// ---- the comparison prepared before it ----

/** A comparison of an act with norms, as whoever does the work sends it. It has no place for an outcome. */
// canon:bjt473 — A comparison prepared before a determination carries rows and never an outcome
// canon:dwfzth — A machine comparison of an act against a norm never yields a breach, a verdict or a determination
// canon:n6hchy — Reaching a determination: a machine comparison, a member's outcome per norm
export type ComparisonProposal = {
  readonly project: string;
  readonly event: string;
  readonly office: string;
  readonly norms: readonly Pick<NormAsked, "norm" | "portion" | "rows">[];
  readonly unanswered: readonly string[];
};
/** The same as it is read, each row as a determination's (`Row`); `withheld` where a note is; and `removed`: of each norm,
 *  what went of whether it was in force and binds the office, by which its rows read (`NormShown`); and of the whole, what
 *  went of the act's event, as `ActShown` tells it. */
// canon:tnxf4b — The removal of cited material is never silent
export type ComparisonShown = Omit<ComparisonProposal, "norms"> & {
  readonly norms: readonly (Pick<NormAsked, "norm" | "portion"> & {
    readonly rows: readonly (Omit<RowAsked, "reading"> & Pick<Row, "reading">)[];
    readonly removed: readonly RemovedNote[];
  })[];
  readonly withheld: boolean;
  readonly removed: readonly RemovedNote[];
};
/** What a comparison is asked for. */
type ComparisonAsked = {
  readonly project: string;
  readonly event: string;
  readonly office: string;
  readonly norms: readonly Pick<NormAsked, "norm" | "portion">[];
};
/** The kind of work by which a member has an act set beside norms. Drawing on one vouches for nothing: the outcomes are
 *  the member's own. */
// canon:n6hchy — Reaching a determination: a machine comparison, a member's outcome per norm
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export const COMPARISON_WORK: WorkKind<ComparisonAsked, ComparisonProposal> = comparing.COMPARISON_WORK;
/** Why the act or a norm a comparison is of is refused. */
type ComparedRefused = EventUnknown | EntityUnknown | NotAnOffice | NormUnknown | PortionUnknown | TooMany;
/** Takes a project the member has joined, an act and the norms, and asks for a comparison: the request goes to the
 *  member, who may do it or hand it to the assistant by starting a run. Rung: reversible. */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export const askForComparison: Op<
  ComparisonAsked,
  { readonly request: string },
  ActRefused | ComparedRefused | ForeignCode,
  "authored"
> = comparing.askForComparison;
/** Takes a comparison and holds it apart, labeled the machine's where the assistant sent it. It is no determination,
 *  and a row against a norm that does not bind reads `below_benchmark` here as everywhere. Admitted to a member's
 *  session and to the assistant. */
// canon:bjt473 — A comparison prepared before a determination carries rows and never an outcome
// canon:dwfzth — A machine comparison of an act against a norm never yields a breach, a verdict or a determination
// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export const proposeComparison: Op<
  Proposed<ComparisonProposal>,
  ProposalHeld,
  | ArgumentsMalformed
  | PositionCode
  | ComparedRefused
  | EvidenceRefused
  | PortionNotInText
  | CalculationUnknown
  | CalculationStale
  | DenominatorMissing
  | TextMalformed,
  "propose"
> = comparing.proposeComparison;
/** Answers the comparisons no member has drawn on or set aside that name nothing the call may not see. */
// canon:3c03sk — Proposal
export const openComparisons: Op<
  OpenProposalsAsked,
  readonly OpenProposal<ComparisonShown>[],
  ArgumentsMalformed,
  "look"
> = comparing.openComparisons;
/** The comparison is not held, was set aside or drawn on already, is of another project, event or office than the
 *  determination, or names something the call may not see; all alike. */
export type ComparisonUnknown = "comparison_unknown";
/** Takes a comparison and why, or `null`, and sets it aside for good. A determination takes one up by naming it, and
 *  the record keeps which. Rung: terminal. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const setComparisonAside: Op<
  SettingAside,
  ProposalSetAside,
  ArgumentsMalformed | NotASession | CapabilityMissing | PositionCode | ComparisonUnknown,
  "authored"
> = comparing.setComparisonAside;
/** The question was not opened from a conflict in the record that the call may see both sides of. */
export type NotAContradiction = "not_a_contradiction";
/** Takes a question opened from a conflict, and which of its two sides the member says states the standard, and answers
 *  the two as a determination may start from them: what is required and what was done, each in the record's words with
 *  its source and date. The side is the member's to name. It answers no cause and no outcome. */
// canon:537qee — Obligation against act is routed to the determination
// canon:nh6ewp — The published form of an obligation-against-act finding
export const comparisonFrom: Op<
  { readonly question: string; readonly standard: SideName },
  { readonly requires: SideShown; readonly did: SideShown },
  ArgumentsMalformed | NotAContradiction,
  "look"
> = comparing.comparisonFrom;

// ---- what a breach did ----

/** Whom or what a consequence reached: a class of people, a fund, a program or a service, in words, with the entity it
 *  is where the record holds one; a body; or a person, by the piece of a document that names them. */
// canon:34yx72 — A consequence states who or what was affected, the measure and the period
type AffectedOf<Words, Entity, Person> =
  | { readonly is: "class" | "fund" | "program" | "service"; readonly says: Words; readonly entity: Entity | null }
  | { readonly is: "body"; readonly entity: Entity }
  | ({ readonly is: "person"; readonly entity: Entity } & Person);
/** Whom or what a consequence reached (`AffectedOf`), unchecked. */
// canon:1rd2xv — A harmed party may be a person, the record names a harmed person a document names, and a source or whistleblower stays protected
export type AffectedAsked = AffectedOf<Wording, string, { readonly namedIn: PieceAsked }>;
/** The same as it is read. A person is shown to members as the record holds them; whether anything published may name
 *  one is judged where it is published. Whom it names is `null` where the call may not see that, or, of a person, with
 *  `gone` saying why, once they were expunged. */
// canon:yvg4gd — Published text names a harmed person only with consent or where naming people is allowed, and a whistleblower source stays protected
export type Affected = AffectedOf<
  Written,
  EntityId | null,
  { readonly namedIn: PieceNamed | null; readonly gone: Written["gone"] }
>;
/** The piece given does not name that person: no reference read within its place, as the document reads now, resolves
 *  to them undisputed. */
// canon:1rd2xv — A harmed party may be a person, the record names a harmed person a document names, and a source or whistleblower stays protected
export type PersonNotNamed = "person_not_named";

/** What a consequence is measured in, unchecked, with its unit: money, in a currency by its three-letter code; time, in
 *  a unit of it; people; or benefits, services or anything else counted, with what one of them is, in words. */
// canon:34yx72 — A consequence states who or what was affected, the measure and the period
export type MeasureAsked =
  | { readonly in: "money"; readonly currency: string }
  | { readonly in: "time"; readonly unit: "hours" | "days" | "business days" | "months" | "years" }
  | { readonly in: "people" }
  | { readonly in: "benefits" | "services" | "count"; readonly each: Wording };
/** The same as it is read. */
export type Measure =
  | Exclude<MeasureAsked, { readonly each: Wording }>
  | { readonly in: "benefits" | "services" | "count"; readonly each: Written };
/** Where a figure is computed from: a calculation the record holds; or one fact about money, taken as the state of its
 *  figure that the member names. No figure is computed here. */
// canon:5f7ksw — A consequence is computed from the record where it holds the figures, and otherwise assessed by a member
export type FigureFrom = { readonly calculation: string } | { readonly fact: string };
/** A figure computed from the record, read anew each time: where from, its value and its grade, all `null` where the
 *  call may not see what it comes from, and the last two where that can no longer be read or was withdrawn. A
 *  calculation that nobody accepted may be one, and its grade says what it earns.
 *
 *  Of a fact, `standing` is how settled its source says that its figure is, with `why` where that is undetermined; and
 *  `otherStates`, whether another state of the figure is `held`; or one is `withheld`, since it would tell of a source;
 *  or `none_said`, no member having said so of a fact that the call sees. That isn't that there is none: the fact's page
 *  names those that may be.
 *
 *  `removed` tells what went of a fact's standing, or of what says which other facts are states of its figure, as
 *  `MoneyFact` and `StatesHeld` of `substrate/money` do, or of a calculation, as in a row (`Row`): the figure may have
 *  moved by that. No pin holds it. */
// canon:5f7ksw — A consequence is computed from the record where it holds the figures, and otherwise assessed by a member
// canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
// canon:tnxf4b — The removal of cited material is never silent
export type FigureRead = {
  readonly from:
    | ({ readonly calculation: CalculationId } & Behind)
    | {
        readonly fact: MoneyFactId;
        readonly standing: FigureStanding;
        readonly why: Extract<FactStanding, { readonly why: string }>["why"] | null;
        readonly otherStates: "held" | "withheld" | "none_said";
      }
    | null;
  readonly value: Value | null;
  readonly grade: Grade | null;
  readonly removed: readonly RemovedNote[];
};
/** How much: computed from the record; assessed by the member, as exact decimals from least to most, which are equal for
 *  a single figure, with how they came to it and what it rests on, which may be nothing and is then said so; or
 *  undetermined, with why. */
// canon:5f7ksw — A consequence is computed from the record where it holds the figures, and otherwise assessed by a member
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
type ExtentOf<Computed, Words, Rests> =
  | ({ readonly state: "computed" } & Computed)
  | {
      readonly state: "assessed";
      readonly least: string;
      readonly most: string;
      readonly how: Words;
      readonly restsOn: readonly Rests[];
    }
  | { readonly state: "undetermined"; readonly why: Words };
/** How much (`ExtentOf`), unchecked. */
export type ExtentAsked = ExtentOf<{ readonly from: FigureFrom }, Wording, EvidenceAsked>;
/** The same as it is read. */
export type Extent = ExtentOf<FigureRead, Written, Evidence>;
/** An assessed amount is no exact decimal, the most is under the least, or a currency is no three-letter code. */
export type AmountMalformed = "amount_malformed";
/** The figure to compute from states another unit or currency than the part's; or, for money or time, states none. */
export type UnitDiffers = "unit_differs";

/** One part of what a breach did, unchecked: `norm` and `portion` name the breach as the determination does; an end of
 *  `period` is a day, or `null` where it isn't known; and `followsBy` is the question by which the harm came of the
 *  act, or `null` for none. Naming one is the member's statement that the answer they name, by its version, says so;
 *  `null` is for a question with no answer yet, which proves nothing until the part is revised. */
// canon:jv5536 — Consequence
// canon:34yx72 — A consequence states who or what was affected, the measure and the period
// canon:gaggfp — That the harm follows from the act is a finding of its own, never inferred from sequence
export type ConsequenceAsked = {
  readonly norm: string;
  readonly portion: string | null;
  readonly affected: AffectedAsked;
  readonly measure: MeasureAsked;
  readonly extent: ExtentAsked;
  readonly period: { readonly from: string | null; readonly to: string | null };
  readonly followsBy: { readonly question: string; readonly answer: string | null } | null;
};
/** The determination does not find the act noncompliant with that norm. A consequence belongs to a breach alone. */
// canon:b7ns0f — Consequences belong to breaches only, and a success record is never a consequence
export type NotABreach = "not_a_breach";
/** The determination reads undetermined. A member looks at it again first. */
// canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed, or a norm it names didn't apply
export type DeterminationUnsettled = "determination_unsettled";
/** Why a figure can't be named: a calculation not held, or too old to be read back, which is made again first; or a fact
 *  not held, or withdrawn. */
export type FigureRefused = CalculationUnknown | CalculationStale | FactUnknown | FactWithdrawn;
/** What a refusal of an act on a breach begins with. */
type BreachRefused = ActRefused | DeterminationUnknown | DeterminationSuperseded | DeterminationUnsettled;
/** Why what a consequence states is refused. */
export type ConsequenceRefused =
  | NotABreach
  | EntityUnknown
  | PersonNotNamed
  | EvidenceRefused
  | FigureRefused
  | AmountMalformed
  | UnitDiffers
  | DayMalformed
  | TooMany;
/** Takes a determination and one part of what the breach did, and records it. Unless a question says that the harm came
 *  of the act, it lands with its cause unproven, which it says. Rung: reversible. */
// canon:gaggfp — That the harm follows from the act is a finding of its own, never inferred from sequence
// canon:6yerxn — A member takes every act that commits the team
export const recordConsequence: Op<
  { readonly determination: string; readonly states: ConsequenceAsked },
  { readonly consequence: ConsequenceShown },
  BreachRefused | ConsequenceRefused,
  "authored"
> = recording.recordConsequence;
/** No such part is held that the call may see. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type ConsequenceUnknown = "consequence_unknown";
/** A later one has taken its place already. */
export type AlreadyRevised = "already_revised";
/** Takes a part, what is stated in its place and why, and records the new one. The earlier stays readable, what was
 *  said of whether it was put right stays with that one, and the record's flag on it is cleared; whatever had stirred
 *  under it that this member wasn't told of goes on under the new one. Rung: reasoned. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export const reviseConsequence: Op<
  { readonly consequence: string; readonly states: ConsequenceAsked; readonly reason: Wording },
  { readonly consequence: ConsequenceShown },
  | ActRefused
  | ConsequenceUnknown
  | AlreadyRevised
  | DeterminationSuperseded
  | DeterminationUnsettled
  | ConsequenceRefused,
  "authored"
> = recording.reviseConsequence;

/** Whether the harm came of the act: `established`, by a question whose answer, as the member who named it read it,
 *  says so and still stands, the project's own answer where it has one and else the team's; `unproven`, where none is
 *  named, or the one named had no such answer when it was named, or has another now, or none; `not_applicable`, for a
 *  part that measures zero; or `withheld`, where the call may not see the question. It is never worked out from the
 *  order in which things happened, no answer is read for whether it says yes, and that another project has an answer is
 *  never told. */
// canon:gaggfp — That the harm follows from the act is a finding of its own, never inferred from sequence
// canon:28jaft — A consequence part that measures zero has no cause to establish: it reads not applicable, never unproven
// canon:cg8p4y — A question concluded on its own and by a project that later withdraws keeps its own conclusion
export type Follows =
  | { readonly is: "established"; readonly question: QuestionId; readonly answered: "project" | "team" }
  | { readonly is: "unproven"; readonly question: QuestionId | null }
  | { readonly is: "not_applicable" }
  | { readonly is: "withheld" };
/** The plain words offered for how a part was put right, or that it never can be. */
// canon:esbb23 — Whether each part of a consequence is addressed is a member's reasoned statement with evidence, never a percentage
export type PutRight = "remedied" | "mitigated" | "compensated" | "acknowledged" | "cannot_be_undone";
/** A member's statement of whether a part is addressed, and what shows it. It is no share of anything. */
// canon:esbb23 — Whether each part of a consequence is addressed is a member's reasoned statement with evidence, never a percentage
export type AddressedShown = Reasoned & {
  readonly addressed: boolean;
  readonly how: PutRight | null;
  readonly shownBy: readonly Evidence[];
};
/** One part of a consequence as it is read: `addressed` has the latest statement first, and none where nobody has said;
 *  `stirred` says what moved or was flagged under it since; and `withheld`, whether something of it is withheld, as the
 *  norm with its portion may be. */
// canon:jv5536 — Consequence
// canon:34yx72 — A consequence states who or what was affected, the measure and the period
export type ConsequenceShown = {
  readonly consequence: ConsequenceId;
  readonly determination: DeterminationId;
  readonly norm: NormId | null;
  readonly portion: PortionPath | null;
  readonly affected: Affected;
  readonly measure: Measure;
  readonly extent: Extent;
  readonly period: { readonly from: string | null; readonly to: string | null };
  readonly follows: Follows;
  readonly addressed: readonly AddressedShown[];
  readonly replaces: { readonly consequence: ConsequenceId; readonly why: Written } | null;
  readonly replacedBy: ConsequenceId | null;
  readonly stirred: readonly Extract<Stirred, "piece_moved" | "figure_moved" | "finding_reopened" | "flagged">[];
  readonly withheld: boolean;
  readonly by: Actor;
  readonly at: Instant;
};
/** A part is said to be addressed and nothing shows it. */
// canon:esbb23 — Whether each part of a consequence is addressed is a member's reasoned statement with evidence, never a percentage
export type AddressedUnshown = "addressed_unshown";
/** Takes a part and a member's statement of whether it is addressed, and records that after any before it, wherever the
 *  part is read by then. Rung: reasoned. */
// canon:esbb23 — Whether each part of a consequence is addressed is a member's reasoned statement with evidence, never a percentage
// canon:6yerxn — A member takes every act that commits the team
export const stateAddressed: Op<
  {
    readonly consequence: string;
    readonly addressed: boolean;
    readonly how: PutRight | null;
    readonly why: Wording;
    readonly shownBy: readonly EvidenceAsked[];
  },
  { readonly consequence: ConsequenceShown },
  ActRefused | ConsequenceUnknown | AlreadyRevised | AddressedUnshown | EvidenceRefused | TooMany,
  "authored"
> = recording.stateAddressed;

/** Assessed amounts of one measure and one period added up, over the parts nobody replaced: from least to most, and the
 *  parts it adds. Measures are one only with one unit or currency, or the same words for what is counted, letter for
 *  letter; periods, with the same first and last day.
 *
 *  Any other part is in none, and shows why itself: it is undetermined or computed, an end of its period isn't known, or
 *  its measure's words can't be read. What the record holds, a calculation alone adds up, judging what may be. */
// canon:5f7ksw — A consequence is computed from the record where it holds the figures, and otherwise assessed by a member
// canon:swmen6 — A total is a calculation, never entered again as a money fact; a read answers facts, never a total
// canon:avgcqd — Amounts of different periods are added only over a period a member asked for or accepted, never where their own periods overlap
export type ConsequenceTotal = {
  readonly measure: Measure;
  readonly period: { readonly from: string; readonly to: string };
  readonly least: string;
  readonly most: string;
  readonly parts: readonly ConsequenceId[];
};
/** Whether what a breach did was put right: the first of these that fits, over the parts nobody replaced, by the latest
 *  statement on each.
 *  - `none_recorded`: no part is recorded, which says nothing of whether there was harm.
 *  - `not_addressed`: a part is said not to be addressed; or nobody has said of one whose amount is known and not zero.
 *  - `undetermined`: a part's amount is undetermined or can't be read, or its cause is unproven or withheld, whatever
 *    was said.
 *  - `addressed`: every part is, one that measures zero needing no statement. */
// canon:esbb23 — Whether each part of a consequence is addressed is a member's reasoned statement with evidence, never a percentage
// canon:28jaft — A consequence part that measures zero has no cause to establish: it reads not applicable, never unproven
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
export type AllAddressed = "addressed" | "not_addressed" | "undetermined" | "none_recorded";
/** Takes a determination, and answers what the breaches read under it did (rule: where a breach is read): each part,
 *  the replaced ones with it; the totals; how many parts are undetermined and how many unproven, which no total counts
 *  as zero, one whose cause is withheld not being unproven; and whether all was put right. */
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
// canon:esbb23 — Whether each part of a consequence is addressed is a member's reasoned statement with evidence, never a percentage
export const consequencesOf: Op<
  { readonly determination: string },
  {
    readonly parts: readonly ConsequenceShown[];
    readonly totals: readonly ConsequenceTotal[];
    readonly undetermined: number;
    readonly unproven: number;
    readonly addressed: AllAddressed;
  },
  ArgumentsMalformed | DeterminationUnknown,
  "look"
> = recording.consequencesOf;

// ---- what cured a breach ----

/** A cure as it is read: `breach`, the determination of the breach; `by`, the one that a later act complied; and
 *  `withheld`, whether the norm is withheld, with its portion. It stands while it was not ended, the curing
 *  determination, or the newest that took its place, is live and finds that its act complied with the norm, and the
 *  dates of the two acts don't say that it came before the breach. */
// canon:gvzb94 — An action uses five kinds of link, from a closed list
export type CureShown = {
  readonly cure: DeterminationActId;
  readonly breach: DeterminationId;
  readonly norm: NormId | null;
  readonly portion: PortionPath | null;
  readonly by: DeterminationId;
  readonly linkedBy: Actor;
  readonly at: Instant;
  readonly why: Written | null;
  readonly ended: Reasoned | null;
  readonly stands: boolean;
  readonly withheld: boolean;
};
/** The determination given as the cure does not find its act compliant with that norm, is of another office's act, or
 *  is of an act that did not come after the breach, or can't be told to have, its date or the breach's being uncertain;
 *  the refusal tells which (`reason`: `not_compliant`, `another_office`, `not_after` or `order_untold`). A member who
 *  knows the order states it between the two events first. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:gvzb94 — An action uses five kinds of link, from a closed list
export type NotACure = "not_a_cure";
/** The breach has a cure standing for that norm that the call may see. */
export type CureStands = "cure_stands";
/** Takes a breach, by its determination and norm, the determination of the later act that cured it, and why or `null`,
 *  and links the two, in the breach's project; the other's they need not have joined. It ends no escalation and says
 *  nothing of the harm done. Rung: reversible. */
// canon:gvzb94 — An action uses five kinds of link, from a closed list
export const linkCure: Op<
  {
    readonly breach: string;
    readonly norm: string;
    readonly portion: string | null;
    readonly by: string;
    readonly why: Wording | null;
  },
  { readonly cure: CureShown },
  BreachRefused | NotABreach | NotACure | CureStands,
  "authored"
> = curing.linkCure;
/** No such cure is held that the call may see; or, to end it, it was ended already. */
export type CureUnknown = "cure_unknown";
/** Takes a cure and why, and ends the link. It stays readable as ended. Rung: reasoned. */
export const endCure: Op<
  { readonly cure: string; readonly why: Wording },
  { readonly cure: CureShown },
  ActRefused | CureUnknown,
  "authored"
> = curing.endCure;

// ---- removing what may not be held ----

/** Something named never held words here, or the caller may not see it; the refusal names each. */
export type NothingThere = "nothing_there";
/** The ground is a lawful demand of a kind no active profile lists. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type DemandKindUnlisted = "demand_kind_unlisted";
/** Takes the acts that wrote what is to go, or a comparison held apart, the ground and why, and removes for good those
 *  words, and whom a consequence names as harmed with the piece that names them, wherever they show, leaving a
 *  tombstone. Who did what and when stays, and so does every outcome.
 *
 *  While a litigation hold covers the record or its project the confidential ground waits, and the other three go on.
 *  Every hold is asked before anything goes, then each record in one commit. What is gone already is passed over, so
 *  the act is repeated after a stop. Its reason can't be cut later: one that begins with a web address is
 *  `text_malformed`. It asks for the password. Rung: terminal, never undone. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
export const expungeFromDeterminations: Op<
  {
    readonly what: readonly ({ readonly act: string } | { readonly comparison: string })[];
    readonly ground: AsData<ExpungeGround>;
    readonly reason: string;
  },
  { readonly expunged: true },
  ActRefused | NothingThere | GroundIncomplete | DemandKindUnlisted | HoldInPlace | HoldUnknown,
  "authored"
> = expungeOp;

// ---- what members are told ----

/** What an item about a determination says: why it reads undetermined; or that every cause is withheld from its reader. */
export type LookAgainCode = Unsettled | "cause_withheld";
/** The kind of item determinations puts before members, for the composition root to bind to the catalog: a To-do for
 *  each time a determination came to read undetermined, to the member who made it or last looked at it again; once they
 *  have left the project, to its active owners, or unassigned where it has none, as things stand at each reading. It is
 *  seen only by who may see the determination, and leaves by `reevaluate` or `supersede`, or once it reads live again by
 *  itself. What only stirred is shown on the page and raises none. */
// canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed, or a norm it names didn't apply
// canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
export const DETERMINATIONS_ITEMS: readonly [ItemKind<LookAgainCode>] = ITEMS;

// ---- for the packages above ----

/** Takes the handle, the call's context and an id from outside, and returns what has it, or refuses, at once, so that
 *  it may be asked within a transaction. */
type AnswersNow<T, Refused extends string> = (
  determinations: Determinations,
  ctx: CallContext,
  id: unknown,
) => Outcome<T, Refused>;
/** The determination as it is held (`AnswersNow`). */
export const determinationOf: AnswersNow<DeterminationHeld, DeterminationUnknown> = reading.determinationOf;
/** Takes the handle, the call's context and an id from outside, and answers as `readDetermination` does. It is a
 *  promise. */
export const determinationWhole: (
  determinations: Determinations,
  ctx: CallContext,
  id: unknown,
) => Promise<Outcome<DeterminationShown, DeterminationUnknown>> = reading.determinationWhole;
/** One part of a consequence, a replaced one too (`AnswersNow`). */
export const consequenceOf: AnswersNow<ConsequenceShown, ConsequenceUnknown> = above.consequenceOf;
/** A cure, one that was ended too (`AnswersNow`). */
export const cureOf: AnswersNow<CureShown, CureUnknown> = above.cureOf;

/** Takes the handle, the call's context, a project from outside, or `null` for work of none, and a finding as given,
 *  and judges whether it is one to rest on: what it is, and the pin to keep of it; or refuses, as `determine` does.
 *  With `null`, and for a project whose thinking the caller may not read, a published or an accepted finding is judged
 *  alike and a held one is `not_held`. It is for `slice/filings`. It is a promise, so whoever writes asks
 *  `findingStands` of the pin once more in the transaction. */
// canon:zx7qjw — A determination rests on published, held or accepted findings
export const judgeFinding: (
  determinations: Determinations,
  ctx: CallContext,
  project: unknown,
  asked: FindingAsked,
) => Promise<Outcome<{ readonly rests: RestsOn; readonly pin: FindingPin }, FindingRefused, OffendingItems>> =
  above.judgeFinding;
/** Takes the handle and a pin, and returns the finding as it is now, a held one at the edition it was published in, and
 *  why it is none to rest on any more, nothing while it stands (rule: a finding pinned). It answers at once. Internal:
 *  it applies no sight. */
// canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed, or a norm it names didn't apply
// canon:t1ys5v — A determination resting on held findings moves to the edition when the case is published
export const findingStands: (
  determinations: Determinations,
  pin: FindingPin,
) => { readonly rests: RestsOnHeld; readonly because: readonly Unsettled[] } = above.findingStands;
/** What stood of a figure when a member named it or last looked, by the sight of the whole record, whoever they were;
 *  opaque and shown to nobody. What was said of its standing it holds under a secret of the team's copy alone, since that
 *  may go with a document. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
export type FigurePin = Branded<string, "FigurePin">;
/** Takes the handle, the call's context, the project whose record names a figure, where the figure is from, and what
 *  stood of it, `null` for one named now; and returns it as the call reads it, whether it moved since, and what to keep
 *  of it once this member looked: what stands now, but for what moved that they aren't told of, which stands as it did; or
 *  refuses, but only one named now. It moved when its calculation became stale; or when the fact was withdrawn,
 *  came to read another standing, or was said to have another state: told only where the call sees that, and never
 *  because it sees more than whoever looked. It answers at once. For `slice/success-records` too. */
// canon:r2pxqg — When an input changes, the calculation is marked stale and those registered are told once; nothing recomputes by itself
export const figureNow: (
  determinations: Determinations,
  ctx: CallContext,
  project: Id<string>,
  from: FigureFrom,
  stood: FigurePin | null,
) => Outcome<{ readonly figure: FigureRead; readonly moved: boolean; readonly pin: FigurePin }, FigureRefused> =
  above.figureNow;
/** How determinations read to the whole record: opaque, and shown to nobody. In one copy of it that changes when one of
 *  these does, though it is put back: what `determinationOf` tells but the cures; the act's day and kind; an open
 *  question's words; what is said of another team's work. */
export type DeterminationMark = Branded<string, "DeterminationMark">;
/** Takes the handle, a project and questions, and returns the determinations made there that rest on a finding on one
 *  of them, whichever case published it, and whose place none took, with how each stands and its mark; both `null` for
 *  one on a held finding not yet known to be published, of which nothing is asked, since that case may ask this in
 *  turn. It answers at once. Internal: it applies no sight. */
// canon:pqeqn9 — A determination may rest on findings of a held case, and says so
export const determinationsOnFindings: (
  determinations: Determinations,
  project: Id<string>,
  findings: readonly QuestionId[],
) => readonly {
  readonly determination: DeterminationId;
  readonly standing: Standing | null;
  readonly mark: DeterminationMark | null;
}[] = above.determinationsOnFindings;
/** Takes the handle and the id of a part of a harm or of a cure, and returns whether a case may state it as an outcome
 *  now, the determinations it is of and, for a part, the act of its latest statement; or `null` for none such. A part
 *  `stands` while nobody replaced it, its latest statement says that it is addressed, and its determination is live; a
 *  cure, while it stands and the determination of its breach is live; `null` where one of those rests on a held
 *  finding, as above, and nothing is asked of it. `mark` is of those together, `null` unless it `stands`. It answers
 *  at once. Internal: it applies no sight. */
// canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
export const outcomeStands: (
  determinations: Determinations,
  outcome: ConsequenceId | DeterminationActId,
) => {
  readonly of: readonly DeterminationId[];
  readonly statement: DeterminationActId | null;
  readonly stands: boolean | null;
  readonly mark: DeterminationMark | null;
} | null = above.outcomeStands;

/** Whether a determination can carry a claim that the office broke a norm: `live`, reading noncompliant with at least
 *  one, given by those norms; `undetermined`; `superseded`; or `no_breach`. */
// canon:7tkt9r — A sentence asserting a breach as the team's finding needs a live noncompliant determination
export type BreachStands =
  | { readonly is: "live"; readonly norms: readonly Pick<NormShown, "norm" | "portion">[] }
  | { readonly is: "undetermined" | "superseded" | "no_breach" };
/** Takes the handle and a determination, and returns whether it carries a claim of a breach now, or `null` for none
 *  such. Internal: it applies no sight, for a package whose own record rests on it. */
// canon:7tkt9r — A sentence asserting a breach as the team's finding needs a live noncompliant determination
// canon:7bv7sp — An escalation is opened by a member, never the machine, and is refused without a live noncompliant determination
export const breachStands: (determinations: Determinations, determination: Id<string>) => BreachStands | null =
  above.breachStands;

/** What shows that a norm once found broken is complied with again: `determination`, that the newest determination of
 *  the line is live and finds the act compliant with it; `cure`, that a cure of the breach stands, whenever it was
 *  linked; or `null`, that nothing does. A promise to do better is neither. */
export type BreachRestored = Pick<NormShown, "norm" | "portion"> & {
  readonly by: "determination" | "cure" | null;
};
/** Takes the handle, the call's context and a determination, and returns, for each norm that it, or one that took its
 *  place since, found broken, what shows it restored; and whether what those breaches did was all put right, over the
 *  parts of each wherever in the line it is read (rule: where a breach is read), so that the harm is still asked for
 *  where a new determination finds the norm complied with. Whether that one means that the norm is kept now or that
 *  there was no breach, the member who ends the escalation says; for "no breach" nothing here is asked. `null` for no
 *  such determination. It answers at once. Internal: it applies the call's sight to cures alone, so that one hidden
 *  from the caller shows nothing restored to them. */
// canon:v2vz12 — Ending is a member's act, refused unless every pursued norm is shown complied with again and the consequences read addressed, or there was no breach
// canon:gvzb94 — An action uses five kinds of link, from a closed list
// canon:esbb23 — Whether each part of a consequence is addressed is a member's reasoned statement with evidence, never a percentage
export const breachEnded: (
  determinations: Determinations,
  ctx: CallContext,
  determination: Id<string>,
) => { readonly restored: readonly BreachRestored[]; readonly addressed: AllAddressed } | null = above.breachEnded;

/** A position in the feed of what happened here. Positions only increase. */
export type DeterminationsPosition = Branded<number, "DeterminationsPosition">;
/** Something that happened to a determination. `superseded` names the earlier one, and `made` the new. `unsettled`: it
 *  came to read undetermined; `settled`: it was looked at again, or came back by itself; `republished`: a held case it
 *  rests on was published, told of a superseded one too, and later than its `rests` reads so; `cured`, `cure_ended` and
 *  `cure_moved`, each told of the breach: a cure was linked, was ended, or came to stand or no longer to;
 *  `consequence`: a part was recorded, revised or said to be addressed; `expunged`: words of it, or of its harm, were
 *  removed for good; `cause_expunged`: the same, those of its cause among them.
 *
 *  `restsOnUnpublished`: whether, from then on, it rests on a held finding not yet published, one hidden from a caller
 *  too: a member is answered by the `rests` and `withheld` that `determinationOf` gives their call, never by this.
 *  `null`: told before this was kept. */
export type DeterminationsChanged = {
  readonly position: DeterminationsPosition;
  readonly determination: DeterminationId;
  readonly project: Id<string>;
  readonly did:
    | "made"
    | "superseded"
    | "unsettled"
    | "settled"
    | "republished"
    | "cured"
    | "cure_ended"
    | "cure_moved"
    | "consequence"
    | "expunged"
    | "cause_expunged";
  readonly at: Instant;
  readonly restsOnUnpublished: boolean | null;
};
/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns what happened since, in
 *  order. This alone marks what rests on a determination: neither its falling nor its being superseded sets the
 *  record's flag. Internal: it applies no sight. */
// canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed, or a norm it names didn't apply
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export const determinationsChangedAfter: (
  determinations: Determinations,
  after: DeterminationsPosition | null,
  limit: number,
) => { readonly changes: readonly DeterminationsChanged[]; readonly next: DeterminationsPosition | null } =
  feed.determinationsChangedAfter;

/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns the expungings here that
 *  went on while a litigation hold covered the record, or could not be asked, in order, each act once for each record,
 *  for the package that keeps the holds: on what ground, by whom and when, what the hold was asked of (`over`: the
 *  determination, a part of its harm, or a comparison's project), by which whoever placed it is found, and never which
 *  words. Internal: it applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const determinationsExpungedUnderHold: (
  determinations: Determinations,
  after: DeterminationsPosition | null,
  limit: number,
) => {
  readonly expunged: readonly {
    readonly position: DeterminationsPosition;
    readonly project: Id<string>;
    readonly over: Id<string>;
    readonly ground: ExpungeGround["ground"];
    readonly by: Actor;
    readonly at: Instant;
    readonly hold: "in_place" | "unknown";
  }[];
  readonly next: DeterminationsPosition | null;
} = feed.determinationsExpungedUnderHold;
