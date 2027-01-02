// The words of every kind of item put before a member, by the kind's name: what the kind is called, and a sentence for
// each code its items say. A placeholder is a value the item gives with the code.
//
// canon:1w356k — Tone by moment

import type { ItemKindWords } from "../bind.ts";
import { caseSigningStoppedBy } from "./codes/slice-case-signing.ts";
import { reevaluation } from "./codes/slice-reevaluation.ts";
import { LOCKED_COPIES_ITEMS } from "./locked-copies.ts";

/** Why something is to be looked at again, said in an item as it is where the finding is read. */
const { not_said: _, ...AGAIN } = reevaluation.words;

/** What another member asked for, as whoever has it or may take it reads it. */
const ASKED_BY = {
  by_next_step: "{by} asked what could be done next.",
  by_hypotheses: "{by} asked what might explain this.",
  by_versions: "{by} asked for ways to argue this.",
  by_comparison: "{by} asked to have this compared with the rules.",
  by_recipe: "{by} asked what to count, and how.",
  by_table: "{by} asked how to read this table.",
  by_lint: "{by} asked what a remark on this calculation means.",
  by_office_acts: "{by} asked what a document says of what an office did. What comes back waits on the power's page.",
  by_respects: "{by} asked how these two may differ.",
  by_judgments: "{by} asked whether these disagree.",
  by_drafting: "{by} asked for a draft, or a look through, of this case's account.",
  by_responses: "{by} asked for responses to this case.",
  by_policy: "{by} asked for a policy to be read for statements.",
  by_reading: "{by} asked for a reading of this document.",
  by_follow: "{by} asked for something to follow.",
  by_gathering: "{by} asked for a request or a regular search to be worked out.",
  by_action: "{by} asked for a look at this action.",
  by_filings: "{by} asked for the letter of this action to be looked through.",
  by_theories: "{by} asked for theories a lawyer might weigh.",
  by_script: "{by} asked for a wizard.",
  by_registers: "{by} asked for something in the public registers.",
  by_plan_options: "{by} asked for options for this plan.",
  by_plan_options_reply: "When {by} recorded a reply, options for this plan were asked for.",
} as const;

export const ITEMS = {
  ...LOCKED_COPIES_ITEMS,
  run_waits: {
    name: "The assistant waits for you",
    says: {
      estimate: "Before it begins, look at what this work would take, and accept it or leave it.",
      payer: "Somebody else's account would pay from here on. Agree, choose another account, or stop the work.",
      recipient: "What is sent would go to somebody you have not been told of. Read who that is, then let it go on.",
      provider_down: "The provider isn't answering, or very slowly. Wait, choose another account, or stop the work.",
      member: "The provider doesn't allow this work while nobody is there. Open it to let it go on.",
      login: "A site asks for a sign-in. Let the work use one of yours, or let it go on without that page.",
    },
  },
  run_ended: {
    name: "The assistant's work ended",
    says: {
      finished: "It did what you asked. Open it to read what it came to.",
      nothing_new: "It ended, since looking further would have added nothing. Open it to read what it came to.",
      stopped: "It was stopped. What it had come to by then is there to read.",
      unreadable: "It ended, because its AI's answers couldn't be read. Try again, or choose another AI.",
      declined:
        "It ended, because its AI declined to answer, by rules of its own. Choose another AI, or do it yourself.",
      too_long:
        "It ended, because there was more to send than its AI takes. Ask about less at once, or choose another AI.",
      form_refused: "It ended, because its provider didn't take what was sent. Try again with another account.",
      no_sign_of_life:
        "It ended, because it gave no sign of life any more. What it had come to by then is there to read.",
      credential_ended: "It ended, because its time was over. Start it again if you still need it.",
      bound: "It ended at a limit it was given. Open it to see which, and what it had come to by then.",
      refused:
        "It ended, because no account could serve it or something it rests on was withdrawn. Open it to see why.",
    },
  },
  find_offered: {
    name: "The assistant found something for a question",
    says: {
      supports:
        "The assistant judges that this supports the question's claim. That is a hint, and no finding. False alarms its AI was measured to raise: {false_alarms} of {false_alarms_of}.",
      cuts_against:
        "The assistant judges that this cuts against the question's claim. That is a hint, and no finding. False alarms its AI was measured to raise: {false_alarms} of {false_alarms_of}.",
      unclear:
        "The assistant judges that this bears on the question, and can't tell which way. That is a hint, and no finding. False alarms its AI was measured to raise: {false_alarms} of {false_alarms_of}.",
    },
  },
  ai_exploring_asked: {
    name: "May the assistant explore this today?",
    says: {
      explore_today:
        "“{account}” would pay for the assistant to explore this question once. Say yes or no. With no answer by the end of the day, it is left alone.",
      estimate_money: "It is estimated to cost {amount} {currency}.",
      estimate_calls: "It is estimated to take this many calls to the AI: {calls}. What they cost can't all be told.",
      estimate_none: "There is no estimate yet of what it would take.",
      since_unknown: "It isn't known when this was asked.",
    },
  },
  ai_account_to_reconnect: {
    name: "An AI account has to be connected again",
    says: {
      connect_again:
        "“{account}” no longer reaches its AI with what it was connected by, so it pays for no work. Connect it again, or remove it.",
    },
  },
  ai_warning_to_accept: {
    name: "An AI account has a warning to accept",
    says: {
      warning_to_accept:
        "The provider of “{account}” may learn from what is sent to it, and the warning about that is new or has changed. The account pays for no work until you accept it. If you don't want to, remove the account.",
    },
  },
  ai_account_stopped: {
    name: "An AI account was stopped",
    says: {
      account_stopped:
        "A call of “{account}” was charged to your team's hosting account. The account is stopped until an administrator lets it go on.",
      another_owners_stopped:
        "A call of an account that isn't the team's was charged to your team's hosting account. That account is stopped until an administrator lets it go on.",
    },
  },
  ai_gateway_name_needed: {
    name: "An AI of your team's own needs a name at your hosting provider",
    says: {
      name_needed:
        "Civicsmith can't tell your hosting provider of “{ai}”, so no account can use it with a key. Add it there yourself, then give its name here, or remove the AI.",
      since_unknown: "It isn't known since when.",
    },
  },
  case_not_published: {
    name: "A signed case was not published",
    says: {
      publishing_stopped:
        "Edition {edition} of this case was signed and is not published. Prepare it again, or sign it again if its check still holds.",
      ...caseSigningStoppedBy.words,
    },
  },
  asked_to_sign: {
    name: "You are asked to sign a case",
    says: { asked_to_sign: "{by} asks an owner to prepare this draft's case and sign it." },
  },
  case_agreed: {
    name: "Every owner agrees to a case you prepared",
    says: { all_agreed: "Every owner of the project agrees to edition {edition} of this case. You can sign it." },
  },
  hold_unsaid: {
    name: "A legal threat",
    says: {
      hold_unsaid:
        "{by} marked this as a legal threat, and nobody has said whether what it may reach has to be kept. Place a litigation hold, or say that none is needed.",
    },
  },
  hold_told: {
    name: "About a litigation hold",
    says: {
      hold_released: "{by} released this litigation hold. What it alone kept can be removed again.",
      locked_under_hold:
        "{by} removed something that a litigation hold covers, as given in confidence. It is out of sight for everyone, and a locked copy stays until the hold ends. Nobody can open that in Civicsmith, but a lawyer may be given it to read.",
      left_with_copy:
        "What may have been locked for this hold stayed in the Civicsmith that the copy was taken from. Don't delete that one before the dispute is over.",
      removed_under_hold:
        "{by} removed something for good as unlawful to hold, while a litigation hold covered it. The hold doesn't stop that.",
      removed_by_unsaid:
        "Something was removed for good as unlawful to hold, while a litigation hold covered it. The hold doesn't stop that, and the record doesn't say who removed it.",
    },
  },
  dispute_unsaid: {
    name: "A litigation hold that no sentence tells of",
    says: {
      dispute_unsaid:
        "Say what this dispute is about, and who has to be told. Until then you aren't asked whether what only you see bears on it, and a locked copy of what you remove stays.",
    },
  },
  asked_to_keep: {
    name: "You are asked to keep what you have",
    says: {
      asked_to_keep:
        "You are asked to keep what you have about: {about}. When you remove something that only you see, you are asked whether it bears on this. Changing a note keeps nothing of what stood there before. A standing question of yours that has ended is cleared on its day, and you aren't asked. {by} placed a litigation hold for it, and you were told on {since}.",
    },
  },
  dispute_over: {
    name: "A dispute is over",
    says: {
      dispute_over:
        "You were asked to keep what you have about: {about}. That is over, and you needn't keep it for this any more.",
    },
  },
  credit_asked: {
    name: "You are asked how you want to be named in a case",
    says: {
      observation_in_a_case:
        "A case that isn't published yet would hold something you saw or heard. Choose how you are named for it.",
      word_for_a_document_in_a_case:
        "A case that isn't published yet would hold a document somebody gave you. Choose how you are named for your word on it, and say whether you are acquainted with whoever gave it, where you are asked.",
    },
  },
  prepared_case_void: {
    name: "A prepared case has to be prepared again",
    says: {
      preparer_changed:
        "Whoever prepared this case no longer owns the project, or can no longer see all that the case rests on. Another owner can prepare it.",
      counsel_matter:
        "Your project, or a finding of this case, is now a matter for a lawyer, which is never published.",
      finding_moved: "A finding of this case has changed, or your project concludes it no longer.",
      source_lapsed: "What may be told of a source of this case has changed.",
      acceptance_lapsed: "Another team's finding that this case rests on is no longer accepted as it was.",
      copy_lapsed: "What is covered or left out in a document of this case has changed.",
      material_removed: "Something this case states was removed, or is out of use.",
      credit_changed: "A member chose another way to be named in this case.",
      bar_changed: "Your project now asks for other evidence than when this case was prepared.",
      lens_changed: "The bias your team declares has changed since this case was prepared.",
      stake_changed: "What your team has at stake in this has changed.",
      conflict_moved: "Something in the record now contradicts this case, or a contradiction it states has changed.",
      calculation_changed: "A calculation in this case has changed, or a check of one.",
      standard_changed: "A rule this case states is held otherwise now, or one was found in a document of it.",
      register_changed: "A row of a public register that this case states has changed.",
      actions_changed: "What your team did toward others has changed since this case was prepared.",
      determination_changed:
        "Something that Civicsmith's statement of a rule was worked out from has changed since this case was prepared, or an outcome carried to it has, or an event that either goes by was withdrawn or brought back, or which acts of the record fit what it says of an act has, or a release corrected its list of questions or its calendar. Prepare the case again.",
      left_out_changed:
        "What is held or was suggested against a claim of this case has changed since it was prepared. Prepare the case again.",
      edition_overtaken: "Another edition was published since this case was prepared.",
      material_deleted: "Something this case brings was deleted because it is unlawful to hold.",
      check_fails:
        "A check that this case passed now fails, or this version of Civicsmith writes or checks cases otherwise. Run the checks to see whether anything has to be mended, and prepare the case again.",
      put_back: "Your team's copy was put back, so the prepared text is gone. Prepare the case again.",
    },
  },
  agreement_asked: {
    name: "You are asked to agree to a case",
    says: {
      agreement_asked:
        "{by} prepared edition {edition} of a case. It can't be signed until every owner agrees. Read it, then agree, or say what you object to.",
    },
  },
  owner_objects: {
    name: "An owner doesn't agree to a case",
    says: {
      owner_objects: "{by} doesn't agree to edition {edition} of this case, so it can't be signed as it is.",
    },
  },
  method_note_travels: {
    name: "A case would publish how you made a calculation",
    says: {
      method_note_in_a_case:
        "A case that isn't published yet would show what you wrote on how you made this calculation, word for word. Write it anew if it should say something else.",
    },
  },
  reading_ended: {
    name: "A document was read",
    says: {
      read_whole: "This document was read, all of it.",
      read_in_part: "This document was read in part.",
      holds_no_text: "This document was read, and holds no text.",
      not_read: "This document could not be read. It says why.",
      pictures_unread: "Some of its pictures were not read.",
      asked: "A member asked for this reading.",
      took_long: "The reading took long.",
      stopped_short: "The reading stopped before the end.",
    },
  },
  engine_worse: {
    name: "A program that reads documents does worse than thought",
    says: {
      engine_measures_worse:
        "{engine} now measures worse than when it read {documents} of your documents. Nothing was graded anew.",
      by_measurement: "Measured on {on} by {probe}.",
    },
  },
  capture_ended: {
    name: "A capture has ended",
    says: {
      captured: "This was captured.",
      already_held: "Your team already held this.",
      not_whole: "This was captured, and some of its parts or files are missing.",
      needs_login: "This waits for you to sign in at its source.",
      brought_nothing: "Nothing was captured from {address}.",
      stopped_here: "Civicsmith stopped each time it worked on this. That says nothing about the site.",
    },
  },
  capture_request_paused: {
    name: "A request to capture waits for somebody",
    says: {
      asker_left: "The member who asked for this has left. It goes on once another member takes it over.",
    },
  },
  removed_bytes_held: {
    name: "Something removed elsewhere is still held here",
    says: {
      removed_elsewhere: "The same file was removed elsewhere in your team's record on {on}, and is still held here.",
      unlawful_to_hold: "It was removed because it is unlawful to hold.",
      confidential: "It was removed because it was given in confidence.",
      court_order: "It was removed because a court ordered it.",
      lawful_demand: "It was removed because a lawful demand required it.",
    },
  },
  consent_in_doubt: {
    name: "An agreement of a source is in doubt",
    says: {
      earlier_withdrawal_found:
        "A withdrawal from before your team's copy was put back came to light. Until a member says which holds, nothing is shown by this agreement.",
    },
  },
  detail_opened: {
    name: "An agreement opened a detail you may read",
    says: {
      team_may_be_told:
        "{by} recorded that a source agreed: your team may now be told a detail about them that only the members named could read. If they didn't agree, or took it back, record that.",
      public_may_be_told:
        "{by} recorded that a source agreed: your team, and everybody once a case gives it, may now be told a detail about them that only the members named could read. If they didn't agree, or took it back, record that.",
    },
  },
  choose_passphrase: {
    name: "Choose a passphrase for a copy",
    says: {
      choose_passphrase:
        "A complete copy of your team's record was asked for. What you may see of its sources, and the words you can read that may name who gave something, are sure to go along only under a passphrase that you choose before this is due. An administrator's passphrase also locks which cover name is whose. Nobody can replace a lost one. A file still waiting in the inbox stays behind unless it is pulled first, and so does your part of an earlier copy if you haven't opened all of it here.",
    },
  },
  stayed_out_of_copy: {
    name: "Something you may see stayed out of a copy",
    says: {
      stayed_out_of_copy:
        "Something you may see, about your team's sources or about who gave something, is not in this copy, since it is in nobody's locked part. Only the members it concerns are told so.",
    },
  },
  scan_hold_placed: {
    name: "A file was held back",
    says: {
      threat_found: "The file scanner found a threat in this file, and it is held back.",
      warned: "A checking tool warned about this file, and it is held back.",
      hold_stands: "It is still held back.",
      hold_released: "It has since been released.",
      warning_ended: "The tool that warned has since found nothing in it.",
    },
  },
  address_listed: {
    name: "A file came from a dangerous address",
    says: {
      addresses_listed: "Every address this file came from is on a list of dangerous ones.",
    },
  },
  second_word_waited_for: {
    name: "A held file waits for a second member",
    says: {
      one_word_given: "One member would release this file. It takes a second, different member to agree.",
    },
  },
  security_tool_in_trouble: {
    name: "A checking tool is not working",
    says: {
      switched_off: "{tool} was switched off, because it did not keep files private as your team requires.",
      handling_changed: "{tool} is not used, because how it handles files has changed. Look at it, then decide.",
      not_offered: "{tool} is not used, because it is no longer offered.",
      budget_spent: "{tool} has used up its budget for this month, so it checks no more files until the next.",
    },
  },
  copy_left_behind: {
    name: "A checking tool kept a copy",
    says: {
      copy_left: "A copy of a file could not be deleted from a checking tool. Delete it there.",
    },
  },
  removed_file_held: {
    name: "A file removed elsewhere is still held here",
    says: {
      removed_elsewhere:
        "The same file was removed elsewhere, and is still held here, in your team's record or in its inbox.",
      unlawful_to_hold: "It was removed because it is unlawful to hold.",
      confidential: "It was removed because it was given in confidence.",
      court_order: "It was removed because a court ordered it.",
      lawful_demand: "It was removed because a lawful demand required it.",
    },
  },
  security_level_high: {
    name: "Many attempts to get in",
    says: {
      level_high: "Somebody is trying to get into your team's Civicsmith far more often than usual.",
      above_usual: "There were many more refused attempts than your team usually sees.",
      got_through: "One got in soon after many were refused. Ask that member whether it was them.",
      since_before_counts: "This has gone on for longer than attempts are counted back.",
    },
  },
  access_given: {
    name: "Somebody was given access",
    says: {
      member_invited: "{by} invited somebody to join your team, as {who}.",
      member_invited_by_operator: "Whoever installed your team's Civicsmith invited somebody to join, as {who}.",
      member_brought_back: "{by} brought {who} back as a member.",
      capabilities_set: "{by} set what {who} may do.",
      join_link_opened: "{by} switched on the link for joining. Anybody who has it can join.",
      website_key_created: "{by} made a key with which your team's website lets people join.",
      if_not_meant: "If this wasn't meant, ask who did it, and take the access back.",
    },
  },
  administrator_ended: {
    name: "Somebody is no longer an administrator",
    says: {
      voted_out: "{who} is no longer an administrator. Your team's administrators voted for it.",
      stepped_down: "{who} stepped down as an administrator.",
      you_voted_out: "You are no longer an administrator. Your team's administrators voted for it.",
      you_stepped_down: "You stepped down as an administrator.",
      only_administrator: "You are now your team's only administrator.",
      vote_reason: "The reason the vote began with: {reason}",
      vote_reason_expunged: "The reason the vote began with was removed for good.",
    },
  },
  cover_given: {
    name: "You were given a cover name",
    says: {
      cover_given: "{by} gave you the cover name {cover}.",
      cover_who_sees:
        "Only you and your team's administrators see which cover name goes with your handle, unless it is published. You can choose that on your account.",
    },
  },
  place_held_now: {
    name: "Civicsmith now holds your place",
    says: {
      place_held_now: "Your team named {named}, and Civicsmith now holds the rules of {place}.",
      choose_place: "Choose it to use its laws, offices and calendars. The offices you added yourselves stay.",
      came_with_release: "It came with an update of Civicsmith.",
    },
  },
  signing_key_approved: {
    name: "A signing key was approved",
    says: {
      key_approved: "{by} approved a signing key for {member}, so that it can sign for {member}.",
      if_not_meant: "If this wasn't meant, ask who did it, and see that the key is revoked.",
    },
  },
  browser_not_seen_before: {
    name: "Your account was used from a new browser",
    says: {
      new_browser: "Somebody signed in to your account from a browser it had not been used from before.",
      new_phone: "Somebody signed in to your account on a phone, from a browser it had not been used from before.",
      new_tablet: "Somebody signed in to your account on a tablet, from a browser it had not been used from before.",
      new_computer:
        "Somebody signed in to your account on a computer, from a browser it had not been used from before.",
      if_not_you:
        "If it wasn't you, end that sign-in and change your password. A browser that was cleared counts as new.",
    },
  },
  review_reading_waits: {
    name: "A reader answered on a draft",
    says: {
      comment_waits: "A reader sent a comment on this draft. It joins the draft once a member takes it in.",
      acknowledgment_waits:
        "A reader sent word that they read what this draft leaves out. It counts once a member takes it in.",
    },
  },
  review_copy_evidence: {
    name: "A shared draft shows old evidence",
    says: {
      evidence_no_longer_shown:
        "The evidence in this shared draft can no longer be shown to its readers. Draw it again.",
      findings_changed: "A finding in this shared draft has changed since it was drawn. Draw it again.",
    },
  },
  machine_leads: {
    name: "Civicsmith found a possible contradiction",
    says: {
      may_conflict: "These two may contradict each other.",
      cannot_tell: "It can't be told whether these two contradict each other.",
      no_member_acted: "Machine work: no member has looked at it yet.",
    },
  },
  member_leads: {
    name: "A member found a possible contradiction",
    says: {
      may_conflict: "These two may contradict each other.",
      cannot_tell: "It can't be told whether these two contradict each other.",
    },
  },
  machine_duties: {
    name: "Civicsmith found a contradiction in your team's record",
    says: {
      to_resolve: "Your team holds two things that contradict each other. It has to be settled.",
      no_member_acted: "Machine work: no member has looked at it yet.",
    },
  },
  member_duties: {
    name: "A member found a contradiction in your team's record",
    says: {
      to_resolve: "Your team holds two things that contradict each other. It has to be settled.",
      no_difference_found:
        "A member found nothing that explains why two findings differ. Both projects have to settle it.",
    },
  },
  unseen_conflicts: {
    name: "Something contradicts what your project rests on",
    says: {
      unseen_record: "Something your project rests on contradicts a record you can't see.",
      another_asked: "Another project would like to settle this with yours.",
      projects_named: "The projects have now been told of each other, and can talk.",
      responded: "Another project has answered.",
    },
  },
  follow_changed: {
    name: "Something you follow has changed",
    says: {
      rows_changed: "Rows were added, taken off or changed here.",
      reads_otherwise: "Its text reads otherwise than before.",
      differs_untold: "This has changed, and it can't be told how. Open both versions to compare them.",
      removed: "This is gone from its address. It may have moved, or somebody may have taken it down.",
      newly_listed: "This page lists policies you hold no copy of.",
      by_comparison: "Found by comparing two copies your team holds.",
      by_two_looks: "Found by looking twice, a day apart.",
    },
  },
  policy_changed: {
    name: "A policy has changed",
    says: {
      policy_reads_otherwise: "This policy now says something else than before.",
      differs_untold: "This policy's copy has changed, and it can't be told how. Open both versions to compare them.",
      removed: "This policy is gone from its address. It may have moved, or somebody may have taken it down.",
      by_comparison: "Found by comparing two copies your team holds.",
      by_two_looks: "Found by looking twice, a day apart.",
    },
  },
  marked_changed: {
    name: "Something you watch has changed",
    says: {
      marked_changed: "Several things changed here.",
      newer_copy: "There is a newer copy of this.",
      source_changed: "This changed at its source.",
      source_gone: "This is gone from its source.",
      named_in: "New documents name this.",
      follow_changed: "What is followed here has changed.",
      state_moved: "This has moved on.",
      words_changed: "The words of this have changed.",
      parts_changed: "The parts of this have changed.",
      by_comparison: "Found by comparing two copies your team holds.",
      by_two_looks: "Found by looking twice, a day apart.",
      by_the_record: "Found in your team's record.",
      found_in_several_ways: "Found in several ways. Its page shows each.",
    },
  },
  follow_paused: {
    name: "Something followed waits for somebody",
    says: {
      follow: "This is no longer being read.",
      policy_watch: "This policy is no longer being watched.",
      member_gone: "The member behind it has left. It goes on once another member takes it over.",
    },
  },
  keep_or_stop: {
    name: "Keep watching this, or stop",
    says: {
      plan_closed: "The plan that needed this watch was closed. Keep the watch until a day, or stop it.",
      promises_met:
        "Everything promised in the plan that needed this watch was done. Keep the watch until a day, or stop it.",
    },
  },
  limited_bears: {
    name: "What you hold in confidence may be of use to another project",
    says: {
      bears_on:
        "What you hold in confidence may bear on this question: “{question}” These projects draw on it, and you haven't shared all of that with them: {projects}. Only you are told.",
      bears_on_first:
        "What you hold in confidence may bear on this question: “{question}” These projects draw on it, and you haven't shared all of that with them: {projects}. Only you are told. There are {count} pieces, and the first {bound} are listed here. As you share those, others take their place.",
      named_there: "It names what the question is about: {names}.",
      cited_there:
        "The question already rests on it, and it isn't shared with every project that draws on the question.",
      both_there: "The question already rests on some of it. Some names what the question is about: {names}.",
      read_there: "An AI read it and thinks that it bears on this question: {why}",
      read_there_unsaid:
        "An AI read it and thinks that it bears on this question. The page of each piece shows the passage.",
      several_ways:
        "An AI read some of it and thinks that it bears on this question. The question rests on the rest already, or the rest names what it is about.",
    },
  },
  copy_due: {
    name: "A new copy is due",
    says: {
      copy_due: "It is time for a new copy of this, and only a member can capture it.",
      account: "It stands behind an account.",
      fee: "It costs money to read.",
    },
  },
  follow_unread: {
    name: "Something followed can't be read",
    says: {
      overdue: "This should have been read by now.",
      unreachable: "This could not be reached.",
      refused: "The site refused it.",
      leads_elsewhere: "Its address now leads somewhere else.",
      shell_only: "Only the frame of the page came, without its text.",
      held_from_use: "What came is being held back.",
      not_taken: "What came was not a document that can be read.",
      held_by_our_pacing: "Your team is leaving this site alone for a while.",
      stopped_here: "Civicsmith stopped each time it worked on this. Its source may well have answered.",
      browser_unread: "Civicsmith hasn't yet seen which browser the member behind this uses.",
      body_unread: "Civicsmith can't read this body's records yet.",
      address_closed: "A document at this address was removed from the record, so it is not asked for.",
    },
  },
  register_import_ended: {
    name: "The reading of a register has ended",
    says: {
      ready: "The rows are in, and you can search them.",
      counted: "Every row was counted. You can bring them in now.",
      cut: "It ended before all of it was read. What came in by then stays.",
      source: "Its site refused, failed or could not be reached.",
      file_changed: "The file changed while it was being read.",
      headings_changed: "The headings of the file are not the ones this register had.",
      register_changed: "What is said of the register has changed since.",
      source_whole: "Its site gives the file only as a whole, and it is too large to be read that way.",
      period_unconfirmed:
        "The file says that it covers another period than you confirmed. No row of it came in. Confirm the period, and have it read again.",
      held_from_use: "What came is being held back.",
      stopped: "A member stopped it.",
    },
  },
  register_standing_paused: {
    name: "Something watched in a register waits for somebody",
    says: {
      import: "This register is no longer being read.",
      alert: "The service is no longer asked about this.",
      member_gone: "The member behind it has left. It goes on once another member takes it over.",
    },
  },
  register_alert_came: {
    name: "An alert service has something new",
    says: {
      new_entries: "The service lists entries that it did not list before.",
      by_the_service: "This is the service's own word, and nothing to cite. Look at the docket itself.",
    },
  },
  register_alerts_unread: {
    name: "An alert service gives no answer",
    says: {
      key_refused: "It refuses your team's key. Give it a new one.",
      unreachable: "It could not be reached for some days.",
    },
  },
  question_surfaced: {
    name: "The assistant raised a question",
    says: {
      surfaced: "The assistant raised a question: “{words}”",
      unjudged: "Machine work: no member has taken it up yet.",
      at_request: "The assistant raised it while it worked for {member}. No member has taken it up yet.",
    },
  },
  cited_passage_moved: {
    name: "A passage you rely on has changed",
    says: {
      changed: "A passage this question rests on now reads differently.",
      not_found: "A passage this question rests on is no longer there.",
      undetermined: "It can't be told whether a passage this question rests on is still there.",
      newer_copy: "There is a newer copy of its document. Take the newer copy, or keep the one cited.",
      read_again: "Its document was read again. Take the new reading, or keep the one cited.",
      text_cleared: "Its document's text can't be read any more, so there is nothing to compare the passage with.",
      by_comparison: "Found by comparing the passage with the newer text.",
    },
  },
  finding_moved: {
    name: "Something to look at again",
    says: {
      ...AGAIN,
      nobody_looked:
        "What this rests on changed more than {days} days ago, and nobody has said that they looked again.",
    },
  },
  published_moved: {
    name: "A published finding to look at again",
    says: {
      ...AGAIN,
      nobody_looked:
        "What this published finding rests on changed more than {days} days ago, and nobody has said that they looked again.",
    },
  },
  stance_moved: {
    name: "A conclusion of the project's to look at again",
    says: {
      finding_moved: "Something under the project's conclusion has changed: {question}",
      version_moved: "The version the project concluded on is accepted no longer, or was removed: {question}",
      question_moved: "The team set aside or divided a question the project concluded on: {question}",
      flagged: "Something has changed about a question the project concluded on: {question}",
      worked_out_from: "Worked out from the record as it stands now, by what the project's conclusion rests on.",
    },
  },
  action_date_passed: {
    name: "A date has passed",
    says: {
      no_reply_by: "What is named here was due from them by {day}, and no reply for it is recorded. Did one come?",
      reply_recorded:
        "What is named here was due from them by {day}. The last reply recorded is of {came}. Has what was due come?",
      reply_recorded_undated:
        "What is named here was due from them by {day}. At least one reply is recorded. Has what was due come?",
      ours_not_done: "What is named here was due from your team by {day}, and isn't recorded as done. Was it done?",
      date_passed: "What is named here was due by {day}, and nothing says how that ended. What became of it?",
      counted_by_law: "It is counted from {from}, by law: {citation}.",
      counted_by_law_confirmed:
        "It is counted in business days from {from}, by law: {citation}. A member confirmed the calendar.",
      counted_by_law_unconfirmed:
        "It is counted in business days from {from}, by law: {citation}. No member has confirmed the calendar.",
      before_event: "It had to be done before what happens on {from}. No law sets this day.",
      before_event_confirmed:
        "It had to be done before what happens on {from}, counted in business days on a calendar that a member confirmed. No law sets this day.",
      before_event_unconfirmed:
        "It had to be done before what happens on {from}, counted in business days on a calendar that no member has confirmed. No law sets this day.",
      stated_by_law: "The law that is cited states this day itself.",
      stated_by_report: "A report recommends this day. No law sets it.",
      stated_by_contract: "A contract states this day, which binds its parties. No law sets it.",
      own_commitment: "They committed to this day themselves. No law sets it.",
      own_window: "Your team set this day itself. No law sets it.",
      stated_by_them: "The other side stated this day. No law sets it.",
    },
  },
  approved_unsent: {
    name: "A letter you approved",
    says: {
      approved_unsent:
        "You approved a letter, and nobody has recorded sending it. Send it and record that, or take your approval back.",
      approved_basis_moved:
        "You approved a letter that isn't recorded as sent, and something it rests on has changed since. Look at it again before you send it.",
    },
  },
  approved_told_otherwise: {
    name: "An approved letter that you know more of",
    says: {
      approved_rule_put_right:
        "An approved letter speaks of a rule that was not followed, and something you can see was linked as what put that right. Not everyone in the project that looked into the act sees it, or the record doesn't show it any more, so the letter doesn't say so, and whoever wrote it may be unaware of it. Look at the letter before it goes out. Only owners of the letter's project who can see it are told of this here. If you ask for the letter to wait, its writer can tell that there is a reason.",
      approved_rule_otherwise:
        "An approved letter speaks of a rule, and something you can see disagrees with it about that rule, or leaves it in doubt. Not everyone in the project that looked into the act sees it, so the letter doesn't say so, and whoever wrote it may be unaware of it. Look at the letter before it goes out. Only owners of the letter's project who can see it are told of this here. If you ask for the letter to wait, its writer can tell that there is a reason.",
      approved_rests_moved:
        "A letter of this project is approved and not recorded as sent, and something it rests on has changed since. Whoever approved it may not be able to see that.",
      approved_small_count:
        "A letter of this project is approved and not recorded as sent. It says a number under ten, and what it cites rests on a count you can see that goes, or may go, by people's race, sex, age or the like, from a list that isn't known to have been public. Whoever approved it may not be able to see that count. Outside your team such a number is given as “fewer than ten”. Look at the letter before it goes out. Only owners of the letter's project who can see the count are told of this here. If you ask for the letter to wait, its writer can tell that there is a reason.",
      approved_lists_people:
        "A letter of this project is approved and not recorded as sent. One of its exhibits reads as a list of people by race, sex, age or the like, by the heading of a column or by what a member said of a photo, and isn't known to have been public. Whoever approved it may not be able to see that. Such a list doesn't go outside your team: a list that was public may, or figures in its place. Look at the letter before it goes out. Only owners of the letter's project who can see it are told of this here. If you ask for the letter to wait, its writer can tell that there is a reason.",
    },
  },
  packet_small_count: {
    name: "A packet for a lawyer that says a number under ten",
    says: {
      packet_small_count:
        "A packet for a lawyer in this project says a number under ten, and something it is about rests on a count you can see that goes, or may go, by people's race, sex, age or the like, from a list that isn't known to have been public. Whoever made the packet may not be able to see that count. Outside your team such a number is given as “fewer than ten”. You can say so in a next version. You can't take this version's file out, since you can see the count: a member who joined the project and can't see it can. Only owners of the project who can see the count are told of this here. If you ask for the packet to wait, its writer can tell that there is a reason.",
    },
  },
  action_date_reminder: {
    name: "A reminder you asked for",
    says: { reminder: "You asked to be reminded of this." },
  },
  action_dates_left: {
    name: "Dates of somebody who left",
    says: {
      dates_of_one_who_left:
        "{member} was to be told of the dates named here, and takes no part here now. Dates still to come: {dates}. Name somebody else to answer for these actions.",
    },
  },
  action_source_ended: {
    name: "A law that an action goes under, or a part of one, has ended",
    says: {
      source_ended:
        "{source} has ended: its last day in force was {day}. Dates of this action that are owed no more, since they fall due after it: {dates}. What was sent stays as it was. Go on, change the action or stop: that is yours to decide.",
      source_ended_by:
        "{source} has ended: its last day in force was {day} at the latest. Dates of this action that are owed no more, since they fall due after it: {dates}. What was sent stays as it was. Go on, change the action or stop: that is yours to decide.",
      source_ended_no_date:
        "{source} has ended: its last day in force was {day}. No date of this action changes by that, and what was sent stays as it was. Go on, change the action or stop: that is yours to decide.",
      source_ended_by_no_date:
        "{source} has ended: its last day in force was {day} at the latest. No date of this action changes by that, and what was sent stays as it was. Go on, change the action or stop: that is yours to decide.",
      portion_ended:
        "Provision {portion} of {source} has ended: its last day in force was {day}. Dates of this action that are owed no more, since they fall due after it: {dates}. What was sent stays as it was. Go on, change the action or stop: that is yours to decide.",
      portion_ended_by:
        "Provision {portion} of {source} has ended: its last day in force was {day} at the latest. Dates of this action that are owed no more, since they fall due after it: {dates}. What was sent stays as it was. Go on, change the action or stop: that is yours to decide.",
    },
  },
  action_basis_moved: {
    name: "What an action rests on has changed",
    says: {
      basis_undetermined:
        "An action rests on a determination that reads undetermined now. Look at it before anything more is sent.",
      basis_superseded: "An action rests on a determination, and a later one has taken its place since.",
      statement_moved:
        "An action carries a statement of Civicsmith's, and what the evidence shows has changed since. Take the statement as it is now, or take it off.",
    },
  },
  escalation_stage_proposed: {
    name: "A next stage proposed",
    says: {
      stage_proposed:
        "The escalation with {office} may move on to its next stage, by what the record holds now. Move it on, or say why not.",
    },
  },
  plan_day_due: {
    name: "A day your team set in a plan",
    says: {
      checkpoint_due: "A checkpoint of this plan is to be judged. Its day was {day}. Say whether its condition is met.",
      review_due: "This plan is due to be looked over. Its day was {day}. Record what you decide.",
      look_again:
        "This plan is paused until {day}. Look at it again and let it go on; from there you can pause it until another day.",
      preparation_due:
        "Something an option of this plan needs was to be ready by {day}. Say how it stands, or set another day.",
    },
  },
  option_reminder: {
    name: "A reminder you asked for",
    says: { reminder: "You asked to be reminded on {day} of a date that an option of this plan hangs on." },
  },
  plan_marked: {
    name: "A plan to look at after a reply",
    says: {
      marked_after_reply:
        "After a reply that was recorded, something in this plan is marked: a date, what an option rests on, a phase that can start, or next steps. Look at it, and decide what to do.",
    },
  },
  plan_member_left: {
    name: "What was with somebody who left",
    says: {
      plan_days_of_one_who_left:
        "{member} was to be told of days set in the plans named here, and takes no part here now. Days not dealt with yet: {days}. Take them up, or ask somebody to.",
      milestones_of_one_who_left:
        "{member} had asked to be reminded of milestones named here, and takes no part here now. Milestones: {milestones}. Ask to be reminded yourself if somebody should be.",
    },
  },
  plan_source_ended: {
    name: "A law or an order that a plan waits on, or a part of one, has ended",
    says: {
      source_ended:
        "{source} has ended: its last day in force was {day}. Phases of this plan that wait for what is therefore owed no more: {phases}. What was done stays as it was. Go on, change the plan or stop: that is yours to decide.",
      source_ended_by:
        "{source} has ended: its last day in force was {day} at the latest. Phases of this plan that wait for what is therefore owed no more: {phases}. What was done stays as it was. Go on, change the plan or stop: that is yours to decide.",
      portion_ended:
        "Provision {portion} of {source} has ended: its last day in force was {day}. Phases of this plan that wait for what is therefore owed no more: {phases}. What was done stays as it was. Go on, change the plan or stop: that is yours to decide.",
      portion_ended_by:
        "Provision {portion} of {source} has ended: its last day in force was {day} at the latest. Phases of this plan that wait for what is therefore owed no more: {phases}. What was done stays as it was. Go on, change the plan or stop: that is yours to decide.",
    },
  },
  handed_agreement_wanted: {
    name: "A paper that was handed over waits for a second member",
    says: {
      handed_unagreed:
        "{by} said which office handed over a paper, and on what day. It counts only once another member has looked at it and agrees. Look at the paper, and agree if you find it so.",
    },
  },
  determination_undetermined: {
    name: "A determination to look at again",
    says: {
      check_void:
        "A determination rests on a finding whose check no longer holds. It reads undetermined until its case is prepared again with that finding, or a member looks again.",
      check_unread:
        "A determination rests on a finding whose check can't be read right now. It reads undetermined while that is so.",
      source_moved:
        "A determination rests on a finding that the team it came from has withdrawn or replaced since. It reads undetermined until a member looks again.",
      acceptance_ended:
        "A determination rests on another team's finding, and its acceptance here ended or began anew. It reads undetermined until a member looks again.",
      acceptance_unread:
        "A determination rests on another team's finding whose acceptance can't be read right now. It reads undetermined while that is so.",
      edition_withdrawn:
        "A determination rests on a finding of a published case, and every edition that states the finding was withdrawn. It reads undetermined until an edition that stands states it, or a member looks again, or has it rest on another finding.",
      cause_withheld:
        "A determination reads undetermined, and what leaves it so is withheld from you. Somebody who can see it has to look again.",
    },
  },
  determination_outcome_moved: {
    name: "What the evidence shows of a rule changed",
    says: {
      outcome_moved: "What the evidence shows of a rule has changed. Look at the determination again.",
    },
  },
  milestone_overdue: {
    name: "A milestone whose day has passed",
    says: {
      overdue: "Its day was {day}, and something it waits for isn't done: {milestone}",
      overdue_and_stuck: "Its day was {day}, and something it waits for is stuck: {milestone}",
      overdue_unnamed: "Its day was {day}, and something it waits for isn't done. Its name was removed.",
      overdue_and_stuck_unnamed: "Its day was {day}, and something it waits for is stuck. Its name was removed.",
    },
  },
  milestone_reminder: {
    name: "A milestone you asked to be reminded of",
    says: {
      reminder: "You asked to be reminded of this. Its day is {day}: {milestone}",
      reminder_unnamed: "You asked to be reminded of this. Its day is {day}. Its name was removed.",
    },
  },
  project_went_quiet: {
    name: "The work of a project has gone quiet",
    says: {
      met: "Every step has ended and nothing is awaited. The record holds what the condition asks: {project}",
      not_met:
        "Every step has ended and nothing is awaited. The record doesn't hold yet what the condition asks: {project}",
      undetermined:
        "Every step has ended and nothing is awaited. Whether the record holds what the condition asks can't be told: {project}",
      cannot_be_computed:
        "Every step has ended and nothing is awaited. There is no condition by which to tell how far it has come: {project}",
    },
  },
  watched_source_news: {
    name: "Something new at a source the project watches",
    says: {
      first: "A document was found at an address the project watches: {address}",
      changed: "Another version was found at an address the project watches: {address}",
      removed: "What the project watches is no longer at its address: {address}",
    },
  },
  condition_gaps: {
    name: "What the condition still needs",
    says: {
      stage: "Records are missing for what the condition asks: {count}. The project is {project}.",
      connection: "Records are linked too weakly for what the condition asks: {count}. The project is {project}.",
      evidence: "A question's evidence falls short of what the condition asks. The project is {project}.",
      any_instance: "Nothing of what the condition asks about is held yet. The project is {project}.",
      read_against_condition: "Read from the record as it stands now, against the project's condition.",
    },
  },
  wait_due: {
    name: "Something you wait for",
    says: {
      due: "The day has come: {what}",
      reminder: "You asked to be reminded: {what}",
    },
  },
  source_moved: {
    name: "Something watched has changed",
    says: {
      modified: "This has changed at its source.",
      differs_untold: "This has changed at its source, and it can't be told how. Open both versions to compare them.",
      removed: "This is gone from its address. It may have moved, or somebody may have taken it down.",
      by_comparison: "Found by comparing two copies your team holds.",
      by_two_looks: "Found by looking twice, a day apart.",
    },
  },
  act_paused: {
    name: "A watch or request waits for somebody",
    says: {
      watch: "This watch is paused.",
      request: "This request is paused.",
      sweep: "This regular search is paused.",
      member_gone: "The member behind it has left. It goes on once another member takes it over.",
    },
  },
  act_stopped_with_document: {
    name: "A watch or request has stopped",
    says: {
      watch: "This watch has stopped.",
      request: "This request has stopped.",
      document_removed: "A document at its address was removed from the record.",
    },
  },
  source_unwatched: {
    name: "Nobody watches something your project rests on",
    says: {
      rests_objective: "Something your project aims at rests on this source, and nobody watches it.",
      rests_finding: "A finding your project published rests on this source, and nobody watches it.",
    },
  },
  look_owed: {
    name: "A look is overdue",
    says: {
      watch: "This watch should have looked by now.",
      request: "This request should have looked by now.",
      sweep: "This regular search should have run by now.",
      overdue: "It is overdue.",
      unwatchable: "It can't be watched.",
      meetings_unread: "When the body meets can't be told.",
      browser_unread: "Civicsmith hasn't yet seen which browser the member behind it uses.",
    },
  },
  source_out_of_reach: {
    name: "A source can't be reached",
    says: {
      unreachable: "{address} does not answer.",
      refused: "{address} refuses Civicsmith.",
      held_by_our_pacing: "Your team is leaving {address} alone for a while.",
    },
  },
  archive_fallback_due: {
    name: "A web archive can be asked",
    says: {
      archive_due: "This source has failed again and again. You can look for it in a web archive.",
    },
  },
  sweep_condition: {
    name: "A regular search needs a look",
    says: {
      held_at_ceiling: "This search found as much as it may take, so there may be more.",
      yield_anomaly: "This search found far more or far less than usual.",
      pages_unreachable: "Some pages of this search could not be reached.",
      redirected_out: "The pages of this search now lead somewhere else.",
      silent: "This search has found nothing for a long time.",
    },
  },
  domain_no_longer_shown: {
    name: "Your team's web domain is no longer shown",
    says: {
      domain_no_longer_shown: "{host} is no longer shown as your team's, because it could not be verified.",
      no_file: "There is no file at the address shown.",
      redirected: "The address leads somewhere else.",
      other_address: "The file names another address.",
      other_team: "The file names another team.",
      not_the_file: "What is there is not the file.",
      no_answer: "{host} did not answer.",
      other_answer: "{host} gave an answer that can't be used.",
      no_team: "Your team's name has not been recorded.",
      no_origin: "The address of your team's Civicsmith is not known.",
      not_checked: "It has not been checked yet.",
    },
  },
  docket_submission_waits: {
    name: "Somebody sent something about a published case",
    says: {
      claimed_response_waits:
        "Somebody who says the case is about them, or that they were given the same right, sent a response. It waits to be filed.",
      submission_waits: "Somebody sent something about this case. It waits for a member to file it or discard it.",
    },
  },
  docket_owes: {
    name: "Something waits to be put on a case's docket",
    says: {
      numbers_to_compare:
        "Your team's Civicsmith was put back from a copy. Say whether anything of this case was published after that copy was made. Nothing new of it can be published until then.",
      response_owed: "A response to this case waits to be listed.",
      response_withdrawn:
        "Whoever sent this response took it back on {withdrawn}. Say so on the docket or, where the docket doesn't have to list it, decline it.",
      statement_owed: "Something the subject said in public elsewhere waits to be listed.",
      edition_owed: "Edition {newer} was published, and the docket doesn't say yet what changed.",
      edition_unsure:
        "Edition {newer} was published. The docket may say already what changed, in an entry that this copy of your team's Civicsmith doesn't have. Compare it with everything that was published before you sign anything.",
      disclosure_owed: "Something the case would have had to disclose waits to be listed.",
      contradiction_found:
        "The record holds something that contradicts a finding of edition {edition}, and neither the case nor its docket says so.",
      contradiction_unsure:
        "The record holds something that contradicts a finding of edition {edition}. The case or its docket may say so already, and it can't be told whether what they disclose is this.",
      late_disclosure: "Edition {edition} would have to disclose something it doesn't. The docket has to say so.",
      late_unsure:
        "Edition {edition} would have to disclose something it doesn't. The docket may say so already, and it can't be told whether what it discloses is this.",
      outcome_over:
        "Edition {edition} says in public: “{says}” Your team doesn't stand by that any more. Say so on the docket, publish a next edition, or withdraw this one.",
      outcome_undetermined:
        "Edition {edition} says in public: “{says}” Your team's record leaves that undetermined now. Say so on the docket, publish a next edition, or withdraw this one.",
      outcome_removed:
        "Edition {edition} says in public: “{says}” A document that bears on that was removed for good, and your team's record leaves it undetermined now. Say so on the docket, publish a next edition, or withdraw this one.",
      outcome_borne_out:
        "Edition {edition} says in public: “{says}” Entry {entry} on its docket says otherwise, and your team's record bears out again what the edition says. Take that entry back with a reason, or add an entry that says so.",
      stated_borne_out:
        "Entry {entry} on the docket says otherwise of something that edition {edition} states, and your team's record bears out again what the edition says. Take that entry back with a reason, or add an entry that says so.",
      listing_chosen: "A member chose this for the public docket. An owner lists it or declines.",
      listing_unsure:
        "This may be on the docket already. Your team's Civicsmith was put back from a copy that doesn't say what these entries list: {entries}. Compare it with them before you sign anything.",
      listing_unsure_more:
        "This may be on the docket already. Your team's Civicsmith was put back from a copy, and not every entry that may list it can be named. Compare it with everything that was published before you sign anything.",
      not_looked_for:
        "Not everything that edition {edition} may have to disclose could be looked for, so there may be more.",
    },
  },
  docket_entry_missing: {
    name: "An entry of a case's docket may have been taken back",
    says: {
      taken_back_unsure:
        "This copy of your team's Civicsmith doesn't have every entry of this docket. One that is missing may have taken an earlier entry back, and what that one listed then has to be listed again. Compare the docket with everything that was published. If an entry that this copy shows was taken back, take it back here too.",
    },
  },
  case_withdrawn: {
    name: "Another owner withdrew a published case",
    says: {
      edition_withdrawn:
        "{by} withdrew edition {edition} of this case. That is public and final. The edition stays readable, marked as withdrawn.",
      editions_withdrawn:
        "{by} withdrew every edition of this case, through edition {edition}. That is public and final. They stay readable, marked as withdrawn.",
      withdrawal_reason: "The reason published: {reason}",
    },
  },
  docket_placing_stopped: {
    name: "An entry that was signed was not published",
    says: {
      sign_again:
        "Entry {entry} was signed and could not be published. The list of what was signed for this docket says why. Prepare it again and sign it.",
    },
  },
  published_citation_moved: {
    name: "A passage a published case quotes may have changed at its source",
    says: {
      changed: "A passage that edition {edition} quotes reads otherwise there now.",
      not_found: "A passage that edition {edition} quotes no longer stands there.",
      undetermined: "It can't be told whether a passage that edition {edition} quotes still stands there.",
      newer_copy: "Your team holds a newer copy of the document. The published case stays as it is.",
      newer_copies_unknown:
        "It can't be told which newer copies of the document there are. The published case stays as it is.",
      by_comparison: "The two texts were compared.",
    },
  },
  removed_still_published: {
    name: "Something removed elsewhere is still published",
    says: {
      unlawful_still_published:
        "Something this case or its docket carries was removed elsewhere on {on} because it is unlawful to hold.",
      ordered_still_published:
        "Something this case or its docket carries was removed from your team's record on {on} because a court ordered it. It may stay published.",
      demanded_still_published:
        "Something this case or its docket carries was removed from your team's record on {on} on a lawful demand. It may stay published.",
    },
  },
  deleted_still_held: {
    name: "Something deleted from what is published is still held here",
    says: {
      unlawful_still_held:
        "A file of this document was deleted from what your team has published on {on}, because it is unlawful to hold. The document is still in your team's record.",
    },
  },
  standing_found: {
    name: "Your question turned something up",
    says: {
      turned_up: "New for your question: {things}",
      turned_up_at_least: "New for your question: at least {things}",
    },
  },
  standing_read: {
    name: "The assistant read for your question",
    says: {
      read_what_turned_up: "Machine work: the assistant read what turned up for your question.",
      read_part_of_it: "Machine work: the assistant read part of what turned up for your question.",
    },
  },
  standing_needs: {
    name: "Your question needs you",
    says: {
      not_looked: "Your question could not be asked again lately. It is tried again each day.",
      knows_all_it_may: "Your question has turned up as much as it can keep in mind. Ask it anew to go on.",
      no_longer_read: "The assistant can't read for your question any more. The question goes on without it.",
    },
  },
  export_begun: {
    name: "A copy of your team's record was begun",
    says: {
      complete_begun:
        "Whoever installed your team's Civicsmith began a complete copy of your team's record, which {signer} signed for. Something of a source, or of the words that may name who gave something, may stay out of it, and files still waiting in the inbox do.",
      reduced_begun:
        "Whoever installed your team's Civicsmith began a reduced copy of your team's record, which leaves out who its sources are.",
      reason_given: "Only the newest {bound} copies are told of here. The reason given for this one: {reason}",
      reason_given_older_ones:
        "Only the newest {bound} copies are told of here, and there are older ones. The reason given for this one: {reason}",
    },
  },
  leads_left_out: {
    name: "A copy of your team's record leaves out leads of yours",
    says: {
      being_left_out:
        "A copy of your team's record is being taken. Leads of yours it would leave out, because you shared them with no project: {count}. One you share before it gets to them goes along.",
      left_out:
        "A copy of your team's record was begun. Leads of yours it left out, because you had shared them with no project: {count}. Keep your own copy of them if you need one.",
      newest_told: "Only the newest {bound} such copies are told of here.",
      newest_told_older_ones: "Only the newest {bound} such copies are told of here, and there are older ones.",
    },
  },
  first_in_named: {
    name: "An administrator let in by whoever holds your team's hosting account",
    says: {
      named:
        "Whoever holds your team's hosting account made a link for {member}, an administrator, to choose a new password. It opens in any browser.",
      entered:
        "{member}, an administrator, chose a new password by a link that whoever holds your team's hosting account made.",
      reason_given: "The reason given: {reason}",
    },
  },
  step_overdue: {
    name: "A step is past its date",
    says: {
      overdue: "This step is past the day set for it.",
    },
  },
  step_reminder: {
    name: "Your reminder of a step",
    says: {
      reminder: "You asked to be reminded about this step today. Only you are told.",
    },
  },
  step_found_later: {
    name: "What was looked for came later",
    says: {
      found_later:
        "You looked for this and didn't find it; something has since arrived. Your earlier search stays as it was.",
      same_subject: "It is about the same thing you looked for.",
    },
  },
  step_cost_shared: {
    name: "A step's cost is shared",
    says: {
      shared:
        "This step costs money and serves questions that several projects draw on. Civicsmith records no split and no payment.",
      message: "An owner of another project that draws on this step wrote to you about its cost.",
    },
  },
  identity_claim_withdrawn: {
    name: "Another member withdrew what you said of two records",
    says: {
      claim_withdrawn: "{by} withdrew what you said on whether {person} and {other} are one person.",
      withdrawn_because: "The reason {by} gave: {reason}",
    },
  },
  successor_overdue: {
    name: "What should have come next has not",
    says: {
      successor_overdue: "What should have come after this has not appeared in time.",
      not_appeared: "Nothing in the record shows that it came.",
      counted_after: "The days were counted from what came before it.",
      counted_to_the_day: "It was due on a set day.",
    },
  },
  bringing_ended: {
    name: "A case you asked for",
    says: {
      all_recreated: "The case is in, and every finding recreated.",
      some_in_part: "The case is in. Some findings recreated only in part.",
      some_did_not: "The case is in. Some findings did not recreate.",
      files_added: "What this edition lacked was added, and it was checked again.",
      waits_for_member: "This case waits for you: Civicsmith hasn't yet seen which browser you use.",
      nothing_brought: "The case could not be brought in. It says why.",
      in_our_name: "This case bears your team's name, and your team's Civicsmith published no such case.",
    },
  },
  bringing_paused: {
    name: "A case being brought in waits for somebody",
    says: {
      bringing_paused: "The member it was being brought in for has left. It goes on once another member takes it over.",
    },
  },
  docket_entry: {
    name: "New on a docket you watch",
    says: {
      entry_response: "A response is on the docket.",
      entry_response_withdrawn: "A response was taken back before it was listed.",
      entry_statement: "Something the subject said elsewhere is on the docket.",
      entry_reaction: "A reaction is on the docket.",
      entry_receipt: "A receipt is on the docket.",
      entry_new_edition: "The publisher says that there is a new edition.",
      entry_disclosure: "The publisher put a disclosure on the docket.",
      entry_outcome: "The publisher put an outcome on the docket.",
      entry_withdrawal: "The publisher says that the case is withdrawn, or some of its editions.",
      entry_document_deletion:
        "The publisher says that it deleted a document from the case. The rest stays, and so does your team's copy.",
      entry_copy_deletion: "The publisher says that it deleted the copy an entry of the docket carried.",
      entry_standing_granted: "The publisher gave somebody the right to have their responses listed.",
      entry_standing_withdrawn: "The publisher ended somebody's right to have their responses listed.",
      entry_take_back: "The publisher took back an entry of the docket.",
      entry_refused: "An entry is on the docket that can't be taken for the publisher's. It says why.",
      entries_there_already: "These entries were on the docket when you began to watch it.",
    },
  },
  acceptance_raised: {
    name: "Something your team accepted has changed",
    says: {
      newer_edition: "Its publisher has a newer edition. Keep the acceptance, or withdraw it.",
      withdrawn_by_publisher: "Its publisher withdrew it. Keep the acceptance, or withdraw it.",
      key_not_listed: "Its docket says that it has changed, signed with a key the publisher's page does not list.",
      no_longer_recreates:
        "A finding your team accepted did not recreate in a later check, so the acceptance is suspended.",
      gap_not_stated:
        "A later check found a gap in it that nobody has spoken to. Say what follows from it, or withdraw the acceptance.",
    },
  },
  docket_watch_paused: {
    name: "The watch of a docket waits for somebody",
    says: {
      watch_paused: "Every member who watched this docket has left. It is read again once another member watches it.",
    },
  },
  docket_unread: {
    name: "A docket you watch can't be read",
    says: {
      docket_unread: "The publisher's site can't be reached, so it can't be told whether anything has changed there.",
      address_gone: "The publisher's site has no such case at this address. It may have moved.",
      page_not_read: "What came from this address is not this docket, or can't be read here.",
      docket_shorter: "The docket lacks entries that were read there before.",
      browser_unread: "Civicsmith hasn't yet seen which browser the member behind this watch uses.",
    },
  },
  authority_undetermined: {
    name: "Nobody has said who issued a document",
    says: {
      undetermined: "It is not established who issued this document.",
      detail: "Say who issued it, pass it to a member who may be able to tell, or put it aside.",
      from_receipt: "This was recorded as the document came in.",
    },
  },
  check_asked: {
    name: "You are asked to check something",
    says: {
      asked: "{by} asks for a check of this by somebody whose field is {expertise}.",
      taken_by_you: "You took this check, which {by} asked for. Say what you found.",
      passed_to_you: "{from} passed this check on to you. {by} asked for it. Say what you found.",
      asked_by: "{by} asked for it.",
    },
  },
  work_asked: {
    name: "Work asked for",
    says: {
      next_step: "You asked what could be done next.",
      hypotheses: "You asked what might explain this.",
      versions: "You asked for ways to argue this.",
      comparison: "You asked to have this compared with the rules.",
      recipe: "You asked what to count, and how.",
      table: "You asked how to read this table.",
      lint: "You asked what a remark on this calculation means.",
      office_acts: "You asked what a document says of what an office did. What comes back waits on the power's page.",
      respects: "You asked how these two may differ.",
      judgments: "You asked whether these disagree.",
      drafting: "You asked for a draft, or a look through, of this case's account.",
      responses: "You asked for responses to this case.",
      policy: "You asked for a policy to be read for statements.",
      reading: "You asked for a reading of this document.",
      follow: "You asked for something to follow.",
      gathering: "You asked for a request or a regular search to be worked out.",
      action: "You asked for a look at this action.",
      filings: "You asked for the letter of this action to be looked through.",
      theories: "You asked for theories a lawyer might weigh.",
      script: "You asked for a wizard.",
      registers: "You asked for something in the public registers.",
      plan_options: "You asked for options for this plan.",
      plan_options_reply: "When you recorded a reply, options for this plan were asked for.",
      ...ASKED_BY,
      passed_on: "{from} passed it on to you.",
      question_divided: "This can't be done any more: the question was divided.",
      project_closed: "This can't be done while the project is closed.",
      action_closed: "This can't be done any more: the action is over.",
      text_sent: "This can't be done any more: the letter was sent.",
      draft_closed: "This can't be done any more: the draft was published or set aside.",
      plan_closed: "This can't be done any more: the plan is closed.",
      sides_changed: "This can't be done any more: the two were decided, or aren't held as they were.",
      file_waits: "This waits: something it rests on can't be used now.",
      run_estimate:
        "The assistant has it, and begins only once you accept what it would take. Open the assistant to see that.",
      run_waits: "The assistant has it, and waits for you. Open the assistant to see for what.",
      run_finished:
        "The assistant has finished. Proposals of its that you can see: {proposed}. Decide on them, then mark this done.",
      run_nothing:
        "The assistant has finished, and there is nothing of its for you to decide. Do it yourself, or mark this done.",
      run_stopped: "You stopped the assistant. Proposals of its that you can see: {proposed}.",
      run_bound: "The assistant came to a limit before it was done. Proposals of its that you can see: {proposed}.",
      run_refused:
        "The assistant couldn't go on: no account served it, or something it rests on was withdrawn. Proposals of its that you can see: {proposed}.",
      run_declined:
        "The assistant's AI declined to go on, by rules of its own. Proposals of its that you can see: {proposed}.",
      run_broke_off:
        "The assistant ended before it was done: its time was over, or there was a fault. Proposals of its that you can see: {proposed}.",
    },
  },
  work_to_take: { name: "Work asked for that nobody has taken", says: ASKED_BY },
  check_untaken: {
    name: "Nobody has taken a check you asked for",
    says: {
      untaken:
        "Nobody has taken the check you asked for, by somebody whose field is {expertise}. Members asked: {reached}.",
      asked_by: "{by} asked for it.",
    },
  },
  join_asked: {
    name: "Somebody asks to join a project",
    says: {
      asks_to_join: "{member} asks to join {project}.",
      from_request: "{member} asked.",
    },
  },
  project_invited: {
    name: "You are invited to a project",
    says: {
      invited: "{by} invited you to join {project}.",
      from_invitation: "{by} invited you.",
    },
  },
  ballot_open: {
    name: "A vote waits for you",
    says: {
      administrator_proposed: "{by} proposed {who} as an administrator. {acted} of {needed} have agreed.",
      administrator_removal:
        "{by} voted that {who} no longer be an administrator. {acted} of {needed} have voted for it.",
      owner_proposed: "{by} proposed {who} as an owner of {project}. {acted} of {needed} have agreed.",
      owner_removal: "{by} voted that {who} no longer be an owner of {project}. {acted} of {needed} have voted for it.",
      standing:
        "{acted} of {needed} have acted, and {eligible} can. Agreed: {voted}. Still to act: {awaited}. It takes effect as soon as {needed} have.",
      enough:
        "{acted} of {needed} have acted, and that is enough. Agreed: {voted}. It takes effect once one of these does the same again: {awaited}.",
      unacted:
        "Nobody has acted yet, and {eligible} can. Still to act: {awaited}. It takes effect as soon as {needed} have.",
    },
  },
  expertise_declared: {
    name: "A member named their field",
    says: {
      declared: "{member} gave {expertise} as their field. No administrator has confirmed it.",
      from_member: "{member} said so.",
    },
  },
  project_ownerless: {
    name: "A project has no active owner",
    says: {
      no_active_owner: "No owner of {project} is active. An administrator can make a member one of its owners.",
      from_project: "Every one of its owners has left or is inactive.",
    },
  },
  key_pending: {
    name: "A signing key waits for approval",
    says: {
      pending: "A signing key for {member} waits for an administrator to approve it.",
      from_member: "The key is registered to {member}.",
    },
  },
  own_tie_matched: {
    name: "A member's tie to something a project concerns",
    says: {
      own_tie_matched: "{member} declared a tie to {entity}, which this project concerns.",
      tie_told: "The project has been told of this tie.",
      tie_untold: "The project hasn't been told of this tie.",
      ties_told: "{member} declared {ties} ties to it. The project has been told of all of them.",
      ties_some_told: "{member} declared {ties} ties to it. The project has been told of {told}.",
      ties_untold: "{member} declared {ties} ties to it. The project hasn't been told of any.",
      matched_subject:
        "The project concerns it by name, and in {paid} of its figures money goes to it, be it planned, committed or paid. Compared: {ties} declared ties, with {entities} subjects and {facts} figures of the project.",
      matched_vendor:
        "Figures of the project in which money goes to it, be it planned, committed or paid: {paid}. Compared: {ties} declared ties, with {entities} subjects and {facts} figures of the project.",
    },
  },
  noticed_finding: {
    name: "Something a check noticed",
    says: {
      money_detector: "Noticed in money figures by “{check}”: {count}.",
      interest_check: "Noticed about people and organizations by “{check}”: {count}.",
      pattern: "Noticed in how powers are used by “{check}”: {count}.",
      overdue_obligation: "An obligation is past its date. Overdue: {count}.",
      overdue_named: "Past its date: “{act}”, owed by {who}, due {day}. Was it done?",
      overdue_named_times: "Past its date {count} times: “{act}”, owed by {who}, last due {day}. Was it done?",
      registered: "Noticed by a check: {count}.",
      by_derivation: "How it was worked out: {derivation}",
      by_counted_derivation: "Counted out of “{denominator}”. How it was worked out: {derivation}",
      by_measured_derivation:
        "Share of false alarms, as measured: {false_alarms}. Counted out of “{denominator}”. How it was worked out: {derivation}",
      by_condition:
        "Share of false alarms, as measured: {false_alarms}. Counted out of “{denominator}”. It was worked out by the condition of the check “{check}”, version {version}, which you can read with the check.",
      date_untold: "It isn't known when this was noticed.",
    },
  },
  hypothesis_offered: {
    name: "The assistant suggests a hypothesis",
    says: {
      cause: "One thing may have led to another: {statement}",
      identity: "Two may be the same: {statement}",
      relation: "Two may be connected: {statement}",
      flow: "Something may have gone from one to the other: {statement}",
      other: "It may be so: {statement}",
      worked_out_from: "Share of false alarms, as measured: {false_alarms}. How it was worked out: {how}",
      no_explanation: "Share of false alarms, as measured: {false_alarms}. No explanation is shown.",
    },
  },
  wizard_broken: {
    name: "A wizard no longer works",
    says: {
      wizard_broken:
        "“{name}” names something that Civicsmith no longer has or allows, first in step {step}. Nobody is offered it until it is mended.",
      broken_since_unknown: "It isn't known when it stopped working.",
    },
  },
} satisfies Readonly<Record<string, ItemKindWords>>;
