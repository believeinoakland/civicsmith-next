// The contract of `slice/basis`: what a claim rests on, as data, and the one arithmetic that says what it is worth.
// The eight kinds of leg and their form; roles, axes and grounds; a version of a basis and its composition; how they
// are written in a question's document, read back and checked; the forms of a falsifier and of the answer whether a
// conclusion is a finding against an office; whether grounds share an origin, and which legs are independent evidence;
// and the versioned grading method, with the recompute a stranger's checker runs over the facts a case file states.
// Pure: no storage, no clock, no words. A package that holds the record resolves each leg against it and hands the facts
// in; the method here is the only place they are combined, so a grade recomputes the same with no store.

import type { ContentAddress, PortionPath } from "@civicsmith/found-passages";
import type {
  FrontMatterFields,
  FrontMatterValue,
  GradeLetter,
  Id,
  Instant,
  Outcome,
  Sha256Hex,
} from "@civicsmith/kernel-grammar";
import {
  BASIS_FIELDS as BASIS_FIELDSImpl,
  readQuestionBasis as readQuestionBasisImpl,
  writeQuestionBasis as writeQuestionBasisImpl,
} from "./src/document.ts";
import { readFalsifier as readFalsifierImpl } from "./src/falsifier.ts";
import {
  againstBar as againstBarImpl,
  DEPTH_BOUND as DEPTH_BOUNDImpl,
  freezeStrength as freezeStrengthImpl,
  GRADING_VERSION as GRADING_VERSIONImpl,
  GRADING_VERSIONS as GRADING_VERSIONSImpl,
  gradeChain as gradeChainImpl,
  gradeFinding as gradeFindingImpl,
} from "./src/grading.ts";
import { OFFICE_TEXT_MAX as OFFICE_TEXT_MAXImpl, readOfficeAnswer as readOfficeAnswerImpl } from "./src/office.ts";
import { independenceOf as independenceOfImpl, independentLegs as independentLegsImpl } from "./src/origins.ts";
import { readLegTarget as readLegTargetImpl } from "./src/targets.ts";
import { AXES as AXESImpl } from "./src/values.ts";
import { compareVersions as compareVersionsImpl, compositionDigest as compositionDigestImpl } from "./src/versions.ts";

// ---- what a leg rests on ----

/** The eight kinds of thing a leg may rest on, a closed list. */
// canon:sxt8qr — What a leg may rest on, and nothing else
export type LegKind =
  /** A passage of a held document or observation. */
  | "content"
  /** Another question of the team's, and so the claim it concluded. */
  | "inquiry"
  /** A finding of a published case, at the edition named. */
  | "published_case"
  /** Another team's finding, at an edition the team accepted. */
  | "imported_finding"
  /** A law, policy or standard the team holds, or one portion of it. */
  | "standard"
  | "calculation"
  /** One occurrence of an obligation. */
  | "occurrence"
  /** A connection the record derives, which has an id and no row a member wrote. */
  | "derived_connection";

/** What one leg rests on, by kind. An id is judged here by the id grammar and its prefix alone: whether it names
 *  anything, whether the caller may see it and whether it may still be cited are its owner's checks at the write. A
 *  content leg names the document and the content address, which fixes the capture, the passage and how its text was
 *  read, so a leg is never re-pointed by a newer capture. A published case has no strength of its own, so a leg on one
 *  names the finding of it that is relied on. An imported finding's id is the other team's, kept as they wrote it. A
 *  derived connection carries the five values its id is made from, so that anyone can make the id again. */
// canon:sxt8qr — What a leg may rest on, and nothing else
// canon:t5sg25 — A citation names an edition, and is never silently redirected
// canon:5ph26k — A case has no strength of its own
// canon:2ydqg7 — A derived connection has a deterministic id from its kind, ends, as-of date and method
export type LegTarget =
  | { readonly kind: "content"; readonly document: Id<string>; readonly address: ContentAddress }
  | { readonly kind: "inquiry"; readonly inquiry: Id<"INQ"> }
  | {
      readonly kind: "published_case";
      readonly case: Id<"CASE">;
      readonly edition: number;
      readonly finding: Id<"INQ">;
    }
  | {
      readonly kind: "imported_finding";
      readonly imported: Id<string>;
      readonly edition: number;
      readonly finding: string;
    }
  | { readonly kind: "standard"; readonly norm: Id<"STD">; readonly portion: PortionPath | null }
  | { readonly kind: "calculation"; readonly calculation: Id<"CALC"> }
  | { readonly kind: "occurrence"; readonly obligation: Id<"DUT">; readonly occurrence: string }
  | {
      readonly kind: "derived_connection";
      readonly id: string;
      readonly relationship: string;
      readonly from: Id<string>;
      readonly to: Id<string>;
      readonly method: string;
      readonly asOf: string;
    };

/** What may never be a leg, each refused by its own name. */
// canon:2f9qtn — An action is never a leg
// canon:gy0ky6 — A hypothesis, a lead, a theme and an opinion are never legs, each refused by name
export type NeverALeg = "action" | "hypothesis" | "lead" | "theme" | "opinion";

// ---- a leg, a ground, the falsifier ----

/** What a leg does to the claim. */
// canon:cz5tcg — Leg
// canon:1vfvys — A leg that cuts against travels every path a supporting leg does, and is never part of a ground
export type LegRole = "supports" | "cuts_against";

/** The three axes a claim is graded on, never merged into one. */
// canon:yps7gc — A grade is on one of three axes: capture, connection and testimony
export type Axis = "capture" | "connection" | "testimony";

/** The three axes, in the order they are always answered. */
// canon:yps7gc — A grade is on one of three axes: capture, connection and testimony
export const AXES: readonly Axis[] = AXESImpl;

/** Who wrote a part of a basis: a member, by the handle the record names them by, or the assistant. */
export type Author = { readonly by: "member"; readonly member: string } | { readonly by: "machine" };

/** What a bias statement did when it was applied to a leg: lowered its letter on one axis to the one named, set the
 *  leg aside, or refused the inference the leg makes. A statement only ever weakens. */
// canon:e0bzrd — A bias statement applied to a leg or conclusion is recorded with it
export type AppliedStatement = {
  /** The statement's id, as its set names it. */
  readonly statement: string;
  readonly effect:
    | { readonly did: "lowered"; readonly axis: Axis; readonly to: GradeLetter }
    | { readonly did: "excluded" }
    | { readonly did: "inference_refused" };
};

/** One leg as a question's document holds it. `stated` is the letter a member wrote where a rule lets them write one;
 *  it is a claim, bounded by what the record earns, and never the grade itself. `hunch` marks a connection asserted
 *  ahead of its evidence, which states no letter. `ground` is the label of the set of reasons it belongs to, or `null`
 *  for a leg every reading needs. `note` is the author's working note, one line. */
// canon:cz5tcg — Leg
// canon:x1cjnm — A member's letter, where a rule allows one, is bounded by a ceiling the record computes
// canon:66ts9h — A hunch carries no grade: it is held as a hunch, ungraded and labeled
// canon:nemf46 — A hunch is declared, never tacit, and carries its author and date
export type Leg = {
  readonly target: LegTarget;
  readonly role: LegRole;
  readonly ground: string | null;
  readonly stated: Readonly<Partial<Record<Axis, GradeLetter>>>;
  readonly hunch: boolean;
  readonly applied: readonly AppliedStatement[];
  readonly note: string | null;
  readonly by: Author;
  readonly at: Instant;
};

/** A set of reasons a member asserts is enough by itself: its label, unique in its basis, who asserts it, when, and
 *  their words, if any. It has no id, no falsifier and is never cited alone. */
// canon:qawp19 — Ground
// canon:8bc8a0 — That a ground is enough by itself is the member's authored assertion
// canon:x7g29m — A ground has no identity, no falsifier of its own, and cannot be cited alone
export type Ground = {
  readonly label: string;
  readonly assertedBy: string;
  readonly at: Instant;
  readonly statement: string | null;
};

/** What would overturn a conclusion: stated, or its absence stated with the member who accepted it and when. There is
 *  no third value: a blank is refused, never read as either. */
// canon:h1vkt8 — Falsifier
// canon:dj84ef — A conclusion's falsifier is accounted for: stated, or its absence stated
// canon:gwrwm8 — "No falsifier stated" is a first-class value that names who accepted the absence and when
export type Falsifier =
  { readonly stated: string } | { readonly none: true; readonly acceptedBy: string; readonly acceptedAt: Instant };

/** The falsifier is neither stated nor said to be absent. */
// canon:5b31a1 — Concluding with no falsifier is refused unless the member explicitly says there is none
export type FalsifierUnaccounted = "falsifier_unaccounted";
/** An absence names no member or no date. */
// canon:wkn4yw — An override missing its member or its date is refused
export type FalsifierUnattributed = "falsifier_unattributed";

/** The falsifier is accounted for in a form a document does not hold: its text is over more than one line, or it has a
 *  field that such a falsifier has not. */
export type FalsifierMalformed = "falsifier_malformed";

/** Takes a value from outside, an act's argument or a document's field, and returns it as a falsifier, or refuses it. A
 *  falsifier belongs to a conclusion and not to a basis, so whoever keeps the conclusion names the field; the type is a
 *  front-matter value as it stands, and is written so and read back here. Never throws. */
// canon:dj84ef — A conclusion's falsifier is accounted for: stated, or its absence stated
// canon:wkn4yw — An override missing its member or its date is refused
export const readFalsifier: (
  value: unknown,
) => Outcome<Falsifier, FalsifierUnaccounted | FalsifierUnattributed | FalsifierMalformed> = readFalsifierImpl;

// ---- whether a conclusion is a finding against an office ----

/** One part of a finding against an office in the member's own words, and the legs that show it, by key; no leg where
 *  nothing shows it. `W` is a text as its keeper gives it: bare, or with who wrote it and whether it is gone. */
// canon:nh6ewp — The published form of an obligation-against-act finding
export type OfficeSaid<W = string> = { readonly says: W; readonly legs: readonly string[] };
/** What the member who concludes answers when asked whether the conclusion is a finding against an office: no; or yes,
 *  with the office, by its id; the legs that say what it had to do, each a rule or a duty that it is measured against;
 *  whether the member says that each of these applied to what it did; the legs that say what it did, at least one; the
 *  cause and the effect, each `null` where it is left out; and the action recommended, which is an act and never a
 *  policy. A yes with no leg for what it had to do, or with one that didn't apply, is read here, and its keeper takes
 *  none. A leg is named by its key, as whoever keeps the version names it, and is one of the version concluded on. Who
 *  answered, and when, is said by the conclusion that it belongs to. */
// canon:ghfdbc — Whether a conclusion is a finding against an office is asked as it is written
// canon:nh6ewp — The published form of an obligation-against-act finding
// canon:wbsmnh — A finding against an office names what the office is measured against
// canon:9bf6xc — A finding against an office never rests on a rule that didn't apply to what the office did
export type OfficeAnswer<W = string> =
  | { readonly against: false }
  | {
      readonly against: true;
      readonly office: Id<"ENT">;
      readonly duty: readonly string[];
      readonly applied: boolean;
      readonly did: readonly string[];
      readonly cause: OfficeSaid<W> | null;
      readonly effect: OfficeSaid<W> | null;
      readonly action: W;
    };
/** What a conclusion keeps of it: the answer; `null`, where nothing was to be asked; or `not_asked`, where it was
 *  concluded before this was asked at all. That is never read as a no. */
// canon:ghfdbc — Whether a conclusion is a finding against an office is asked as it is written
export type OfficeKept<W = string> = OfficeAnswer<W> | "not_asked" | null;
/** The longest text of such an answer, in characters. */
export const OFFICE_TEXT_MAX: 2000 = OFFICE_TEXT_MAXImpl;
/** Neither yes nor no is answered. */
// canon:s8y2p6 — A fact is filled in with its source, a judgment is recommended, and nothing is preselected
export type OfficeAnswerMissing = "office_answer_missing";
/** The answer is a yes or a no with a part that isn't of its form: no office; nothing said of whether what it had to do
 *  applied, which is told as `duty`; no leg for what it did; a leg named twice in one part; a text that is
 *  blank, longer than `OFFICE_TEXT_MAX` or on more than one line; or a field it has not. */
export type OfficeAnswerMalformed = "office_answer_malformed";
/** The parts of a yes. */
export type OfficeAnswerPart = "office" | "duty" | "did" | "cause" | "effect" | "action";
/** Takes a value from outside, an act's argument, and returns it as such an answer, its texts without the space around
 *  them; or refuses it, naming of a malformed one the `part` at fault, `null` where it is a field that it has not, and
 *  the `size` of a text that is too long, else `null`. That the legs are of a version, and that the office is one, is
 *  its keeper's to judge. Never throws. */
// canon:ghfdbc — Whether a conclusion is a finding against an office is asked as it is written
// canon:nh6ewp — The published form of an obligation-against-act finding
export const readOfficeAnswer: (
  value: unknown,
) => Outcome<
  OfficeAnswer,
  OfficeAnswerMissing | OfficeAnswerMalformed,
  { readonly part: OfficeAnswerPart | null; readonly size: number | null }
> = readOfficeAnswerImpl;

// ---- a basis and its versions ----

/** Legs, and which of them are enough by themselves. The grounds carry the relationship among the legs: every leg in
 *  no ground is needed, and each ground is one way of being enough. A basis with no ground needs every leg. */
// canon:hkn67e — Basis
// canon:31aev1 — A basis carries the relationship among its legs, not only the legs
// canon:7t05mf — Every leg is needed by default; independent sufficiency is claimed set by set
export type Basis = { readonly legs: readonly Leg[]; readonly grounds: readonly Ground[] };

/** One complete account of the support for a claim, frozen once written: its name, unique in its question; what this
 *  account is and why it differs; the claim, or `null` while it states none; the version it was derived from; its
 *  basis; who wrote it and when; and, where it groups the legs of the version it came from differently, who did so,
 *  when and why. A version the assistant wrote is a suggestion whole: the roles its legs carry are part of what it
 *  proposes, authored by nobody until a member takes the version up. It declares no ground: whatever the version it
 *  is derived from grouped, all its legs stand in no ground, so every one is needed and it reads no stronger for
 *  want of a grouping. That is no regrouping, and `regrouped` is `null`; the member who takes it up groups its legs
 *  in a version of their own. Which state a version is in, and what moved it there, is `slice/inquiry`'s. */
// canon:p99pbn — Basis version
// canon:0rkcjg — A basis may hold several versions, each a complete alternative account
// canon:tkrc1g — A version is frozen once written, and editing makes a new version
// canon:vtsr1n — A member may write a version themselves and conclude on it, marked as theirs
// canon:vdg7nx — A suggested version is among the kinds of proposal the machine may make
// canon:g2e3qw — A machine authors no division, no grouping and no leg role
export type BasisVersion = Basis & {
  readonly name: string;
  readonly description: string;
  readonly claim: string | null;
  readonly derivedFrom: string | null;
  readonly by: Author;
  readonly at: Instant;
  readonly regrouped: { readonly by: string; readonly at: Instant; readonly why: string } | null;
};

/** The support a question's document holds: the legs cited to it now, and its versions in the order written. */
export type QuestionBasis = { readonly live: Basis; readonly versions: readonly BasisVersion[] };

// ---- in a question's document ----

/** The front-matter fields this package owns in a question's document. No other package reads or writes one. */
export const BASIS_FIELDS: readonly string[] = BASIS_FIELDSImpl;

/** Where in a document a fault is: the version, by name (`null` for the live basis), and the leg, by its place from
 *  zero in that basis, or the ground, by label, each `null` where the fault is not one leg's or ground's. A version or a
 *  ground that is given no name is `""`. A leg of a version the document does not hold is placed among those that name
 *  the same version. Where two versions have one name, the legs and grounds under it are the first one's, so the second
 *  is judged by its own row alone. */
export type BasisPlace = {
  readonly version: string | null;
  readonly leg: number | null;
  readonly ground: string | null;
};

/** A leg's row is not a leg: a field is missing or not of its form. The fault names the field. */
export type LegMalformed = "leg_malformed";
/** The leg rests on something that is none of the eight kinds. */
// canon:sxt8qr — What a leg may rest on, and nothing else
export type LegKindUnknown = "leg_kind_unknown";
/** The leg rests on something that is never a leg, by its kind or by the id given in any field that asks for one, an end
 *  of a derived connection included; the fault names which. */
// canon:2f9qtn — An action is never a leg
// canon:gy0ky6 — A hypothesis, a lead, a theme and an opinion are never legs, each refused by name
export type LegNever = "leg_never";
/** The leg rests on the question that holds it. A longer circle is the store's to find. */
// canon:hhkkv6 — The basis is a directed acyclic graph, enforced at every write
export type LegOnItself = "leg_on_itself";
/** A capture or testimony letter is stated on a leg that rests on a finding, which is no document. Refused of a basis
 *  being written, and never of one the record already holds: there the letter is named and not counted. */
// canon:p43tzz — A capture or testimony grade on a leg that points at an inquiry is refused, or named and not counted
export type LetterWithoutReferent = "letter_without_referent";
/** A letter is stated on a hunch. */
// canon:66ts9h — A hunch carries no grade: it is held as a hunch, ungraded and labeled
export type HunchGraded = "hunch_graded";
/** A letter is stated that the axis does not have: testimony is D and no other, and capture has no D. */
// canon:6dyrxm — Testimony is the lowest grade and no other
// canon:8399w9 — Capture grade
export type LetterNotOnAxis = "letter_not_on_axis";
/** A leg that cuts against the claim names a ground. */
// canon:1vfvys — A leg that cuts against travels every path a supporting leg does, and is never part of a ground
export type CuttingLegInGround = "cutting_leg_in_ground";
/** A leg names a ground its basis does not declare. */
export type GroundUndeclared = "ground_undeclared";
/** A ground's label is not 1 to 48 letters, digits, spaces, `-` or `_`, or has a space at either end, or its basis
 *  declares it twice. */
export type GroundLabelRefused = "ground_label_refused";
/** A ground holds no supporting leg, so it asserts nothing. */
export type GroundEmpty = "ground_empty";
/** A ground names no member who asserts it, or no date. */
// canon:8bc8a0 — That a ground is enough by itself is the member's authored assertion
export type GroundUnasserted = "ground_unasserted";
/** A version the assistant wrote declares a ground, puts a leg in one, or states a regrouping. */
// canon:g2e3qw — A machine authors no division, no grouping and no leg role
export type GroundByMachine = "ground_by_machine";
/** A leg the assistant wrote stands in the live basis or in a member's version, where its role would be authored by
 *  nobody. A member who takes a leg up writes it as theirs. */
// canon:g2e3qw — A machine authors no division, no grouping and no leg role
export type LegByMachine = "leg_by_machine";
/** A leg the assistant wrote states a letter, which is a member's to state. */
// canon:x1cjnm — A member's letter, where a rule allows one, is bounded by a ceiling the record computes
export type LetterByMachine = "letter_by_machine";
/** A version's name is not 1 to 64 letters, digits, spaces, `.`, `-` or `_`, or has a space at either end, or another
 *  version has it. */
export type VersionNameRefused = "version_name_refused";
/** A version does not say what account it is. */
// canon:p99pbn — Basis version
export type VersionUndescribed = "version_undescribed";
/** A version is derived from one the document does not hold, or from itself through others. */
// canon:tkrc1g — A version is frozen once written, and editing makes a new version
export type VersionOriginRefused = "version_origin_refused";
/** A version a member wrote groups its origin's legs differently and does not say who did so, when and why. */
// canon:7t05mf — Every leg is needed by default; independent sufficiency is claimed set by set
export type RegroupUnattributed = "regroup_unattributed";
/** A leg or a ground belongs to a version the document does not hold. */
export type RowOrphaned = "row_orphaned";
/** A ground's or a version's row is not of its form in a way no other fault names: it is no row, a field of it is
 *  missing or not of its form, or it has a field no such row has. Or one of `BASIS_FIELDS` holds no list. The fault
 *  names the field. */
export type RowMalformed = "row_malformed";

/** Everything a basis in a document may be refused for. */
export type BasisFaultCode =
  | LegMalformed
  | LegKindUnknown
  | LegNever
  | LegOnItself
  | LetterWithoutReferent
  | HunchGraded
  | LetterNotOnAxis
  | CuttingLegInGround
  | GroundUndeclared
  | GroundLabelRefused
  | GroundEmpty
  | GroundUnasserted
  | GroundByMachine
  | LegByMachine
  | LetterByMachine
  | VersionNameRefused
  | VersionUndescribed
  | VersionOriginRefused
  | RegroupUnattributed
  | RowOrphaned
  | RowMalformed;

/** One fault: its code, where it is, the field it concerns (`null` where none), and for `leg_never` what the leg was
 *  resting on. */
export type BasisFault = {
  readonly code: BasisFaultCode;
  readonly at: BasisPlace;
  readonly field: string | null;
  readonly never: NeverALeg | null;
};

/** The document's basis is refused whole; the detail is every fault found, never only the first. */
export type BasisRefused = "basis_refused";

/** Whether a basis is judged as one about to be written, or as one the record already holds. They differ in one fault,
 *  `letter_without_referent`. */
// canon:p43tzz — A capture or testimony grade on a leg that points at an inquiry is refused, or named and not counted
export type BasisReading = "being_written" | "held";

/** Takes a question's id, its document's front matter and which reading this is, and returns the basis and versions
 *  it holds, or refuses them whole: a basis with one leg left out could read stronger than it is. Fields that are
 *  absent are an empty basis, which is no fault. This is the one check of a basis's form: a rule that needs the
 *  record (a target held and not retired, a circle through other questions, a letter above its ceiling) is
 *  `slice/inquiry`'s. Never throws. */
// canon:sxt8qr — What a leg may rest on, and nothing else
// canon:1vfvys — A leg that cuts against travels every path a supporting leg does, and is never part of a ground
// canon:tkrc1g — A version is frozen once written, and editing makes a new version
// canon:p43tzz — A capture or testimony grade on a leg that points at an inquiry is refused, or named and not counted
export const readQuestionBasis: (
  question: Id<"INQ">,
  fields: FrontMatterFields,
  reading: BasisReading,
) => Outcome<QuestionBasis, BasisRefused, { readonly faults: readonly BasisFault[] }> = readQuestionBasisImpl;

/** Takes a value from outside, such as an act's argument, and returns what it names as a leg's target, judged as
 *  `readQuestionBasis` judges one, or refuses it; `never` names what may not be a leg, and `field` the field a
 *  malformed one is refused for. Never throws. */
// canon:sxt8qr — What a leg may rest on, and nothing else
// canon:gy0ky6 — A hypothesis, a lead, a theme and an opinion are never legs, each refused by name
export const readLegTarget: (
  value: unknown,
) => Outcome<
  LegTarget,
  LegMalformed | LegKindUnknown | LegNever,
  { readonly field: string | null; readonly never: NeverALeg | null }
> = readLegTargetImpl;

/** Takes a basis and its versions and returns the front-matter fields that hold them, one per name in `BASIS_FIELDS`,
 *  in the grammar's restricted form. `readQuestionBasis` reads them back to the same value. A text holding a line
 *  break, U+2028 and U+2029 among them, is a defect and throws: an act refuses one before it writes. */
export const writeQuestionBasis: (basis: QuestionBasis) => { readonly [field: string]: FrontMatterValue } =
  writeQuestionBasisImpl;

/** Takes a version and returns the SHA-256 of its composition: every field of it, in one canonical form, so two
 *  versions that differ in anything differ here. A version is frozen when this is what it was at writing, and
 *  inside the record a project's stance and a prepared case pin a version by its name and this digest. It is never
 *  published: a stranger could not make it again, and it would confirm a guess at the member who wrote the version. */
// canon:tkrc1g — A version is frozen once written, and editing makes a new version
export const compositionDigest: (version: BasisVersion) => Sha256Hex = compositionDigestImpl;

/** What differs between two versions of one question: the fields that differ, the legs only one of them has, by place
 *  in their own version, and the legs both have, by place in each, whose ground, stated letter or mark as a hunch
 *  moved. Legs are the same when they rest on the same target in the same role, so a leg whose role changed is one leg
 *  of each. Where a version holds one leg twice, each is matched once, first to one that stands as it does. */
export type VersionDifference = {
  readonly fields: readonly ("claim" | "description" | "grounds")[];
  readonly onlyFirst: readonly number[];
  readonly onlySecond: readonly number[];
  readonly moved: readonly { readonly first: number; readonly second: number }[];
};

/** Takes two versions and returns what differs from the first to the second. */
// canon:0rkcjg — A basis may hold several versions, each a complete alternative account
export const compareVersions: (first: BasisVersion, second: BasisVersion) => VersionDifference = compareVersionsImpl;

// ---- origins ----

/** What a leg's evidence comes from, upstream: the kinds of thing two legs may both come from. */
// canon:sbcvxz — The system says whether the grounds of a basis share an origin upstream
export type OriginKind =
  | "document"
  | "capture"
  /** The web address a capture was fetched from. */
  | "address"
  | "event"
  | "person"
  /** The office or body that issued the document, or one it is part of or acts for. */
  | "issuer"
  /** The declared table a figure was drawn from. */
  | "table"
  | "calculation"
  | "standard"
  | "obligation";

/** One origin: its kind and a reference two legs share when they share it. The reference is only ever compared, inside
 *  the record, and is never published, by itself or as a token in its place: legs that carry equal tokens name a
 *  withheld person as surely as the name would. `undetermined` says the record cannot tell whether the leg truly comes
 *  from it on the document's date, which is never read as independence. */
// canon:sbcvxz — The system says whether the grounds of a basis share an origin upstream
// canon:2s39kf — The attribution level decides how the member's testimony counts, and the answer never names the member
export type Origin = { readonly kind: OriginKind; readonly ref: string; readonly undetermined: boolean };

/** The origins of one leg, and whether they are all of them: a list cut short never shows independence. */
export type Origins = { readonly found: readonly Origin[]; readonly complete: boolean };

/** Whether the grounds of a basis share an origin: every pair that does, with every origin the pair shares; and the
 *  answer as a whole. `not_asked` where there are fewer than two grounds; `undetermined` where nothing certain is
 *  shared and something uncertain is, or a list was cut short. It is said beside the strength and never changes it,
 *  and it is wider than what keeps a leg from bearing out another, which `independentLegs` answers. */
// canon:sbcvxz — The system says whether the grounds of a basis share an origin upstream
export type Independence = {
  readonly state: "not_asked" | "independent" | "shared" | "undetermined";
  readonly shared: readonly {
    readonly first: string;
    readonly second: string;
    readonly through: readonly Origin[];
  }[];
};

/** Takes each supporting leg's ground and origins, and returns whether the grounds share an origin. A leg in no ground
 *  is needed by all of them and makes none dependent on another. */
// canon:sbcvxz — The system says whether the grounds of a basis share an origin upstream
export const independenceOf: (
  legs: readonly { readonly ground: string | null; readonly origins: Origins }[],
) => Independence = independenceOfImpl;

/** Where the evidence of a leg is itself taken from: the kinds of source that, shared, make two legs one piece of
 *  evidence and not two. A closed list, narrower than `OriginKind`: an event, an issuer, a standard, an obligation
 *  and a person who only took part are shared by evidence that is truly separate, so official minutes may bear out
 *  an account of their meeting, and a city's own published record a memo that came from inside it. */
// canon:83qa0p — Testimony credited only to the team or the project counts only beside an independent corroborating leg
// canon:dd0nv6 — A relied-on finding on anonymous testimony or evidence is signed only beside an independent corroborating leg
export type EvidenceSourceKind =
  | "document"
  | "capture"
  /** The web address a capture was fetched from. */
  | "address"
  /** The declared table a figure was drawn from. */
  | "table"
  | "calculation"
  /** Whoever's word it is: the person who wrote or spoke what is cited, the source it came from in confidence, the
   *  member whose own account it is, or the member who vouches for that source. */
  | "speaker";

/** One source of a leg's evidence, compared as an `Origin` is and as little to be published; `undetermined` where the
 *  record cannot tell whether the evidence truly comes from it. */
// canon:83qa0p — Testimony credited only to the team or the project counts only beside an independent corroborating leg
export type EvidenceSource = {
  readonly kind: EvidenceSourceKind;
  readonly ref: string;
  readonly undetermined: boolean;
};

/** The sources of one leg's evidence, and whether they are all of them. The list is not complete where the record
 *  cannot tell whose word the evidence is. A document an office or body issued that names no writer is that body's word:
 *  it has no speaker, which leaves its list complete. */
export type EvidenceSources = { readonly found: readonly EvidenceSource[]; readonly complete: boolean };

/** Takes the sources of each leg of a basis, in the legs' order, and returns for each leg the places of the others that
 *  are independent evidence beside it: both lists are complete, and no source is in both, not even one undetermined in
 *  either. Doubt is never independence. The answer is the same both ways round. */
// canon:83qa0p — Testimony credited only to the team or the project counts only beside an independent corroborating leg
// canon:dd0nv6 — A relied-on finding on anonymous testimony or evidence is signed only beside an independent corroborating leg
export const independentLegs: (legs: readonly EvidenceSources[]) => readonly (readonly number[])[] =
  independentLegsImpl;

// ---- the grading method: what it reads ----

/** A version of the grading method. It names one arithmetic exactly: any change to what is counted, or how, is a new
 *  version, and every version a case was ever published under stays here and recomputes as it did. */
// canon:zsn27p — The document names the versions of the grading method and the publication checks it was judged against
export type GradingVersion = "civicsmith-grading/1";

/** The version a new reading is made under. */
// canon:zsn27p — The document names the versions of the grading method and the publication checks it was judged against
export const GRADING_VERSION: GradingVersion = GRADING_VERSIONImpl;

/** Every version published, oldest first. */
// canon:zsn27p — The document names the versions of the grading method and the publication checks it was judged against
export const GRADING_VERSIONS: readonly GradingVersion[] = GRADING_VERSIONSImpl;

/** What bounds the letter a leg has of its own on one axis, a closed list. */
export type BoundKind =
  /** How well it is established that the document's bytes are what was published. */
  | "document_capture"
  /** How faithfully the cited text was produced from those bytes. */
  | "text_derivation"
  /** A member read the passage against the document and attests its text, in place of its derivation. */
  // canon:ccv46r — A covering attestation raises what a leg citing that extent may claim to B, never to A
  | "attested_text"
  /** How the connection of the leg to the claim was established. */
  | "edge"
  /** The letter the leg's author wrote, where a rule lets them. */
  // canon:x1cjnm — A member's letter, where a rule allows one, is bounded by a ceiling the record computes
  | "stated"
  /** One input of a calculation. */
  // canon:bqt7qs — Each input carries its capture grade, capped by derivation, and the calculation's grade is its weakest input's
  | "input"
  /** The held text of a standard, or of the rule an obligation rests on. */
  | "held_text"
  /** The record of the date that started an occurrence. */
  | "trigger"
  /** Who asserts a derived connection. */
  // canon:9ybv8j — Each relation carries two grades, never combined: its assertion's and its ends'
  | "assertion"
  /** The weaker end of a derived connection. */
  // canon:9ybv8j — Each relation carries two grades, never combined: its assertion's and its ends'
  | "weaker_end";

/** One bound: what it is, and its letter, or `null` where the record cannot tell it. */
// canon:z92465 — A leg citing content may claim no more than the weaker of the capture grade and the derivation cap
export type Bound = { readonly kind: BoundKind; readonly letter: GradeLetter | null };

/** A strength as one letter per axis, as an edition froze it: graded with its letter, and whether that rests on a source
 *  the case withholds (`AxisReading`), which is said wherever the letter is; unrated; or undetermined. */
// canon:0ntazy — A confidential source's grade in a published case cannot equal a named source's
// canon:fp5ec8 — Strength is one answer per axis, over two populations, reported side by side and never composed
export type FrozenStrength = Readonly<
  Record<
    Axis,
    | { readonly state: "graded"; readonly letter: GradeLetter; readonly sourceWithheld: boolean }
    | { readonly state: "unrated" | "undetermined"; readonly letter: null }
  >
>;

/** How a member's contribution is credited in a published case. At the first two the reader is not told which member
 *  it is, and what they contribute is an anonymous tip. */
// canon:31kwke — Attribution level
// canon:g7jv8z — A member's contribution to a published case is credited at one of four levels, chosen by the member at the act
export type CreditLevel = "team" | "project" | "cover" | "name";

/** What came from a source whose identity is withheld: a person's own `account`, as a member relays it; a `document`; or
 *  a document `shown_genuine` by something independent of the source and of the team, such as the office that issued it
 *  or a copy from a public source. A leg taken from several is the first of `document`, `shown_genuine` and `account`
 *  that any of them is. */
// canon:qbvmsv — A withheld source's document counts one letter lower in a published case, unless it is shown independently to be genuine
export type WithheldAs = "account" | "document" | "shown_genuine";

/** The recorded facts of one leg that the method reads, and everything it reads: the record's owner of each fact
 *  resolves them, a case file states them, and either gives the same grade. */
// canon:nwmb6j — Off-the-record material's grade reflects an unnamed source and its attestations, and never equals a named source's
// canon:2sj13a — A leg is an edge with a connection grade; a document leg also carries its document's capture grade
export type LegFacts = {
  readonly kind: LegKind;
  readonly role: LegRole;
  readonly ground: string | null;
  readonly hunch: boolean;
  /** The bounds of the letter the leg has of its own on each axis; none where it has no grade there. A capture bound on
   *  a leg on a finding refers to nothing: it is given, so that it can be named, and never counted. */
  readonly own: { readonly capture: readonly Bound[]; readonly connection: readonly Bound[] };
  /** Whether the leg is a member's own firsthand account; on a leg on a finding, whether a testimony letter is held
   *  there, which refers to nothing. */
  // canon:6dyrxm — Testimony is the lowest grade and no other
  readonly testimony: boolean;
  /** For a leg on a finding, the strength it inherits: another finding of the same chain, by its key; an edition's
   *  frozen strength; or `unread`, where what it rests on could not be read. `null` for a leg on anything else. */
  // canon:656z9m — A finding that rests on another finding or a published case inherits that strength as one leg
  // canon:wv1dww — A leg on another published finding takes that finding's grade, names its edition, and is no stronger
  // canon:fbgt6k — An accepted finding becomes read-only evidence marked as another team's, never stronger than the edition it came from
  readonly inherits:
    | { readonly from: "finding"; readonly finding: string }
    | { readonly from: "edition"; readonly strength: FrozenStrength }
    | { readonly from: "unread" }
    | null;
  /** The level at which the member whose account this is, or who knows an off-the-record source and vouches for them,
   *  is credited; `team` where a published case withholds a source for whom no member vouches, since the team's word is
   *  then all that stands behind it. For a document shown independently to be genuine what shows it stands behind it,
   *  so there no level but one that names the member is given; `null` where no level is chosen, as outside a published
   *  case, or none applies. */
  // canon:2s39kf — The attribution level decides how the member's testimony counts, and the answer never names the member
  // canon:qbvmsv — A withheld source's document counts one letter lower in a published case, unless it is shown independently to be genuine
  readonly credit: CreditLevel | null;
  /** What the leg is taken from where the case withholds who the source is, or `null` where it withholds nobody. */
  // canon:wf89sa — Only the source's identity is withheld, labeled "Withheld" with the reason
  readonly sourceWithheld: WithheldAs | null;
  /** The places, among this finding's legs, of those that are independent evidence beside this one, as
   *  `independentLegs` answers. It says that they are, and nothing of why another is not. */
  // canon:83qa0p — Testimony credited only to the team or the project counts only beside an independent corroborating leg
  readonly independentOf: readonly number[];
  readonly applied: readonly AppliedStatement[];
};

/** The facts of a finding and of every finding it comes to rest on, by a key the caller chooses, each finding's legs in
 *  their order. Those past `DEPTH_BOUND` change an answer only by closing a circle, which is seen only where all of it
 *  is given. */
export type ChainFacts = ReadonlyMap<string, readonly LegFacts[]>;

/** How many findings deep a reading follows legs on findings, counting the one read. */
// canon:0fa375 — Derivation through nested inquiries has a depth bound, and reaching it is undetermined
export const DEPTH_BOUND: 6 = DEPTH_BOUNDImpl;

// ---- the grading method: what it answers ----

/** Why a leg counts for nothing on an axis, a closed list. */
export type InertWhy =
  /** It has no earned grade there. */
  // canon:e4bb4x — A leg with no earned grade is inert, and where other legs are graded does not suspend the conclusion
  | "no_grade"
  /** It has a bound the record cannot tell, on a leg whose grade is its own. */
  | "not_established"
  /** It is a hunch. */
  // canon:trfjmv — A hunch carries no grade and counts for nothing in any strength reading
  | "hunch"
  /** It rests on a finding that is itself unrated there, and is never stronger than what lies beneath it. */
  // canon:656z9m — A finding that rests on another finding or a published case inherits that strength as one leg
  | "beneath_unrated"
  /** It is an anonymous tip, and nothing independent in the basis bears it out. */
  // canon:83qa0p — Testimony credited only to the team or the project counts only beside an independent corroborating leg
  | "uncorroborated"
  /** A bias statement set it aside, or refused its inference. */
  // canon:e0bzrd — A bias statement applied to a leg or conclusion is recorded with it
  | "set_aside";

/** Why a leg's letter is unknown rather than absent, a closed list. */
export type UndeterminedWhy =
  /** The depth bound was reached below it, or the findings rest on each other in a circle. */
  // canon:0fa375 — Derivation through nested inquiries has a depth bound, and reaching it is undetermined
  | "depth_reached"
  /** What it rests on could not be read, or its facts are not given. */
  | "unread"
  /** What it rests on is itself undetermined on this axis. */
  | "inherited"
  /** A bound of a calculation, a standard, an occurrence or a derived connection, or of the connection of a leg on a
   *  finding, is one the record cannot tell. */
  | "bound_unknown";

/** Why a counted leg reads lower than its bounds. `account`: it is a member's own account, whose connection to the claim
 *  is their word alone, a D. */
// canon:4c74gj — A connection's grade states how it was established, and nothing else
export type LoweredBy = "source_withheld" | "account" | "bias_statement";

/** One leg on one axis: counted at a letter, with what lowered it and, where the letter comes from beneath, the path
 *  down to the leg that sets it; inert, with why; or undetermined, with why. `sourceWithheld` is the mark that a letter
 *  taken from an unnamed source always carries, whether or not it lost one: whoever shows the letter shows it. A leg on
 *  a finding or an edition has it where the letter there has it. */
// canon:0ntazy — A confidential source's grade in a published case cannot equal a named source's
// canon:bxd3z6 — Every ungraded leg is named
export type LegReading = {
  readonly leg: number;
  readonly role: LegRole;
  readonly ground: string | null;
  readonly sourceWithheld: boolean;
} & (
  | {
      readonly state: "counted";
      readonly letter: GradeLetter;
      readonly loweredBy: readonly LoweredBy[];
      readonly beneath: readonly { readonly finding: string; readonly leg: number }[];
    }
  | { readonly state: "inert"; readonly why: InertWhy }
  | { readonly state: "undetermined"; readonly why: UndeterminedWhy }
);

/** What a set of legs, all needed, is worth on an axis: the weakest counted letter, with the leg that sets it (the
 *  first of equals); unrated where none counts; or undetermined where one is, naming those that are. */
// canon:1agfmv — Across legs all needed, strength is the weakest; across independent grounds, the strongest ground
// canon:nqc3yr — An absent grade never shares a rank with a real one
export type SetReading =
  | { readonly state: "graded"; readonly letter: GradeLetter; readonly setBy: number }
  | { readonly state: "unrated"; readonly letter: null }
  | { readonly state: "undetermined"; readonly letter: null; readonly undeterminedAt: readonly number[] };

/** One axis: its answer; the legs every reading needs, read as one set (`null` where there are none); each ground
 *  read as its own set; every leg on this axis, a leg that cuts against among them, whose letter is said here and
 *  enters no part of the answer; and whether a leg the answer is read from, one that counts among the needed or in the
 *  strongest ground, the first of equals, is from a withheld source. Where the axis is not graded that is false. */
// canon:0ntazy — A confidential source's grade in a published case cannot equal a named source's
// canon:b9wq02 — A supporting leg in no ground is a necessary leg beside the grounds
// canon:vpfkms — A leg that cuts against is in no part of the strength, and its grade is kept beside the answer
// canon:5ptd22 — An axis with no load-bearing leg is unrated, and the answer says which legs are why
export type AxisReading = SetReading & {
  readonly needed: SetReading | null;
  readonly grounds: readonly { readonly label: string; readonly reading: SetReading }[];
  readonly legs: readonly LegReading[];
  readonly sourceWithheld: boolean;
};

/** What a claim is worth: one answer on each axis, side by side; the method version it was read under; how many legs
 *  were left out as hunches; the legs that count on no axis, by place; and each capture or testimony letter a leg on a
 *  finding was given of its own, which refers to nothing and was not counted. It holds no figure that combines axes. */
// canon:g7jjdn — Strength
// canon:fp5ec8 — Strength is one answer per axis, over two populations, reported side by side and never composed
// canon:trfjmv — A hunch carries no grade and counts for nothing in any strength reading
// canon:bxd3z6 — Every ungraded leg is named
export type Strength = {
  readonly version: GradingVersion;
  readonly axes: Readonly<Record<Axis, AxisReading>>;
  readonly hunches: number;
  readonly ungraded: readonly number[];
  // canon:p43tzz — A capture or testimony grade on a leg that points at an inquiry is refused, or named and not counted
  readonly withoutReferent: readonly { readonly leg: number; readonly axis: Axis }[];
};

/** The grading version asked for is none this package has published. */
export type GradingVersionUnknown = "grading_version_unknown";
/** The facts given hold no finding under the key asked for. */
export type FindingNotGiven = "finding_not_given";

/** Takes a method version, the facts of a chain and the key of one finding, and returns its strength, reading
 *  nothing but its arguments. The record's reading and a stranger's recompute are this one call. Version 1:
 *
 *  1. A leg's own letter on capture and on connection is the weakest of its bounds there; its letter on testimony,
 *     where it is a member's own account, is D. Such an account is no document, so it has no letter on capture whatever
 *     bound is given, and on connection, where it has a letter, that is D: it rests on a person's word alone. A bound
 *     the record cannot tell leaves a content leg inert there, and a leg of any other kind undetermined there. A hunch
 *     counts nowhere.
 *  2. Where the leg is taken from a withheld source's document that nothing independent shows to be genuine, each letter
 *     it has of its own is one below what the same facts earn from a named source: A becomes B, B becomes C, C becomes D,
 *     and D stands, there being no lower letter. A document shown to be genuine keeps its letters, and a person's spoken
 *     account is D whoever gave it. Each is marked as from a withheld source, and so is every answer read from it, here
 *     and in each finding that rests on this one.
 *  3. A leg on a finding takes that finding's answer on each axis by itself, worked out the same way or as its
 *     edition froze it: inert where that is unrated, undetermined where that is, and otherwise at that letter. On
 *     connection alone, the leg's own connection letter bounds it too: it counts at the weaker of the two, and is
 *     undetermined where a bound of its own is one the record cannot tell. The leg's connection never touches
 *     capture or testimony. Its own capture or testimony letter refers to nothing and is not counted. A leg whose
 *     finding rests in turn on the finding that holds the leg is undetermined, whichever of them is read and however
 *     long the circle; a hunch and a leg set aside make no such circle.
 *  4. A statement applied to the leg lowers its letter to the one named, never raises it, or sets the leg aside.
 *  5. Every letter of a leg credited to the team or the project (its account, or its word for an off-the-record source)
 *     counts, whatever it is and whatever the leg is taken from, only where another leg of the same basis bears it out.
 *     A leg bears it out that is a supporting content leg, is among its `independentOf`, and counts on some axis by the
 *     steps above without itself having to be borne out there. A letter not borne out is inert, as uncorroborated.
 *  6. On each axis, supporting legs in no ground are one set and each ground is one set, read at its weakest counted
 *     leg; the answer is the weaker of the first and the strongest ground. A set with an undetermined leg is
 *     undetermined, and so is an answer whose first set is, or whose grounds are none graded and one undetermined.
 *     An undetermined ground beside a graded one could only be stronger, and leaves the answer graded. A set that is
 *     unrated is left out.
 *
 *  Any leg may be missing a fact, said as its type says it (`null`, or an empty list), and none is guessed. Facts
 *  that come from outside are checked to be of these types where they enter, as `slice/case-document` does in reading
 *  a case, and not again here. The same facts give the same answer. Never throws. */
// canon:1agfmv — Across legs all needed, strength is the weakest; across independent grounds, the strongest ground
// canon:b9wq02 — A supporting leg in no ground is a necessary leg beside the grounds
// canon:vpfkms — A leg that cuts against is in no part of the strength, and its grade is kept beside the answer
// canon:656z9m — A finding that rests on another finding or a published case inherits that strength as one leg
// canon:4c74gj — A connection's grade states how it was established, and nothing else
// canon:55n1ah — Grade D rests on a person's word alone
// canon:0ntazy — A confidential source's grade in a published case cannot equal a named source's
// canon:qbvmsv — A withheld source's document counts one letter lower in a published case, unless it is shown independently to be genuine
// canon:83qa0p — Testimony credited only to the team or the project counts only beside an independent corroborating leg
// canon:fp5ec8 — Strength is one answer per axis, over two populations, reported side by side and never composed
// canon:0fa375 — Derivation through nested inquiries has a depth bound, and reaching it is undetermined
// canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
export const gradeFinding: (
  version: string,
  facts: ChainFacts,
  finding: string,
) => Outcome<Strength, GradingVersionUnknown | FindingNotGiven> = gradeFindingImpl;

/** Takes a grading version and a chain, and returns the strength of every finding given, by its key, each the one
 *  `gradeFinding` gives for it; or refuses a version never published. It reads the whole chain once, so what it costs
 *  grows with the chain and not with the findings times the chain. Never throws. */
// canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
export const gradeChain: (
  version: string,
  facts: ChainFacts,
) => Outcome<ReadonlyMap<string, Strength>, GradingVersionUnknown> = gradeChainImpl;

/** Takes a strength and returns it as an edition freezes it: one state and letter per axis. */
// canon:wv1dww — A leg on another published finding takes that finding's grade, names its edition, and is no stronger
export const freezeStrength: (strength: Strength) => FrozenStrength = freezeStrengthImpl;

// ---- the bar ----

/** The standard of evidence a project declares: a letter for capture and one for connection, `null` on an axis it
 *  leaves unset, which is an absence and never a lowest letter. It sets at least one, and capture has no D. A
 *  project that declares no bar has `null` in place of a bar, the one form of having none. */
// canon:qf0mbd — A project's bar is a grade for capture and one for connection, with testimony shown beside them
// canon:5mhwtg — A project that declares no bar has none, stated as absent and never as zero
// canon:8399w9 — Capture grade
export type Bar =
  | { readonly capture: Exclude<GradeLetter, "D">; readonly connection: GradeLetter | null }
  | { readonly capture: null; readonly connection: GradeLetter };

/** How a strength stands to a bar: it meets it on every axis the bar sets, it falls short on those named, or there
 *  is no bar. */
export type AgainstBar =
  | { readonly stands: "meets" }
  | { readonly stands: "short"; readonly on: readonly ("capture" | "connection")[] }
  | { readonly stands: "no_bar" };

/** Takes a bar, or `null` for none, and a strength, and returns how the strength stands to it. An axis the bar sets
 *  and the strength does not grade, unrated or undetermined, falls short. It decides nothing: what falling short
 *  refuses is its caller's. */
// canon:qf0mbd — A project's bar is a grade for capture and one for connection, with testimony shown beside them
// canon:30aymh — The bar is never a gate on strength, a leg or concluding; it refuses mechanically at publication and an outward act
export const againstBar: (bar: Bar | null, strength: FrozenStrength) => AgainstBar = againstBarImpl;
