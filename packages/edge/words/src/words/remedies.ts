// What to do next where an act was refused, by its op's name: its own sentence, in place of the one its condition has in
// `refusals.ts`, wherever that one doesn't fit what the member was doing. An act not named here gives the condition's: the
// same thing is to be done after it whichever act was refused, and that sentence is held once.
//
// canon:bectt8 — A refusal reads as the standard sentence for its condition, then the act's own recommendation of what to do next or instead

import type { REFUSALS } from "./refusals.ts";

/** A reading is frozen, so its words are changed by another one. */
const CONCLUDED_WORDS =
  "Say what happened and what shows it: not “the clerk failed to post it” but “the clerk did not post it”, and not “the manager lied” but what the manager said and what the record shows. To quote a document, cite the passage that the words stand in. Words of a reading are changed by writing another reading from it.";

export const REMEDIES = {
  agree_handed: {
    handed_day_refused:
      "Ask whoever said it to say the right day. If the words pointed at for the paper's own day are the wrong ones, bring the paper to the question again with the right ones.",
  },
  conclude_for_project: { words_accuse: CONCLUDED_WORDS },
  attest_money_figure: { fact_withdrawn: "Vouch for the figure that took its place, if there is one." },
  attest_text: {
    document_not_in_use: "Compare it once the document has been released.",
    content_stale: "Open the document as it now reads, and vouch for the passage there.",
  },
  change_pursuit: { escalation_over: "So it can't be stopped. Nothing was written." },
  cite_leg: { document_not_in_use: "Cite it once it has been released, or cite another copy." },
  comment_on_case_draft: {
    draft_published: "Read the published case. A comment belongs to the draft of its next edition.",
  },
  conclude_candidate: {
    hunch_uncleared: "Write another version from this one, in which that stays a hunch, and conclude on that.",
    person_unacknowledged: "Say that you mean to name them, or reword the question first.",
    target_limited: "Say that you cite it all the same, or conclude on a version without it.",
    words_accuse: CONCLUDED_WORDS,
  },
  conclude_question: {
    hunch_uncleared: "Write another version from this one, in which that stays a hunch, and conclude on that.",
    question_aside: "Reopen the question, then conclude it.",
    words_accuse: CONCLUDED_WORDS,
  },
  connect_register_alerts: { source_unread: "Try again in a few minutes." },
  declare_obligation: {
    amount_held:
      "Say what has to be done without the amount. The figure itself is entered from its document, on Money trail.",
    obligor_refused:
      "Check who has to do it. A government or a court has to be recorded as part of government first. For somebody outside government, choose the public body they act for, once their own page says that they act for it.",
  },
  decline_filing: {
    must_be_listed:
      "List it in public. It can be declined only if it came with parts taken out, or if what was said of it was removed for good. If its sender took it back, the docket says so.",
  },
  disclose_tie: { line_withdrawn: "Declare the tie again first, if you still have it." },
  dismiss_lead: { candidate_closed: "There is nothing more to do." },
  divide_question: { question_aside: "Reopen the question, then divide it." },
  enroll: { handle_taken: "Choose another handle. Your invitation still works." },
  expunge_document: {
    hold_in_place:
      "Wait until the hold is released. If the document isn't limited to one project yet, you can limit it meanwhile.",
  },
  choose_credit: { draft_published: "How you are named in it can't be changed. The next edition asks you again." },
  expunge_from_docket_inbox: {
    text_malformed:
      "Write something, shorten it, or say why before you give the address. Nothing is ever cut off for you.",
  },
  expunge_from_escalation: {
    text_malformed:
      "Write something, shorten it, or say why before you give the address. Nothing is ever cut off for you.",
  },
  expunge_guide_words: { guide_is_civicsmiths: "There is nothing here for your team to remove." },
  finish_upload: { files_unavailable: "Keep your file, and send it again in a few minutes." },
  forget_saved_password: { browser_down: "Try again once it works. An administrator can see what is wrong with it." },
  grant_review: {
    draft_published: "The case can be read by everyone now. Give them its address.",
    too_many: "End one of the invitations to this draft first.",
  },
  join_project: { not_a_participant: "Ask to join it; one of its owners answers." },
  knock: { files_unavailable: "Keep what you wanted to send, and try again in a few minutes." },
  mend_source_sign_ins: { browser_down: "Try again once it works. An administrator can see what is wrong with it." },
  move_version: {
    hunch_uncleared: "Write another version from this one, in which that stays a hunch, and accept that.",
  },
  prepare_text: {
    edition_not_standing: "Open the act and look at it again. Then begin the letter from its outcome as it stands now.",
  },
  propose_reading: {
    cleaned_malformed: "Propose it again without the cleaned text.",
    data_malformed: "Propose it again without what it says of the figures.",
    grade_offered: "Propose it again without a grade.",
    parts_malformed: "Propose it again without the parts.",
    table_malformed: "Propose it again without the table.",
  },
  put_upload_part: { files_unavailable: "Keep your file, and send it again in a few minutes." },
  redact_document: { digest_mismatch: "Send the covered copy again." },
  release_selection: { selection_unknown: "There is nothing more to do." },
  request_to_join: { already_participant: "Open the project from your list; if you were invited, join it there." },
  retire_guide: {
    guide_is_teams: "Take it back from the team first, then retire it.",
    guide_retired: "There is nothing more to do.",
  },
  revise_text: {
    edition_not_standing: "Open the act and look at it again. Then begin the letter from its outcome as it stands now.",
  },
  set_case_draft_aside: {
    draft_aside: "There is nothing more to do.",
    draft_published: "There is nothing more to do.",
  },
  set_aside_norms_proposal: { proposal_set_aside: "There is nothing more to do." },
  settle_case_numbers: {
    numbers_unsure:
      "What you give doesn't fit what your team holds: the last one published can't come before one held here or one that your team is known to have published, or have a number that another text has here. Look again at the numbers and the fingerprints.",
  },
  settle_finding_numbers: {
    numbers_unsure:
      "What you give doesn't fit what your team holds: a later one can't have a number that another text has here. Look again at the numbers and the fingerprints.",
  },
  sign_in: { sign_in_paused: "Wait a while, then try again." },
  state_reading: { grade_offered: "State it again without a grade." },
  take_up_question: { opens_to_team: "Take it up for the whole team, if that is what you want, or leave it." },
  transcribe_pages: { document_not_in_use: "Have it typed out once the document has been released." },
  translate_content: { document_not_in_use: "Read the original once the document has been released." },
  withdraw_guide: { guide_retired: "There is nothing more to do." },
  withdraw_obligation: { obligation_withdrawn: "There is nothing more to do." },
  watch_docket: { publisher_unknown: "Give the address of the publisher's public page." },
  write_case_draft: { draft_published: "Start a new draft from the case. It becomes the next edition." },
} satisfies Readonly<Record<string, Readonly<Partial<Record<keyof typeof REFUSALS, string>>>>>;
