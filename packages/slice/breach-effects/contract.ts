// `slice/breach-effects`: what a breach did, and what cured it. Whom a breach harmed, by how much, whether by the act and
// whether it was put right, each part a record of its own; and the link from a breach to the later act that complied. The
// breach itself is a norm that a determination of `slice/determinations` finds noncompliant: this package keeps no
// determination, asks that one how each stands, and tells it, as it asks (`EffectsOfBreach`), what of these bears on its
// page, its looks and its consumer. What happened here is told in its feed, and what was written here is expunged by its
// act.
//
// Rule: who sees a record. Who sees the determination it was recorded on. A cure is of the breach's project; to any who
// doesn't see both its determinations it is as none, on either's page too. What is withheld inside a record, and what a
// refusal tells, are by the rules of `slice/determinations`, and so is a figure pinned, by its `figureNow`.
//
// Rule: where a breach is read. A breach is one norm, and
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
// Rule: acts that meet. An act judges first, and in the transaction that writes reads all it rests on again, refusing
// by what it finds. None writes back words expunged meanwhile.

import type { Jurisdiction } from "@civicsmith/found-civil-time";
import type { PortionPath } from "@civicsmith/found-passages";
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
import type { Contents, PieceAsked, PieceNamed } from "@civicsmith/slice-content";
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
import type { Entities, EntityId, EntityUnknown } from "@civicsmith/substrate-entities";
import type { NormId } from "@civicsmith/substrate-norms";
import type { Organisations } from "@civicsmith/substrate-organisations";
import type { Time } from "@civicsmith/substrate-time";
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

/** What breach-effects is given: a day is read in the zone of `jurisdiction`, and `whole` is the scheduler's own call,
 *  which sees all, for what is shown to nobody. */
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
/** The determination does not find the act noncompliant with that norm. A consequence belongs to a breach alone. */
// canon:b7ns0f — Consequences belong to breaches only, and a success record is never a consequence
export type NotABreach = "not_a_breach";
/** The determination reads undetermined. A member looks at it again first. */
// canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed, or a norm it names didn't apply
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
 *  `stands` while nobody replaced it, its latest statement says that it is addressed, and its determination is live; a
 *  cure, while it stands and the determination of its breach is live; `null` where one of those rests on a held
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
  effects: BreachEffects,
  ctx: CallContext,
  determination: Id<string>,
) => { readonly restored: readonly BreachRestored[]; readonly addressed: AllAddressed } | null = above.breachEnded;
