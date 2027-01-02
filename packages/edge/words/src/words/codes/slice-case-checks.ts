// The words of the codes of `slice/case-checks`, and of `slice/case-check-forms`, in which what its checks find is told.

import type * as CheckForms from "@civicsmith/slice-case-check-forms";
import type * as CaseChecks from "@civicsmith/slice-case-checks";
import { type At, type Codes, type Elsewhere, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, but for the three lists that have vocabularies of their own, and
 *  the outcomes of a rule that an edition gave (`rule_reads_otherwise`), whose words are `rule-questions`', and the
 *  reasons a case gives for stating none (`rule_not_stated`), whose words are `case-facts`'. */
type Met = Codes<
  | CaseChecks.LateDisclosureCode
  | At<CaseChecks.CaseJudged, "foreseen">
  | At<CheckForms.CaseWant, "for">
  | At<CheckForms.CaseWant, "stated">
  | At<CheckForms.CaseNotice, "stated">
  | At<CheckForms.CaseNotice, "stands">
  | At<CheckForms.CaseNotice, "why">
  | At<CheckForms.CaseNotice, "of.what">
  | At<CheckForms.RuleUnstated, "is">
  | At<CheckForms.RuleUnstated, "cannotGo.why">
  | At<Extract<CheckForms.CaseWant, { readonly want: "calculation_stated" }>, "why">
  | CheckForms.OnlyAReader["in"]
>;

/** Codes of other packages among them, by the vocabulary that has their words. */
const ELSEWHERE = {
  "case-evidence": ["publishing"],
} as const satisfies Elsewhere<Met>;

export const caseChecks = vocabulary<Met, Record<never, never>, typeof ELSEWHERE>()(
  {
    calculation_differs: "The calculation {calculation} comes to something else now than the edition says.",
    issue_flagged: "A problem was flagged in another team's work that the edition rests on.",
    gap_found: "Something was found missing from another team's work that the edition rests on.",
    outcome_over: "The edition states an outcome that your team's record doesn't bear out any more.",
    act_withdrawn: "The edition states an act of an office, and the record of that act was withdrawn since.",
    outcome_borne_out:
      "Your team's record bears out again something that the edition states, and an entry on the docket says otherwise.",
    in_tension: "The case says that the two are in tension and that nobody has settled it.",
    explained: "The case says that the two have been explained, and that the explanation isn't shown yet.",
    held_irreconcilable: "The case says that the team holds the two to be irreconcilable.",
    record_not_shown: "The case says that a record it doesn't show disagrees.",
    shown: "The case says that it ended, and which of its documents shows that.",
    named: "The case says that it ended, and names what shows that as left out.",
    others: "The case says only that something was left out, and not what.",
    open: "Nobody has looked at the finding again since the declared bias changed.",
    not_compared: "It hasn't been compared with the declared bias yet.",
    undetermined: "It can't be told whether it was concluded under the declared bias.",
    copy_unmade: "because no copy of it can be made",
    copy_waiting: "because its copy is still being made",
    not_whole: "because it can't be shown whole",
    over: "because it doesn't hold any more.",
    breach_not_stated: "because the case, as it stands, can't state it.",
    words_removed:
      "because the words that it was carried with were removed for good. Take it back, and carry it again in new words.",
    newer_success: "because a newer record took the place of this one. Take this one back, and carry the newer one.",
    own_acts_alone:
      "because nothing shows it but what your team did itself, and no case states a success by that alone. Record it anew with something else that shows it, and carry that.",
    cure_ended: "because a member ended the link to what put it right. Take it back.",
    breach_no_more:
      "because the evidence doesn't show any more that the rule was broken. What has changed stands on the page of the act.",
    later_act_otherwise:
      "because the evidence doesn't show any more that the later act followed the rule on every part that was broken. What is missing stands on the page of that act.",
    order_untold:
      "because the days that the record has don't show any more that what put it right came after the act. Look at the day of each.",
    not_the_office:
      "because the record doesn't tell any more that the document is the office's own. Record there that the office wrote, signed or sent it, from words of the document that name the office or whoever held it then.",
    harm_replaced:
      "because what is recorded of this harm was revised since. Take this back, and carry what is said of the revised record.",
    statement_replaced:
      "because it was said anew since whether this harm was put right. Take this back, and carry the newest statement, if that says that it was.",
    event_withdrawn:
      "because an event that it goes by was withdrawn, as recorded by mistake. The event's page says who withdrew it, when and why, and there you can bring it back.",
    passage_gone:
      "because the passage that shows it can't be read in the document as it was linked. End that link, link the passage anew, and carry this again.",
    marked_whole:
      "because the whole document was linked, and a case gives the words that show it. End that link, link the passage that says so, and carry this again.",
    words_too_long:
      "because the passage that was linked is longer than a case gives of any document. End that link, link a shorter one, and carry this again.",
    words_unchecked:
      "because a machine read the words in the document, and nobody has checked them yet. Check them there.",
    day_untold:
      "because it can't be told from the document's words on which day it was made. Read its day from a line that gives it. Then end the link, link the passage anew, and carry this again.",
    day_not_whole:
      "because the document's date isn't held as one whole day. If a line of it gives the day, read it from there. Then end the link, link the passage anew, and carry this again.",
    day_line_long:
      "because the passage that the document's day was read from is longer than a case gives of any document. Read the day from the line that gives it. Then end the link, link the passage anew, and carry this again.",
    day_not_in_line:
      "because the words that the document's day was read from don't give that day by themselves. Read the day from the line that gives it and no other day. Then end the link, link the passage anew, and carry this again.",
    act_day_untold:
      "because it can't be told on which day the act was, and so not that it was undone after it. Add what gives the day of the act.",
    not_later:
      "because the document's day isn't later than the last day on which the act may have been. If a document gives the day of the act more exactly, add it there.",
    rule_not_chosen:
      "because the draft doesn't set the act beside the rule that this is about. Put that rule into the draft, if the case is to say this.",
    later_not_chosen:
      "because the draft doesn't set the later act, which followed the rule, beside that rule. Put the rule into the draft for the later act too.",
    breach_unstated:
      "because the case itself doesn't state that the rule was broken. What it says of the rule, and why, stands at the rule.",
    later_unstated:
      "because the case itself doesn't state that the later act followed the rule. What it says of the rule, and why, stands at that act.",
    later_in_part:
      "because what the case states of the later act isn't that it followed the rule on every part that was broken.",
    cannot_go: "because the document that shows it can't be published.",
    no_grade:
      "because it can't be told how good the team's copy of the document is. Bring the document in again from where it was published, and link that copy.",
    words_not_in_copy:
      "because the copy that can be published doesn't give the words that show it. Look at what is covered or left out of it.",
    day_not_in_copy:
      "because the copy that can be published doesn't give the document's day. Look at what is covered or left out of it.",
    not_carried:
      "because nothing in the case shows it. Its own page names what does: cite one of those in a finding of the case, and it comes in.",
    cure_withdrawn:
      "because the event behind what put this right was withdrawn, as recorded by mistake. Bring that event back on its own page, or end the link to what put it right on the page of the act.",
    replaced:
      "because another determination took the place of this one. Choose that one instead if the case is to say it.",
    not_of_case: "because it rests on no finding of the case, or the act isn't set beside this rule any more",
    act: "The act",
    cause: "Why the act fell short",
    words_unread: "because the rule's own words can't be read",
    words_not_given: "because the rule's own words may not be published",
    reason_gone:
      "because the words that said why something was left out were removed. Lay it again, and leave it out again with a reason.",
    not_publishable: "because what is stated inside the team can't be published as it stands",
    limited_to_projects: "A member limited it to some projects, and no finding of the case cites it.",
    not_in_use: "It is out of use.",
    no_copy: "No copy of it can be made.",
    source_unconfirmed: "The case doesn't say who gave it, and nothing shows it to be genuine.",
    source_unnamed:
      "Whoever gave it isn't named. The case can say so only of a document that it carries, and can't rest on by whom and when it was handed over.",
    not_included: "Only passages of it may be published.",
    deleted_for_cause: "It was deleted for cause from the public record.",
    covered: "Something in it is covered, and what is left doesn't give, or show, the same.",
    not_recomputed: "because nobody has had its workbook recomputed, or its file couldn't be read then",
    no_result: "because no cell of its workbook gives a result",
    acts_table:
      "because it goes by acts of an office, or by events that somebody picked, or whether it does can't be told now, and no case can carry that",
    people_list:
      "because it goes by people's race, sex, age or the like, in a list that isn't known to have been public, and no figure from such a list may be published. Say where anybody can get the list, rest the finding on a list that was public, or count without that.",
    kept_in_part: "because it comes to something else now, and only part of what it came to is kept. Make it again.",
    signed_account: "A signed account",
    observation: "What a member saw or heard",
    document_words: "The words of the document",
    document_title: "The title of the document",
    how_they_know: "How the source came to learn it",
    shown_genuine: "What shows the document to be genuine",
    timeline: "The timeline",
    event_left_out: "An event named as left out of the timeline",
    determination: "A determination",
    claim: "What a finding claims",
    case_title: "The title of the case",
    searches: "What the case says was searched",
  },
  ELSEWHERE,
);

/** An outcome that an edition states and that the team stands by no longer or can't tell any more, or an act whose event was withdrawn: what the
 *  edition says, and why it is over. */
export const caseChecksOverIs = vocabulary<Codes<At<CaseChecks.OutcomeOver, "is">>>()({
  success: "It says that something changed for the better.",
  addressed: "It says that a harm was put right.",
  cure: "It says that a later act of the office followed the rule.",
  undone: "It says that the office undid its act.",
  act: "It says what an office did, and how a rule stood to that.",
  breach: "It says that a rule wasn't followed.",
  followed: "It says that a rule was followed.",
  asked_nothing: "It says that a rule asked nothing of the office there.",
});
export const caseChecksOverWhy = vocabulary<Codes<At<CaseChecks.OutcomeOver, "why">>>()({
  link_ended: "A member has ended the link that said so.",
  replaced: "A later record took the place of the one that it rests on.",
  said_otherwise: "A member has said since that the harm isn't put right.",
  no_breach: "The evidence doesn't show any more that the rule wasn't followed.",
  breach_shown: "The evidence shows now that the rule wasn't followed.",
  reads_otherwise: "The evidence shows something else now of that rule.",
  undetermined: "What your team's record holds leaves it undetermined now.",
  document_removed:
    "A document that bears on it was removed for good, and what your team's record holds leaves it undetermined now.",
  later_act_otherwise: "The evidence doesn't show any more that the later act followed the rule.",
  not_the_office: "The record doesn't tell any more that the document is the office's own.",
  order_untold: "The days that the record has don't tell any more that the document came after the act.",
  not_after: "The record shows now that what was said to put the act right didn't come after it.",
  event_withdrawn: "A member withdrew the event that it goes by, as recorded by mistake.",
  own_acts_alone: "Nothing but what your team did itself shows it any more.",
  not_told: "Why is withheld from you.",
});

/** Why a case that was prepared doesn't stand as it did. */
export const caseChecksCause = vocabulary<Codes<CheckForms.MovedCause>>()({
  preparer_changed: "Whoever prepared it is no owner of the project any more, or can't see all that it rests on.",
  counsel_matter: "The project, or a finding, has become a counsel matter.",
  finding_moved: "A finding has changed, or the project doesn't conclude it any more.",
  source_lapsed: "What may be told of a source has changed.",
  acceptance_lapsed: "Another team's work is no longer accepted as it was, or its open problems have changed.",
  copy_lapsed: "What is covered or left out of a document has changed, or its copy has.",
  material_removed:
    "A document, a question or a comment was removed, or a document is being held back or was limited to some projects.",
  credit_changed: "A member chose to be named otherwise.",
  bar_changed: "The project declared another bar.",
  lens_changed: "The declared bias has changed.",
  stake_changed: "What the team or the project has at stake has changed.",
  conflict_moved: "A contradiction in the record has come up, or one that the case states has changed.",
  calculation_changed: "A calculation has changed, or a note or a check of it has.",
  standard_changed: "A standard is held otherwise now, or one was found in a document of the case.",
  register_changed: "A row of a register has changed, gone or come back.",
  actions_changed: "The team's actions, or how much harm a wrong filing could do, have changed.",
  determination_changed:
    "Something that Civicsmith's statement of a rule was worked out from has changed, or an outcome carried to the case has, or an event that either goes by was withdrawn or brought back, or which acts of the record fit what it says of an act has, or a release corrected its list of questions or its calendar. Prepare the case again.",
  left_out_changed:
    "What is held or was suggested against a claim of the case has changed. Prepare the case again, so that it says what it leaves out.",
  edition_overtaken: "Another edition was published that this one doesn't take account of.",
  material_deleted: "A document was deleted for cause from the public record.",
  check_fails:
    "A check the case passed doesn't hold any more, or this version of Civicsmith writes or checks cases otherwise. Its owners can run the checks, and prepare the case again.",
});

/** Which of what `determination_changed` stands for it was. Only an owner who may see all that the case rests on reads
 *  these: to anybody else the sentence of `determination_changed` names them all and says not which. */
export const caseChecksRuleMoved = vocabulary<Codes<CheckForms.RuleMoved>>()({
  worked_out: "What Civicsmith's statement of a rule was worked out from has changed.",
  cause: "What was said of why a rule wasn't followed has changed.",
  same_act:
    "Another determination of an act in this case was made, or has changed, and the case may have to say that it leaves it out.",
  outcome: "An outcome carried to the case has changed, or one was carried to it or withdrawn.",
  withdrawn:
    "The event of an act in this case, or of what put a broken rule right, was withdrawn as recorded by mistake, or was brought back.",
  act_fits:
    "What the case says of an act fits another act of the record now, or doesn't any more, so it may have to say more to tell the two apart.",
  list: "A release of Civicsmith corrected the list of questions, or the calendar, by which a rule was worked out.",
});

/** What a case needs before it can be prepared. */
export const caseChecksWant = vocabulary<Codes<At<CheckForms.CaseWant, "want">>>()({
  credit: "Somebody hasn't chosen yet how the case names them.",
  credit_asked: "Somebody has to be asked again how the case names them.",
  photo_check:
    "A member has to look at this photo, mark what is to be covered, and say whether it lists private persons.",
  home_details_check: "A member has to look through this document for where a person lives or their telephone number.",
  sold_text_check:
    "Civicsmith can't read all that is in this file. A member has to open it, and what is attached to it, and say whether a standard that is sold is in it.",
  cover: "What is to be covered in this document can't be.",
  copy: "The copy of this document isn't ready yet, or what keeps its file back hasn't passed.",
  other_material: "No copy of this can be made, so another has to be found, or the finding has to do without it.",
  conflict_acknowledged:
    "A contradiction in the record bears on this finding, and no owner has said that they know of it.",
  self_attested_acknowledged:
    "Nothing outside the team confirms all of how this document was captured, and no owner has said why the case relies on it.",
  how_they_know: "The case leaves out who the source is, and nobody has said how they came to learn it.",
  knows_source: "Somebody who gave their word for this document hasn't said whether they know its source.",
  genuine_stated: "What shows this document to be genuine has to be stated again.",
  person_facts_said:
    "Something in the case may give somebody's race, sex, age or the like, and no owner has said that it doesn't.",
  marking_confirmed:
    "Whoever prepares the case hasn't confirmed, as it reads now, how each part is marked: as a fact, or as an opinion, a question, a reason or a comment.",
  act_told_apart:
    "The case states an outcome of an act, and what it may say of that act would fit another act too. Put a document into the case that gives a detail by which they differ, join the two if they are one act recorded twice, or take the act out of the case.",
  own_matter_stated: "The owner hasn't said that nothing in the case is about a private person in their own matter.",
  acceptance_words: "Something is missing from another team's finding, and nobody has said what in words.",
  in_your_sight:
    "Something the case rests on is outside what you can see. Another owner who can see it can prepare it.",
  falsifier_stated:
    "The record doesn't hold what would show this finding to be wrong, nor that anyone accepted that nothing was named. It has to be said, or said again.",
  cited_again:
    "The case can't give this as it is cited. If it quotes a document in which something is covered, cite the whole paragraph, or another passage. If it is a connection or a duty that the record doesn't derive any more, cite it as it stands now, or do without it. If the document it cites was removed for good, cite something else, or take the finding out.",
  calculation_stated: "The case can't give this calculation yet.",
  readable: "This part can't be stated as things stand.",
  factual_only:
    "The draft holds a sentence that no published case may carry: a comment, a story, or one framed by a bias.",
  team_address: "The team has no public address yet, which every case gives.",
});

/** How something that the case leaves out stood on its question, or left it, for the owners alone. */
const LEFT_ELSEWHERE = {
  "citing.against-from": ["exploring", "suggested_version"],
} as const satisfies Elsewhere<Codes<At<CheckForms.CaseNotice, "from">>>;
export const caseChecksLeftFrom = vocabulary<
  Codes<At<CheckForms.CaseNotice, "from">>,
  Record<never, never>,
  typeof LEFT_ELSEWHERE
>()(
  {
    basis: "On the question, but not in the version that this case states",
    version: "In another version of the answer",
    withdrawn: "Withdrawn since",
    held_without: "Cleared, since the claim holds without it",
  },
  LEFT_ELSEWHERE,
);

/** What the case says of a suggestion against its claims that was set aside. */
export const caseChecksAside = vocabulary<Codes<At<CheckForms.CaseNotice, "told">>>()({
  named: "The case names it as set aside.",
  unnamed: "The case doesn't name it. It says only that a suggestion was set aside.",
  limited: "The case says nothing of it, since it rests on something that isn't open to the whole project.",
  cut: "The case says nothing of it, since something it rested on is missing now.",
});

/** Where an event of the timeline stands, and what the case says of one that its owners left out. */
export const caseChecksEvent = vocabulary<Codes<At<CheckForms.CaseNotice, "events.stands">>>()({
  in: "It stands in the timeline.",
  named: "The case names it as left out.",
  alike:
    "It bears on a finding, but the case doesn't name it as left out: the timeline still tells of another event in the very same words.",
  out: "It bears on no finding, and the case says nothing of it.",
});

/** What an owner is shown before they prepare a case, and before they sign it. */
export const caseChecksNotice = vocabulary<Codes<At<CheckForms.CaseNotice, "notice">>>()({
  republishes: "The case publishes these documents in full. Whether it may, copyright included, is yours to judge.",
  covered: "Something about a person is covered in this document.",
  person_facts: "Read the case for words that tell somebody's race, sex, age or the like.",
  public_by_word: "This document goes with nothing covered, because a member said that anybody can get it.",
  source_shown: "The case tells this of a source, for good.",
  shown_genuine_by:
    "A member said that this shows the document to be genuine. Whether it is independent of the source and of the team is yours to judge.",
  taken_from_the_last: "A document was destroyed in the edition before.",
  fetched_signed_in: "This document was fetched while a member was signed in, and may hold a key to their account.",
  came_in_today:
    "An unnamed source's material came in today. Published today, the case shows that it was in by then. You can publish it tomorrow.",
  told_before: "An earlier edition named this source, or told the hour, and nothing here takes that back.",
  no_timestamp_to_show: "The case has no timestamp it can show for this document, and says so.",
  judge_by_reading: "Read this yourself: whether it tells who the source is, or when, no check can say.",
  names_in_a_row: "A row of a register holds what may be a person's name.",
  flag_open:
    "This sentence was flagged as not borne out by what it cites, and nobody has answered. Change it, cite what shows it, or set the flag aside.",
  words_to_check:
    "The evidence for this doesn't have these words as they stand, and a program can't tell whether they are right. They may be a rounded amount, a total you worked out, another name for an office, or something the case doesn't include. Check them against the evidence, or change them.",
  name_in_small_letters:
    "This may be the name of a person whom the case doesn't name. If it is, say why the case names them, or write it without the name. What a member signed or observed only that member can write anew.",
  left_out: "This is left out, since it would tell the hour.",
  released_from_hold: "The safety check once held this file, and it was released.",
  not_included: "This is not included in the case, which gives its fingerprint alone.",
  passages_only:
    "This document holds, or may hold, a text that isn't known to be free to publish. The case gives the passages relied on, how the text is cited and how it may be had, and not the document. If a file that this case published before is the reason, a member who can open it may say what is in it, or, for an archive, what is in all of it; or an owner may delete the published copy.",
  search_left_out:
    "A sentence cites this search, and the case leaves it out: it would give words of a text that isn't known to be free to publish, or tell whom that text names.",
  conflict_stated: "The case states this contradiction in the record.",
  conflicts_not_looked_for:
    "Contradictions were looked for in what the case's own findings rest on, and not in what these findings beneath them rest on.",
  own_side_found_wrong: "In a contradiction that bore on this finding, its own side was found wrong.",
  look_again: "Something this finding rests on has changed since the project concluded it.",
  bias_debt: "The case doesn't say that this finding was concluded under the declared bias now in force.",
  rests_on_another_team: "This finding rests on another team's work.",
  act_fits_another:
    "What the case may say of this act would fit another act too. A document that gives a detail by which they differ would tell them apart.",
  determination_left_out: "This determination reads undetermined, so the case leaves it out.",
  outcome_left_out: "The case leaves out an outcome that was carried to it.",
  office_alike:
    "Your team's record has another office of this name, and the case gives no published number of this one, so its name alone doesn't tell readers which one it is. If a document that may be published gives a number of this office, record the number from there.",
  undoing_not_vouched:
    "The case says by this document that the office undid the act, and no member has vouched for your team's copy of it. The case goes out all the same, and says how the copy came in. You can open the document and vouch for it.",
  rule_not_stated:
    "The case states no outcome of this rule, and says why, or that the rule's words aren't given. This sentence could point to a source. You can publish with it, or take the rule out and publish the facts alone.",
  rule_held_by: "This is behind what the case says of this rule. The case tells no more than its own sentence.",
  rule_not_given: "The draft sets this rule beside the act, and the case leaves it out.",
  open_words_out:
    "What you say of this rule's open words isn't in the case, because the case doesn't state this rule or doesn't give its words.",
  left_out_others:
    "The case says that something was left out that may point the other way, and not what. This sentence could point to a source. It stays while what it speaks of is left out.",
  evidence_left_out:
    "Somebody once connected this to the question as evidence against the finding, and the case leaves it out. Where it may be named the case names it; else it says that something was left out. To bring it in, connect it as evidence against, and conclude again.",
  support_left_out:
    "Somebody once connected this to the question as evidence for the finding, and the case leaves it out. The case doesn't say so by itself. Where it may be named, you can name it among what you left out. To bring it in, connect it as support, and conclude again.",
  suggestion_aside: "This was suggested against the finding, and somebody set it aside.",
  marking_seems: "These seem to be marked as what they aren't.",
  left_out_against:
    "The case leaves out what Civicsmith states of this act by this rule, though it points the other way than what the case does state. The case says so while it stays out.",
  rule_reads_otherwise: "An earlier edition said otherwise of this rule.",
  left_out_unmentioned: "These were left out of a question of this rule, and the case doesn't mention them.",
  brought_by_rules:
    "These documents go into the case because an outcome is worked out from them. No finding cites them.",
  shown_no_more: "The document that showed this was removed for good. Bring in another that shows it.",
  cause_not_shown:
    "The case says that the cause isn't established, since nothing it carries shows the cause that the team states.",
  waits_for_publication: "This rests on a finding that isn't published yet, so the case leaves it out.",
  rests_on_what_is_left:
    "Something that this rests on was read in a document that was removed since, or in a letter the team sent from which a passage was removed. What the case says here, or leaves out, may go by an older answer that counts again. The case doesn't say so.",
  method_note: "The method note of this calculation is published word for word.",
  calculation_inputs_moved:
    "Something this calculation was given reads otherwise now. The case states what it came to then.",
  bar_not_set: "The project set no bar here, and the case says so.",
  timeline_left_out: "Some events of the timeline are left out, since no finding rests on what tells of them.",
  timeline_events:
    "These are the events that the case can tell of what they did. An owner can leave each out. One that bears on a claim is still named, as left out. Of one that bears on none the case says nothing.",
  duty_ended:
    "The law or the order behind this duty ended before the duty fell due, so it was no longer owed. The case says so where what shows it is in the case or can be named. Otherwise it says only that something was left out.",
  machine_drafted: "These parts began as the assistant's draft, and the case says so.",
  credited_to_the_team: "Some members chose nothing, so what they did is credited to the team.",
  opens_weeks: "Publishing the case opens these weeks of work to the public.",
});
