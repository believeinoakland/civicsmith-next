// `slice/breach-effects`: what a breach did, and what cured it. Whom a breach harmed, by how much, whether by the act and
// whether it was put right, each part a record of its own; and the link from a breach to what put it right, a later act
// that followed the norm or the act itself undone. The breach itself is a norm of a determination of
// `slice/determinations` that Civicsmith states was not followed: this package keeps no determination, asks that one how
// each stands, and tells it, as it asks (`EffectsOfBreach`), what of these bears on its page, its looks and its consumer.
// What happened here is told in its feed, and what was written here is expunged by its act.
//
// Rule: who sees a record. Who sees the determination it was recorded on. A cure is of the breach's project; to any who
// doesn't see what it joins, both determinations or the breach's and the document, it is as none, on either's page too. A
// part and a cure tell by being there that the norm wasn't followed, now or once. So where something of how that norm
// reads, or read, is withheld from the call (`NormRead.withheld`), and the call isn't told either that it reads so now, each
// is as none too, in every list, total and count, and the determination says that something is withheld; and so is a cure
// whose later act it isn't told to have followed the norm. What is withheld inside a record, and what a refusal tells, are
// by the rules of `slice/determinations`, and so is a figure pinned, by its `figureNow`.
//
// Rule: where a breach is read. A breach is one norm, and one portion of it or the whole, of which Civicsmith states, or
// once stated, that the act didn't follow it. Its harm and its cures are read under the last of the line that names that
// norm and portion, whatever it reads there now: a line is of one act, so the norm reads alike in all of it. So with
// `supersede` they go on, with their ids and what was said of them, to a new one that names the norm; where it doesn't,
// they stay with the earlier, and can still be acted on there.
//
// | Of a breach | Moved by | Comes to |
// |---|---|---|
// | a part of its harm | `reviseConsequence` | replaced, for good; what was said of it stays with it |
// | a cure | `endCure` | ended, for good |
//
// Rule: a breach that reads so no more. The evidence, the norm or its list may come to show something else, and the norm
// reads undetermined while its determination does. The harm and the cures stay as they are: a part says how the norm reads
// now (`breachReads`), and a cure stands no more. An act that reads as kept shows no harm: such a part is in no total and
// no count. It can be read, said to be addressed and removed, and a cure ended; and it can be revised, where the norm reads
// `followed` or `asked_nothing` on every part that was broken (`broken` of `NormHeld`), to one of the same norm that measures zero,
// which settles it: nothing broke the norm, so nothing was done by a breach of it. That measured nothing else: while the evidence doesn't show so any more, such a part
// reads undetermined, by the reason that was given for it, until it is revised. No other part is recorded or revised, and no cure linked, until the norm reads
// `not_followed` again (`not_a_breach`). No case states either of them meanwhile (`outcomeStands`).
//
// Rule: what cures a breach. This rule alone says it, and `cures.ts` and `curing.ts` alone judge it; every other place asks
// whether a cure stands.
//
// | A cure is | Shown by | Stands while | Told as |
// |---|---|---|---|
// | `followed`: a later act of the same office that follows the norm | its determination, which reads `followed` for that norm, on every part on which the norm reads as broken, or did and was not shown followed since (`broken` of `NormHeld`), or on all of it | the newest of its line is live and does, it is another act still, and the dates don't put it before this one | the norm was followed later |
// | `undone`: the act itself canceled, withdrawn or reversed | a passage of the office's own document in the record, dated after the act | that passage can be read, and the record tells both still | the act was undone, and never that the norm was followed |
//
// Each is linked by a member, and stands only while the breach does. That the office merely stops, or promises to, is no
// cure. Neither says anything of the harm. That a passage says the act was undone is the word of the member who links it,
// open to every reader, as that a document is about an act is. That the document is the office's own the record tells by an
// event that it states directly, in which that office is its author, sender or signatory, by words of that document itself:
// what another paper says of it tells nobody. Words found to hold nothing but a day don't tell it either, nor do any found
// to have no word of the office's names or of those of whoever held it on the day that the document was made, as far as
// papers open to the whole team tell who did; where that can't be told, they count. Its day is told by the dates it
// gives of when it was made or given out, every one of which has to lie after the act. A day on which both lie doesn't tell.
// Nor does a day that the words cited for it were found not to give (`isDayUnfound` of `substrate/time`), of either act:
// such a day orders nothing, and so puts no later act before this one.
//
// Of an act whose event was withdrawn as recorded by mistake (`withdrawEvent` of `substrate/time`) how its norms read is
// withheld from whoever could see that event and sees nothing of it now, whether or not a paper that they may not see
// still holds it. Whoever of them might be told how the norm read until then goes on being told of its harm and of a cure
// of it or by it that were recorded by then, and that the event was withdrawn (`event_withdrawn`), but neither how the
// norm reads now nor what was linked, recorded or revised since; they may still say whether a part was put right, and end
// a cure. To any other these are as none (rule: who sees a record), until somebody brings the event back. Where somebody
// who sees a document so withdraws the event that told whose it is, that is told to nobody any more, since the document's
// own words alone tell it: the cure by it doesn't stand (`not_the_office`), none can be linked by it until the event is
// brought back or somebody reads that in the document anew, and nothing is said to be withheld.
//
// So it is once every paper was removed for good by which a call knew the event of an act (`gone` of `ActToCall`), whether or
// not a paper that it may not see attests the act still: who might be told until they went goes on being told of what was
// recorded by then, and that they went (`act_gone`), and never that the event was withdrawn. To any other, and where the
// record doesn't tell when they went, these are as none.
//
// Rule: acts that meet. An act judges first, and in the transaction that writes reads all it rests on again, refusing
// by what it finds. None writes back words expunged meanwhile.

import type { Jurisdiction } from "@civicsmith/found-civil-time";
import type { PortionPath } from "@civicsmith/found-passages";
import type { ListPart } from "@civicsmith/found-rule-questions";
import type { Reviewing } from "@civicsmith/intake-review";
import type {
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  NotASession,
  PositionCode,
} from "@civicsmith/kernel-authority";
import type { Branded, Id, IdKind, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type {
  CallContext,
  DryRunMismatch,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
  StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import type { BundleType, RecordHold } from "@civicsmith/kernel-record";
import type {
  Actor,
  Clock,
  MeaningScope,
  OwnerReadings,
  OwnerRebuild,
  PackageDeclaration,
  PackageStore,
  Randomness,
} from "@civicsmith/kernel-store";
import type { Contents, ContentUnknown, NotCitableNow, PieceAsked, PieceNamed } from "@civicsmith/slice-content";
import type {
  CureShown,
  DeterminationActId,
  DeterminationId,
  DeterminationMark,
  DeterminationSuperseded,
  Determinations,
  DeterminationUnknown,
  Evidence,
  EvidenceAsked,
  EvidenceRefused,
  FigureFrom,
  FigureRead,
  FigureRefused,
  NormShown,
  Reason,
  RegistrationRefused,
  Stirred,
  TextMalformed,
  TooMany,
  Wording,
  Written,
} from "@civicsmith/slice-determinations";
import type { TeamText } from "@civicsmith/slice-find";
import type { Inquiries, QuestionId } from "@civicsmith/slice-inquiry";
import type { ProjectStances } from "@civicsmith/slice-project-stances";
import type { CitedPassage, Entities, EntityId, EntityUnknown } from "@civicsmith/substrate-entities";
import type { NormId } from "@civicsmith/substrate-norms";
import type { Organisations } from "@civicsmith/substrate-organisations";
import type { DatedFact, EventId, Time } from "@civicsmith/substrate-time";
import * as above from "./src/above.ts";
import * as bundles from "./src/bundles.ts";
import * as curing from "./src/curing.ts";
import * as declared from "./src/declare.ts";
import * as built from "./src/rebuild.ts";
import * as recording from "./src/recording.ts";
import { startBreachEffects as start } from "./src/start.ts";

// ---- binding ----

/** What breach-effects declares to the store and to ops: its name, the meaning scope, its tables, its id kind and its
 *  dependencies. Every record a member made here, with what stood at each look, leaves with a copy of either kind; what
 *  was compared or last told never does. A purge of a project's records clears them with what was done on each. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:p61btm — Action's records live in a team-wide scope, each naming its project, and who sees the project sees them
export const BREACH_EFFECTS_PACKAGE: PackageDeclaration<MeaningScope> = declared.BREACH_EFFECTS_PACKAGE;
/** What its rows name, for an export. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const BREACH_EFFECTS_READINGS: OwnerReadings = built.BREACH_EFFECTS_READINGS;
/** The id kind of one part of what a breach did: prefix `HARM`, opaque. */
// canon:dcw5xt — An id carries no count and is never issued again
export const CONSEQUENCE_ID: IdKind<"HARM"> = declared.CONSEQUENCE_ID;
/** The id of one part of a consequence. */
export type ConsequenceId = Id<"HARM">;

/** The type of its bundle, with one state: a part of a harm, which cites the determination, and all it names. */
export const BREACH_EFFECTS_TYPES: readonly BundleType[] = bundles.BREACH_EFFECTS_TYPES;
/** What of these a search of the team's texts may find (`registerTeamText`): whom a consequence reached in words. A person
 *  a document names is found through the document. */
// canon:5besgf — Fields and arms are resolved from registries, and the vocabulary a member can use is published
export const BREACH_EFFECTS_TEAM_TEXTS: readonly TeamText[] = bundles.BREACH_EFFECTS_TEAM_TEXTS;

/** What the words at a passage have of some names: `one`, by a word that tells whose it is; `none`, only where they were
 *  read whole, by no machine, and no word of any stands there, shortened or in another script either; `day_alone`, where
 *  nothing but a day or a month stands there, so that nobody is named, whoever is asked of; `null` where that can't be
 *  told. It answers at once. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type NamesReader = (
  ctx: CallContext,
  passage: CitedPassage,
  names: readonly string[],
) => "one" | "none" | "day_alone" | null;

/** What breach-effects is given: a day is read in the zone of `jurisdiction`, and `whole` is the scheduler's own call,
 *  which sees all, for what is shown to nobody. Without `named` it can be told of no passage whom it names, so each
 *  counts. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type BreachEffectsStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly determinations: Determinations;
  readonly inquiries: Inquiries;
  readonly stances: ProjectStances;
  readonly contents: Contents;
  readonly reviewing: Reviewing;
  readonly time: Time;
  readonly entities: Entities;
  readonly organisations: Organisations;
  readonly named?: NamesReader;
  readonly contribute: ContributeReader;
  readonly jurisdiction: () => Jurisdiction;
  readonly whole: () => CallContext;
  readonly clock: Clock;
  readonly randomness: Randomness;
};
/** Breach-effects' handle, for the packages that depend on it. */
export type BreachEffects = Branded<object, "BreachEffects">;
/** Takes what breach-effects is given; registers its type, the edge kind `cures`, the check that only its own acts write
 *  its bundles and the reader of the project each is of; fills `EffectsOfBreach` of `slice/determinations`; provides every
 *  op below; and returns the handle, or refuses. Called once, at startup.
 *
 *  Every op that looks admits a member's session and the assistant. Every authored op admits the session of a member who
 *  holds contribute and has joined the record's project. None admits a caller with no credential. */
// canon:6yerxn — A member takes every act that commits the team
// canon:8cyw13 — The vocabulary of edge kinds is closed
// canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
export const startBreachEffects: (
  start: BreachEffectsStart,
) => Outcome<
  BreachEffects,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = start;
/** Takes the handle, and returns what breach-effects does over its own tables once a team's copy is put back: it compares
 *  the pieces anew, and takes how each cure stands then as what was told. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const breachEffectsRebuild: (effects: BreachEffects) => OwnerRebuild = built.breachEffectsRebuild;

/** The most parts of the harm of one determination, those replaced not counted. What else bounds a part is in
 *  `DETERMINATIONS_MAX` and `DETERMINATIONS_TEXT_MAX`. */
export const BREACH_EFFECTS_PARTS_MAX: 200 = declared.BREACH_EFFECTS_PARTS_MAX;

type Reasoned = { readonly by: Actor; readonly at: Instant; readonly why: Written };
/** What a refusal of any act here begins with. */
type ActRefused = ArgumentsMalformed | NotASession | CapabilityMissing | PositionCode | TextMalformed;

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

/** A day is not a calendar day, `YYYY-MM-DD`, a period ends before it starts, or something said to have happened lies
 *  ahead. */
export type DayMalformed = "day_malformed";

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
/** The norm doesn't read `not_followed` there now, or how it reads is withheld from the call. A consequence belongs to a
 *  breach alone; but one recorded while it read so may be revised to measure zero where the norm reads `followed` or
 *  `asked_nothing` (rule: a breach that reads so no more). */
// canon:b7ns0f — Consequences belong to breaches only, and a success record is never a consequence
export type NotABreach = "not_a_breach";
/** The determination reads undetermined. A member looks at it again first. */
// canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
export type DeterminationUnsettled = "determination_unsettled";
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
 *  under it that this member wasn't told of goes on under the new one. Where the evidence shows that the norm of
 *  the part wasn't broken, it is revised to one of that norm that measures zero, or not at all (`not_a_breach`). Rung:
 *  reasoned. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export const reviseConsequence: Op<
  { readonly consequence: string; readonly states: ConsequenceAsked; readonly reason: Reason },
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
 *  `breachReads`, how the norm reads now where this is read: `not_followed` while the breach stands, and `null` where nothing
 *  is stated of it, and `part`, the part of the norm that this speaks of, `null` for all of it and where the norm is
 *  withheld or nothing is stated of it; `stirred` says what moved or was flagged under it since, and for a call for which the act's event was withdrawn that
 *  alone (`event_withdrawn`), or that every paper by which it knew that event was removed for good (`act_gone`), `breachReads`
 *  being `undetermined` then; and `withheld`, whether something of it is
 *  withheld. */
// canon:jv5536 — Consequence
// canon:34yx72 — A consequence states who or what was affected, the measure and the period
// canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
export type ConsequenceShown = {
  readonly consequence: ConsequenceId;
  readonly determination: DeterminationId;
  readonly norm: NormId | null;
  readonly portion: PortionPath | null;
  readonly breachReads: NormShown["reads"];
  readonly part: ListPart | null;
  readonly affected: Affected;
  readonly measure: Measure;
  readonly extent: Extent;
  readonly period: { readonly from: string | null; readonly to: string | null };
  readonly follows: Follows;
  readonly addressed: readonly AddressedShown[];
  readonly replaces: { readonly consequence: ConsequenceId; readonly why: Written } | null;
  readonly replacedBy: ConsequenceId | null;
  readonly stirred: readonly (
    | Extract<Stirred, "piece_moved" | "figure_moved" | "finding_reopened" | "flagged">
    | "event_withdrawn"
    | "act_gone"
  )[];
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
    readonly why: Reason;
    readonly shownBy: readonly EvidenceAsked[];
  },
  { readonly consequence: ConsequenceShown },
  ActRefused | ConsequenceUnknown | AlreadyRevised | AddressedUnshown | EvidenceRefused | TooMany,
  "authored"
> = recording.stateAddressed;

/** Assessed amounts of one measure and one period added up, over the parts nobody replaced whose breach
 *  stands (`breachReads`): from least to most, and the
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
 *  statement on each. A part whose breach reads so no more is among them until it is settled as measuring zero, or said to
 *  be addressed.
 *  - `none_recorded`: no part is recorded, which says nothing of whether there was harm.
 *  - `not_addressed`: a part is said not to be addressed; or nobody has said of one whose amount is known and not zero.
 *  - `undetermined`: a part's amount is undetermined or can't be read, or its cause is unproven or withheld, whatever
 *    was said; or how a norm of the determination reads is withheld from the call, whether or not any part is.
 *  - `addressed`: every part is, one that measures zero needing no statement. */
// canon:esbb23 — Whether each part of a consequence is addressed is a member's reasoned statement with evidence, never a percentage
// canon:28jaft — A consequence part that measures zero has no cause to establish: it reads not applicable, never unproven
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
export type AllAddressed = "addressed" | "not_addressed" | "undetermined" | "none_recorded";
/** Takes a determination, and answers what the breaches read under it did (rule: where a breach is read): each part,
 *  the replaced ones with it; the totals; how many parts of breaches that stand are undetermined and how many
 *  unproven, which no total counts as zero, one whose cause is withheld not being unproven; and whether all was put right. */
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

/** What a member gives as the cure, unchecked (rule: what cures a breach): the determination of a later act, or a piece of
 *  the office's own document that shows the act undone. */
// canon:c3fsvd — Cure
export type CureAsked = { readonly by: string } | { readonly undone: PieceAsked };
/** What is given cures no such breach, and the refusal tells why (`reason`). Of a determination: it doesn't read `followed`
 *  for that norm on every part that was broken (`coversPart` of `found/rule-questions`), or how it reads is withheld from
 *  the call (`not_compliant`); it is of another office's act (`another_office`); or its act did not come after the breach (`not_after`), or can't be told to have, its date or the
 *  breach's being uncertain (`order_untold`): a member who knows the order states it between the two events first. Of a
 *  document: its passage can't be read as the document stands now (`passage_unread`); it isn't the office's own, or the
 *  record doesn't tell that it is (`not_the_office`); or it is dated before the act (`not_after`), or can't be told to be
 *  dated after it (`order_untold`): whose it is and its day are told by an event held of it. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:gvzb94 — An action uses five kinds of link, from a closed list
export type NotACure = "not_a_cure";
/** The breach has a cure standing for that norm that the call may see. */
export type CureStands = "cure_stands";
/** Takes a breach, by its determination and norm, what cured it, and why or `null`, and links the two, in the breach's
 *  project; that of a later act's determination they need not have joined. It ends no escalation and says nothing of the
 *  harm done. Rung: reversible. */
// canon:gvzb94 — An action uses five kinds of link, from a closed list
// canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
export const linkCure: Op<
  {
    readonly breach: string;
    readonly norm: string;
    readonly portion: string | null;
    readonly cure: CureAsked;
    readonly why: Reason | null;
  },
  { readonly cure: CureShown },
  BreachRefused | NotABreach | NotACure | CureStands | ContentUnknown | NotCitableNow,
  "authored"
> = curing.linkCure;
/** No such cure is held that the call may see; or, to end it, it was ended already. */
export type CureUnknown = "cure_unknown";
/** Takes a cure and why, and ends the link. It stays readable as ended. Rung: reasoned. */
export const endCure: Op<
  { readonly cure: string; readonly why: Reason },
  { readonly cure: CureShown },
  ActRefused | CureUnknown,
  "authored"
> = curing.endCure;

// ---- for the packages above ----

/** Takes the handle, the call's context and an id from outside, and returns what has it, or refuses, at once, so that
 *  it may be asked within a transaction. */
type AnswersNow<T, Refused extends string> = (
  effects: BreachEffects,
  ctx: CallContext,
  id: unknown,
) => Outcome<T, Refused>;
/** One part of a consequence, a replaced one too (`AnswersNow`). */
export const consequenceOf: AnswersNow<ConsequenceShown, ConsequenceUnknown> = above.consequenceOf;
/** A cure, one that was ended too (`AnswersNow`). */
export const cureOf: AnswersNow<CureShown, CureUnknown> = above.cureOf;

/** Takes the handle and the id of a part of a harm or of a cure, and returns whether a case may state it as an outcome
 *  now, the determinations it is of and, for a part, the act of its latest statement; or `null` for none such. A part
 *  `stands` while its norm reads `not_followed`, nobody replaced it, its latest statement says that it is addressed, and its
 *  determination is live; a cure of either kind, while it stands (rule: what cures a breach) and the determination of its
 *  breach is live; `null` where one of those rests on a held
 *  finding (`restsOnHeld`), and nothing is asked of it. `mark` is of those together, `null` unless it `stands`. It answers
 *  at once. Internal: it applies no sight. */
// canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
export const outcomeStands: (
  effects: BreachEffects,
  outcome: ConsequenceId | DeterminationActId,
) => {
  readonly of: readonly DeterminationId[];
  readonly statement: DeterminationActId | null;
  readonly stands: boolean | null;
  readonly mark: DeterminationMark | null;
} | null = above.outcomeStands;

/** Takes the handle and a cure, and returns, of an act undone, the piece of the office's document that shows it, the
 *  passage of that document that gives its day, and the day as it is written there. `null` for none such, for a later act,
 *  and where the day can't be told now. It says nothing of whether the cure stands (`outcomeStands`). It answers at once.
 *  Internal: it applies no sight. */
// canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
export const undoingOf: (
  effects: BreachEffects,
  cure: DeterminationActId,
) => {
  readonly shows: PieceNamed;
  readonly dated: DatedFact["passage"];
  readonly on: string;
} | null = above.undoingOf;
/** Takes the handle, a sight and a cure, and returns at once whether the days that the sight sees, and all that are held,
 *  say that the document by which the act was undone is older than the act, so that it can't have undone it: `false` where
 *  either don't tell, where it came after, and for a later act. Internal: it is for no caller. */
// canon:25jh66 — Comparison is three-valued: before, after or undetermined
export const isUndoingBefore: (effects: BreachEffects, sight: CallContext, cure: DeterminationActId) => boolean =
  above.isUndoingBefore;

/** A cure that a member linked and nobody ended: the norm that was broken; the event that it goes by, that of the later act,
 *  or the one by which the document that shows the act undone was told to be the office's own as it was linked; and that
 *  document, with whether it is told so still by an event that wasn't withdrawn for the sight asked by, `null` for a later
 *  act; the last determination of that later act, `null` for a document; and the project whose determination that is, or else
 *  the breach's. The event is the one that the later act has now; a document's keeps the id by which
 *  what told of it came, before any joining, so that what was withdrawn of that one is found by it. */
export type CureLinked = {
  readonly cure: DeterminationActId;
  readonly norm: NormId;
  readonly portion: PortionPath | null;
  readonly event: EventId;
  readonly document: { readonly id: Id<string>; readonly isOwnStill: boolean } | null;
  readonly later: DeterminationId | null;
  readonly project: Id<string>;
};
/** Takes the handle, a sight and a determination, and returns at once the cures linked to a breach of its line that nobody ended,
 *  the first linked first. It says nothing of whether one stands (`outcomeStands`), and asks nothing that may ask a
 *  prepared case. Internal: it is for no caller, and goes by the sight for that alone. */
// canon:c3fsvd — Cure
export const curesLinked: (
  effects: BreachEffects,
  sight: CallContext,
  determination: DeterminationId,
) => readonly CureLinked[] = above.curesLinked;
/** Takes the handle, a sight and the id that something was kept by for an event, and returns when the last that the sight could
 *  see of that event was withdrawn as recorded by mistake, or `null` while anything of it still tells that sight of it:
 *  whichever id was kept once it was joined to another, and also once the papers that were withdrawn are removed. The one
 *  place that says so of an event by which a cure's document is told to be the office's own. Internal: it is shown to
 *  nobody by itself. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const eventWithdrawnAt: (effects: BreachEffects, sight: CallContext, event: string) => Instant | null =
  above.eventWithdrawnAt;

/** What settles a norm that an escalation pursues: `determination`, that the evidence now shows no breach: the newest
 *  determination of the line is live, and the norm reads `followed` or `asked_nothing` for the act, whether or not that one
 *  names it, on every part that was broken (`broken` of `NormHeld`, `coversPart` of `found/rule-questions`); `cure`, that a cure of the breach stands, of either kind (`CureShown.by`), whenever it was linked; or `null`,
 *  that nothing does. The first settles a norm and never by itself makes an ending one of a breach put right. A promise to
 *  do better is neither. */
// canon:v2vz12 — Ending is a member's act, refused unless every breach pursued is shown put right and the consequences read addressed, or there was no breach
export type BreachRestored = Pick<NormShown, "norm" | "portion"> & {
  readonly by: "determination" | "cure" | null;
};
/** Takes the handle, the call's context, a determination and norms that its line names, and returns, for each in that
 *  order, what settles it; and whether what the breaches of those norms did was all put right, over the parts of each
 *  wherever in the line it is read (rule: where a breach is read): so what was recorded as harm of one that the evidence
 *  clears is asked for until it is settled as measuring zero. For "no breach" nothing of the harm is asked. `null` for no
 *  such determination. It answers at once. Internal: it applies the call's sight to cures alone, so that one hidden
 *  from the caller shows nothing restored to them; and `addressedSeen` is what `addressed` is by what the call sees of
 *  the parts, `undetermined` where it would read as put right, or as none recorded, while a part is kept from it. */
// canon:v2vz12 — Ending is a member's act, refused unless every breach pursued is shown put right and the consequences read addressed, or there was no breach
// canon:gvzb94 — An action uses five kinds of link, from a closed list
// canon:esbb23 — Whether each part of a consequence is addressed is a member's reasoned statement with evidence, never a percentage
export const breachEnded: (
  effects: BreachEffects,
  ctx: CallContext,
  determination: Id<string>,
  norms: readonly Pick<NormShown, "norm" | "portion">[],
) => {
  readonly restored: readonly BreachRestored[];
  readonly addressed: AllAddressed;
  readonly addressedSeen: AllAddressed;
} | null = above.breachEnded;
