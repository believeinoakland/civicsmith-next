// The contract of `substrate/norm-forms`: what a norm says. Its held state, issuer, source, instrument, copy, period and
// basis, and the norm as every read of it tells it; the target that a detail may carry; a portion of it, and that one's
// force; how it is related to others, and overridden; through which day it was known in force; and the answer whether it
// was in force. It holds types alone: it does nothing, keeps no table and has no handle. That a norm is held, seen or in
// force is `substrate/norms`' alone to say.
//
// Where a comment tells how a norm is held, told or seen, the behavior is `substrate/norms`': whoever changes it there
// changes the comment in the same pull request. A name that this contract doesn't declare is an item of that package, but
// where the comment names another.
//
// `substrate/norms` passes on every item of this contract; other packages take them from there.

import type { Figure } from "@civicsmith/found-calc";
import type { DateTime } from "@civicsmith/found-civil-time";
import type { StandardSourceKind } from "@civicsmith/found-jurisdictions";
import type { InstrumentKey, InstrumentKeyUndetermined, PortionPath } from "@civicsmith/found-passages";
import type { Grade, RelationshipKindName } from "@civicsmith/kernel-dimension";
import type { Id, Instant, JsonValue } from "@civicsmith/kernel-grammar";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import type { Actor } from "@civicsmith/kernel-store";
import type { WorkProposalId } from "@civicsmith/kernel-work";
import type { AsJson, CitedPassage, EntityId, UncheckedBound } from "@civicsmith/substrate-entities";
import type { EventId } from "@civicsmith/substrate-event-forms";

/** A norm's id: the record's id of its bundle. Each norm is one version of its instrument. */
export type NormId = Id<"STD">;

/** A proposal's id, in `kernel/work`'s form: a row of `substrate/norm-binding`, never a bundle. */
// canon:8qs4rb — A proposed norm is stored apart, labeled with its proposer, and never read as a norm
export type ProposalId = WorkProposalId;

export type FactId = Id<"NRF">;

/** A kind of norm, a closed list, `found/jurisdictions`' source kinds. It is declarable only once a layer has registered
 *  it. */
// canon:mbtpr6 — A norm is held as content in the record, with its own words, citation, kind, issuer, origin and period
// canon:5g138k — To a member and in a case, laws, standards, policies and judgments are four dimensions over one shared core
export type NormKind = StandardSourceKind;

/** The passages a fact cites whose place in their document could not be told when it was recorded (the document's text
 *  not yet read, say), each with the level at which the bound went unchecked, and why: cited all the same, and never
 *  read as lying outside. Empty where each was found inside. It is what was known then, not judged again at a read;
 *  and, as in every read, one the call may not read is left out. */
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
export type PlaceUndetermined = readonly (CitedPassage & UncheckedBound)[];

/** How a target's threshold compares. */
export type Comparator = "at_least" | "at_most" | "within";

/** A target a norm carries (a body's own in a commitment; one set by another in a standard): its metric as the norm
 *  words it, its threshold, its period, and the passage of the body's own definition of the metric, or "no definition
 *  stated". Each layer whose kind may carry one validates it in its detail. */
// canon:vnbvjn — A body's own measurable target is a policy, a commitment, carrying its metric, threshold and period
// canon:re06jy — A target is a norm with a metric, a threshold, a period and the body's own definition of the metric
// canon:xxjdjy — Whether a target was met is a calculation, and the norm holds the target and never computes it
export type Target = {
  readonly metric: { readonly words: string; readonly cites: CitedPassage };
  readonly threshold: {
    readonly comparator: Comparator;
    readonly figure: AsJson<Figure>;
    readonly cites: CitedPassage;
  };
  readonly period: { readonly words: string; readonly cites: CitedPassage };
  readonly definition: { readonly cites: CitedPassage } | { readonly stated: false };
};

/** Whether a norm's text is held, it is known only by a held document that cites it, or it was looked for and not
 *  found. */
// canon:wwe1ne — Held state, of a norm
// canon:4jshcw — A norm is held in one of three states: its text held, cited, or not found
export type HeldState = "text" | "cited" | "not_found";

/** What a norm's held state rests on: the passages of its own words as captured; the passage that cites it (`null` to a
 *  caller who may not see it); or the search made (each place searched, by its name or a passage of the page, a records
 *  request's reference, and a passage of its answer). Every read leaves out a passage the call may not see. */
// canon:2eqym1 — A cited entry records the passage that cites it, and a not-found entry records the search made
// canon:bwptzp — A norm used as a measure is never held without a capture of its own text
export type Held =
  | { readonly state: "text"; readonly text: readonly CitedPassage[] }
  | { readonly state: "cited"; readonly citedBy: CitedPassage | null }
  | {
      readonly state: "not_found";
      readonly search: {
        readonly places: readonly (string | CitedPassage)[];
        readonly request: string | null;
        readonly answer: CitedPassage | null;
      };
    };

/** The body that made a norm: a registered entity of any sector, or a name as written. */
// canon:01g685 — Issuer, of a norm
export type Issuer = { readonly entity: EntityId } | { readonly name: string };

/** The source the citation matched among those of norms in the team's active profiles (its name, issuer and level as
 *  the profile states them, `null` where it states none, read undetermined), or why none matched; a contracts source
 *  never is. */
// canon:9wvs0a — A norm's citation is matched against the sources of norms in the team's active profiles
// canon:aw6adz — With no match the source is undetermined with the reason, and the norm is still held
// canon:wxcd3j — A declared kind or issuer that differs from the matched source's is kept as declared, with the difference stated
// canon:g518jn — A fact the profile does not supply is answered undetermined, never by a default
export type SourceMatch =
  | {
      readonly matched: true;
      readonly source: string;
      readonly issuer: string | null;
      readonly level: string | null;
      readonly differs: readonly ("kind" | "issuer")[];
    }
  | { readonly matched: false; readonly why: "no_source_matches" | "profiles_withheld" | "no_profile_active" };

/** A norm's instrument: its key composed from the profiles and the citation, or why it cannot be. Norms that share a
 *  key are its versions. */
// canon:0cqtb8 — An instrument's key is composed only from profile data and the instrument's own number or section path
// canon:3nfd2b — Norms that share an instrument key are its versions
export type Instrument = { readonly key: InstrumentKey } | { readonly undetermined: InstrumentKeyUndetermined };

/** The kind of copy a norm's text is held as. */
// canon:p5ng83 — Copy, of a norm's text
export type CopyKind =
  "official" | "codifier" | "in_force" | "draft" | "superseded" | "production" | "vendor_model" | "undetermined";

/** A norm's copy: what the member declares it is; what it says of itself, held apart, each a passage (a header, an
 *  effective date, a supersession line); and the date it is current through with the passage that says so, or `null`.
 */
// canon:tzbdcr — What a copy says of itself is held apart from what the member declares of it, and a difference is stated, never resolved
// canon:sar9ja — A copy may state the date it is current through, with the captured passage that says so
export type Copy = {
  readonly declared: CopyKind;
  readonly saysOfItself: readonly CitedPassage[];
  readonly currentThrough: { readonly date: string; readonly cites: CitedPassage } | null;
};

/** One bound of a version's period: a date, at its precision, resting on a cited passage or an enactment event; or
 *  not stated, which reads "not stated in the record", never "always", with `removed`, that one was read in a file that
 *  gave way (`Norm`), empty where none was. `withdrawn`, absent but there: one is stated, at an event of which all that the
 *  call saw was withdrawn as another was joined into it (`eventLost` of `substrate/time`), which is named nowhere; whether
 *  that bound has come can't be told. */
// canon:wa4gnv — Period, of a version
// canon:yvha88 — What a period rests on is recorded: a cited passage, or an enactment event
export type PeriodBound =
  | { readonly stated: true; readonly date: AsJson<DateTime>; readonly cites: CitedPassage }
  | { readonly stated: true; readonly event: EventId }
  | { readonly stated: false; readonly removed: readonly RemovedNote[]; readonly withdrawn?: true };

/** When a version was in force: its start and its end. */
export type Period = { readonly start: PeriodBound; readonly end: PeriodBound };

/** What a version rests on: an enactment (a passage or an event), or two held captures of one address whose texts
 *  differ, in which case its start is the band after the earlier capture's retrieval and on or before the later's,
 *  each retrieval read from `kernel/provenance`'s receipts of the capture. */
// canon:qtcrnm — Every version seen is kept, resting on an enactment or on two differing captures of one address
// canon:e1j1fb — A version resting on two captures starts between them, and never takes an enactment date it does not have
export type VersionBasis =
  | { readonly enactment: CitedPassage | { readonly event: EventId } }
  | { readonly captures: readonly [CitedPassage, CitedPassage] };

/** A passage of the norm's text as read now: the passage, its document's standing in the record, whether a newer
 *  capture of that document is held, and whether it holds the passage, so a changed text is seen and nothing is moved.
 *  `newerCapture` is `none` only where the address's history was read and the call may see no later capture; `unread`
 *  where it was not read: `withNewerCaptures` alone asks, since asking waits on each document. `newerCaptureHolds` is
 *  `null` but where one is held, and there too when the passage reader cannot tell or that capture is not released for
 *  use. A newer capture is a later document of the same address (`NewerDocument` of `kernel/passages`). All this is
 *  answered too of a passage whose own document was withdrawn from use. */
// canon:0vn2hx — Every read gives each passage's standing and whether a newer capture of its document holds it
// canon:pr6j14 — "No newer version" is said only where the version history was read
export type PassageStanding = {
  readonly passage: CitedPassage;
  readonly standing: string;
  readonly newerCapture: "held" | "none" | "unread";
  readonly newerCaptureHolds: boolean | null;
};

/** A restricted norm as a viewer who may see it reads it: "Not public", with the projects whose owners may release it.
 *  `null` when the norm is team-wide, or once released. */
// canon:dcpr8s — Members' words for such a policy are "Not public", with whose it is to release, never "confidential"
export type NotPublic = { readonly releaseBy: readonly Id<string>[] } | null;

/** A norm as the core holds it and every read answers it: the parts its declaration gave, each as its own type says,
 *  with the source its citation matched and its instrument; the norm it supersedes and the norm superseding it (each
 *  `null` to a caller who may not see that norm); whether it corrects the one it supersedes (`declareNorm`), `null`
 *  where nobody said and to a caller who may not see that one; who declared it, when, and why the team holds its
 *  government to it, in their words; the proposal it was adopted from (as wherever a fact here names one) and the
 *  inquiry it was declared from, each `null` to a viewer who may not see it; whether it is not public; its kind's
 *  detail as its layer validated it, its parts withheld as `NamedDetail` says; its text's passages as read now; and
 *  those it was declared on whose place could not be told, its detail's included. What rests on a passage or an event
 *  the call may not see is answered as if not held: such a passage of the copy is left out, a current-through date or a
 *  basis resting on one is `null`, and a period's bound not stated; the in-force read reads them so. `removed` tells
 *  that something of the norm, or a fact beside it, was read in a file that gave way, and the day, to whoever may see
 *  all it rested on (`removedNotes` of `kernel/passages`). `targetInText` tells whether the passage cited for its target's
 *  threshold has that figure, as its text was read when the norm was declared (`registerLimitReader`): `false` is its
 *  declarer's word alone, and never told as the norm's own; `null` where that couldn't be told. Absent where the norm has
 *  no target or the call isn't told it, and of one declared before this was asked. */
// canon:mbtpr6 — A norm is held as content in the record, with its own words, citation, kind, issuer, origin and period
// canon:rf0twj — Every read of a norm carries who declared it and when
// canon:yqgj9c — The declaring or adopting member states in their own words why the team holds its government to the norm
// canon:atkneg — A declaration may name the inquiry it was declared from, answered only to a viewer who may see that inquiry
// canon:2wv79e — A force, a binding answer and a benchmark are readings of the text and the record, never positions
// canon:tnxf4b — The removal of cited material is never silent
export type Norm = {
  readonly id: NormId;
  readonly kind: NormKind;
  readonly citation: string;
  readonly issuer: Issuer;
  readonly source: SourceMatch;
  readonly held: Held;
  readonly instrument: Instrument;
  readonly copy: Copy;
  readonly period: Period;
  readonly basis: VersionBasis | null;
  readonly supersedes: NormId | null;
  readonly corrects: boolean | null;
  readonly supersededBy: NormId | null;
  readonly declaredBy: Actor;
  readonly at: Instant;
  readonly reason: string;
  readonly proposal: ProposalId | null;
  readonly inquiry: Id<string> | null;
  readonly notPublic: NotPublic;
  readonly detail: JsonValue;
  readonly passages: readonly PassageStanding[];
  readonly placeUndetermined: PlaceUndetermined;
  readonly removed: readonly RemovedNote[];
  readonly targetInText?: boolean | null;
};

/** A portion of a norm as held: the passage it points at and what it requires, each a quoted passage of the norm's held
 *  text; who held it and when, each `null` where not kept yet; and its withdrawal, if any. */
// canon:xhmky6 — Portion, of an instrument
// canon:z0gcss — Requirement, of a norm
// canon:7vq4xv — What a portion requires is held as quoted passages of its text, never as a paraphrase
export type HeldPortion = {
  readonly id: FactId;
  readonly path: PortionPath;
  readonly passage: CitedPassage;
  readonly requires: readonly CitedPassage[];
  readonly placeUndetermined: PlaceUndetermined;
  readonly by: Actor | null;
  readonly at: Instant | null;
  readonly withdrawn?: Withdrawal;
};

/** What one provision's own words say of it: requires, recommends or allows; for a policy, mandatory or
 *  discretionary. Which a kind may hold is its layer's judgment. */
// canon:efsctg — Force, of a provision
export type Force = "requires" | "recommends" | "allows" | "mandatory" | "discretionary";

/** A confirmed force on one provision: `cites` is a passage of the provision's own words, and `proposal` the one it
 *  confirms. The parts of its kind's detail (for a discretionary policy provision, who holds the discretion and its
 *  criteria) are withheld as `NamedDetail` says. */
// canon:kmy17w — Force is held per provision, never as one flag for a whole document
// canon:rv52ck — A provision's force is taken from its own words and cited, and the machine never raises it
export type ProvisionForce = {
  readonly id: FactId;
  readonly path: PortionPath;
  readonly force: Force;
  readonly cites: CitedPassage;
  readonly detail: JsonValue;
  readonly proposal: ProposalId | null;
  readonly by: Actor;
  readonly at: Instant;
  readonly reason: string;
  readonly placeUndetermined: PlaceUndetermined;
  readonly withdrawn: Withdrawal | null;
};

/** A relation as held: its set; its two ends (each a norm and a portion's path, or `null` for the whole norm); the
 *  passage of the "from" norm that makes it; a temporal relation's effective date or enactment event; its kind's detail
 *  (an incorporation's edition), its parts withheld as `NamedDetail` says; its grade on the connection scale; the
 *  proposal it takes up or `null`; who recorded it, when and why; and its withdrawal or `null`. Where the call may not
 *  see one of its ends, the passage cited or the event it takes effect at, it is neither answered, counted nor
 *  applied. A temporal relation with no `effective` takes effect at an event that was lost to the call, as a period's bound
 *  is `withdrawn`: when isn't told. */
// canon:hn20wy — A temporal relation cites the amending passage with its effective date or enactment event; a referential one cites the referring passage
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:gqk82v — Relations between norms are cited, graded claims, walked only in the one bounded exploration
export type Relation = {
  readonly id: FactId;
  readonly kind: RelationshipKindName;
  readonly set: string;
  readonly from: { readonly norm: NormId; readonly path: PortionPath | null };
  readonly to: { readonly norm: NormId; readonly path: PortionPath | null };
  readonly cites: CitedPassage;
  readonly effective: { readonly date: string } | { readonly event: EventId } | null;
  readonly detail: JsonValue;
  readonly grade: Grade;
  readonly proposal: ProposalId | null;
  readonly by: Actor;
  readonly at: Instant;
  readonly reason: string;
  readonly placeUndetermined: PlaceUndetermined;
  readonly withdrawn: Withdrawal | null;
};

/** An override: a portion of one norm displacing a portion of another until an event or a later revision of its own
 *  key, with the passage that says so; `withdrawn`, until an event that was lost to the call, as a period's bound is. */
// canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
export type Override = {
  readonly id: FactId;
  readonly by: { readonly norm: NormId; readonly path: PortionPath };
  readonly target: { readonly norm: NormId; readonly path: PortionPath };
  readonly until: { readonly event: EventId } | { readonly revision: true } | { readonly withdrawn: true };
  readonly cites: CitedPassage;
  readonly author: Actor;
  readonly at: Instant;
  readonly reason: string;
  readonly placeUndetermined: PlaceUndetermined;
  readonly withdrawn: Withdrawal | null;
};

/** A member's record that a version whose text is held is known in force through a date, from a passage of a held
 *  source checked that day; `as` is told by `recordKnownThrough`. */
// canon:zpzwpr — A member may record that a held version is known to be in force through a date
// canon:p49erd — A known-through date is no later than its source's latest retrieval day, except a member's upload, answered as stated
export type KnownThrough = {
  readonly id: FactId;
  readonly norm: NormId;
  readonly through: string;
  readonly source: CitedPassage;
  readonly as: "retrieved" | "stated";
  readonly by: Actor;
  readonly at: Instant;
  readonly reason: string;
  readonly placeUndetermined: PlaceUndetermined;
  readonly withdrawn: Withdrawal | null;
};

/** Why an in-force answer is what it is: in force, by the period that covers the date (that it began on that one day is
 *  enough, though no end is stated) or a known-through record; not in
 *  force, by the stated bound that excludes it; overridden, by a norm's portion; undetermined, by a bound not stated (an
 *  end, with `lastKnown`, the last day before the one asked on which it is recorded as known in force), a
 *  bounding event with no date (put off to no known day, or canceled), the relation by which the law was, or may have
 *  been, moved or renumbered by then (it goes on at its `from`, so neither that nor an end that comes with it makes it
 *  "not in force"), the one that changed a part of what was asked of, or may have (`partChanged`), the later event by
 *  which the enactment, or what had ended it, may have been taken back (`takenBack`), two versions that cover the date,
 *  no version deciding, the portion withdrawn, the text not held, or a date past a codifier's current-through date
 *  with no later version. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
// canon:z17m3g — "In force on this date?" has four answers, each with its reason
// canon:zdjt3n — "Not in force" is answered only when a stated bound excludes the date
// canon:2mgj7s — "Undetermined" is answered whenever a needed bound, an event's date or a single deciding version is missing
// canon:9zvv73 — Two versions that both cover a date are answered undetermined, naming both, and the later is not preferred
// canon:4wr2yx — A date past a codifier's current-through date, with no later version held, is undetermined, never in force
// canon:7fzqj5 — A cited or not-found entry is never a measure, and its in-force answer is undetermined
export type InForceReason =
  | { readonly covered: Period }
  | { readonly knownThrough: FactId }
  | { readonly excludedBy: "start" | "end"; readonly boundBy: FactId | null }
  | { readonly overriddenBy: { readonly norm: NormId; readonly path: PortionPath } }
  | {
      readonly boundNotStated: "start" | "end";
      readonly lastKnown?: { readonly on: string; readonly by: FactId };
    }
  | { readonly eventUndated: EventId }
  | { readonly movedBy: FactId }
  | { readonly partChanged: FactId }
  | { readonly takenBackBy: EventId }
  | { readonly versionsCover: readonly NormId[] }
  | { readonly noVersionDecides: readonly NormId[] }
  | { readonly provisionWithdrawn: PortionPath }
  | { readonly textNotHeld: HeldState }
  | { readonly pastCurrentThrough: string };

/** "In force on this date?", with the reason and the version that was (`null` unless one decides); overridden is a
 *  portion's alone. Never a default. `removed`, absent where there is none, tells that something which bore on it was
 *  read in a file that gave way, as `Norm` tells it: nobody who is told may take the answer for the whole. */
// canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
export type InForceAnswer = {
  readonly answer: "in_force" | "not_in_force" | "overridden" | "undetermined";
  readonly reason: InForceReason;
  readonly version: NormId | null;
  readonly removed?: readonly RemovedNote[];
};

/** A withdrawal: who withdrew the fact, when, and why. */
// canon:vnn0g9 — The records about norms are append-only, and a wrong one is withdrawn with a reason
export type Withdrawal = { readonly by: Actor; readonly at: Instant; readonly reason: string };
