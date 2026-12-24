// The words of `slice/case-preparation`'s codes.

import type * as CasePreparation from "@civicsmith/slice-case-preparation";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Extract<CasePreparation.CreditedFor, string>
  | CasePreparation.Lacking
  | CasePreparation.PartNotTried
  | CasePreparation.LeavesOut
  | At<CasePreparation.DetailStands, "as">
  | CasePreparation.ConflictStated
  | At<Extract<CasePreparation.CaseNotice, { readonly notice: "not_included" }>, "why">
  | CasePreparation.VoidCause
  | At<CasePreparation.HeldState, "is">
>;

export const casePreparation = vocabulary<Met>()({
  publishing: "Preparing and publishing the case",
  everything_else: "Everything else of yours in the case",
  timestamp: "An independent timestamp",
  archive_save: "A copy at a public archive",
  bound: "Not asked for yet: there were more than one go asks for",
  held_back: "Not asked for: that site is asked for no more just now",
  no_address: "Not asked for: it has no public address",
  archived_copy: "The address of its copy at a public archive",
  signed_accounts: "What members signed about capturing it",
  covered: "Covered",
  not_personal: "Not a person's own",
  left_visible: "Left visible",
  in_tension: "In conflict, and not yet settled",
  explained: "Explained, and not yet shown",
  held_irreconcilable: "Your team holds that the two can't both be true",
  record_not_shown: "In conflict with a record that is not shown",
  copy_unmade: "No copy of it can be made.",
  copy_waiting: "Its copy is still being made.",
  not_whole: "It can't travel whole.",
  replaced: "The case was prepared again.",
  ended: "An owner ended it.",
  preparer_changed: "Whoever prepared it no longer owns the project, or can't see all of it any more.",
  counsel_matter: "Part of it is a matter with your team's lawyer now, which is never published.",
  finding_moved: "A finding in it has changed.",
  source_lapsed: "What may be said of a source has changed.",
  acceptance_lapsed: "Another team's finding it rests on is no longer accepted, or its issues changed.",
  copy_lapsed: "What is covered in a document or a photo has changed.",
  material_removed: "Something in it was removed or taken out of use.",
  credit_changed: "A member changed how they are credited.",
  bar_changed: "The project's bar has changed.",
  lens_changed: "The declared bias has changed.",
  stake_changed: "What the team has at stake has changed.",
  conflict_moved: "A conflict in the record that bears on it has changed.",
  calculation_changed: "A calculation in it has changed.",
  standard_changed: "A law, policy or standard in it has changed.",
  register_changed: "A row of a register in it has changed.",
  actions_changed: "What the team did in public, or how much harm the case could do if it is wrong, has changed.",
  determination_changed: "A determination or an outcome in it has changed.",
  edition_overtaken: "Another edition was published since.",
  order_moved: "A court order on something in it began or ended.",
  check_fails: "A check no longer passes.",
  held: "Checked and held",
  void: "Its check no longer holds",
  published: "Published",
  undetermined: "Undetermined",
});

/** What a case needs and doesn't have yet. */
export const casePreparationWantedWant = vocabulary<Codes<At<CasePreparation.Wanted, "want">>>()({
  credit: "Nobody has said how the member behind this is to be credited.",
  credit_asked: "The member behind this has not been asked again how they are to be credited.",
  photo_check: "No member has checked this photo for people.",
  home_details_check: "No member has looked through this document for a person's home address or phone number.",
  cover: "Something in this document is to be covered, and can't be.",
  copy: "The copy that would be published is still being made.",
  other_material: "No copy of this can be published. Find another copy, or let the finding do without it.",
  conflict_acknowledged: "No owner has acknowledged this conflict in the record.",
  self_attested_acknowledged:
    "Nobody outside your team confirms when this was captured, and no owner has said why the case relies on it all the same.",
  parts_asked_again: "Parts of this page came from an earlier capture, and nobody has asked for them again.",
  knows_source: "A member vouches for this, and has not said whether they know who the source is.",
  how_they_know: "Nobody has said how this source knows, or that it isn't safe to say.",
  own_matter_stated: "You have not yet said that nothing in this case is about a private person.",
  acceptance_words:
    "Something is missing from another team's finding, and whoever accepted it has not said why it is relied on all the same.",
  in_your_sight: "The case rests on something you can't see. An owner who can see it can prepare the case.",
  readable: "A part of the case can't be read right now.",
  factual_only: "The draft holds commentary, narrative or framing, which a published case doesn't carry.",
  team_address: "Your team has no public address yet.",
});

/** What an owner is shown before they prepare a case and before they sign it. */
export const casePreparationCaseNoticeNotice = vocabulary<Codes<At<CasePreparation.CaseNotice, "notice">>>()({
  republishes:
    "The case republishes these documents in full. Whether it may, copyright included, is your team's to judge.",
  covered: "Something about a person is covered in this document.",
  left_visible: "A member left a person's home address visible in this document. The case says so, and why.",
  source_shown: "The case says this of the source. Once published, it can't be taken back.",
  shown_genuine:
    "The case says that this shows the document is genuine. Judge whether it is independent of the source.",
  fetched_signed_in: "This was fetched while signed in, so it may hold something private to that member's account.",
  came_in_today:
    "Material from an unnamed source came in today. Published today, the case shows that it was in by then. You can publish it tomorrow.",
  told_before: "An earlier edition already told who this source is, or when their material came in.",
  no_timestamp_to_show: "This has no timestamp yet that the case could show, and the case says so.",
  judge_by_reading:
    "Read this yourself: no check can tell whether its words give away who a source is, or when their material came in.",
  names_in_a_row: "This row may hold a person's name.",
  left_out: "This was left out, since it would tell when an unnamed source's material came in.",
  released_from_hold: "This file was once held back as unsafe, and a member released it.",
  not_included: "This is not published with the case. The case says so, and gives its fingerprint.",
  conflict_stated: "The case tells of this conflict in the record.",
  own_side_found_wrong: "This finding's own side of a conflict was found wrong.",
  look_again: "Something this finding rests on has changed since your project concluded it.",
  bias_debt: "This finding was concluded under another declared bias, or that can't be told. The case says so.",
  rests_on_another_team: "This finding rests on another team's work.",
  determination_left_out: "A determination is undetermined now, so the case leaves it out.",
  outcome_left_out: "An outcome no longer holds, so the case leaves it out.",
  waits_for_publication: "This rests on a case not yet published, so this edition leaves it out.",
  method_note: "The note on how this was calculated is published word for word.",
  bar_not_set: "Your project has set no bar here, and the case says so.",
  timeline_left_out: "Some events are left out of the timeline, since no finding rests on what states them.",
  machine_drafted: "Civicsmith drafted these parts, and the case says so.",
  credited_to_the_team: "Members who chose nothing are credited to the team.",
  opens_weeks: "Publishing opens the count of these weeks of work to the public.",
});

/** What only a reader can judge, where a source is unnamed. */
export const casePreparationOnlyAReaderIn = vocabulary<Codes<At<CasePreparation.OnlyAReader, "in">>>()({
  signed_account: "What a member signed about capturing it",
  observation: "What a member saw",
  document_words: "The document's own words",
  document_title: "The document's title",
  how_they_know: "How the source knows",
  shown_genuine: "What shows the document is genuine",
  timeline: "An event of the timeline",
  determination: "A determination",
  claim: "What a finding says",
  case_title: "The case's title",
  searches: "What was searched",
});

/** Where the words stand that a member removes for good. */
export const casePreparationExpungedPlaceAt = vocabulary<Codes<At<CasePreparation.ExpungedPlace, "at">>>()({
  credit: "Why somebody is credited as they are",
  acknowledgment: "Why a document is relied on",
  how_they_know: "How a source knows",
  left_visible: "Why something was left visible",
  hold_ended: "Why a check was ended",
});
