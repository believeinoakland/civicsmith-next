// The contract of `slice/case-check-forms`: the one table of the checks a case is held to before anyone signs, and the
// words in which what they find is told: a fault, a want, a cause for which a prepared case is void, and a notice.
//
// It says which checks there are, what each wants, what voids it and what tells of that, and judges nothing. How a check
// is judged, how a case is composed, and what an owner acknowledges are `slice/case-checks`'; when a prepared case is
// void is kept by `slice/case-preparation`. The checks anybody can run on a case's document are `slice/case-judging`'s,
// and what the published record would refuse is `slice/publication`'s to say. It keeps no table, has no handle and
// starts nothing.
//
// Rule: what may be told. A fault, a want or a notice that would tell of a person, a source or a tie is told to owners
// alone, and none says who a source or an unnamed member is, why a timestamp may not be shown, or that a member has left.
// `slice/case-checks`, which alone finds them, keeps to it.

import type { ActDetail, ListPart, OutcomeKind } from "@civicsmith/found-rule-questions";
import type { ReceivedLetter } from "@civicsmith/intake-capture";
import type { AsData, HoldRelease } from "@civicsmith/intake-file-safety";
import type { Shown } from "@civicsmith/intake-sources";
import type { Branded, Id, Instant } from "@civicsmith/kernel-grammar";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import type { Actor } from "@civicsmith/kernel-store";
import type { Axis, FrozenStrength } from "@civicsmith/slice-basis";
import type { DebtStands } from "@civicsmith/slice-bias";
import type { FindingRole, LeftOutThing, MachineDraft } from "@civicsmith/slice-case-document";
import type { EntryKey } from "@civicsmith/slice-case-drafts";
import type {
  AsShown,
  CannotCarry,
  CreditedFor,
  Lacking,
  LeavesOut,
  WhereToGet,
} from "@civicsmith/slice-case-evidence";
import type {
  CaseDay,
  HomeDetail,
  ShownGenuine,
  StandardAccess,
  TimelineItem,
  WhyNoneStated,
} from "@civicsmith/slice-case-facts";
import type {
  CheckFault,
  DocumentCheck,
  HourToldBy,
  MarkedText,
  RecordCheck,
  SeemsMismarked,
  StatedCheck,
  StatedFault,
} from "@civicsmith/slice-case-judging";
import type { CandidateId, ToDisclose } from "@civicsmith/slice-contradiction";
import type { ImportedFindingRef } from "@civicsmith/slice-import";
import type { QuestionId } from "@civicsmith/slice-inquiry";
import type { WeeksToOpen } from "@civicsmith/slice-network";
import type { LookAgain } from "@civicsmith/slice-project-stances";
import type { EditionRef, EntryRef } from "@civicsmith/slice-public-docket";
import type { EditionRefusal, RemovedFrom } from "@civicsmith/slice-publication";
import type { CopyUnmade, CoveredCopy, CoverUnmade } from "@civicsmith/slice-renditions";
import type { EvidencePart, MissingToldTo } from "@civicsmith/slice-review-copies";
import type { EntityId } from "@civicsmith/substrate-entities";
import {
  CHECK_VOIDS as CHECK_VOIDSImpl,
  CHECKED as CHECKEDImpl,
  FORESEEN_VOIDS as FORESEEN_VOIDSImpl,
  UNREAD_AS as UNREAD_ASImpl,
  WANTED_AS as WANTED_ASImpl,
} from "./src/checked.ts";

// ---- the checks ----

/** One rule of a determination: by the determination's id, the norm, and the portion, `null` for the whole. */
// canon:c4nwjv — A determination names one act and one or more norms, with one of five outcomes for each norm
export type RuleOf = {
  readonly determination: Id<string>;
  readonly norm: Id<string>;
  readonly portion: string | null;
};

/** Which owner acknowledged something, and when. */
// canon:kz6rn4 — The disclosure is stated and attributed
export type Acknowledged = { readonly by: Actor; readonly at: Instant };

// A fault is a check that fails, by its code; a want is what the case can't state yet, and names the check it would
// fail; a notice stops nothing. `CHECKED` has the checks that need the record, what the published record would refuse,
// and those of the document that a want stands for. Every other is judged over the document's text, which doesn't change.

/** Where a fault is, as `slice/case-judging` says it. */
type FaultPlace = Omit<CheckFault, "check" | "hour">;
/** No such place: of a fault that says where it is otherwise, or not at all. */
type NoPlace = { readonly [Place in Exclude<keyof FaultPlace, "said">]: null } & { readonly said?: never };
/** One fault: the check, of either kind, and where; for a person named without a recorded basis, or a name that would
 *  tell of a source, that name, or the address or number that the case's own words hold (`home_detail_told`), `null`
 *  where it is what a copy covers; what tells the hour, for `hour_told`; and who may be told of it: whoever reads a review
 *  copy, the members who have joined, or the owners alone, where why would tell of a person, a source or a tie. Of a
 *  withdrawal that waits, that one waits is all that is said, and never at which document, though the owner may see it.
 *
 *  `not_publishable` is that the published record would refuse the case as it stands (`foreseeEdition` of
 *  `slice/publication`), by its own reason `why`, and, where a docket entry stands in the way, which: a document that
 *  was deleted as unlawful to hold and that no owner let in again. Each is told of a next edition too, whatever an
 *  earlier one was allowed. Where the reason lies behind a document, in the archive it was cut from or the file its row
 *  came from, the document is named and not what is behind it. It is told to owners alone. The finding does without the
 *  document, or an owner acts on the entry in the docket.
 *
 *  What is to be done of each thing that tells the hour (`HourToldBy`):
 *  - `timestamp`, `archived_copy`: it is left out (`leaveOutOfCase` of `slice/case-evidence`), or the finding does
 *    without the document;
 *  - `signed_account`: it is left out, or signed anew without the time;
 *  - `older_id`: the material is captured again;
 *  - `no_day`: a member states the day the material came in;
 *  - `receipt_id`: the words it stands in are written again, or the case does without them;
 *  - `draft_words`: they are written again;
 *  - `record_words`: whoever keeps them changes them, or the case does without;
 *  - `instant`, `order`: nothing by a member. Preparing states each such moment by its day and lists the material in
 *    the order of the digests, so one of these is our fault.
 *
 *  `unmade` says that the check could not be made and found nothing: then it has no place, and whether the case would pass
 *  it is undetermined; and `not_publishable` has no `why`.
 *
 *  A person is named by any name the record holds of them, wherever the team's own words stand, what it says of a
 *  document, a member's signed account of one and an observation that the case carries whole among them, compared without case, spacing and punctuation, but with its accents, so "Jose" isn't
 *  found where the record holds "José" alone. It counts where it is written as the record writes it: each word that
 *  begins there with a capital does in the case too, or, of a name kept all in capitals, the last. In a script that has
 *  capitals, words with none among them never count, though the record writes the name so. One of two to twelve words
 *  that doesn't count is told in a notice (`name_in_small_letters`), and one word in small letters, which may be any word,
 *  in none. A name that may mean several people is borne out where the case has a basis for one.
 *
 *  Of whom the draft tells of by title alone, any name in the case's own words is one without a basis, and in a document's
 *  words is not. Nor is it in a member's signed account or observation, which no owner can write otherwise and which stands
 *  as it is: each name of theirs there, whole or one word of it, is told in that notice, and the owners may tell of them by
 *  name, have the member write it anew, or do without it. One word of a name by itself, which may be anybody's, is told in that notice in each text that has it, for
 *  the owners to judge before they sign (`nameFinder` of `slice/case-drafts`). Nor has a title a basis that the case says
 *  of two persons who have the one name: the draft then names whom it means by a name that only they have.
 *
 *  In a member's own matter, a person named as a private party, or on their consent alone, is one named without a basis
 *  (`person_without_basis`).
 *
 *  What the case states of a rule, or a member's words that accuse, stands by its own places (`StatedFault`). A member
 *  writes such words again, so that they say what was done and don't call it a breach. */
// canon:k69p2v — The publication checks run in full, without writing anything, before the first step of signing
// canon:t404bk — A missing basis refuses publication before it starts, naming the person to the publisher only
// canon:h3n85m — A case cannot be published while a hunch it leans on is uncleared
// canon:2s39kf — The attribution level decides how the member's testimony counts, and the answer never names the member
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
// canon:10edsg — A member's own matter with a public body is helped in a hidden project of their own, and nothing about the private person is ever published
// canon:xxcn1b — A document deleted as unlawful to hold is refused when it is brought again, unless an owner records a reason
export type CaseFault = {
  readonly told: MissingToldTo;
  readonly unmade: boolean;
  /** The act and the rule that a fault at a determination is of, by themselves: its place tells neither once the draft's
   *  rules have changed. `norm` and `portion` are `null` where it is of no one rule; and all of it, of any other fault. */
  readonly about: ActAndRule | null;
} & (
  | ({ readonly check: "withdrawal_waiting"; readonly name: null; readonly hour: null } & NoPlace)
  | ({ readonly check: "hour_told"; readonly name: null; readonly hour: HourToldBy } & FaultPlace)
  | ({
      readonly check: Exclude<DocumentCheck | RecordCheck, "withdrawal_waiting" | "hour_told">;
      readonly name: string | null;
      readonly hour: null;
    } & FaultPlace)
  | ({
      readonly check: StatedCheck;
      readonly of: Omit<StatedFault, "check">;
      readonly name: null;
      readonly hour: null;
    } & NoPlace)
  | ({
      readonly check: "not_publishable";
      readonly why: EditionRefusal | null;
      readonly by: EntryRef | null;
      readonly name: null;
      readonly hour: null;
    } & FaultPlace)
);

/** An act, by its determination, and a rule set beside it. */
export type ActAndRule = {
  readonly determination: Id<string>;
  readonly norm: Id<string> | null;
  readonly portion: string | null;
};

/** What a case says of a conflict in the record: in tension and not yet resolved; explained, and not yet shown; held
 *  irreconcilable by the team; or that the finding rests on a side in conflict with a record not shown, which is
 *  highlighted, and is said where the owner, or not every member, may see the other side. That last sentence could point
 *  to a source: whoever shows an owner that the case would say it, or says it, tells them so, and that they may leave the
 *  finding out instead. */
// canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
// canon:cg6zej — Publication ceremony
export type ConflictStated = Exclude<ToDisclose["standing"], "unseen"> | "record_not_shown";

/** What stands for a contradiction where a finding of the case cites a duty and something that not all the project may see
 *  says otherwise than the project's own papers of whether the duty was owed, or when: that its law or order began later,
 *  had ended or gave way, or that what set it running was on another day or was called off; or of whether an exception
 *  excused it. The case states that as `record_not_shown` too, and none of the publisher's words stand beside it. */
// canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
// canon:xpbt1b — What would fall due after its source ended is no longer owed
export type EndUnshown = Branded<string, "EndUnshown">;
/** Of such a one: the leg that cites the duty; and `last`, for an owner who may see what says otherwise alone, the last day
 *  in force by that, `exact` or the latest it may be, and what shows it, by the id of what its page opens by, `null` where
 *  that isn't found; `null` where it is of no end or gives none, or the owner may not see it (`unseen`). */
export type EndToldOtherwise = {
  readonly leg: number;
  readonly last: { readonly day: string; readonly exact: boolean; readonly of: Id<string> | null } | null;
};

/** The same of a rule that a finding of the case is measured by, or that the case sets beside an act: something that not
 *  all the project may see says otherwise than the project's own papers whether the rule was in force on the day by which
 *  the case tells it, or whether it bound the office, or, where the case states an outcome by the rule's list, whether
 *  another law of that list was in force. One for a finding, a rule, with its portion, and an office, whichever
 *  of its legs name the rule; and one for each act that is judged by it. And the same of the act itself, once for each
 *  determination: when it was, or that it took place; of the event that a leg says met a duty or used a power; and of any
 *  other event that the case has on its timeline, once, beside one finding. A paper that the case itself carries tells no
 *  act and no event so, since that is shown. An event in it is a part by itself, with `|` beside it and no blank:
 *  `event|EVT-…` of the timeline, and the duty or the power, `|` and the event of one that met or used it. */
// canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
// canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
export type RuleUnshown = Branded<string, "RuleUnshown">;
/** Of such a one: the rule, or `null` where it is of the act or the event itself; and where the case speaks of it, at a leg
 *  of the finding, in what was determined of an act, or on its timeline, by the event.
 *  What says otherwise is told to nobody here: an owner who may see it (`unseen` is `false`) reads it on the page of the
 *  rule, the act or the event. */
export type RuleToldOtherwise = {
  readonly rule: Id<string> | null;
  readonly at: { readonly leg: number } | { readonly determination: Id<string> } | { readonly event: Id<string> };
};

/** What may give a person's race, ethnicity, sex, age or the like in a case, as the program found it by itself: a
 *  calculation that goes by columns whose headings read as such a fact, which is a guess from a few words, where nothing
 *  that the case calls material names that calculation; or a person named on another basis than their position, in a case
 *  that calls such a fact material, with no reason for naming them beside one. */
// canon:ew2jnz — A published case gives a person's race, ethnicity, sex, age or the like only where that is material to the case
// canon:2d7jtz — A published case names a private person beside their race, ethnicity, sex, age or the like only where that is material to the case and its owners say why
export type PersonFactFound =
  { readonly calculation: Id<"CALC">; readonly headings: readonly string[] } | { readonly name: string };

/** That what the case may say of an act would fit another act too: the act, by its determination; each detail that the case
 *  doesn't tell of it, which reads the same whether the record lacks it or it may not be published; the other acts that the
 *  project sees and that hold all that is told, of those the owner may see, twenty at most; and `mayBeMore`, that others may
 *  be, not all of that day having been looked through, or one being out of the owner's sight. */
// canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
export type ActFits = {
  readonly determination: Id<string>;
  readonly lacks: readonly ActDetail[];
  readonly alike: readonly Id<string>[];
  readonly mayBeMore: boolean;
};

/** What a case can need and not have yet. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type Wanted =
  /** An observation, or a member's word for a document, has no level of credit in force, chosen for this edition or kept
   *  from the last (`CreditShown` of `slice/case-evidence`); or the publisher has not said how they would be named. Whose
   *  it is is not said. */
  // canon:9xr2xx — Choose how I am named for my observation in a case
  | { readonly want: "credit"; readonly for: Exclude<CreditedFor, "everything_else"> }
  /** The level in force for an observation, or a member's word for a document, is kept from the last edition, and its
   *  member has not been asked again for this one (`askForCredits` of `slice/case-evidence`). Once asked it is wanted
   *  no more, whether or not they answer. Whose it is is not said. */
  // canon:9xr2xx — Choose how I am named for my observation in a case
  | { readonly want: "credit_asked"; readonly for: Exclude<CreditedFor, "everything_else" | "publishing"> }
  /** A photo that wasn't public, one that only supports a finding included, that no member has checked, or of which none
   *  has said whether it shows a list of private persons (`markPhoto` of `slice/renditions`). */
  // canon:wzpvt6 — Every photo in a case that wasn't public is checked by members before signing, and one whose format can't be covered stops the signing
  | { readonly want: "photo_check"; readonly document: Id<string> }
  /** No member looked through the document for a person's home address or telephone number, as it stands, for this case
   *  (`checkHomeDetails` of `slice/case-evidence`). */
  // canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address in one that wasn't public
  | { readonly want: "home_details_check"; readonly document: Id<string> }
  /** Civicsmith can't tell whether a standard that is sold stands in this file, whose words aren't all read, or which has
   *  others in it, or may: of an archive, a file there. It may be one published in an earlier edition or on the docket,
   *  where a document of this one adds to a text that may be in it. A member opens it and says so (`saySoldText` of
   *  `slice/renditions`). It is wanted only where the team holds or held such a standard, and again once another is
   *  declared. */
  // canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
  | { readonly want: "sold_text_check"; readonly document: Id<string> }
  /** What is to be covered in a document can't be, and why: a member marks the other places where it stands, says that it
   *  is no person's where that is so, or the finding does without the document. */
  // canon:3m9ae9 — A passage to be removed that still stands elsewhere in the document stops the copy, unless the member lets it stand
  // canon:5xvd8y — Where relied-on material cannot travel whole, the team finds a presentable copy, stops relying on it, or moves the finding to supporting
  | { readonly want: "cover"; readonly document: Id<string>; readonly why: AsData<CoverUnmade> }
  /** The copy of a photo, of a document a member supplied or of one in which something is covered is still being made; or
   *  what keeps the file back, or the archive it was cut from, will pass, such as a scan that is under way. */
  // canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
  | { readonly want: "copy"; readonly document: Id<string> }
  /** No copy can be made of a photo, whatever finding rests on it, or of a document a member supplied that a relied-on
   *  finding rests on, and why. A photo never travels as its fingerprint for want of a copy. */
  // canon:wzpvt6 — Every photo in a case that wasn't public is checked by members before signing, and one whose format can't be covered stops the signing
  // canon:5xvd8y — Where relied-on material cannot travel whole, the team finds a presentable copy, stops relying on it, or moves the finding to supporting
  | { readonly want: "other_material"; readonly document: Id<string>; readonly why: CopyUnmade }
  /** A conflict in the record bears on a finding and no owner has acknowledged it; and what the case would say of it. Of
   *  one whose other side the owner may not see (`unseen`), that and no more is said. `end` is there for an `EndUnshown`
   *  and a `RuleUnshown`. */
  // canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
  // canon:kz6rn4 — The disclosure is stated and attributed
  // canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
  // canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
  | {
      readonly want: "conflict_acknowledged";
      readonly finding: QuestionId;
      readonly conflict: CandidateId | EndUnshown | RuleUnshown;
      readonly end?: EndToldOtherwise | RuleToldOtherwise;
      readonly stated: ConflictStated;
      readonly unseen: boolean;
      readonly shown: AsShown;
    }
  /** The case can't show all that would confirm the capture of a document a relied-on finding rests on, `lacking`
   *  saying what it can't, and no owner has said why it relies on it all the same; and when that was last asked for
   *  again for this draft, `null` for never: before it can be acknowledged it is asked for, but as `acknowledgeForCase`
   *  of `slice/case-checks` says. */
  // canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
  // canon:0pr841 — Publish a document whose co-attestation failed, by an acknowledgment
  | {
      readonly want: "self_attested_acknowledged";
      readonly document: Id<string>;
      readonly lacking: readonly Lacking[];
      readonly askedAgain: Instant | null;
      readonly shown: AsShown;
    }
  /** The case withholds the source of this document or observation, and no owner has said how that source knows, or
   *  that it is not safe to say (`sayHowTheyKnow` of `slice/case-evidence`). */
  // canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
  | { readonly want: "how_they_know"; readonly material: Id<string> }
  /** A member whose word for a document of a withheld source the case would carry hasn't said whether they know who
   *  that is, which the case states (`unsaid` of `SourceHere` of `slice/case-evidence`). It is asked of them
   *  (`askForCredits` there), and is met by `sayKnowsSource` of `intake/sources`, or, of one who may not see the
   *  source, as they choose their level. Which of the two, and whose word it is, is not said. */
  // canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
  | { readonly want: "knows_source"; readonly for: { readonly attested: Id<string> } }
  /** What shows this document genuine came without its words from another copy of the team's (`GenuineKept` of
   *  `intake/sources`), so a member states it again before the case can. */
  // canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
  | { readonly want: "genuine_stated"; readonly document: Id<string> }
  /** The project is a member's own matter, and its owner has not said, of the case as it stands, that nothing in it is
   *  about a private person the matter concerns, which no check can read in the words. */
  // canon:10edsg — A member's own matter with a public body is helped in a hidden project of their own, and nothing about the private person is ever published
  | { readonly want: "own_matter_stated"; readonly shown: AsShown }
  /** What was `found` may give such a fact of a person, and no owner said, of it and of the case's words as they stand,
   *  that it gives none. It is met too by saying in the draft why the fact is material, with the calculation; or why
   *  the person is named beside it; or by doing without. One word of an owner is of all that was found. */
  // canon:ew2jnz — A published case gives a person's race, ethnicity, sex, age or the like only where that is material to the case
  // canon:2d7jtz — A published case names a private person beside their race, ethnicity, sex, age or the like only where that is material to the case and its owners say why
  | { readonly want: "person_facts_said"; readonly found: readonly PersonFactFound[]; readonly shown: AsShown }
  /** The owner who prepares the case hasn't confirmed, of its words as they stand, how each part is marked: as fact, or as
   *  an opinion, a question, a reason or a comment. It is asked of every case, once its text is whole, with each text
   *  marked as something else than fact (`own`), all others being stated as fact, and with what seems to be marked wrongly,
   *  as fact too (`seemsMismarked` of `slice/case-judging`), which finds not every claim put as an opinion: whoever shows
   *  it says so. Any later edit, of how a sentence is stated too, asks again, and another owner's word doesn't
   *  serve. */
  // canon:1ps0f1 — Civicsmith checks the marking of facts and opinions in a case, and then its publisher confirms it
  // canon:cg6zej — Publication ceremony
  | {
      readonly want: "marking_confirmed";
      readonly own: readonly MarkedText[];
      readonly seems: readonly SeemsMismarked[];
      readonly shown: AsShown;
    }
  /** The case states an outcome of an act, and what it may say of that act would fit another too. It is met by a document in
   *  the case that gives a detail by which they differ, by merging two events that are one, or by taking the act out. */
  // canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
  // canon:cg6zej — Publication ceremony
  | ({ readonly want: "act_told_apart" } & ActFits)
  /** Something missing from another team's finding, or not shown of it, has no words yet from whoever accepted it: one
   *  that a leg rests on, or, in `accepted`, one that a determination does. */
  // canon:tzstsc — A leg on another team's finding is refused unless an acceptance of the named edition is in force
  | ({ readonly want: "acceptance_words" } & (
      | { readonly finding: QuestionId; readonly leg: number }
      | { readonly accepted: ImportedFindingRef }
    ))
  /** A finding chosen for the case, or something it rests on, is not one this owner may see; it is named by its entry
   *  in the draft. Another owner who may see it can prepare the case. */
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  | { readonly want: "in_your_sight"; readonly entry: EntryKey }
  /** The record doesn't hold what would overturn a finding of the case, nor that anyone accepted that nothing was named:
   *  nobody said either, or what was said was removed for good. */
  | { readonly want: "falsifier_stated"; readonly finding: QuestionId }
  /** A leg can't stand in the case as it cites its thing: what it quotes can't be shown beside what is covered in its
   *  document, and it cites a whole paragraph, or another passage; or it rests on a connection or an occurrence that the
   *  record derives no more, or a connection that it doesn't derive as of the day the leg names, and cites it as it stands
   *  now, or does without. */
  | { readonly want: "cited_again"; readonly finding: QuestionId; readonly leg: number }
  /** A calculation can't be stated until a member acts: nobody has had its workbook recomputed, or its file couldn't be
   *  read then; the workbook can't travel whole; no cell of it gives a result; it comes to something else now, what it
   *  came to is kept only in part, and it is made again; or a frozen table of what an office did, or events that a member
   *  picked, lie beneath it (`ToldBy.ofActs` of `substrate/like-cases`), or whether they do can't be told, by which it
   *  goes into no case: the finding rests on something else. Or it goes by a column of people's race, ethnicity, sex, age
   *  or the like, which a member called material to the case, and something that it was made of isn't known to have been
   *  public, or can't be told (`InputDocuments.whole` of `substrate/analysis`; `people_list`): no figure of it stands in a case then, however large. */
  // canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
  // canon:fp4kz9 — What the case file holds
  | {
      readonly want: "calculation_stated";
      readonly calculation: Id<"CALC">;
      readonly why: "not_recomputed" | "not_whole" | "no_result" | "kept_in_part" | "acts_table" | "people_list";
    }
  /** A part of the case could not be read from the record, so it cannot be stated, nor stated to be empty. It stands
   *  beside what else is wanted of a part that isn't stated. */
  // canon:8ghvb1 — Undetermined is a first-class answer
  | { readonly want: "readable"; readonly part: EvidencePart }
  /** The draft holds commentary or narrative, or a sentence framed under a declared bias, which no case carries. */
  // canon:j08amc — A draft may carry a non-factual passage only labeled, and a published case only its author's opinion, marked as one
  // canon:vkwbhb — Framing under a bias statement stays in drafts and working products
  | { readonly want: "factual_only" }
  /** The team has no public address yet, which every case gives as its point of contact. */
  // canon:e21jw9 — A case's point of contact is the team's public page, and its status and challenges are the docket's
  | { readonly want: "team_address" };

/** Something the case needs and does not have yet, for want of which part of it cannot be stated; and who may be told
 *  that it is wanted. To the owners alone: a word for a document, which tells that it came off the record; how a source
 *  the case withholds knows, who knows them and what shows their document genuine, which tell that somebody unnamed gave
 *  it; a conflict; a part out of the owner's sight; a document nothing confirms; a member's own matter; and
 *  which acts of the record what is said of one fits. To the members
 *  who have joined at most: an observation with no level chosen, or whose member is to be asked again; a file to be
 *  opened for a text that is sold. */
// canon:g13t55 — A review copy is taken from a draft, and the checks' refusals become its list of what is missing
// canon:t404bk — A missing basis refuses publication before it starts, naming the person to the publisher only
export type CaseWant = {
  readonly told: MissingToldTo;
} & Wanted;

/** Why a check would no longer hold: what moved. `edition_overtaken` is that another edition of the case was published
 *  since, another edition it states moved on, or another case published a version of a finding it states;
 *  `material_deleted`, that something it brings was deleted for cause. `check_fails` is a check with no cause of its own
 *  here, or one whose cause is told to owners alone: a person named without a basis or on another than was recorded, a
 *  tie, evidence that is not independent, or that the case was prepared in another form than this program writes.
 *  `checkCase` of `slice/case-preparation` tells an owner which. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:v61dms — A wrong mark on a photo is withdrawn with a reason by any member who can see the photo, and never erased
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
export type MovedCause =
  /** Whoever prepared it is an owner no more, or may no longer see all that it rests on. */
  // canon:ebenw9 — Before publication, each publishing member attests that they have no undeclared tie
  | "preparer_changed"
  /** The project or a finding came to be a counsel matter. */
  // canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
  | "counsel_matter"
  /** A finding it pins is at another version, or its strength reads otherwise, or the project concludes it no
   *  longer. */
  | "finding_moved"
  /** What may be published of a source changed, a withdrawal that waits included, or who knows one the
   *  case withholds, how that one knows, or what shows their document genuine. */
  | "source_lapsed"
  /** An acceptance of another team's finding lapsed, or its issues changed. */
  | "acceptance_lapsed"
  /** A photo's marks, a document's copy, or a member's word on what is covered or is a person's changed; or something was
   *  left out for the hour it tells, or put back. */
  | "copy_lapsed"
  /** A document, a question or a comment it states was removed, or a document was taken out of use; or a member limited to
   *  named projects one that a rule alone brings. */
  | "material_removed"
  /** A member chose another level of credit. */
  | "credit_changed"
  /** The project declared another bar. */
  | "bar_changed"
  /** The declared bias in force changed. */
  | "lens_changed"
  | "stake_changed"
  /** A conflict in the record came to bear on a finding, or one it states moved. */
  | "conflict_moved"
  /** A calculation it states changed, its method note or a check of it included. */
  | "calculation_changed"
  /** A standard it states is held otherwise now: how its text may be had, or whether it binds the body; or of one that it
   *  doesn't name it came to be told that a document it brings holds its text, or may, or no more; or a member's word on
   *  what stands in a file holds no longer, or is another. */
  | "standard_changed"
  /** A register's row it states changed, went or came back. */
  | "register_changed"
  /** The team's outward acts, or the risk class a member stated, changed. */
  | "actions_changed"
  /** A determination on a finding of the case was made or replaced, or came to read undetermined or live; something that
   *  an outcome it states was worked out from changed, or a release corrected the list or the calendar it was worked out
   *  by; what shows how a rule stood, or when the act was, may be published no more; or an outcome was carried to the
   *  case, withdrawn, or came to hold or not to; or the event of an act or of a cure was withdrawn or brought back. One that waits for a held case to be published changes nothing until it
   *  waits no more. */
  // canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
  | "determination_changed"
  /** What the project's own sight holds against a claim of the case is other than it was: something was connected as
   *  cutting against it, a suggestion against it came, was taken up, connected or set aside, an owner said that another
   *  answer speaks against it or no longer does, or any of it was expunged; or something that the case names only as left
   *  out, or whose words a suggestion set aside may quote, went, was limited to projects or was deleted for cause. */
  // canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
  | "left_out_changed"
  | "edition_overtaken"
  | "material_deleted"
  | "check_fails";

/** Which of what `determination_changed` stands for it was:
 *  - `worked_out`: what Civicsmith's statement of a rule was worked out from, or whether it still reads so;
 *  - `cause`: what was said of why the rule wasn't followed;
 *  - `same_act`: another determination of the same act was made or changed, which the case may have to name;
 *  - `outcome`: an outcome was carried to the case, withdrawn or stated anew, or came to hold or not to;
 *  - `withdrawn`: the event of an act it states, or the one behind what put a breach right, was withdrawn as recorded by
 *    mistake, or brought back, as far as all its project could see;
 *  - `act_fits`: whether what the case says of the act fits another act of the record too;
 *  - `list`: a release corrected the list or the calendar a rule was worked out by. */
// canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
export type RuleMoved = "worked_out" | "cause" | "same_act" | "outcome" | "withdrawn" | "act_fits" | "list";
/** One of them, with the determination that the case states whose act it is of, `null` where that isn't told. It stands
 *  beside `determination_changed`, which alone is told to whoever may not see all that the case rests on: which it was
 *  would tell them that the case states an outcome, or that the record has another act like it. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export type RuleMovement = { readonly what: RuleMoved; readonly determination: Id<string> | null };

/** What tells that something a check covers moved.
 *  - By a feed, one undone included: `stances` (`projectChangedAfter` of `slice/project-stances`), `questions`
 *    (`questionsChangedAfter` of `slice/inquiry`), `conflicts` (`contradictionsChangedAfter` of `slice/contradiction`),
 *    `imports` (`importChangesAfter` of `slice/import`), `sources` (`attributionsChanged` of `intake/sources`),
 *    `file_use` (`useChangesAfter` of `intake/file-safety`), `removals` (`documentsGone` of `intake/withholding` and
 *    `observationsChangedAfter` of `slice/content`), `rows` (`rowsMovedAfter` of `slice/registers`), `norms`
 *    (`normsChangedAfter` of `substrate/norms` and `bindingsChangedAfter` of `substrate/norm-binding`), `lens`
 *    (`lensMovedAfter` of `slice/bias`), `published` (`movesAfter` of `slice/publication`), `evidence`
 *    (`evidenceMovedAfter` of `slice/case-evidence`), `outward_acts` and `determinations` (the slots of `slice/case-checks`), and
 *    `acknowledged` (what owners acknowledged there).
 *  - `pinned`: by the act, the copy or the mark its owner gives of how a thing stands, compared with the one the case
 *    was composed from, so that one undone is seen too: a photo's marks and a document's copy, a calculation with its
 *    checks, whether what it was given still reads the same, a tie disclosed to the project, which legs share an
 *    origin, and a connection or an occurrence that a leg rests on.
 *  - `now`: by how the thing stands at each look, read at once and without a caller, since its owner tells of no
 *    change: a stake, the counsel mark, a withdrawal that waits, what the published record would refuse
 *    (`foreseeEdition` of `slice/publication`), what the project itself sees held or suggested against the case's claims,
 *    whether something that not all the project may see still tells otherwise of a duty (`EndUnshown`), of how a rule stood or of when an act or an event was (`RuleUnshown`),
 *    whether the lists and calendars it names are still shipped (`ruleFiles`
 *    there), whether a document that only shows how a rule stood was limited to projects, whether a comment's words or a reader's name were expunged
 *    (`saidExpunged` of `slice/review-copies`), whether whoever prepared the case is an owner still and may see what it
 *    states, and the basis and cites of each person it names (`draftHeld` of `slice/case-drafts`). Of a thing not open
 *    to every member the case keeps which projects open it: it is seen by whoever has joined one, or, of a question,
 *    while one isn't hidden. One made and undone between two looks goes unseen. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export type MoveTold =
  | "stances"
  | "questions"
  | "conflicts"
  | "imports"
  | "sources"
  | "file_use"
  | "removals"
  | "rows"
  | "norms"
  | "lens"
  | "published"
  | "evidence"
  | "outward_acts"
  | "determinations"
  | "acknowledged"
  | "pinned"
  | "now";

/** One check's line in the table: `wants`, what is wanted where it would fail for want of something; `voids`, what a
 *  prepared case is void by once it fails; `told`, what tells of that; `asOf`, whether it is judged as things stand or
 *  as they stood when the case was prepared; and `last`, whether the last look asks it too, which waits for nothing.
 *  Each list is exact. A line that says neither of the last two is judged as things stand, by the last look too. */
export type CheckedLine<W, V, T, A = "now", L = true> = {
  readonly wants: Readonly<W>;
  readonly voids: Readonly<V>;
  readonly told: Readonly<T>;
  readonly asOf: A;
  readonly last: L;
};

type CheckRow = CheckedLine<Wanted["want"][], MovedCause[], MoveTold[], "now" | "prepared", boolean>;
type CheckTable = Readonly<Record<RecordCheck | StatedCheck | "not_publishable", CheckRow>> &
  Readonly<Partial<Record<DocumentCheck, CheckRow>>>;

/** The table itself, where every cause and every want but an unreadable part stands in some row; else nothing. */
type EachOnce<T extends CheckTable> = {
  [C in keyof T]: T[C] extends CheckRow ? T[C]["wants"][number] | T[C]["voids"][number] : never;
}[keyof T] extends infer Met
  ? [Exclude<MovedCause | Exclude<Wanted["want"], "readable">, Met>] extends [never]
    ? T
    : never
  : never;

/** The one table of the checks. Every function that judges a case goes by it, and a check, a cause or a want that lacks
 *  in it does not compile. `determination_overstated` is a check both of what the case states of rules and of its
 *  document, and has one row. `words_accuse` is told by the look alone, since a release may add a word. A row with no cause is judged of the moment and the words the case was prepared with, and so
 *  is what was lacking to confirm a document: something that came since makes no case untrue. */
// canon:k69p2v — The publication checks run in full, without writing anything, before the first step of signing
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export const CHECKED: EachOnce<{
  readonly counsel_matter: CheckedLine<[], ["counsel_matter"], ["now"]>;
  readonly finding_moved: CheckedLine<[], ["finding_moved", "bar_changed"], ["stances", "questions", "pinned"]>;
  readonly contradiction_undisclosed: CheckedLine<
    ["conflict_acknowledged"],
    ["conflict_moved"],
    ["conflicts", "acknowledged", "now"]
  >;
  readonly material_not_in_use: CheckedLine<
    [],
    ["material_removed"],
    ["file_use", "removals", "questions", "stances", "now"]
  >;
  readonly source_not_consented: CheckedLine<[], ["source_lapsed"], ["sources", "now"]>;
  readonly withheld_source_misstated: CheckedLine<
    ["knows_source", "genuine_stated"],
    ["source_lapsed"],
    ["sources", "evidence"]
  >;
  readonly self_attested_misstated: CheckedLine<[], ["check_fails"], ["acknowledged"], "prepared", true>;
  readonly withdrawal_waiting: CheckedLine<[], ["source_lapsed"], ["now"]>;
  readonly person_without_basis: CheckedLine<
    ["credit", "credit_asked", "own_matter_stated"],
    ["credit_changed", "check_fails"],
    ["evidence", "acknowledged", "now"]
  >;
  readonly acceptance_lapsed: CheckedLine<[], ["acceptance_lapsed"], ["imports"]>;
  readonly statement_unconfirmed: CheckedLine<[], ["edition_overtaken"], ["published"]>;
  readonly copy_outdated: CheckedLine<[], ["copy_lapsed"], ["pinned"]>;
  readonly home_details_unchecked: CheckedLine<["home_details_check", "cover"], ["copy_lapsed"], ["evidence"]>;
  readonly private_list_told: CheckedLine<[], ["check_fails"], ["pinned"]>;
  readonly home_detail_told: CheckedLine<[], ["check_fails"], ["pinned", "now"], "now", false>;
  readonly person_fact_unsaid: CheckedLine<["person_facts_said"], ["check_fails"], ["acknowledged", "now"]>;
  readonly unpublished_reference: CheckedLine<[], ["check_fails"], ["published"]>;
  readonly independence_misstated: CheckedLine<[], ["check_fails"], ["questions", "sources", "pinned"], "now", false>;
  readonly edition_misstated: CheckedLine<[], ["edition_overtaken"], ["published"]>;
  readonly tie_undisclosed: CheckedLine<[], ["check_fails"], ["pinned"]>;
  readonly standard_misstated: CheckedLine<["sold_text_check"], ["standard_changed"], ["norms", "pinned"]>;
  readonly stake_misstated: CheckedLine<[], ["stake_changed"], ["now"]>;
  readonly extract_misstated: CheckedLine<[], ["register_changed"], ["rows"]>;
  readonly calculation_misstated: CheckedLine<["calculation_stated"], ["calculation_changed"], ["pinned"]>;
  readonly actions_misstated: CheckedLine<[], ["actions_changed"], ["outward_acts"]>;
  readonly determination_misstated: CheckedLine<
    ["act_told_apart"],
    ["determination_changed"],
    ["determinations", "file_use", "removals", "now"]
  >;
  readonly left_out_misstated: CheckedLine<
    [],
    ["left_out_changed"],
    ["sources", "file_use", "removals", "norms", "now"]
  >;
  readonly conclusion_contradicted: CheckedLine<[], ["conflict_moved", "left_out_changed"], ["conflicts", "now"]>;
  readonly outcome_misstated: CheckedLine<[], ["determination_changed"], ["determinations"]>;
  readonly determination_overstated: CheckedLine<[], ["determination_changed"], ["determinations", "now"]>;
  readonly rule_words_differ: CheckedLine<[], ["determination_changed"], ["determinations", "now"], "now", false>;
  readonly answer_words_differ: CheckedLine<[], ["determination_changed"], ["determinations", "pinned"], "now", false>;
  readonly list_not_ours: CheckedLine<[], ["determination_changed"], ["determinations", "now"]>;
  readonly words_accuse: CheckedLine<[], ["check_fails"], ["now"]>;
  readonly lens_misstated: CheckedLine<[], ["lens_changed"], ["lens"]>;
  readonly marking_unconfirmed: CheckedLine<["marking_confirmed"], [], [], "prepared", false>;
  readonly searched_misstated: CheckedLine<[], [], [], "prepared", false>;
  readonly machine_drafts_misstated: CheckedLine<[], [], [], "prepared", false>;
  readonly framing_carried: CheckedLine<["factual_only"], [], [], "prepared", false>;
  readonly not_publishable: CheckedLine<
    [],
    ["material_deleted", "edition_overtaken", "preparer_changed", "material_removed", "check_fails"],
    ["published", "now"]
  >;
  readonly material_not_presentable: CheckedLine<
    ["photo_check", "copy", "other_material"],
    ["copy_lapsed"],
    ["pinned"]
  >;
  readonly withheld_source_unexplained: CheckedLine<["how_they_know"], ["source_lapsed"], ["evidence"]>;
  readonly self_attested_undisclosed: CheckedLine<
    ["self_attested_acknowledged"],
    ["check_fails"],
    ["acknowledged"],
    "prepared",
    true
  >;
  readonly chain_incomplete: CheckedLine<
    ["in_your_sight", "falsifier_stated", "cited_again"],
    ["preparer_changed"],
    ["now"]
  >;
  readonly acceptance_incomplete: CheckedLine<["acceptance_words"], ["acceptance_lapsed"], ["imports"]>;
  readonly metadata_missing: CheckedLine<["team_address"], [], [], "prepared", false>;
}> = CHECKEDImpl;

/** The cause a held case is void by for each reason the published record would refuse it; `null` for one that passes or
 *  settles nothing, such as a file on its way out: it is `untold`. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:8ghvb1 — Undetermined is a first-class answer
export const FORESEEN_VOIDS: {
  readonly [R in EditionRefusal]: R extends "edition_held" | "edition_stale" | "finding_edition_differs"
    ? "edition_overtaken"
    : R extends "material_unlawful"
      ? "material_deleted"
      : R extends "signer_not_owner"
        ? "preparer_changed"
        : R extends "bytes_unknown"
          ? "material_removed"
          : R extends "case_not_drawn" | "case_other_project" | "question_unworded"
            ? "check_fails"
            : null;
} = FORESEEN_VOIDSImpl;

/** The check each thing wanted would fail were the case published without it, by which a review copy lists it. It is
 *  read from `CHECKED`. */
// canon:g13t55 — A review copy is taken from a draft, and the checks' refusals become its list of what is missing
export const WANTED_AS: {
  readonly [W in Exclude<Wanted["want"], "readable">]: {
    readonly [C in keyof typeof CHECKED]: W extends (typeof CHECKED)[C]["wants"][number] ? C : never;
  }[keyof typeof CHECKED];
} = WANTED_ASImpl;
/** The same for a part that could not be read: the check that holds a case to that part. */
// canon:g13t55 — A review copy is taken from a draft, and the checks' refusals become its list of what is missing
// canon:8ghvb1 — Undetermined is a first-class answer
export const UNREAD_AS: Readonly<Record<EvidencePart, DocumentCheck | RecordCheck>> = UNREAD_ASImpl;

/** For each check that needs the record, and each of what the case states of rules, the causes a held case is void by once
 *  it would fail, read from `CHECKED`. Every
 *  check a second judging could refuse has one, so no case that signing would refuse is told as held. A want that comes
 *  to be is a cause by its check; a part that can't be read is `undetermined`. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
export const CHECK_VOIDS: { readonly [C in RecordCheck | StatedCheck]: (typeof CHECKED)[C]["voids"] } = CHECK_VOIDSImpl;

/** Something in the case only a reader can judge, where a source is unnamed: whether its words tell the hour or the day
 *  the source's material came in, or who they are; and whether what is said to show their document genuine is independent
 *  of them and of the team, since the document then keeps its letter and needs nobody's word. */
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
export type OnlyAReader =
  | {
      readonly in:
        | "signed_account"
        | "observation"
        | "document_words"
        | "document_title"
        | "how_they_know"
        | "shown_genuine";
      readonly document: Id<string>;
    }
  | { readonly in: "timeline" | "event_left_out" | "determination"; readonly item: number }
  | { readonly in: "claim"; readonly finding: QuestionId }
  | { readonly in: "case_title" | "searches" };

/** A determination, by its id, or an outcome, by the act that carried it. */
// canon:m6s7s4 — Holding has no time limit, is shown as a state, and nothing of it is public
export type Waiting = { readonly determination: Id<string> } | { readonly carried: string };

/** What rests on what is left: a leg, by its finding and its place there; the conflicts on a finding; a calculation; or,
 *  stated or left out, an event of the timeline, a determination or an outcome. `timelineOf` is the timeline as far as it
 *  concerns one whom a finding is about: something that said of an event that it concerns them, or that they took part,
 *  was read in the letter. An event that nothing else says it of is there no more; one that another record says it of
 *  stands, and may be told of by itself too. Which event it was, and whether it stands, isn't said. */
export type RestsOnLeft =
  | { readonly finding: QuestionId; readonly leg: number }
  | { readonly conflictsOn: QuestionId }
  | { readonly calculation: Id<"CALC"> }
  | { readonly event: Id<string> }
  | { readonly timelineOf: EntityId }
  | Waiting;

/** Why a document can't be published for what a case would state by it. */
// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
export type CannotGo =
  Exclude<CannotCarry, "not_told"> | ("source_unnamed" | "not_included" | "deleted_for_cause" | "covered");

/** What stands behind the reason that a case gives for stating no outcome of a rule (`rule_held_by`), for those of its
 *  owners who may see all that is named; the first that holds.
 *  - `words_unread`: the rule's words can't be read inside the team either; `words_not_given`: they may not be published.
 *  - `reason_gone`: the words of a reason for leaving something out of these questions were expunged. It is laid again and
 *    left out anew.
 *  - `not_publishable`: what is stated inside can't be published. `cannotGo` has each document that counts for this rule
 *    and can't go, with why, `source_unnamed` where its source is withheld and the case doesn't carry it, so that it
 *    couldn't say so, `covered` where the words that travel don't hold or don't come to the same, though which of
 *    them stands in the way isn't told; `unread`, each tied to the act that nobody laid or left out; and `held`, each
 *    question that a removal holds, `""` standing for the act's days or how the rule stood, with whether what went was
 *    removed for good (`gone`) or is only out of use or limited since. */
// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
// canon:tnxf4b — The removal of cited material is never silent
export type RuleUnstated =
  | { readonly is: "words_unread" | "words_not_given" }
  | { readonly is: "reason_gone"; readonly questions: readonly string[] }
  | {
      readonly is: "not_publishable";
      readonly cannotGo: readonly {
        readonly document: Id<string>;
        readonly why: CannotGo;
      }[];
      readonly unread: readonly Id<string>[];
      readonly held: readonly { readonly question: string; readonly gone: boolean }[];
    };

/** Why a case leaves an outcome out that a member carried to it, the one cause that is to be seen to first.
 *  - It holds no more, in this or any case: its words were removed (`words_removed`); a newer success took its place
 *    (`newer_success`), or only the team's own acts show it (`own_acts_alone`); the cure was ended (`cure_ended`), the rule
 *    doesn't read as broken any more (`breach_no_more`), the later act as having followed it (`later_act_otherwise`), the
 *    days don't tell the order (`order_untold`), or the document isn't told as the office's own (`not_the_office`); the
 *    harm, or what was said of it, was said anew (`harm_replaced`, `statement_replaced`); an event that it goes by was
 *    withdrawn, as recorded by mistake (`event_withdrawn`); or none of these (`over`).
 *  - No case could show the act undone by what was linked: its passage can't be read as it was linked (`passage_gone`), is
 *    the whole document (`marked_whole`) or longer than a case gives (`words_too_long`), or a machine read it and nobody
 *    checked (`words_unchecked`); or the document's day can't be told (`day_untold`), is no whole day (`day_not_whole`), or
 *    its words are too long (`day_line_long`) or don't give that day alone (`day_not_in_line`); or the act's day can't be
 *    told (`act_day_untold`), or the document's isn't after it (`not_later`).
 *  - This case doesn't: its owners didn't put in the rule for the breach or the later act (`rule_not_chosen`,
 *    `later_not_chosen`); it doesn't state the one as broken (`breach_unstated`), or the other as followed
 *    (`later_unstated`) on every part that was broken (`later_in_part`); the document may not go (`cannot_go`, with why in
 *    `cannotGo`), or its copy has no grade (`no_grade`); what travels doesn't give the words or the day
 *    (`words_not_in_copy`, `day_not_in_copy`); or nothing that the case carries shows it, or of a success only the team's
 *    own acts do, though the record holds what does (`not_carried`).
 *  - `breach_not_stated`: the case can't state it as it stands, and no more is told. So it is too where the cause rests on
 *    something that the call may not see, and not even that is said.
 *  `paper` is the document that the cause is about, `null` for none. */
// canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export type OutcomeOut = {
  readonly why:
    | ("over" | "words_removed" | "newer_success" | "own_acts_alone" | "cure_ended" | "breach_no_more")
    | (
        | "later_act_otherwise"
        | "order_untold"
        | "not_the_office"
        | "harm_replaced"
        | "statement_replaced"
        | "event_withdrawn"
      )
    | ("passage_gone" | "marked_whole" | "words_too_long" | "words_unchecked")
    | ("day_untold" | "day_not_whole" | "day_line_long" | "day_not_in_line" | "act_day_untold" | "not_later")
    | ("rule_not_chosen" | "later_not_chosen" | "breach_unstated" | "later_unstated" | "later_in_part")
    | ("cannot_go" | "no_grade" | "words_not_in_copy" | "day_not_in_copy" | "not_carried" | "breach_not_stated");
  readonly paper: Id<string> | null;
  readonly cannotGo: CannotGo | null;
};

/** Why a rule that the owners put into a case isn't in it (`rule_not_given` of `CaseNotice`). */
export type RuleNotGiven = "replaced" | "not_of_case" | "event_withdrawn" | "cure_withdrawn";

/** Something an owner is shown before they prepare and before they sign, which refuses nothing. */
export type CaseNotice =
  /** The case republishes these documents in full; whether it may, copyright included, is the team's to judge. */
  // canon:yrg26k — The publishing warning says the case republishes these documents in full, and that judging whether it may is the team's
  | { readonly notice: "republishes"; readonly documents: readonly Id<string>[] }
  /** Something of a person is covered in this document: what; what its copy leaves out besides; whether it may show words
   *  that nobody could read; whether an address it came from, or an archive's copy that the case gives, still shows
   *  the whole to anyone; and whether an edition already published states the document's own fingerprint unsealed, by
   *  which what is covered may be found by trying. */
  // canon:grd3vj — The member is told what a redacted copy leaves out unmarked, and where it may show words nobody could read
  // canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address in one that wasn't public
  | {
      readonly notice: "covered";
      readonly document: Id<string>;
      readonly covered: readonly HomeDetail[];
      readonly leftOut: CoveredCopy["leftOut"];
      readonly unread: boolean;
      readonly publicElsewhere: boolean;
      readonly fingerprintPublic: boolean;
    }
  /** A member said where anybody can get this document, which the record doesn't show to have been public, so the case
   *  carries it with nothing of a person covered but what a member marked, and in a photo nothing: who said it, and where. */
  // canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
  | {
      readonly notice: "public_by_word";
      readonly document: Id<string>;
      readonly by: Actor;
      readonly where: WhereToGet;
    }
  /** The facts about people that the case calls material to it, none among them, and whom it names beside one. No program
   *  tells whether a sentence, a caption or a quotation gives another: the owners read them for it. Every case has it. */
  // canon:ew2jnz — A published case gives a person's race, ethnicity, sex, age or the like only where that is material to the case
  // canon:2d7jtz — A published case names a private person beside their race, ethnicity, sex, age or the like only where that is material to the case and its owners say why
  // canon:23w6jr — A person named for what they did is named without their race, ethnicity, sex, age or the like, unless it is material to the case and the words a finding rests on state it
  | { readonly notice: "person_facts"; readonly facts: readonly string[]; readonly beside: readonly string[] }
  /** What the case would tell of a source, which is permanent once published, and why it may. */
  // canon:877fx6 — Consent is obtained for any source identity a case would reveal
  // canon:f5684r — A consent covers one entry for one audience
  | { readonly notice: "source_shown"; readonly document: Id<string>; readonly shown: readonly AsData<Shown>[] }
  /** What shows a withheld source's document genuine, and the member who said so, whom the case never names: whether it
   *  is independent of the source and of the team is the owner's to judge. */
  // canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
  | {
      readonly notice: "shown_genuine_by";
      readonly document: Id<string>;
      readonly shown: ShownGenuine;
      readonly by: Actor;
    }
  /** Something was taken for cause from the last edition of this case, which stands: a document destroyed as
   *  unlawful to hold; by which entries. This edition is judged by its own documents (`not_publishable`). */
  // canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
  | { readonly notice: "taken_from_the_last"; readonly at: EditionRef; readonly by: AsData<RemovedFrom["by"]> }
  /** A document was fetched signed in, so it may hold a key to that member's session. */
  // canon:ycvscw — The member who approves publication judges a document that was fetched signed in
  | { readonly notice: "fetched_signed_in"; readonly document: Id<string> }
  /** An unnamed source's material came in on this day, by UTC. Published before it ends, the case shows by its publishing
   *  time that the material was in by then. */
  // canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
  // canon:wbh9js — The public page of an edition shows when it was signed and when it was published
  // canon:rab5ae — A signed edition may be scheduled to publish at a time the owner chooses
  | { readonly notice: "came_in_today"; readonly document: Id<string>; readonly day: CaseDay }
  /** An earlier edition of a published case named this source, or carried the timestamp that tells the hour, and
   *  nothing here takes that back. */
  // canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
  | { readonly notice: "told_before"; readonly document: Id<string>; readonly at: EditionRef }
  /** An unnamed source's material has no timestamp it can show yet; when one is to be asked for, `null` where none is
   *  owed. The case says that it has none it can show. */
  // canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
  | { readonly notice: "no_timestamp_to_show"; readonly document: Id<string>; readonly due: Instant | null }
  /** Something the owner reads for themself, since no check can. */
  // canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
  | { readonly notice: "judge_by_reading"; readonly what: OnlyAReader }
  /** A row of a register holds what may be a person's name. */
  // canon:0pq0q9 — The check covers every place a case names someone
  | { readonly notice: "names_in_a_row"; readonly document: Id<string>; readonly names: readonly string[] }
  /** Two to twelve words that may be the name of a person the record knows, and don't count as naming them (`CaseFault`),
   *  as "may grant" of May Grant, or any in small letters alone; where first. The case names them nowhere else, and gives
   *  no basis for them; whether it means them is the owner's to judge. Or what `CaseFault` says is told here of somebody
   *  told of by title alone. */
  // canon:277yj4 — Every person a case names has a recorded basis, checked before publication
  | ({ readonly notice: "name_in_small_letters"; readonly name: string } & FaultPlace)
  /** A claim, the title, something left out, or words on a contradiction or a calculation say this, which nothing they are
   *  held to holds, and no program can tell whether that shows it (`wordsToCheck` of `slice/case-judging`): the owner
   *  judges it, and changes the words where nothing does. A claim beneath a finding that they may not see is not told of. */
  // canon:nw5e3w — A published case holds only what the evidence supports, and its project's owners have the final say on what goes in; a reviewer's objection does not travel with it automatically
  | ({ readonly notice: "words_to_check"; readonly says: string } & FaultPlace)
  /** Somebody, or the assistant where `machine`, flagged this sentence of the account as not borne out by what it cites,
   *  and `says` why; nobody has answered. A flag is a doubt and no proof: the owner changes the sentence, or sets it aside. */
  // canon:brt1ka — Before publication every sentence of the account is checked against the evidence it cites
  // canon:k69p2v — The publication checks run in full, without writing anything, before the first step of signing
  // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
  | ({ readonly notice: "flag_open"; readonly says: string; readonly machine: boolean } & FaultPlace)
  /** Something was left out of the case because it would tell the hour (`leaveOutOfCase` of `slice/case-evidence`). */
  // canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
  | { readonly notice: "left_out"; readonly document: Id<string>; readonly what: LeavesOut }
  /** A file the case carries was once held by the safety check, and how it was released. */
  // canon:f37tfh — Releasing a scan hold returns the file to use as well as to opening
  | {
      readonly notice: "released_from_hold";
      readonly document: Id<string>;
      readonly releases: readonly AsData<HoldRelease>[];
    }
  /** Material under supporting findings alone travels as its fingerprint, labeled as not included, and why. A photo never
   *  does for want of a copy (`other_material`, `copy`). */
  // canon:14jzsa — Material only under supporting findings may travel as fingerprint, origin and archived copy, labeled as not included
  | {
      readonly notice: "not_included";
      readonly document: Id<string>;
      readonly why: "copy_unmade" | "copy_waiting" | "not_whole";
    }
  /** Of this document only the passages relied on go along, since it holds a text not known to be free to publish, whether
   *  or not a leg names the standard whose it is: how the case cites that, and how it may be had. It is cited as itself,
   *  and how it may be had is undetermined, where it only may hold one, or does by a member's word, or brings one to half
   *  of it with what the case and the team's entries on its docket carry already, in every edition, or adds to one where
   *  nobody can tell how much that is, or is an archive with such a file. Another case is another publication, and isn't
   *  counted. Which published file can't be told isn't said: the call may not see it. */
  // canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
  | {
      readonly notice: "passages_only";
      readonly document: Id<string>;
      readonly citedAs: string;
      readonly access: Exclude<StandardAccess, "free">;
    }
  /** A search that a sentence cites isn't stated, since what was looked for is words of a text not known to be free to
   *  publish, which no finding rests on, or somebody whom a search read out of one. The sentence cites it no more. */
  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  | { readonly notice: "search_left_out"; readonly look: string }
  /** A conflict in the record that an owner acknowledged and the case states: what it says of it, `record_not_shown`
   *  being highlighted there; whether the other side is one the owner may not see; whether more stands, or may, in a side they
   *  may see than was read; and who acknowledged it. Beside a
   *  record not shown, only the owner can judge that the publisher's words name neither it nor who holds it; and they are
   *  told that this sentence could point to a source, and that they may leave the finding out instead. `end` is there for
   *  an `EndUnshown` and a `RuleUnshown`. */
  // canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
  // canon:kz6rn4 — The disclosure is stated and attributed
  // canon:cg6zej — Publication ceremony
  | {
      readonly notice: "conflict_stated";
      readonly finding: QuestionId;
      readonly conflict: CandidateId | EndUnshown | RuleUnshown;
      readonly end?: EndToldOtherwise | RuleToldOtherwise;
      readonly stated: ConflictStated;
      readonly unseen: boolean;
      readonly readInPart: boolean;
      readonly acknowledged: Acknowledged;
    }
  /** Conflicts were looked for in what the case's own findings rest on, one level deep (`conflictsToDisclose` of
   *  `slice/contradiction`), and not in what these findings beneath them, those the owner may see, rest on. */
  // canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
  | { readonly notice: "conflicts_not_looked_for"; readonly findings: readonly QuestionId[] }
  /** One side of a conflict that bore on a finding was found wrong, and it is the finding's own. */
  | { readonly notice: "own_side_found_wrong"; readonly finding: QuestionId; readonly conflict: CandidateId }
  /** Something the finding rests on moved since the project concluded it. */
  // canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
  | { readonly notice: "look_again"; readonly finding: QuestionId; readonly lookAgain: AsData<LookAgain> }
  /** The project concluded the finding under another declared bias than the one now in force and hasn't looked again; or
   *  that isn't compared yet, or can't be told. The case says so of the finding. */
  // canon:mha29n — Hunch debt blocks ratification; bias debt is disclosed and blocks nothing
  | {
      readonly notice: "bias_debt";
      readonly finding: QuestionId;
      readonly stands: Extract<DebtStands, "open" | "not_compared" | "undetermined">;
    }
  /** Another team's work the finding rests on, and what the case states of it: whether it is shown to be theirs, how many
   *  issues flagged on it are open, and whether its publisher's identity or declared stake was expunged here. */
  // canon:tzstsc — A leg on another team's finding is refused unless an acceptance of the named edition is in force
  | {
      readonly notice: "rests_on_another_team";
      readonly finding: QuestionId;
      readonly leg: number;
      readonly shownTheirs: boolean;
      readonly openIssues: number;
      readonly publisherRemoved: boolean;
    }
  /** A determination on a finding of this case reads undetermined, so the case leaves it out; a member looks at it
   *  again first if it is to stand there. */
  // canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
  | { readonly notice: "determination_left_out"; readonly determination: Id<string> }
  /** What the case may say of an act of which it states no outcome would fit another act too. It stops nothing. */
  // canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
  | ({ readonly notice: "act_fits_another" } & ActFits)
  /** The office of this act, as the case tells it, has another of its name in the team's registry, and the case gives no
   *  published number of this one, so that a reader can't tell by the name which one it is: once for each such office, by
   *  the first of its acts that the case states. The case says nothing of the other, and it stops nothing. */
  // canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
  | { readonly notice: "office_alike"; readonly determination: Id<string> }
  /** An outcome that a member carried to this case is left out, by the act that carried it, and why (`OutcomeOut`); and
   *  `determination`, the act on whose page that is seen to: the breach's, or, where the later act that cured it is at
   *  fault, that one; `null` for a success, and where the call may not see it. It stays carried until whoever carried it
   *  withdraws it. That what showed it was removed for good is told by `shown_no_more`. */
  // canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
  | ({
      readonly notice: "outcome_left_out";
      readonly carried: string;
      readonly determination: Id<string> | null;
    } & OutcomeOut)
  /** The case says by this document that the office undid an act, and no member has vouched for the team's copy of it, which
   *  they may (`releaseDocuments` of `intake/review`). It stops nothing: an undoing speaks for the office, and the case
   *  tells how the copy came in as of any other. */
  // canon:1h6m8e — Release a captured document: vouch for it
  | { readonly notice: "undoing_not_vouched"; readonly document: Id<string> }
  /** Of this rule the case says that no outcome is stated, and gives this reason, which could point to a source; or it has
   *  no list, and the case says that its words are not given, which they may not be. The owners publish with it, or take
   *  the rule out of the draft and publish the facts alone. It is told alike to each of them, and never what is behind it,
   *  nor that anything is out of sight. One that only waits for something wanted has none. */
  // canon:d35sdn — A case that cites a rule and can state no outcome gives the reason, and its owners are warned first
  | ({ readonly notice: "rule_not_stated"; readonly none: WhyNoneStated } & RuleOf)
  /** What stands behind that reason, for who may see all of it, as it went too. To any other nothing is told, not even that
   *  there is more. */
  // canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
  | ({ readonly notice: "rule_held_by"; readonly why: RuleUnstated } & RuleOf)
  /** A rule that the owners put into the case isn't in it: another determination took this one's place, and is chosen in
   *  its stead if that is to be said (`replaced`); or it rests on no finding that this case or an earlier edition states
   *  and no outcome carried names it, or the determination sets the act beside no such rule (`not_of_case`); or the act's
   *  event was withdrawn, as recorded by mistake (`event_withdrawn`), or that behind what cured the breach, while nobody
   *  ended that link (`cure_withdrawn`), whether or not a paper that not every owner sees still holds it. */
  // canon:1vvs96 — A case may claim no broken rule: whether it sets an act beside a rule is its owners' choice, in every edition
  | ({ readonly notice: "rule_not_given"; readonly why: RuleNotGiven } & RuleOf)
  /** What the draft says of a rule's open words isn't in the case, since the case doesn't state that rule or doesn't give
   *  its words. */
  // canon:1g7jyk — A case may describe the words of a law that are left open, and what an office did under them
  | ({ readonly notice: "open_words_out" } & RuleOf)
  /** The case says that something was left out that bears on a claim and may point the other way, and not what: that can't
   *  be published, and the sentence could point to a source. It is told alike to each owner, and names no rule. */
  // canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
  | { readonly notice: "left_out_others" }
  /** Something that was once connected to the question of this finding, or of one beneath it, as cutting against the claim,
   *  and that no leg of the case's version of it rests on: by the id of what its page opens by; `thing`, what the case
   *  would call it, `null` where it may not; where it stands, withdrawn, in the live basis, in a version, or a hunch the
   *  claim holds without; and whether the case names it, or only says that something was left out. It is of what is open to
   *  the whole project alone, and told alike to each owner. */
  // canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
  | {
      readonly notice: "evidence_left_out";
      readonly finding: QuestionId;
      readonly of: Id<string>;
      readonly thing: AsData<LeftOutThing> | null;
      readonly from: "basis" | "version" | "withdrawn" | "held_without";
      readonly named: boolean;
    }
  /** The same of something that was connected in support of the claim. The case says nothing of it, so that whether the
   *  statement of what was left out names it is its author's to judge; `thing` is `null` where a case may not name it. */
  // canon:2jr8tk — A finding asserts no completeness, so it can be reused; a case asserts it about its claims, so it can be trusted
  | {
      readonly notice: "support_left_out";
      readonly finding: QuestionId;
      readonly of: Id<string>;
      readonly thing: AsData<LeftOutThing> | null;
      readonly from: "basis" | "version" | "withdrawn" | "held_without";
    }
  /** A suggestion against the claim of this finding, or of one beneath it, that stands set aside, as far as this call may
   *  see it: from which kind, its id and whether an AI made it; the claim it makes where that is another than the
   *  finding's, else `null`; the ids of what the pages of the things it rests on open by; and what the case says of it: it
   *  names it (`named`), or says only that one was set aside (`unnamed`); or nothing, since it rests on something not open
   *  to the whole project (`limited`), or since something it rested on is missing now (`cut`). Of one out of this call's
   *  sight nothing is told, not even that. */
  // canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
  // canon:cg6zej — Publication ceremony
  | {
      readonly notice: "suggestion_aside";
      readonly finding: QuestionId;
      readonly from: "suggested_version" | "exploring";
      readonly suggestion: string;
      readonly machine: boolean;
      readonly claim: string | null;
      readonly rests: readonly Id<string>[];
      readonly told: "named" | "unnamed" | "limited" | "cut";
    }
  /** The texts of the case that seem to be marked wrongly, as the owner who prepares it is shown them before they confirm
   *  the marking (`marking_confirmed`), so that every owner who agrees to it is shown them too. */
  // canon:zsh6r9 — Every owner of the project agrees to what a case holds before one of them signs it
  // canon:1ps0f1 — Civicsmith checks the marking of facts and opinions in a case, and then its publisher confirms it
  | { readonly notice: "marking_seems"; readonly seems: readonly SeemsMismarked[] }
  /** A rule that the owners left out though it points the other way: named in the case (`named`), or behind the sentence
   *  that something was left out; with the part of it that the outcome speaks of, `null` for all of it. The second is told
   *  only to who may see all that its outcome was worked out from. */
  // canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
  // canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
  | ({ readonly notice: "left_out_against"; readonly named: boolean; readonly part: ListPart | null } & RuleOf)
  /** The newest earlier edition that stated an outcome of this act and of this `part` of this rule, `null` for all of it,
   *  gave another: which edition, what it said, and what this one says, `null` for no outcome of that part, as where the
   *  owners left the rule out or its list asks about another now; the determination is then the one that edition names. Where both say one the page tells it (`before` of `CaseRule` of `slice/case-document`); where
   *  this one says none it doesn't, and whoever reads both will see it. */
  // canon:kjhgd2 — Every edition after the first states what changed in it, and why
  // canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
  | ({
      readonly notice: "rule_reads_otherwise";
      readonly part: ListPart | null;
      readonly last: EditionRef;
      readonly read: OutcomeKind;
      readonly reads: OutcomeKind | null;
    } & RuleOf)
  /** These were left out of a question of this rule, the copy itself having found that they are so, and the case doesn't
   *  mention them, since it carries them for nothing else. */
  // canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
  | ({
      readonly notice: "left_out_unmentioned";
      readonly documents: readonly { readonly question: string; readonly document: Id<string> }[];
    } & RuleOf)
  /** These go into the case only because an outcome is worked out from them: no finding cites them. */
  // canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
  // canon:yrg26k — The publishing warning says the case republishes these documents in full, and that judging whether it may is the team's
  | { readonly notice: "brought_by_rules"; readonly documents: readonly Id<string>[] }
  /** What showed this was removed for good since, and nothing else that the record holds shows it, so the case leaves it
   *  out: an `act`, and with it the whole determination; its `cause`, which then reads as not established; or an outcome,
   *  by the act that carried it. Another document that shows it can be brought in. What is named is something this call may
   *  see, and what went is kept from nobody who may. A published edition stays as it is. */
  // canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
  // canon:tnxf4b — The removal of cited material is never silent
  | {
      readonly notice: "shown_no_more";
      readonly of:
        | { readonly determination: Id<string>; readonly what: "act" | "cause" }
        | { readonly carried: string };
    }
  /** A member stated why the act fell short, and the case says that the cause is not established: a rule was not followed in
   *  it, and nothing that the case carries shows that cause, though the record holds what does. A finding that cites it
   *  brings it in. */
  // canon:nh6ewp — The published form of an obligation-against-act finding
  | { readonly notice: "cause_not_shown"; readonly determination: Id<string> }
  /** A determination, or an outcome a member carried to this case, rests on a finding checked and held and not yet
   *  published, of this case or another, so this edition leaves it out and the one after its publication may state it;
   *  by the determination's id, or by the act that carried the outcome. Which case that is is not said. */
  // canon:pqeqn9 — A determination may rest on findings of a held case, and says so
  // canon:m6s7s4 — Holding has no time limit, is shown as a state, and nothing of it is public
  | { readonly notice: "waits_for_publication"; readonly what: Waiting }
  /** These documents, or a passage of these letters, were removed since, and something read there bore on this, as whether a norm binds: the
   *  case may go by an older answer. It is this call's alone and in no case. No act ends it: on a norm or a duty it may
   *  stand for good. */
  // canon:tnxf4b — The removal of cited material is never silent
  | {
      readonly notice: "rests_on_what_is_left";
      readonly what: RestsOnLeft;
      readonly removed: readonly RemovedNote[];
    }
  /** The method note of a calculation is published word for word. */
  // canon:pn8y9a — A calculation records its question, terms, period, inputs, engine, recipe, kind, method and focus
  | { readonly notice: "method_note"; readonly calculation: Id<"CALC"> }
  /** Something this calculation was given reads otherwise now than when it was made. The case states what it came to then;
   *  a member makes it again first if it is to stand as things are now. */
  // canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
  | { readonly notice: "calculation_inputs_moved"; readonly calculation: Id<"CALC"> }
  /** The project's bar is not set on this axis, or not at all, which the case says. */
  // canon:a9zqec — The case document states an unset axis in words, never as a default and never by omitting it
  | { readonly notice: "bar_not_set"; readonly axis: Axis }
  /** Events of the timeline were left out, since no finding rests on what states them; how many. */
  // canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
  | { readonly notice: "timeline_left_out"; readonly events: number }
  /** Each event that the case tells of what they did, or would tell had its owners not left it out, in the order of its
   *  days, so that they choose which stay (`timeline_out` of `slice/case-drafts`) knowing what follows: by its id, one left
   *  out by that under which the draft holds it, though it was merged into another since, with `also` each other under
   *  which it does, where two were merged that are both left out: it is put back by all of them; as the timeline tells it;
   *  whether it bears on a claim, whichever way: a leg cites a place that touches one by which it is held, or the whole
   *  of that document; it set a cited duty running, was said to meet it or is an end of a cited
   *  connection; it is the act of a determination of the case; or that can't be told. And where it stands: in the timeline
   *  (`in`); left out, and `named` so in the case since it bears on a claim, by its kind alone where its words have a word
   *  of a name kept inside; left out though it bears on one, and the case says no more, since another event that it tells
   *  in the very same words stays in (`alike`); or left out and bearing on none, of which the case says nothing (`out`).
   *  Those that no document of the case dates are `timeline_left_out`. */
  // canon:1xppq4 — Case
  // canon:wg1gr8 — The timeline of the case's findings is fixed at signing, and keeps what they did apart from what we did
  | {
      readonly notice: "timeline_events";
      readonly events: readonly {
        readonly event: Id<string>;
        readonly also?: readonly Id<string>[];
        readonly item: AsData<TimelineItem>;
        readonly bears: boolean;
        readonly stands: "in" | "named" | "alike" | "out";
      }[];
    }
  /** The law or the order behind a duty that this leg cites ended before the duty fell due, so that it was no longer owed:
   *  the last day in force, `exact` or the latest it may be; what shows it, by the id of what its page opens by, `null`
   *  where nothing found does; `thing`, what the case calls it, `null` where it doesn't; and what the case says: that it
   *  ended and by which of its documents (`shown`); that it ended and what shows it, `named` as left out; or only that
   *  something was left out (`others`), since what shows it can't be named, or nothing does. An owner brings it in by
   *  connecting it to the question. It is of what is open to the whole project alone, and told alike to each owner: an
   *  end that only something limited shows is told as a conflict with a record not shown (`EndUnshown`). */
  // canon:xpbt1b — What would fall due after its source ended is no longer owed
  // canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
  | {
      readonly notice: "duty_ended";
      readonly finding: QuestionId;
      readonly leg: number;
      readonly lastDay: string;
      readonly exact: boolean;
      readonly of: Id<string> | null;
      readonly thing: AsData<LeftOutThing> | null;
      readonly stated: "shown" | "named" | "others";
    }
  /** These parts began as the assistant's draft, which the case says. */
  // canon:711200 — A published case says, from the record, which of its parts the assistant drafted
  | { readonly notice: "machine_drafted"; readonly parts: readonly MachineDraft[] }
  /** Members' other contributions are credited to the team, since they chose nothing. */
  // canon:g7jv8z — A member's contribution to a published case is credited at one of four levels, chosen by the member at the act
  | { readonly notice: "credited_to_the_team"; readonly members: number }
  /** The weeks of work this case would open to the public. */
  // canon:t3ek38 — Each counted week is sealed with an independent timestamp, opened when the project publishes
  | { readonly notice: "opens_weeks"; readonly weeks: WeeksToOpen };

/** One finding of the case against the project's bar, for its owners: its question, its role, its strength on each axis,
 *  the sources and credits of this case counted, and the axes on which a relied-on one falls short. The case has none. */
// canon:k1dpv8 — Every load-bearing finding of a case meets the project's bar
// canon:5ph26k — A case has no strength of its own
export type FindingWeighed = {
  readonly finding: QuestionId;
  readonly key: string;
  readonly role: FindingRole;
  readonly strength: FrozenStrength;
  readonly below: readonly Axis[];
};

/** One document of the case as its owners are shown it before signing: the grade of its capture, `null` for an
 *  observation; whether the case shows it co-attested, and what it could not show; which owner acknowledged that and
 *  why, `null` where none did; what holds of a photo, `null` of anything else; and the signed accounts of its capture, with whether the case shows each. The case says whose
 *  one is only of a member credited by name. */
// canon:jnt858 — A co-attested Grade B is sufficient to publish
// canon:cg6zej — Publication ceremony
// canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
// canon:2s39kf — The attribution level decides how the member's testimony counts, and the answer never names the member
// canon:jbyp51 — The ceremony's Photos step: marking who and what to obscure
export type DocumentShown = {
  readonly document: Id<string>;
  readonly grade: ReceivedLetter | null;
  readonly coAttested: boolean;
  readonly lacking: readonly Lacking[];
  readonly acknowledged: (Acknowledged & { readonly reason: string }) | null;
  readonly photo: PhotoStands | null;
  readonly accounts: readonly { readonly words: string; readonly at: Instant; readonly inTheCase: boolean }[];
};
/** What holds of a photo of the case: it was public, by the record or as a member said (`public_by_word`), so it is shown
 *  as it is and nobody is asked; it shows a list of private persons and wasn't public, so it is only named; a member
 *  checked it; or none has, or it is out of use, so that it can't be told. */
// canon:jbyp51 — The ceremony's Photos step: marking who and what to obscure
export type PhotoStands = "public" | "private_list" | "looked_at" | "unchecked";

/** Someone or some body the case concerns, an office whose act it sets beside a rule and a vendor its money facts name included,
 *  against whom an owner looks for a tie of their own before saying that they have none undeclared: which, by name;
 *  and whether they declared a tie to it, which the case then discloses at the level they chose. */
// canon:ebenw9 — Before publication, each publishing member attests that they have no undeclared tie
// canon:1ttscf — A case concerning the tied entity discloses the tie at the attribution level the member chooses
export type ConcernsShown = { readonly entity: EntityId; readonly name: string; readonly declared: boolean };
