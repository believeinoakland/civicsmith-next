// The words of every refusal a person can meet: the standard sentence for its condition, then what to do next or instead.
// A code of a package with code that has none here does not compile, and neither do words for a code that is gone.
//
// canon:bectt8 — A refusal reads as the standard sentence for its condition, then the act's own recommendation of what to do next or instead
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms

import type * as Acquisition from "@civicsmith/intake-acquisition";
import type * as Capture from "@civicsmith/intake-capture";
import type * as Fetch from "@civicsmith/intake-fetch";
import type * as FileSafety from "@civicsmith/intake-file-safety";
import type * as Sources from "@civicsmith/intake-sources";
import type * as Authority from "@civicsmith/kernel-authority";
import type * as Credentials from "@civicsmith/kernel-credentials";
import type * as Instance from "@civicsmith/kernel-instance";
import type * as Ops from "@civicsmith/kernel-ops";
import type * as Provenance from "@civicsmith/kernel-provenance";
import type * as AiAccounts from "@civicsmith/slice-ai-accounts";
import type * as Bias from "@civicsmith/slice-bias";
import type * as CaseDrafts from "@civicsmith/slice-case-drafts";
import type * as Content from "@civicsmith/slice-content";
import type * as Contradiction from "@civicsmith/slice-contradiction";
import type * as Determinations from "@civicsmith/slice-determinations";
import type * as Docket from "@civicsmith/slice-docket";
import type * as Export from "@civicsmith/slice-export";
import type * as Filings from "@civicsmith/slice-filings";
import type * as Find from "@civicsmith/slice-find";
import type * as Following from "@civicsmith/slice-following";
import type * as Guides from "@civicsmith/slice-guides";
import type * as Import from "@civicsmith/slice-import";
import type * as Inquiry from "@civicsmith/slice-inquiry";
import type * as Looks from "@civicsmith/slice-looks";
import type * as Network from "@civicsmith/slice-network";
import type * as Operations from "@civicsmith/slice-operations";
import type * as PublicRead from "@civicsmith/slice-public-read";
import type * as Publication from "@civicsmith/slice-publication";
import type * as Registers from "@civicsmith/slice-registers";
import type * as Restore from "@civicsmith/slice-restore";
import type * as Standing from "@civicsmith/slice-standing";
import type * as Steps from "@civicsmith/slice-steps";
import type * as WebSearch from "@civicsmith/slice-web-search";
import type * as Analysis from "@civicsmith/substrate-analysis";
import type * as Contracts from "@civicsmith/substrate-contracts";
import type * as Entities from "@civicsmith/substrate-entities";
import type * as Judgments from "@civicsmith/substrate-judgments";
import type * as Law from "@civicsmith/substrate-law";
import type * as Money from "@civicsmith/substrate-money";
import type * as Norms from "@civicsmith/substrate-norms";
import type * as Obligations from "@civicsmith/substrate-obligations";
import type * as Organisations from "@civicsmith/substrate-organisations";
import type * as Policies from "@civicsmith/substrate-policies";
import type * as Standards from "@civicsmith/substrate-standards";
import type * as Ties from "@civicsmith/substrate-ties";
import type * as Time from "@civicsmith/substrate-time";
import type * as Traverse from "@civicsmith/substrate-traverse";
import type { Codes, OwnRefusals, RefusalPair, RefusedBy } from "../bind.ts";

/** What the ops of each package refuse with. */
type OfOps =
  | RefusedBy<typeof Acquisition>
  | RefusedBy<typeof Capture>
  | RefusedBy<typeof Fetch>
  | RefusedBy<typeof FileSafety>
  | RefusedBy<typeof Sources>
  | RefusedBy<typeof Authority>
  | RefusedBy<typeof Credentials>
  | RefusedBy<typeof Instance>
  | RefusedBy<typeof Provenance>
  | RefusedBy<typeof AiAccounts>
  | RefusedBy<typeof Bias>
  | RefusedBy<typeof CaseDrafts>
  | RefusedBy<typeof Content>
  | RefusedBy<typeof Contradiction>
  | RefusedBy<typeof Determinations>
  | RefusedBy<typeof Docket>
  | RefusedBy<typeof Export>
  | RefusedBy<typeof Filings>
  | RefusedBy<typeof Find>
  | RefusedBy<typeof Following>
  | RefusedBy<typeof Guides>
  | RefusedBy<typeof Import>
  | RefusedBy<typeof Inquiry>
  | RefusedBy<typeof Looks>
  | RefusedBy<typeof Network>
  | RefusedBy<typeof Operations>
  | RefusedBy<typeof PublicRead>
  | RefusedBy<typeof Registers>
  | RefusedBy<typeof Restore>
  | RefusedBy<typeof Standing>
  | RefusedBy<typeof Steps>
  | RefusedBy<typeof WebSearch>
  | RefusedBy<typeof Analysis>
  | RefusedBy<typeof Contracts>
  | RefusedBy<typeof Entities>
  | RefusedBy<typeof Judgments>
  | RefusedBy<typeof Law>
  | RefusedBy<typeof Money>
  | RefusedBy<typeof Norms>
  | RefusedBy<typeof Obligations>
  | RefusedBy<typeof Organisations>
  | RefusedBy<typeof Policies>
  | RefusedBy<typeof Standards>
  | RefusedBy<typeof Ties>
  | RefusedBy<typeof Time>
  | RefusedBy<typeof Traverse>;

/** What is refused before an op runs: by the door, by admission, and by whoever resolves a caller and their sight. */
type OfTheDoor = Codes<
  | Ops.DoorMalformed
  | Ops.OpUnknown
  | Ops.AdmissionUnready
  | Ops.AdmissionCode
  | Ops.DryRunAbsent
  | Credentials.ResolveCode
  | Authority.SightCode
>;

/** What a person meets of a package outside its ops: as a file is opened, a page of the public door asked for, or the
 *  web searched for them. */
type OfOthers = Codes<
  | FileSafety.WarningsUnconfirmed
  | FileSafety.ScanPending
  | FileSafety.NotMade
  | WebSearch.WordsTooLong
  | WebSearch.SearchNoCredit
  | WebSearch.SearchRefused
  | WebSearch.SearchUnreached
  | PublicRead.NothingPublished
  | PublicRead.AddressUnknown
  | PublicRead.ProgramUnavailable
  | PublicRead.LogoUnset
  | PublicRead.KeysNotCopied
  | PublicRead.OriginUnknown
  | Publication.FileWithheld
  | Publication.FileDeleted
  | Publication.FileLost
>;

export const REFUSALS = {
  key_route_unavailable: [
    "The part of your team's Civicsmith that holds keys is missing or did not answer.",
    "Try again in a few minutes. If it keeps happening, an administrator can check how your team's Civicsmith was set up.",
  ],
  prices_unstated: [
    "The prices for this test are missing, incomplete or in another currency than its spending limit.",
    "State a price for what is sent and for what is written, in the limit's currency.",
  ],
  start_unknown: [
    "The tester did not answer, so the test may have started.",
    "Look at the test again in a few minutes. If it did start, you can stop it there.",
  ],
  test_malformed: [
    "The test was not described completely, or asks for a setting that tests do not take.",
    "Go back to the test's settings and choose from what is offered there.",
  ],
  tester_unavailable: [
    "The tester could not be started or reached.",
    "Try again in a few minutes. If it keeps happening, tell an administrator of your team.",
  ],
  addresses_differ: [
    "These two documents did not come from the same address, so they are not two versions of one thing.",
    "Choose two copies captured from the same address.",
  ],
  cannot_regrade: [
    "Measuring changes only grades given from now on. It never changes grades already given.",
    "Leave the earlier grades as they are; a document can be read again to be graded anew.",
  ],
  cells_unreadable: [
    "The cells of this file could not be read.",
    "Open the original file to read them, or bring in another copy of it.",
  ],
  table_malformed: [
    "The table proposed is not complete enough to use.",
    "Set the proposal aside, or write the table yourself from the document.",
  ],
  table_engine_unmeasured: [
    "Nobody has measured how well this table reader does, and only a measured reader's tables are taken.",
    "Read the table yourself, or have the reader measured first.",
  ],
  cleaned_malformed: [
    "The cleaned text proposed is not complete enough to use.",
    "Set the proposal aside; the document's own text stays as it is.",
  ],
  parts_malformed: [
    "The parts proposed do not fit the document.",
    "Set the proposal aside, or mark the parts yourself.",
  ],
  cost_changed: [
    "What you asked for, or a document in it, changed since you were shown the cost.",
    "Look at the new cost, then decide again.",
  ],
  documents_malformed: [
    "No document is named, one is named twice, or there are too many for one request.",
    "Choose the documents again, each once, in smaller groups if there are many.",
  ],
  engine_unmeasured: [
    "Nobody has switched on measuring for this text reader.",
    "An administrator can switch its measuring on.",
  ],
  letter_malformed: ["That is not a grade this scale has.", "Choose one of the letters offered."],
  measurement_malformed: [
    "This measurement is missing a part: what was measured, its version, the decision, its source, or the scores.",
    "Fill in what is missing and record it again.",
  ],
  measurement_misdated: ["This measurement is dated in the future, or before the one now in use.", "Check its date."],
  names_malformed: ["The names given are not complete enough to use.", "Give each name with the passage it stands in."],
  grade_offered: [
    "A proposal cannot grade itself. Civicsmith works out grades from what a proposal cites.",
    "Set the proposal aside, or ask for it again without a grade.",
  ],
  quote_not_there: [
    "The words quoted are not in the document where they are said to be.",
    "Open the document and copy the words from the place itself.",
  ],
  key_not_in_quote: [
    "The name or number given does not stand in the words quoted for it.",
    "Quote the words that hold it.",
  ],
  no_transcriber: [
    "Your team has no assistant set up to type out pages.",
    "Type the text yourself, or ask an administrator to connect the assistant.",
  ],
  not_cells: [
    "This part of the document is not a table with cells.",
    "Cite it as text, or choose a table in a spreadsheet or a word-processing document.",
  ],
  page_absent: ["The document has no page of that number.", "Choose a page the document has."],
  page_has_text: [
    "That page already has text.",
    "Read the text it has. If the text is wrong, type the passage yourself beside it.",
  ],
  page_not_a_picture: ["That page is not a picture, so there is nothing to read off it.", "Use the page's own text."],
  part_not_interpreted: [
    "Nobody has opened, cited or asked for this part yet, so it has not been read closely.",
    "Open the part first.",
  ],
  picture_absent: [
    "There is no picture at that place in the document.",
    "Choose one of the pictures the document has.",
  ],
  place_malformed: ["The place given in the document can't be read.", "Mark the place again in the document."],
  place_outside: [
    "The place given lies outside the document.",
    "Mark the place again in the document as it is now shown.",
  ],
  program_misstated: [
    "This names the wrong program as having read the document.",
    "This is a fault of the page, not of what you did. Reload it, and tell an administrator of your team if it happens again.",
  ],
  project_not_joined: [
    "There is no such project among those you have joined.",
    "Choose one of your projects, or ask one of its owners to invite you.",
  ],
  proposal_unknown: [
    "That proposal is no longer waiting for a decision, or is not one you can see.",
    "Go back to the list of proposals to see those still open.",
  ],
  reading_under_way: ["The document is being read now.", "Wait until the reading ends, then ask again."],
  signal_not_measurement: [
    "A sign that something may be off is not a measurement, so it carries no grade or scores.",
    "Record it without them, or record a full measurement.",
  ],
  stated_unknown: ["There is no such reading of yours.", "Go back to the document to see the readings you stated."],
  text_not_read: [
    "This document's text could not be read at all; the document says why.",
    "Read the original, or type the passage you need yourself.",
  ],
  text_waiting: ["Nothing of this document has been read yet.", "Ask again once its reading has begun."],
  words_unreadable: [
    "The words of the question or project can't be read just now.",
    "Try again in a few minutes. If it keeps happening, tell an administrator of your team.",
  ],
  address_not_cut: [
    "The shortened address given does not fit the page that was captured.",
    "Shorten the captured address itself: keep its site and the beginning of its path.",
  ],
  aside_already: ["This document has already been set aside.", "There is nothing more to do."],
  batch_unacknowledged: [
    "You chose several documents at once without saying that they are alike and which ones you checked.",
    "Say that they are alike and what you checked, or do them one at a time.",
  ],
  brought_by_another: [
    "Another member brought in one of these documents, or something that would be limited along with it.",
    "Ask that member to limit it, or leave it out.",
  ],
  copy_not_in_use: [
    "This copy has not been checked for safety yet, or was found unsafe, so nobody could have looked at it.",
    "Wait for the check to end, or make another copy.",
  ],
  copy_unchanged: [
    "This copy is the same as the original: it covers nothing.",
    "Bring in the copy in which the parts are covered.",
  ],
  demand_kind_unlisted: [
    "The places your team works in list no lawful demand of that kind.",
    "Choose one of the kinds offered, or give another ground.",
  ],
  digest_mismatch: ["What arrived does not match the file's fingerprint.", "Send the file again."],
  document_not_in_use: [
    "This document is being held back: it is not checked yet, was found unsafe, or can't be cited now.",
    "Open the document to see why, and wait or use another copy.",
  ],
  document_unknown: [
    "There is no such document that you can see.",
    "Look for it again, or ask the member who gave you the reference.",
  ],
  file_not_waiting: ["That file is not waiting here.", "Go back to the list to see the files that are."],
  held_openly: [
    "Your team already holds this same material open to everyone, so limiting it would protect nothing.",
    "Talk to the member who brought in the open copy.",
  ],
  limited_already: ["This document is already limited to certain projects.", "Open it to see which."],
  link_unknown: ["That is not one of the kinds of link between decisions.", "Choose one of the kinds offered."],
  not_a_page: ["This document is not a web page.", "Use what this kind of document offers instead."],
  not_an_archive: [
    "This file is not an archive that can be opened, so there is no list of files inside it.",
    "Open it as you would any other document.",
  ],
  not_aside: ["This document is not set aside.", "There is nothing more to do."],
  not_collected: [
    "This document has already moved on from being newly collected.",
    "Open it to see where it stands and what can be done now.",
  ],
  not_derived_yet: ["The copy is still being made.", "Come back to it in a few minutes."],
  not_in_hand: [
    "This document was not handed over or picked up in person.",
    "Use this only for something a person gave you or you collected yourself.",
  ],
  not_posted: [
    "The posted copy did not come from its publisher or an archive, is limited to certain projects, or is this same document.",
    "Capture the copy at its public address first, then link the two.",
  ],
  not_the_capturer: ["You did not capture this document.", "Ask the member who did."],
  not_the_receiver: [
    "You are not the member who holds this in confidence.",
    "Ask the member who brought it in, or who has it now.",
  ],
  not_verified: [
    "This document has not been released for use yet.",
    "Wait until its check has ended, or see why it is held.",
  ],
  nothing_captured: ["Nothing was captured of this document, so there is no file.", "Capture it first."],
  page_over_bound: [
    "This page has more parts or links than are kept, so no copy of it was made.",
    "Save the page yourself, or capture the documents it links to one by one.",
  ],
  part_malformed: [
    "A piece of the file arrived out of order or with the wrong size.",
    "Send the file again from the start.",
  ],
  part_unknown: ["That is not part of this event.", "Open the event again to see what belongs to it."],
  position_malformed: ["This list can't go on from where you were.", "Start again from the top of the list."],
  public_not_limited: [
    "This was published for everyone, so it can't be limited to certain projects.",
    "Limit only what a person gave you in confidence. Your notes on this can stay in a hidden project.",
  ],
  purpose_unknown: ["There is no such question or project that you can see.", "Choose one of those offered."],
  redaction_approved: [
    "This redaction has already been approved.",
    "To cover something more, make a new redacted copy.",
  ],
  redaction_unknown: [
    "There is no such redacted copy that you can see.",
    "Open the document to see its redacted copies.",
  ],
  kind_not_redacted: [
    "Civicsmith can't cover parts of a file of this kind.",
    "Make the redacted copy yourself and bring it in.",
  ],
  place_unknown: [
    "One of the places to cover could not be found in the file.",
    "Mark the places again, or make the redacted copy yourself and bring it in.",
  ],
  file_unreadable: [
    "The file can't be read, so nothing can be covered in it.",
    "Make the redacted copy yourself and bring it in.",
  ],
  removal_unproven: [
    "Civicsmith covered the parts but could not prove that they are gone from the file, so it kept no copy.",
    "Make the redacted copy yourself, check it, and bring it in.",
  ],
  still_shown: [
    "Words that were to be covered can still be found in the copy.",
    "Mark every place where they stand, or make the redacted copy yourself and bring it in.",
  ],
  request_standing: [
    "This request has already moved past the point where that can be done.",
    "Open the request to see where it stands.",
  ],
  request_unknown: ["There is no such request that you can see.", "Go back to the list of requests."],
  rests_elsewhere: [
    "Something outside those projects may rest on one of these documents, so limiting it could leave others citing what they can't see.",
    "Include the projects that use it, or remove what rests on it first.",
  ],
  run_missing: [
    "The assistant asked for this outside any task it was given.",
    "Start the assistant again from the question or project.",
  ],
  signature_refused: [
    "The signature does not match these words and this copy, or was not made with a key of yours that is accepted.",
    "Sign again with your current key, over the words as they now stand.",
  ],
  suggestion_dismissed: [
    "This was suggested for that question before and dismissed, and nothing new connects them.",
    "Bring it in yourself if you now think it matters.",
  ],
  suggestion_unknown: [
    "That suggestion is no longer open, or is not one you can see.",
    "Go back to the list of suggestions.",
  ],
  system_unknown: ["The places your team works in name no such records system.", "Choose one of the systems offered."],
  upload_incomplete: ["Part of the file has not arrived yet.", "Let the upload finish, then try again."],
  upload_unknown: ["You have no upload under way by that name.", "Start the upload again."],
  words_malformed: ["The text is empty, or longer than fits here.", "Write something, or shorten it."],
  act_not_in_force: [
    "There is no request or watch in force that asks for this fetch.",
    "Open the request or watch to see whether it has ended.",
  ],
  address_malformed: ["That is not a web address.", "Check the address and enter it again."],
  address_not_covered: ["The request or watch does not name that address.", "Add the address to it first."],
  address_not_https: [
    "This address is not secure (https), and this can only be done over a secure address.",
    "Use the address that begins with https, if the site has one.",
  ],
  address_not_public: [
    "That address is not one anybody could open: it names no public site, or carries a sign-in name or password.",
    "Use the page's public address.",
  ],
  appetite_malformed: [
    "The figure is not above zero, or is higher than Civicsmith lets a site be asked.",
    "Enter a figure within the range shown.",
  ],
  browser_down: [
    "Your team's own browser, through which every page is fetched, is not working. Nothing is wrong with the site.",
    "An administrator can see what is wrong with it. Meanwhile you can capture the page with your own browser.",
  ],
  browser_full: [
    "Your team's browser is busy with as much as it does at once. The site has not been asked.",
    "Try again at the time shown.",
  ],
  browser_unread: [
    "Civicsmith has not yet seen which browser you use, and it never presents itself as something it isn't.",
    "Do anything else in Civicsmith with this browser, then try again.",
  ],
  charge_malformed: ["What the source charges is described at too great a length.", "Shorten it to 2,000 characters."],
  charge_members_act: [
    "This source charges for what is asked, and only you can agree to that, not the assistant.",
    "Look at the charge and ask for it yourself.",
  ],
  charge_unshown: ["This source charges, and you had not been shown how much.", "Look at the charge, then decide."],
  costs_unshown: ["You had not been shown everything this costs.", "Look at all the costs, then decide."],
  fetch_not_callers: ["You can't start a fetch of this kind.", "Ask a member who works on it."],
  hand_over_absent: ["That sign-in page is no longer open for you.", "Open it again from where you began."],
  host_malformed: ["That is not the name of a public site.", "Enter the site's name alone, such as example.gov."],
  login_absent: [
    "The account belongs to your team, and only members who can add to the record may use it.",
    "Ask an administrator, or use an account of your own.",
  ],
  login_not_directed: [
    "You have not told the assistant to use that sign-in, or your session has ended.",
    "Sign in again and say which sign-in it may use.",
  ],
  login_other_host: [
    "The sign-in kept there belongs to another site and never goes anywhere else.",
    "Sign in at this site itself.",
  ],
  member_gone: [
    "The member this was for is no longer active on your team, or that can't be told.",
    "Another member can take it over.",
  ],
  not_archivable: [
    "No archive can be asked to save this: it was not fetched openly from its source.",
    "Only a page anybody can open without signing in can be saved by an archive.",
  ],
  not_remembered: ["No sign-in of yours is kept for this place.", "Sign in there first."],
  not_the_founder: ["Only the member who set up your team's Civicsmith can do this.", "Ask the founder."],
  notices_untold: [
    "You had not been told everything you need to know before a sign-in is kept.",
    "Read the notes shown, then decide.",
  ],
  opening_over: ["The page the assistant opened for you has closed.", "Let the assistant ask again."],
  own_host: ["That address is one of your team's own.", "Use the address of the outside site."],
  secret_other: [
    "Your Civicsmith password has changed since this sign-in was kept, so it can't be opened any more.",
    "Sign in at the site again.",
  ],
  unattended_paused: [
    "Fetching on its own is paused for your team.",
    "You can still fetch it yourself. An administrator can let fetching go on.",
  ],
  file_unknown: ["The document has no such file.", "Open the document to see its files."],
  hold_released: ["This hold has already been released, or has ended.", "There is nothing more to do."],
  item_unknown: ["There is no such item that you can see.", "Go back to the list to see what is open."],
  no_tool_on: [
    "No outside checking tool that takes this file is switched on.",
    "An administrator can add one or switch one on.",
  ],
  budget_spent: [
    "Every outside checking tool that could take this file has used up its budget for this month.",
    "Wait until next month, or ask an administrator to raise a budget.",
  ],
  over_tools_size: [
    "This file is larger than any of your outside checking tools takes.",
    "Its safe view can still be read here.",
  ],
  no_verdict: [
    "This file has not been judged safe or unsafe yet, so there is no verdict to act on.",
    "Use its safe view, and wait for the check.",
  ],
  not_your_word: ["You gave no word for releasing this.", "Only the member who gave it can take it back."],
  item_standing: [
    "This item has already been dealt with, or holds nothing this fits any more.",
    "Open the item to see where it stands.",
  ],
  same_member: [
    "You already gave the first word on this. A second, different member has to agree.",
    "Ask another member to look at it.",
  ],
  scanner_absent: [
    "Your team has no file scanner, and every checking tool is reached through it.",
    "Whoever installed your team's Civicsmith can add one.",
  ],
  scanner_unreachable: [
    "The file scanner did not answer.",
    "It is asked again on its own. Try again in a few minutes.",
  ],
  secrets_unready: [
    "Nothing secret can be kept yet, because no key to lock it with has been set.",
    "Whoever installed your team's Civicsmith can set one.",
  ],
  signatures_recent: [
    "The scanner looked for new signatures less than fifteen minutes ago.",
    "Wait a little before asking again.",
  ],
  signatures_under_way: ["The scanner is fetching new signatures now.", "There is nothing more to do."],
  tool_unlisted: ["Civicsmith does not list that checking tool.", "Choose one of the tools offered."],
  tool_refused: [
    "The tool did not accept the settings or the key given.",
    "Check them with the tool's provider and enter them again.",
  ],
  tool_held_back: ["This tool is not offered yet, for the reason shown beside it.", "Choose another tool."],
  handling_not_shown: [
    "You had not been shown what this tool is sent, who gets it and how long it is kept, as that now stands.",
    "Read it, then decide.",
  ],
  keeping_not_confirmed: [
    "You had not confirmed how long this tool keeps files.",
    "Check it with the provider, then confirm it.",
  ],
  shares_samples: ["This tool shares the files it is sent with others.", "Choose a plan or a tool that does not."],
  not_own_servers: [
    "This tool may only be added when it runs on servers of your team's own.",
    "Give the address of your own server, or choose another tool.",
  ],
  region_unknown: ["The tool has no such region.", "Choose one of the regions offered."],
  host_missing: ["The tool's address is missing.", "Enter the address of the tool."],
  host_refused: [
    "That address can't be used for this tool.",
    "Check the address: it must be a public one, unless the tool runs on your own servers.",
  ],
  budget_malformed: [
    "The monthly budget is not a whole number above zero.",
    "Enter how many files the tool may be sent in a month.",
  ],
  setting_unknown: [
    "The tool has no such setting.",
    "This is a fault of the page, not of what you did. Reload it, and tell an administrator of your team if it happens again.",
  ],
  tool_unknown: ["Your team has no such checking tool.", "Go back to the list of tools."],
  tools_changed: [
    "The tools that would check this file are not the ones you were shown.",
    "Look at the tools again, then decide.",
  ],
  answer_unrecognized: [
    "That was not accepted.",
    "Check that you have entered the words exactly as you were given them, and use the page you were given.",
  ],
  arrival_unknown: [
    "The document has no such arrival that you can see.",
    "Open the document to see how it reached your team.",
  ],
  bound_reached_sender: [
    "You have sent as much as is taken from one sender for now.",
    "Try again later, or reach the team another way.",
  ],
  bound_reached_all: [
    "This inbox has taken as much as it can for now.",
    "Try again later, or reach the team another way.",
  ],
  claim_unconfirmed: [
    "This is a hostile claim, and its details are shown only once the source has agreed that it may be confirmed.",
    "Ask the source first.",
  ],
  consent_missing: [
    "A hostile claim can be confirmed only while the source agrees to it, and there is no such agreement now.",
    "Ask the source, and record what they say.",
  ],
  consent_unknown: ["The source's history holds no such agreement that you can see.", "Open the source's history."],
  detail_withheld: [
    "Only the members named may read this detail. Administrators are told the same.",
    "Ask one of the members who may.",
  ],
  disclosure_malformed: [
    "What was revealed, or how, is incomplete or can't be read.",
    "Say what was revealed, how, and on what day if you know it.",
  ],
  entry_unknown: [
    "The history holds no such entry that you can see, or it no longer stands.",
    "Open the history again.",
  ],
  evidence_missing: [
    "The evidence is empty, too long, or cites something you can't see.",
    "Say what shows this, and cite something your team holds.",
  ],
  given_malformed: ["The date it was given can't be read, or lies in the future.", "Check the date."],
  knock_empty: [
    "What you sent holds nothing: the file or the message is empty.",
    "Attach the file again, or write a message.",
  ],
  knock_too_large: ["The file is larger than this inbox takes.", "Send a smaller file, or reach the team another way."],
  no_secret: [
    "This source has no secret by which they could answer.",
    "Ask the source yourself and record what they say.",
  ],
  not_given: [
    "No person gave you this, so there is no source to name for it.",
    "Its page already says where it came from.",
  ],
  not_the_bringer: ["Another member brought this in, and is still on the team.", "Ask that member."],
  readers_missing: [
    "Nobody is named to read this detail, or someone named is not active on your team.",
    "Name at least one active member.",
  ],
  secret_weak: ["That secret is too short to protect you.", "Choose a longer one: several unrelated words work well."],
  source_unknown: ["There is no such source that you can see.", "Choose one of the sources offered."],
  administrator_needs_vote: [
    "This member is an administrator. Administrators are removed by a vote of the others.",
    "Start a vote.",
  ],
  already_administrator: ["This member is already an administrator.", "There is nothing more to do."],
  already_endorsed: [
    "You already supported this member becoming an administrator.",
    "Another administrator has to support it too.",
  ],
  already_participant: [
    "This member already takes part in the project, or has been invited.",
    "There is nothing more to do.",
  ],
  already_voted: ["You have already voted on this removal.", "Wait for the other votes."],
  arguments_malformed: [
    "Something needed for this is missing or not in a form that can be read.",
    "Check what you entered. If everything looks right, reload the page and try again.",
  ],
  candidate_not_joined: ["This member has not joined the project.", "They join first; then this can be done."],
  cap_malformed: [
    "The daily number is not a whole number above zero.",
    "Enter how many invitations a day the link may make.",
  ],
  capabilities_fixed: [
    "This member is an administrator, and administrators can always do everything members can.",
    "Only another member's abilities can be changed.",
  ],
  capability_missing: ["You have not been given the ability this needs.", "Ask an administrator for it."],
  claim_unusable: [
    "That one-time password does not open this Civicsmith. It may be mistyped or used already.",
    "Check it, or ask whoever installed your team's Civicsmith.",
  ],
  counsel_matter_hidden: [
    "A counsel matter always stays hidden.",
    "Remove the counsel mark first, if the project should be listed.",
  ],
  counsel_reason_missing: [
    "The project you are copying is a counsel matter, so the new one will be too, and you gave no reason.",
    "Say why the new project is a counsel matter.",
  ],
  daily_cap_reached: [
    "This link has made all the invitations it may in one day.",
    "Try again tomorrow, or ask an administrator to invite you directly.",
  ],
  expertise_absent: [
    "This member has declared no such expertise, or it is not confirmed.",
    "Open the member's page to see what they declared.",
  ],
  expertise_confirmed: ["You already confirmed this expertise.", "There is nothing more to do."],
  expertise_declared: ["You already declared this expertise.", "There is nothing more to do."],
  handle_malformed: [
    "A handle is 2 to 41 small letters, digits and hyphens, and begins with a letter or a digit.",
    "Choose another handle.",
  ],
  handle_reserved: ["That handle is kept for the founder.", "Choose another handle."],
  handle_taken: ["That handle is already taken here.", "Choose another handle."],
  id_supplied: [
    "A project's number is given by Civicsmith, not chosen.",
    "This is a fault of the page, not of what you did. Reload it, and tell an administrator of your team if it happens again.",
  ],
  invitation_absent: ["There is no such open invitation.", "Go back to the list of invitations."],
  invitation_unusable: [
    "This invitation can't be used. It may have been used, withdrawn or run out.",
    "Ask the team for a new one.",
  ],
  is_owner: [
    "This member is an owner, and an owner is removed by a vote of the owners.",
    "Start that vote, or ask them to step down as owner.",
  ],
  issued_key_unusable: [
    "This link does not work.",
    "Check that you have the whole link, or ask whoever gave it to you for a new one.",
  ],
  last_administrator: [
    "You are your team's last administrator, and a team always has one.",
    "Make another member an administrator first.",
  ],
  last_owner: [
    "You are this project's last owner, and a project always has one.",
    "Make another member an owner first, or stand the project down.",
  ],
  lifecycle_unchanged: ["The project is already in that state.", "There is nothing more to do."],
  mark_unchanged: ["The project already says so.", "There is nothing more to do."],
  member_absent: ["No member has that handle.", "Check the handle, or choose the member from the list."],
  member_inactive: ["This member is no longer active on your team.", "An administrator can make them active again."],
  name_taken: ["Another project in your team has that name.", "Choose another name."],
  not_a_participant: [
    "You do not take part in this project.",
    "Ask to join it, or ask one of its owners to invite you.",
  ],
  not_a_session: ["This is done only by a member who has signed in.", "Sign in, then try again."],
  not_administrator: ["This member is not an administrator.", "There is nothing more to do."],
  not_an_administrator: ["Only an administrator of your team can do this.", "Ask an administrator."],
  not_an_owner: ["Only an owner of the project can do this.", "Ask one of the project's owners."],
  not_in_project: [
    "This member does not take part in the project, or is not one of its owners.",
    "Open the project to see who is in it.",
  ],
  not_invited: [
    "You can join only a project you were invited to.",
    "Ask to join, or ask one of its owners to invite you.",
  ],
  not_joined: ["You were invited to this project and have not joined it yet.", "Join it first."],
  not_yours: ["Only the member concerned, or an administrator, can do this.", "Ask that member."],
  owners_active: ["At least one owner of this project is still active.", "Ask that owner."],
  password_required: ["This asks for your password again.", "Enter the password you sign in with."],
  password_weak: ["That password is too short.", "Choose a longer one: several unrelated words work well."],
  pauses_unready: [
    "It can't be told yet what would stop if this member left.",
    "Tell an administrator of your team: a part of your team's Civicsmith is not set up, or not working.",
  ],
  pauses_unseen: [
    "You had not been shown everything that stops, or that this member holds in confidence, as it now stands.",
    "Look at the list again, then decide.",
  ],
  project_absent: ["There is no such project that you can see.", "Choose one from your list of projects."],
  project_discoverable: [
    "This project is listed, so administrators outside it can see it all.",
    "One of its owners hides it first; then it can be marked a counsel matter.",
  ],
  request_absent: ["This member has no open request to join the project.", "Go back to the list of requests."],
  request_open: ["You already asked to join this project.", "Wait for one of its owners to answer."],
  rescue_barred: [
    "This is a member's own hidden project, which nobody else ever takes over.",
    "Only the member themself can open it to others.",
  ],
  sign_in_paused: [
    "Sign-in is paused for a while after too many tries. This keeps others from guessing passwords; it isn't a judgment on you.",
    "Wait a while, then try again.",
  ],
  status_unchanged: ["The member already has that status.", "There is nothing more to do."],
  target_cannot_vote: [
    "The member being removed does not vote on their own removal.",
    "The other administrators decide.",
  ],
  term_malformed: [
    "The number of days is not a whole number within what is allowed.",
    "Enter a number of days within the range shown.",
  ],
  administrator_absent: [
    "Nobody by that name is an administrator of your team now.",
    "Choose one of your team's administrators.",
  ],
  ai_credential_absent: [
    "You have no such key for an outside AI, or it no longer works.",
    "Go to your keys to see those that do, or make a new one.",
  ],
  ai_credential_used: ["This key has already been used for the one task it was made for.", "Make a new key."],
  already_entered: ["An administrator already has a password here.", "Ask that administrator for a link to set yours."],
  context_absent: ["There is no such question or project that you can see.", "Choose one of those offered."],
  key_absent: ["That key is not registered.", "Go to the list of keys to see those that are."],
  key_held: [
    "That key is already registered, by you or another member.",
    "Use another key; two members never share one.",
  ],
  key_malformed: [
    "That is not a public signing key of a kind Civicsmith uses: a personal key (ssh-ed25519), or one that a device or a security key made.",
    "Copy the whole public key, on one line, and enter it again.",
  ],
  member_not_active: ["That member is not active on your team.", "Choose an active member."],
  not_joined_participant: [
    "You have not joined the project this is for.",
    "Join it first, or choose a project you have joined.",
  ],
  password_wrong: ["That is not your password.", "Check it and try again."],
  period_malformed: ["The period does not begin before it ends, or its dates can't be read.", "Check both dates."],
  questions_unready: [
    "Nothing can yet tell whether a question exists, so no task over one can begin.",
    "Tell an administrator of your team: a part of your team's Civicsmith is not set up, or not working.",
  ],
  recovery_refused: [
    "That didn't work: the handle, the code or both aren't right, or the code was already used.",
    "Check them and try again, or ask an administrator for a link.",
  ],
  session_absent: ["You are not signed in there any more.", "Look at the list again."],
  reset_absent: ["This member has no open link to set a password.", "Make a new link for them."],
  reset_expired: ["This link has run out.", "Ask an administrator for a new one."],
  reset_unknown: [
    "This link does not work.",
    "Check that you have the whole link, or ask an administrator for a new one.",
  ],
  reset_used: [
    "This link has already been used.",
    "Sign in with the password you set, or ask an administrator for a new link.",
  ],
  reset_withdrawn: ["This link was withdrawn.", "Ask an administrator for a new one."],
  run_absent: ["There is no such task of yours.", "Go back to your tasks to see those you have."],
  run_closed: ["This task has ended.", "Start a new one."],
  seal_key_missing: [
    "Nothing secret can be kept yet, because no key to lock it with has been set.",
    "Whoever installed your team's Civicsmith can set one.",
  ],
  secret_unreadable: ["What was kept can no longer be opened.", "Enter it again."],
  sign_in_refused: [
    "That handle and password don't match.",
    "Check both and try again; after several tries, sign-in pauses for a while.",
  ],
  answer_nonconforming: [
    "A part of your team's Civicsmith gave an answer that can't be right, so it is not shown.",
    "Tell an administrator; nothing in the record is lost.",
  ],
  instant_malformed: ["That is not a date and time that can be read.", "Check the date and the time."],
  team_slug_malformed: [
    "That name for your team's address may hold only small letters, digits and hyphens.",
    "Choose another.",
  ],
  bar_malformed: [
    "The bar sets no grade, or one that its scale does not have.",
    "Choose a grade for documents, for connections, or for both.",
  ],
  fiscal_year_malformed: [
    "The first day of the fiscal year can't be read, or it isn't said which year it is named after.",
    "Give its first month and day, and whether it is named after the year it begins or ends in.",
  ],
  court_notice_off: [
    "Your team no longer tells its members this, so there is nothing to record.",
    "You can go on with what you were doing.",
  ],
  language_repeated: ["One of the languages is named twice.", "Name each once."],
  languages_over: [
    "More languages are named than your team can list.",
    "Take some away. A member may still choose any.",
  ],
  occasion_malformed: [
    "It can't be told what you were about to do when you were shown this.",
    "Go on with what you were doing. You may be shown it again.",
  ],
  place_name_malformed: [
    "The name of the place is empty, too long, or more than one line.",
    "Write its name on one line, in 200 characters or fewer.",
  ],
  profile_repeated: ["One of the places is named twice.", "Name each once."],
  profile_unknown: ["Civicsmith has no profile for one of those places.", "Choose from the places offered."],
  public_unwarned: [
    "This will be public, and you were not told that those your team examines will be able to read it.",
    "Read the note, then decide.",
  ],
  reason_malformed: ["The reason is empty, or longer than fits.", "Write a reason, or shorten it."],
  team_kind_unknown: [
    "One of the kinds of team named is not one that is offered, or is named twice.",
    "Choose from the kinds offered.",
  ],
  team_recorded: ["Your team is already recorded, and that is written only once.", "There is nothing more to do."],
  team_text_malformed: [
    "One of the texts about your team is empty, or a focus is named twice.",
    "Check the texts, and name each focus once.",
  ],
  team_text_over: ["One of the texts about your team is too long, or too many focuses are named.", "Shorten it."],
  zone_unknown: ["Civicsmith has no such time zone.", "Choose your team's zone from the list."],
  capture_unknown: ["The document has no such capture.", "Open the document to see how it was captured."],
  capture_unseen: [
    "No record of how this copy was captured is one you can see.",
    "Ask the member who gave you the reference.",
  ],
  capturer_as_source: [
    "You named yourself as the source of something you brought in.",
    "Name who gave it to you, or say that they are not to be named.",
  ],
  determine_malformed: ["What is asked about the publisher is incomplete.", "Name the publisher and try again."],
  observation_malformed: [
    "What is said about how this copy came can't be how it happened.",
    "Check the addresses and names given.",
  ],
  projects_unreadable: [
    "Which projects there are can't be read just now.",
    "Tell an administrator of your team: a part of your team's Civicsmith is not set up, or not working.",
  ],
  release_not_owner: [
    "What is limited to a project is opened to the team by an owner of that project.",
    "Ask one of its owners.",
  ],
  release_unrestricted: ["This is already open to the whole team.", "There is nothing more to do."],
  restriction_malformed: ["It isn't clear which projects this should be limited to.", "Choose at least one project."],
  restriction_not_project: ["One of the projects named does not exist.", "Choose from your projects."],
  restriction_unseen: ["One of the projects named is not one you can see.", "Choose from the projects you can see."],
  retirement_cited: [
    "Something still cites this, so it can't be retired.",
    "Change what cites it first. Each is named here.",
  ],
  copy_disturbed: [
    "Something else was written here while the copy was being put back.",
    "Start again with a new, empty Civicsmith that nobody uses yet.",
  ],
  copy_not_empty: [
    "This Civicsmith is not new and empty, so a copy can't be put back into it.",
    "Install a new one and put the copy back there.",
  ],
  files_unavailable: [
    "Your team's files can't be reached just now. This says nothing about whether a file is there.",
    "Try again in a few minutes. If it keeps happening, tell an administrator of your team.",
  ],
  ground_incomplete: ["The ground names no order or demand, and this one needs it.", "Name the order or the demand."],
  hold_in_place: [
    "A litigation hold covers part of this, so it can't be removed.",
    "The members who placed the hold can release it when it is over.",
  ],
  hold_unknown: [
    "It can't be told just now whether a litigation hold covers this, and what a hold covers may not be removed.",
    "Try again in a few minutes. If it keeps happening, tell an administrator of your team.",
  ],
  migration_failed: [
    "What your team holds could not be brought to this release's form.",
    "Nothing was lost. Tell whoever installed your team's Civicsmith.",
  ],
  row_malformed: [
    "A row of the copy can't be put back: it is incomplete or holds something too large.",
    "Take a new copy from the old Civicsmith and try again.",
  ],
  rows_withheld: ["This part of the record is never copied out.", "Leave it out; the copy says so."],
  table_unknown: [
    "There is no such part of the record.",
    "This is a fault of the page, not of what you did. Reload it, and tell an administrator of your team if it happens again.",
  ],
  upload_lost: [
    "What had arrived of the file is gone, or is not as it was sent.",
    "Send the file again from the start.",
  ],
  draft_mark_malformed: [
    "It isn't said whether this text began as the assistant's draft and whether you changed it.",
    "This is a fault of the page, not of what you did. Reload it, and tell an administrator of your team if it happens again.",
  ],
  own_words_required: ["This vouches for something, so it takes your own words, not a draft.", "Write it yourself."],
  route_absent: [
    "Nothing can take up the assistant's work for a member yet.",
    "Tell an administrator of your team: a part of your team's Civicsmith is not set up, or not working.",
  ],
  action_unknown: ["There is no such action that you can see.", "Go back to the list of actions."],
  basis_malformed: [
    "What this rests on is not described completely.",
    "Say what it rests on, choosing from what is offered.",
  ],
  breach_ungrounded: [
    "This action would say that a rule was broken, and rests on no finding that says so and no stated ground.",
    "Finish the determination first, or say what the ground is.",
  ],
  clock_unknown: ["There is no such dated entry that you can see.", "Open the action to see its dates."],
  contact_unknown: ["The member named as contact is not active on your team.", "Choose an active member."],
  entry_held: ["This document is already entered on the action.", "Open the entry named here."],
  kind_unknown: ["That is not one of the kinds offered.", "Choose one from the list."],
  law_missing: [
    "The date rests on a law that isn't named, or isn't among the action's laws.",
    "Add the law to the action first.",
  ],
  hold_not_found: ["There is no such hold on anything you can see.", "Go back to the list of holds."],
  pressure_unknown: ["There is no such pressure recorded that you can see.", "Go back to the list."],
  stage_refused: [
    "This kind of action, or the law it goes under, has no such stage.",
    "Choose one of the stages offered.",
  ],
  account_absent: ["There is no such account that you can see.", "Go back to the list of accounts."],
  adapter_unknown: [
    "Your team's Civicsmith has no way to speak to that provider.",
    "Choose one of the providers offered.",
  ],
  address_refused: ["That is not a public, secure (https) address.", "Check the address with the provider."],
  ai_unknown: ["There is no such AI on the list, or among those your team added.", "Choose one from the list."],
  ais_mismatched: [
    "The plan does not reach one of these AIs, one is named twice, or none is named.",
    "Choose again from those the plan reaches.",
  ],
  assistant_already_chosen: [
    "Your team has already chosen how the assistant is paid for.",
    "Change it where your team's accounts are.",
  ],
  check_locked: [
    "Your team requires this check, and nothing of yours stands on it, so it can't be left off here.",
    "Ask an administrator, who can change what the team requires.",
  ],
  check_unknown: ["Your team has written no such check.", "Go back to the list of checks."],
  federation_absent: [
    "No sign-in of that name between your team's Civicsmith and the provider has been set up.",
    "Whoever installed your team's Civicsmith can set one up.",
  ],
  federation_taken: ["Another account already uses that sign-in.", "Use that account, or have another sign-in set up."],
  key_not_found: ["No key was found where one should be.", "Enter the key again."],
  key_store_unavailable: [
    "The place where keys are kept did not answer, or your team's Civicsmith may not use it.",
    "Try again in a few minutes. If it keeps happening, tell an administrator of your team.",
  ],
  limit_malformed: [
    "The limit is not above zero, or counts something that has no fractions.",
    "Enter a whole number above zero, or an amount of money.",
  ],
  limit_missing: ["This account has no limit in money that stops everybody's use of all of it.", "Set one first."],
  limits_alike: ["Two of these limits do the same.", "Remove one of them."],
  limits_not_told: ["You had not been told every limit of connecting this way.", "Read them, then decide."],
  list_mismatched: [
    "The list leaves out an account, repeats one, or holds one that was not opened to you.",
    "Put the accounts in order again from the list as it now stands.",
  ],
  money_not_measurable: [
    "This account's spending can't be counted in money, or not in that currency.",
    "Set the limit in calls or in the units the provider counts instead.",
  ],
  name_malformed: ["The name is empty or longer than 80 characters.", "Choose a shorter name."],
  not_allowed_above: ["Your team does not allow one of these AIs.", "Choose among those your team allows."],
  not_connected: ["This account is not connected yet, or its provider refused it.", "Connect it first."],
  not_lendable: [
    "This account can't be lent.",
    "Only a member's own account that is paid for by use, with the member's own key, can be lent.",
  ],
  not_lent: ["The account is not lent to that project.", "There is nothing more to do."],
  not_openable: ["This account can't be opened to others.", "A member's own account can be lent to a project instead."],
  not_stopped: ["Your team's account is not stopped.", "There is nothing more to do."],
  nothing_asked: ["That question is no longer waiting for your answer.", "There is nothing more to do."],
  nothing_free: [
    "This plan has no free amount: it costs money from the first use.",
    "Set a limit in money before turning it on.",
  ],
  payment_not_told: [
    "You had not been told that you would pay for your teammates' work.",
    "Read the note, then decide.",
  ],
  plan_not_offered: ["The provider no longer offers this plan.", "Choose another plan."],
  plan_unknown: ["There is no such plan on the list.", "Choose one from the list."],
  provider_unavailable: [
    "The provider did not answer.",
    "Try again in a few minutes. If it keeps happening, tell an administrator of your team.",
  ],
  reason_missing: ["A reason is needed for this.", "Say why, in your own words."],
  reference_unreachable: [
    "Nothing was found under that name where keys are kept outside Civicsmith.",
    "Check the name with whoever set it up.",
  ],
  results_unsealed: [
    "The results of this test were not sealed, so they can't be sent.",
    "You can still read them here.",
  ],
  route_not_installed: [
    "What signing in this way needs was not installed.",
    "Connect with a key instead, or ask whoever installed your team's Civicsmith.",
  ],
  service_unavailable: [
    "Civicsmith's service did not take the results. They are still kept here.",
    "Send them again later.",
  ],
  sign_in_absent: ["You have no such sign-in under way.", "Begin again."],
  sign_in_lapsed: ["This sign-in took too long and has ended.", "Begin again."],
  sign_in_refused_by_provider: [
    "The provider refused the sign-in: the code was wrong or used, or it was not approved.",
    "Begin again.",
  ],
  sign_in_waiting: ["You have not finished on the provider's page yet.", "Finish there, then come back."],
  span_malformed: [
    "The first day is after the last, or they are more than 400 days apart.",
    "Choose a shorter period.",
  ],
  team_before_project: [
    "This order would make your team pay for what a project's own account should.",
    "Put the project's account first.",
  ],
  test_absent: [
    "There is no such test, or it is past the point where this can be done.",
    "Go back to the list of tests.",
  ],
  test_running: ["A test of this AI is already running.", "Wait until it ends, or stop it."],
  warning_changed: ["The warning has changed since you read it.", "Read it as it now stands, then decide."],
  warning_unaccepted: [
    "This provider may read what is sent and use it for training, and you have not accepted that.",
    "Read the warning, then decide; or choose a plan whose provider does not.",
  ],
  way_not_offered: ["This plan can't be connected that way.", "Choose one of the ways offered."],
  words_missing: ["The words are empty or longer than 2,000 characters.", "Write them, or shorten them."],
  cutting_leg_in_ground: [
    "Something that cuts against the answer can't be one of the reasons for it.",
    "Leave it outside the sets of reasons; it is still shown.",
  ],
  falsifier_malformed: ["What would prove this wrong must fit on one line.", "Shorten it to one line."],
  falsifier_unaccounted: [
    "It isn't said what would prove this wrong.",
    "Say what would, or say that you know of nothing that could.",
  ],
  ground_empty: [
    "One set of reasons holds nothing that supports the answer.",
    "Add something to it, or remove the set.",
  ],
  ground_label_refused: [
    "The name of a set of reasons is empty, too long, used twice, or holds signs that are not allowed.",
    "Use up to 48 letters, digits, spaces, hyphens or underscores.",
  ],
  hunch_graded: ["A hunch has no grade.", "Leave the grade out, or cite something the record holds."],
  leg_kind_unknown: ["An answer can't rest on something of that kind.", "Choose one of the kinds offered."],
  leg_malformed: ["Part of what this rests on is missing or can't be read.", "Fill in what is named here."],
  leg_never: ["An answer can never rest on something of this kind.", "Cite the document or the finding behind it."],
  letter_not_on_axis: [
    "That scale has no such grade: testimony is always D, and a captured copy is never D.",
    "Choose a grade the scale has.",
  ],
  letter_without_referent: [
    "A grade for a document or for testimony was given to a finding, which is neither.",
    "Leave that grade out.",
  ],
  version_name_refused: [
    "The name of the version is empty, too long, already used, or holds signs that are not allowed.",
    "Use up to 64 letters, digits, spaces, periods, hyphens or underscores.",
  ],
  adoption_absent: ["This bias statement is not adopted there.", "There is nothing more to do."],
  debt_not_yours: ["This was put before others, and only they or an administrator can settle it.", "Ask one of them."],
  debt_restated: [
    "The bias statement changed again since you read this.",
    "Read it again as it now stands, then decide.",
  ],
  debt_settled: ["This has already been settled.", "There is nothing more to do."],
  debt_unknown: [
    "Nothing waits to be looked at again for this piece of work, that you can see.",
    "There is nothing more to do.",
  ],
  evidence_unknown: ["There is no such measure that you can see.", "Open the statement to see what it is measured by."],
  language_not_held: [
    "Civicsmith has no list of loaded phrases for your team's language, so it can't look for them.",
    "A member can still read the text and mark them.",
  ],
  lens_unreadable: [
    "Which bias statements apply here can't be told just now.",
    "Try again in a few minutes. If it keeps happening, tell an administrator of your team.",
  ],
  move_illegal: ["It can't go from where it stands to there.", "Open it to see what can come next."],
  not_a_member: ["Only a member who has signed in can do this. No machine may.", "Sign in and do it yourself."],
  nothing_fallen: [
    "The support for this statement has not weakened, or was already looked at.",
    "There is nothing more to do.",
  ],
  policy_over: ["The policy's text is longer than one may be.", "Shorten it."],
  reason_over: ["The reason is longer than fits.", "Shorten it."],
  revision_not_offered: ["That version is still a draft, or has been retired.", "Choose the version now in use."],
  revision_stale: ["This has changed since you read it.", "Read it again as it now stands, then decide."],
  revision_unknown: ["There is no version of that number.", "Open it to see its versions."],
  set_made_for_project: [
    "This bias statement was made for one project, so it can't be adopted elsewhere.",
    "Write one for the team, or for the other project.",
  ],
  set_refused: [
    "This bias statement is not complete or contradicts itself.",
    "Check it: each thing to change is named.",
  ],
  set_unknown: ["There is no such bias statement that you can see.", "Go back to the list of them."],
  standing_stale: ["This was measured again since you read it.", "Read it again as it now stands, then decide."],
  statements_refused: [
    "The proposed statements are not complete, or too long.",
    "Set the proposal aside, or write the statements yourself.",
  ],
  statements_unwritten: [
    "A statement still has no subject or no reason in your own words.",
    "Write both; the assistant's draft can't stand in for them.",
  ],
  work_product_unknown: ["There is no such piece of work that you can see.", "Go back to the list."],
  changed_first: [
    "This can still be changed, and nothing of the earlier words is kept when you do, unless a litigation hold covers the case.",
    "Change the words first; then what is left, or was kept for the hold, can be removed.",
  ],
  cite_unknown: [
    "Something cited here is not there, or is not something you can see.",
    "Choose it again from what the project holds.",
  ],
  comment_unknown: ["There is no such comment on this draft.", "Reload the draft to see its comments."],
  copy_not_drawn: [
    "The evidence behind this draft could not be put into the copy, so there is no copy to show.",
    "Try again in a few minutes. If it keeps happening, tell an administrator of your team.",
  ],
  counsel_matter: [
    "This project is a counsel matter, and nothing of it is shown outside its members.",
    "Talk to your lawyer before showing it to anybody.",
  ],
  cover_absent: [
    "Your team has no cover name for you.",
    "Ask an administrator to give you one, or choose another way to be credited.",
  ],
  credit_not_yours: ["Only the author chooses how they are credited.", "Ask the author."],
  day_malformed: ["That is not a day in the calendar, or it lies on the wrong side of today.", "Check the date."],
  draft_aside: ["This draft has been set aside.", "Take it up again first."],
  draft_moved: ["The draft has changed since you read it.", "Read it again as it now stands, then decide."],
  draft_not_aside: ["This draft is not set aside.", "There is nothing more to do."],
  draft_published: [
    "A case was published from this draft, so its words can't change.",
    "Write the next edition in a new draft.",
  ],
  draft_unknown: ["There is no such draft in a project you have joined.", "Go back to the project's drafts."],
  drafting_unknown: [
    "There is no such open suggestion for this draft that you can see.",
    "Reload the draft to see what is open.",
  ],
  first_edition: [
    "This would be the case's first edition, so there is nothing it could have changed from.",
    "Leave this out.",
  ],
  framing_undeclared: [
    "A sentence is framed by a bias statement that doesn't apply to this project now, or that can't be told.",
    "Adopt the statement first, or write the sentence without it.",
  ],
  grant_unknown: [
    "There is no such invitation to read a draft of this project.",
    "Open the draft to see who may read it.",
  ],
  keep_unknown: ["There is no hidden citation at that place to keep.", "Read it again as it now stands, then decide."],
  never_sealed: [
    "No case was ever prepared with a copy in the place of this document.",
    "There is nothing to show. A case that carries the document itself gives its own fingerprint.",
  ],
  never_drafted: ["The assistant never drafts this part.", "Write it yourself."],
  nothing_there: [
    "There are no words left at one of these places, or you can't see them.",
    "Reload the page to see what is there.",
  ],
  import_unknown: ["There is no such imported case.", "Go back to the list of imported cases."],
  edition_not_held: [
    "Your team does not hold that edition of the case.",
    "Choose one of the editions listed, or bring this one in.",
  ],
  edition_expunged: [
    "This edition was removed from your team's record for good.",
    "Open the case to see who removed it, and on what ground.",
  ],
  imported_finding_unknown: ["This edition has no such finding.", "Look at the findings it lists."],
  not_yet_checked: ["This edition is still being checked.", "Try again once the check has ended."],
  edition_moved: ["Something about this edition has changed since you opened it.", "Read it again, then decide."],
  bringing_unknown: ["There is no such case being brought in.", "Go back to the list of cases being brought in."],
  bringing_standing: [
    "This has ended already, or takes no files.",
    "Look at where it stands. If it has ended, you can bring the case in again.",
  ],
  no_case_there: [
    "That address names no case on a team's public pages.",
    "Open the case on its publisher's pages, and copy the address from there.",
  ],
  file_over_limit: [
    "This file is larger than may be taken in.",
    "If the publisher offers the case in smaller parts, give those.",
  ],
  files_over_limit: [
    "There are more files here than can be given at one time, which is 1,000.",
    "Give the case's archives in place of its single files, or give the rest afterward.",
  ],
  piece_malformed: [
    "A piece of the file did not arrive in its order, or not in its full size.",
    "Send the file again.",
  ],
  files_incomplete: [
    "One of the files has not arrived whole.",
    "Wait until every file has arrived, or send that one again.",
  ],
  document_not_wanted: [
    "There is no released document of that kind that your whole team can see, or it is not a file this edition lacks.",
    "Look at what the edition lacks, and choose a copy of exactly that file.",
  ],
  filed_already: [
    "This edition's documents are among your team's already, or on their way there.",
    "Open the list of its documents to see each.",
  ],
  text_lost: [
    "The signed text of this edition can't be found among your team's files.",
    "Tell an administrator of your team.",
  ],
  own_lens_unreadable: [
    "It can't be worked out just now which bias statements apply on your side.",
    "Try again in a few minutes. If it keeps happening, tell an administrator of your team.",
  ],
  statement_not_held: [
    "This statement does not apply on your side now, or it is one of the case's that your side does not share.",
    "Choose one of the statements offered.",
  ],
  leg_not_there: ["The finding has no such reason.", "Look at what the finding rests on, and choose from that."],
  application_unknown: [
    "There is no such use of a statement that you can see, or it was taken off.",
    "Reload the page to see which statements are applied.",
  ],
  did_not_recreate: [
    "A finding named here did not recreate, so it can't be accepted.",
    "Leave it out, or add what it lacks and have the edition checked again.",
  ],
  gaps_unstated: [
    "A finding named here has a gap that you have said nothing about.",
    "Say in your own words what follows from each gap.",
  ],
  only_beneath: [
    "A finding named here is not one the case publishes as its own. The case's findings rest on it.",
    "Accept the case's own finding instead.",
  ],
  nothing_accepted: [
    "None of these findings can be accepted as you asked.",
    "Look at each: it did not recreate, has a gap you have not spoken to, only lies beneath another, or is accepted already.",
  ],
  nothing_raised: [
    "Nothing about what your team accepted of this edition waits for a decision.",
    "There is nothing more to do.",
  ],
  flag_not_open: ["There is no such open flag that you can see.", "Reload the page to see which are open."],
  publisher_unknown: [
    "The case gives no address of its publisher that can be asked.",
    "Watch its docket, and give the address of the publisher's public page there.",
  ],
  not_watching: ["You are not watching this docket.", "There is nothing more to do."],
  rerun_declared: ["This project already redoes the work of that edition.", "Go on with it from the project."],
  rerun_unknown: ["There is no such redoing of a case that you can see.", "Open the project to see what it redoes."],
  rerun_ended: ["This redoing of the case has ended.", "Read it as it stands, or begin another from the project."],
  question_not_drawn: [
    "The project draws on no such question that you can see.",
    "Choose one of the project's questions.",
  ],
  body_too_large: [
    "The file at that address is larger than is taken.",
    "Download it yourself. If it comes in smaller parts, bring those in.",
  ],
  drive_not_a_document: [
    "This is a folder on Google Drive, or no document.",
    "Open the document itself there, and copy its address.",
  ],
  drive_shell: [
    "Google Drive showed its own page in place of the document.",
    "Download the file yourself and bring it in.",
  ],
  host_held: [
    "This site is being left alone for a while.",
    "Try again later, or download it yourself and bring in the file.",
  ],
  private_address: [
    "The address leads to a place that is not on the public internet.",
    "Check the address, or bring in the file yourself.",
  ],
  redirect_refused: [
    "The address led somewhere Civicsmith does not go.",
    "Open the page yourself, and copy the address it ends at.",
  ],
  sign_in_asked: ["The site asks for a sign-in.", "Sign in there yourself, download it and bring in the file."],
  source_failed: [
    "The site did not answer, or not with a document.",
    "Try again later, or download it yourself and bring in the file.",
  ],
  source_refused: [
    "The site refused this, or has nothing there.",
    "Check the address, or download it yourself and bring in the file.",
  ],
  own_statement: ["You wrote this statement, so you can't be its second reader.", "Ask another member to read it."],
  project_unknown: ["There is no such project that you can see.", "Choose one from your list of projects."],
  question_unknown: ["There is no such question that you can see.", "Go back to the list of questions."],
  reader_has_joined: [
    "You are a member of this project, so you comment here as yourself.",
    "Open the draft from the project.",
  ],
  reading_gone: ["What this reader sent has been discarded or removed.", "There is nothing more to do."],
  reading_unknown: [
    "There is nothing from a reader by that name that you can see.",
    "Go back to the draft's comments.",
  ],
  readings_full: ["Nothing more can be taken here for now.", "Try again later."],
  stated_as_refused: ["The assistant never drafts a sentence of this kind.", "Write it yourself."],
  statement_missing: [
    "Nobody has written what the draft leaves out, so nobody can have read it yet.",
    "Write it first.",
  ],
  text_malformed: [
    "The text is empty, longer than fits, or has more lines than it may.",
    "Write something, or shorten it. Nothing is ever cut off for you.",
  ],
  too_many: ["There are more things here than fit, or one is given twice.", "Remove some of them."],
  account_malformed: ["What you saw is empty, or longer than fits.", "Write it, or split it into two."],
  area_malformed: ["An area marked can't be read, or lies outside the photo.", "Mark the area again."],
  attestation_unknown: [
    "You have not vouched for this, or can no longer see the document.",
    "Open the document to see who has.",
  ],
  attestation_withdrawn: ["You already took back your word on this.", "There is nothing more to do."],
  attested_already: ["You already vouched for this.", "There is nothing more to do."],
  attesting_over: [
    "This piece is too long to be shown to you whole, so you can't vouch for all of it.",
    "Vouch for shorter parts, one at a time.",
  ],
  content_stale: [
    "This passage comes from an earlier reading of its document.",
    "Cite it again from the current reading.",
  ],
  content_unknown: ["There is no such passage that you can see.", "Open the document and choose the passage again."],
  language_malformed: ["That is not a language Civicsmith can name.", "Choose the language from the list."],
  mark_unknown: ["The photo has no such mark that you can see.", "Open the photo to see its marks."],
  mark_withdrawn: ["This mark was already taken off.", "There is nothing more to do."],
  no_translator: [
    "Your team has no assistant set up to translate.",
    "Read the original, or ask an administrator to connect the assistant.",
  ],
  not_a_photo: ["This document is not a photo.", "Choose a photo."],
  not_the_author: ["Only the member who wrote this can do that.", "Ask that member."],
  nothing_to_attest: [
    "There is no typed or read text here to vouch for.",
    "Look at the picture or the member's account itself.",
  ],
  nothing_to_translate: ["There are no words here to translate.", "Look at the original."],
  observation_unknown: ["There is no such account of what somebody saw, that you can see.", "Go back to the list."],
  observation_withdrawn: [
    "The member who wrote this took it back, so nothing new can cite it.",
    "Ask that member, or cite something else.",
  ],
  observed_at_ahead: ["That date is still to come.", "Give the day you saw it."],
  observed_at_unreadable: ["That date can't be read.", "Check the date."],
  open_already: ["The whole team can already see this.", "There is nothing more to do."],
  own_typing: [
    "You typed this text yourself, so somebody else has to vouch for it.",
    "Ask another member to compare it with the page.",
  ],
  place_without_text: ["There is no text at this place.", "Cite the picture itself, or type out what it says."],
  quote_absent: ["The words quoted are not there, letter for letter.", "Copy them from the place itself."],
  quote_missing: [
    "The assistant cited a place and gave none of its words.",
    "Set the proposal aside, or cite the place yourself.",
  ],
  staff_reason_missing: [
    "You asked to cover the faces of staff at work and gave no reason.",
    "Say why, or leave them uncovered.",
  ],
  translation_over: ["This piece is too long to translate at once.", "Choose a shorter part."],
  typing_malformed: ["What you typed is empty, or longer than fits.", "Type a shorter part of the page."],
  withdrawn_already: ["This was already taken back.", "There is nothing more to do."],
  words_changed: [
    "The words of this passage have changed since you were shown them.",
    "Read it again as it now stands, then decide.",
  ],
  words_not_kept: [
    "This passage was too long to keep, and its document has been read again since.",
    "Choose the passage again in the current reading.",
  ],
  about_unknown: ["There is nothing by that name that you can see.", "Choose it again."],
  candidate_closed: [
    "This possible contradiction was already dismissed or settled, and stays as a member left it.",
    "Reopen it first, with a reason.",
  ],
  candidate_taken_up: [
    "This was taken up as a question, and the question's conclusion settles it.",
    "Open the question named here.",
  ],
  candidate_unknown: ["There is no such possible contradiction that you can see.", "Go back to the list."],
  conflict_ended: ["These two no longer contradict each other.", "What was asked and answered can still be read."],
  conflict_unknown: [
    "There is no such contradiction that this project can ask the others about.",
    "Go back to the list of contradictions. What is said about one there is all that can be told.",
  ],
  judge_untested: [
    "The AI chosen has not passed the test for this work.",
    "Choose one that has, or compare the two yourself.",
  ],
  kind_unfit: ["These two things can't contradict each other in that way.", "Choose another of the kinds offered."],
  label_misplaced: ["That does not describe where these two disagree.", "Choose the other description."],
  leg_shows_nothing: [
    "What you named to show the difference is not part of the finding, or is one of the two sides.",
    "Name something else that shows it.",
  ],
  no_wrong_side: [
    "Both sides are findings that projects still stand on, so neither can simply be marked wrong here.",
    "Ask the other project to look at it with you.",
  ],
  act_differs: [
    "The new determination judges another act or another office.",
    "Make it by itself: this one can only be replaced by one of the same act.",
  ],
  act_unshown: ["Nothing shows that this act was done.", "Choose the passage that shows it."],
  addressed_unshown: [
    "Nothing you named shows that this was put right.",
    "Choose a passage, or a question your team has answered, that shows it.",
  ],
  already_carried: ["This already waits for that case's next edition.", "There is nothing more to do."],
  already_revised: ["A later record took this one's place already.", "Open the later one."],
  amount_malformed: [
    "This amount can't be read, or its most is less than its least; or the currency is not three capital letters.",
    "Write plain figures, such as 1200.50, and a currency such as USD.",
  ],
  carried_unknown: ["No such outcome waits that you can see.", "Reload the page to see what waits."],
  cause_of_no_breach: [
    "You gave a reason why the act fell short, and found no rule broken.",
    "Leave the reason out, or say which rule the act broke.",
  ],
  cause_own_act_only: [
    "Everything that you named to show what brought this about is your team's own act, or shows nothing yet.",
    "Name something else that shows it, or tell only the order of events.",
  ],
  cause_unshown: [
    "Nothing you named shows this cause.",
    "Choose a passage or an answered question that shows it, or leave the cause out: the page then says that it is not established.",
  ],
  comparison_unknown: [
    "There is no such comparison of this act that you can use.",
    "Go back to the list, or go on without one.",
  ],
  consequence_unknown: ["There is no such record of harm that you can see.", "Go back to the determination."],
  cure_stands: ["Another act already stands as what cured this.", "End that link first, if it was wrong."],
  cure_unknown: ["There is no such link that you can see, or it has ended.", "Reload the page to see what stands."],
  denominator_missing: [
    "This calculation doesn't say out of how many it counted, so it doesn't measure what the office does.",
    "Choose a calculation that says so, such as a share.",
  ],
  determination_moved: [
    "Something this determination rests on has changed since you opened it.",
    "Read it again as it stands, then say whether your findings stand.",
  ],
  determination_superseded: ["A later determination took this one's place.", "Open the later one."],
  determination_unsettled: [
    "What this determination rests on has changed, and nobody has looked at it again yet.",
    "Look at it again first.",
  ],
  findings_missing: ["A determination rests on at least one finding.", "Choose the findings it rests on."],
  norm_binding_undetermined: [
    "Nobody has settled whether this rule binds the office, so the act can't be found to break it.",
    "Settle that on the rule's own page first.",
  ],
  norm_not_a_measure: [
    "Your team doesn't hold the text of this rule, or you may not read it, so no act can be judged against it.",
    "Add the rule with its own text first, or ask somebody who may read it.",
  ],
  norm_not_binding: [
    "This rule doesn't bind the office, so the act can't be found to break it.",
    "Compare the act with it instead: a row can say that the act falls below it.",
  ],
  norm_not_in_force: [
    "This rule was not in force on the day of the act, or another rule overrode it then.",
    "Choose the version that was in force that day.",
  ],
  norms_malformed: ["No rule is named, or the same one twice.", "Name each rule once."],
  not_a_breach: [
    "This determination doesn't find that the act broke that rule, so it did no harm to record under it.",
    "Choose a rule that it finds broken.",
  ],
  not_a_cure: [
    "This act can't be shown to have cured the breach.",
    "Choose a later act of the same office that kept the same rule. If you know which came first, say so on the event's page.",
  ],
  nothing_to_carry: [
    "This is no outcome to publish now: it was replaced, it no longer stands, or it was said not to be put right.",
    "Look at how it stands.",
  ],
  own_acts_unreadable: [
    "Whether this is your team's own act can't be told right now, so it can't show what brought the change about.",
    "Tell the order of events for now, and add the cause later.",
  ],
  person_not_named: [
    "The passage you chose doesn't name this person.",
    "Choose one that does. Nobody is recorded as harmed whom no document names.",
  ],
  question_not_open: ["This question is answered, set aside or divided.", "Reopen it first, or ask another."],
  questions_missing: [
    "Where it is unclear whether a rule was kept, the determination says which questions are left.",
    "Name a question, or ask one.",
  ],
  success_unknown: ["There is no such record that you can see.", "Go back to the list."],
  success_unshown: [
    "Nothing you named shows this change.",
    "Choose a passage, or a question your team has answered, that shows it.",
  ],
  unit_differs: [
    "This figure is in another unit or currency than you chose, or states none.",
    "Choose the unit the figure has.",
  ],
  not_a_contradiction: [
    "This question was not opened from a contradiction, or you can't see both its sides.",
    "Go on with it as you would any question.",
  ],
  not_a_lead: [
    "This is more than a possible contradiction, so it can't be dismissed.",
    "Settle it, or record why it stands.",
  ],
  not_asked: ["This project has not asked the others to settle this.", "Ask them first."],
  not_plurality: [
    "These are not two projects' findings that may stand side by side.",
    "Take it up as a question instead.",
  ],
  nothing_to_reopen: ["Nobody has closed this, so there is nothing to reopen.", "There is nothing more to do."],
  only_a_lead: [
    "This is only a possible contradiction, so there is nothing to correct in what your team holds.",
    "Take it up as a question, or dismiss it.",
  ],
  pair_unformed: ["These two can no longer be compared.", "Go back to the list."],
  pairs_over: ["No pair is named, or too many at once.", "Choose fewer."],
  reach_malformed: ["How to reach you must fit on one line of up to 254 characters.", "Shorten it."],
  real_in_the_record: [
    "You said that the contradiction is real, and both sides are what your team itself holds, so it can't be dismissed.",
    "Record it as something your team has to settle.",
  ],
  recommendation_unknown: [
    "There is no such open recommendation that you can see.",
    "Reload the page to see what is open.",
  ],
  respect_unknown: [
    "That is not one of the ways these two could differ, or one is named twice, or none is.",
    "Choose from those offered.",
  ],
  shows_nothing: [
    "What you named can't show the difference: it is not there to see, has no answer yet, or is one of the two sides.",
    "Name something else.",
  ],
  side_not_held: ["One side is no longer in the record as it was.", "There is nothing more to compare here."],
  side_uncitable: ["One side can't be cited as it stands.", "Cite the passage behind it."],
  side_unknown: ["There is nothing of that kind to compare, that you can see.", "Choose it again."],
  sides_one: [
    "These two say one thing once, or come from the same place, so they can't contradict each other.",
    "Choose something else to compare.",
  ],
  sides_over: ["You named more things than can be compared at once.", "Choose fewer."],
  determination_unknown: ["There is no such determination that you can see.", "Go back to the list."],
  edition_not_standing: [
    "This edition was withdrawn or deleted, or a newer one replaced it.",
    "Begin from the current edition.",
  ],
  held_untold: [
    "A case your project has prepared holds this finding, and whether its check still holds can't be told now.",
    "Try again in a few minutes. If it keeps happening, tell an administrator of your team.",
  ],
  not_held: [
    "No case your project has prepared holds this finding, checked, as it now stands.",
    "Run the checks again.",
  ],
  changed_since: [
    "The record has changed since this copy was made, so it no longer shows what is held now.",
    "The copy is still good for its own day. Start a new one for today.",
  ],
  export_ended: [
    "The time for taking this copy is over. What you took is still good.",
    "Start a new copy if you need the rest.",
  ],
  export_incomplete: ["Part of this copy has not been taken yet.", "Let it finish; the page shows what is left."],
  export_unknown: ["There is no copy of the record by that name.", "Go back to the list of copies."],
  file_altered: ["A file is not the one the copy says it holds, or arrived damaged.", "Take that file again."],
  file_unnamed: ["Nothing in the copy names that file.", "Take the pages of the record first."],
  form_unknown: [
    "This copy was made by a release that yours can't read.",
    "Install the newest Civicsmith and try again.",
  ],
  format_unknown: ["That is not one of the formats offered.", "Choose one from the list."],
  manifest_altered: [
    "The copy's list of contents is not the one its fingerprint belongs to.",
    "Check that the fingerprint and the copy belong together.",
  ],
  manifest_malformed: [
    "The copy's list of contents is missing or can't be read.",
    "Look for the file again where the copy was saved, or take a new copy.",
  ],
  manifest_other: ["That fingerprint belongs to another copy.", "Enter the one shown for this copy."],
  manifest_unmade: ["This copy has no list of contents yet.", "Let the copy finish first."],
  page_altered: [
    "A page of the copy is not as it was made.",
    "Give that page again, from the copy as it was first taken.",
  ],
  page_malformed: ["A page of the copy can't be read.", "Give that page again, from the copy as it was first taken."],
  page_misplaced: ["A page of the copy belongs somewhere else.", "Give the page that belongs here."],
  page_out_of_order: ["The pages of the copy have to follow one another.", "Go on from the last page taken."],
  part_fault: ["Part of the copy's list of contents is missing or damaged.", "Take that part again."],
  position_unknown: ["This list can't go on from where you were.", "Start again from the top of the list."],
  range_out_of_order: ["The pieces of the file have to follow one another.", "Go on from the last piece taken."],
  readings_unready: [
    "A part of the record can't be read for copying yet.",
    "Tell an administrator of your team: a part of your team's Civicsmith is not set up, or not working.",
  ],
  action_over: ["This action has ended.", "Reopen it, or begin a new one."],
  answer_day_missing: ["The letter names no day by which you ask for an answer.", "Choose a day."],
  blank_open: ["The letter still has blanks to fill.", "Fill in each one named here."],
  blank_unknown: ["The letter has a blank Civicsmith does not recognize.", "Choose blanks from the list."],
  breach_not_claimed: [
    "A sentence says that a rule was broken, and the action does not say so.",
    "Say so in the action first, with what it rests on, or change the sentence.",
  ],
  counsel_drafts: ["At this risk, your lawyer writes and files.", "Prepare a packet for them instead."],
  counsel_missing: ["This action carries the highest risk, and no lawyer is named for it.", "Name one first."],
  counsel_only: [
    "Only a lawyer may file this kind of action, so no letter is kept for it.",
    "Write a briefing for your lawyer instead.",
  ],
  court_petition: ["This goes to a court, so no letter is kept for it.", "Write a briefing for your lawyer instead."],
  fingerprint_differs: [
    "The other team approved different words from the ones approved here.",
    "Compare the two texts and agree on one.",
  ],
  hold_over: ["This hold was released, so nothing has to be kept for it any more.", "There is nothing more to do."],
  not_a_partner: ["That organization isn't one of this action's partners.", "Add it as a partner first."],
  not_approved: [
    "You have not approved this version, or nobody has.",
    "A member reads the draft and approves it first.",
  ],
  not_own_hidden: ["This is not a hidden project of your own.", "Choose one, or make one."],
  nothing_to_document: [
    "This action rests on no finding and no question, so there is nothing to give an account of.",
    "Say what it rests on first.",
  ],
  packet_malformed: [
    "The packet is about nothing, or holds something only a defense packet does.",
    "Choose what it is about, and check what is in it.",
  ],
  packet_unknown: ["There is no such packet that you can see.", "Go back to the list of packets."],
  packet_withheld: [
    "The packet holds something you can't see, so you can't take it out.",
    "Ask a member who can see it.",
  ],
  pointing_stands: [
    "This points at a sentence, so it is answered on the letter and never just set aside.",
    "Open the letter and deal with the sentence.",
  ],
  risk_unstated: [
    "Nobody has said how much harm a wrong filing could do, and this action says that a rule was broken.",
    "Say it first.",
  ],
  sentence_contradicted_held: [
    "A sentence says something other than what it cites.",
    "Rewrite it. It can't be sent as it stands.",
  ],
  sentence_unknown: [
    "The letter has no such sentence, or one is named twice.",
    "Read it again as it now stands, then decide.",
  ],
  sentence_unresolved: [
    "A sentence that was pointed out has not been dealt with.",
    "Change it, or say why it stands. Each is named here.",
  ],
  template_not_offered: [
    "This template is for another kind of action, is not in use, or is a briefing.",
    "Choose one of the templates offered.",
  ],
  template_retired: ["This template has been retired.", "Choose another, or write a new one."],
  template_starter: [
    "This is one of Civicsmith's starter templates, which a team doesn't change.",
    "Make one of your own from it.",
  ],
  template_unknown: ["There is no such template.", "Choose one from the list."],
  text_moved: [
    "The letter, or what it is based on, has changed since you read it.",
    "Read it again as it now stands, then decide.",
  ],
  text_sent: ["This letter was already recorded as sent.", "Prepare another."],
  text_unknown: [
    "There is no such letter, or no such version of it, that you can see.",
    "Open the action to see its letters.",
  ],
  title_taken: ["Another template of this kind has that title.", "Choose another title."],
  field_uncounted: ["What is found can't be sorted by that.", "Choose one of those offered."],
  focus_unreadable: [
    "What this project is focused on can't be read now.",
    "Search the whole record instead, or try again in a few minutes.",
  ],
  join_unsupported: ["These conditions can't be joined by OR or left out together.", "Search for them separately."],
  lane_not_searched: ["That part of the record was not searched.", "Search again."],
  lane_unknown: ["There is no such part of the record to search.", "Choose one of those offered."],
  marks_unreadable: [
    "Who watches or flagged what can't be read now.",
    "Search without that condition, or try again in a few minutes.",
  ],
  query_too_large: ["The search has too many parts.", "Search for fewer things at once."],
  query_too_long: ["The search is too long.", "Shorten it."],
  search_cut: [
    "The search could not be finished, so what it found is not everything.",
    "Make the search narrower, then choose everything it finds.",
  ],
  selection_empty: ["There is nothing there to choose that you can see.", "Choose something else."],
  selection_too_large: ["That is more than can be chosen at once.", "Make the search narrower."],
  selection_unknown: ["That choice is no longer kept.", "Choose the things again."],
  act_required: [
    "This stands behind an account or a fee, and Civicsmith never fetches such pages for you by itself.",
    "Capture it yourself, signed in, and add it here.",
  ],
  asks_by_name: [
    "This address asks for a person by name, and Civicsmith never follows a person that way.",
    "Follow the body or the register, or an identifier.",
  ],
  body_unread: ["Civicsmith can't read this body's records yet.", "Follow the page where it posts its meetings."],
  document_limited: [
    "This document is limited to certain projects, and others would learn of it here.",
    "Use it within those projects.",
  ],
  follow_moved_on: [
    "What you follow here has changed since you read it.",
    "Read it again as it now stands, then decide.",
  ],
  follow_standing: [
    "This has already been stopped or has ended, or was never paused.",
    "Open it to see where it stands.",
  ],
  follow_unknown: ["You can see nothing by that name being followed.", "Go back to the list of what is followed."],
  identifier_unnamed: [
    "The identifier is empty, too long, holds no digit, or does not stand in the address.",
    "Copy it from the register's page.",
  ],
  link_answered: ["You already answered whether to keep this.", "There is nothing more to do."],
  matter_unknown: ["That is not one of this plan's matters.", "Choose one the plan has."],
  not_a_reading: ["You did not bring this document in yourself.", "The member who captured it can add it."],
  not_flagged: ["Nobody has marked this for a second look.", "There is nothing more to do."],
  not_later: ["This copy is not newer than the last one here.", "It is kept, and nothing else changes."],
  not_of_that_kind: ["This isn't kept for things of this kind.", "There is nothing more to do."],
  not_one_document: [
    "This is read from several addresses, so no one document can stand for it.",
    "Give the pages one by one, or follow a single page.",
  ],
  note_malformed: ["The note is empty, too long, or more than one line.", "Write one short line."],
  nothing_to_expunge: ["There are no words here to remove, or they are already gone.", "There is nothing more to do."],
  notice_unknown: [
    "The places your team works in have no such rule about notice before a meeting.",
    "Choose one of the rules offered.",
  ],
  other_subject: ["This names something other than what is followed here.", "Follow the other thing separately."],
  plan_closed: ["This plan has been closed.", "Reopen it, or begin another."],
  policy_stands: [
    "Civicsmith watches every policy your team holds until it is replaced, so nobody stops this.",
    "You can turn off being told about it.",
  ],
  policy_unknown: ["There is no such policy that you can see.", "Go back to the list of policies."],
  portal_malformed: [
    "The page that lists the policies is missing, or its pages are on several sites.",
    "Name the listing page and the beginning of the policies' addresses, on one site.",
  ],
  no_rows: ["One of the two versions has no rows that can be read.", "Open both versions and compare them yourself."],
  over_limit: ["The two versions are too large to compare here.", "Open both versions and compare them yourself."],
  words_lacking: [
    "It isn't known what this body calls the parts of its records, so the rows can't be told apart.",
    "Open both versions and compare them yourself.",
  ],
  not_readable: ["One of the two versions can't be read.", "Open the originals."],
  not_the_same_list: [
    "The two versions are not one list with the same columns.",
    "Open both versions and compare them yourself.",
  ],
  standard_unknown: ["There is no such standard that you can see.", "Go back to the list of standards."],
  versions_unknown: [
    "These are not two versions of what is followed here, that you can see.",
    "Choose both from the list.",
  ],
  watch_over: ["This watch has ended.", "Begin a new one if you still need it."],
  watch_relied_on: [
    "Another plan or project relies on this watch, so it can't be stopped here.",
    "It ends when they no longer need it.",
  ],
  watch_unknown: ["There is nothing by that name being watched, that you can see.", "Go back to the list."],
  action_kind_unknown: ["That is not a kind of action your team can start.", "Choose one from the list."],
  document_kind_unknown: ["That is not a kind of document Civicsmith recognizes.", "Choose one from the list."],
  guide_file_unreadable: [
    "This file is not a guide shared from Civicsmith, or is too large.",
    "Ask for the file again.",
  ],
  guide_is_civicsmiths: ["This guide comes with Civicsmith, and no team changes it.", "Write your own from it."],
  guide_is_teams: ["This guide is already your team's.", "There is nothing more to do."],
  guide_loosens_rules: [
    "Some words in this guide would loosen a rule the assistant always keeps.",
    "Change the words named here.",
  ],
  guide_malformed: ["The guide has no items or too many, or a text in it is too long.", "Check each item."],
  guide_not_teams: ["This guide is not your team's.", "Ask its author to give it to the team first."],
  guide_retired: ["This guide has been retired.", "Write a new one from it if you still need it."],
  guide_unknown: ["There is no such guide.", "Go back to the list of guides."],
  library_holds_reading: [
    "Civicsmith's library takes only guides for reading documents, not guides for procedures.",
    "Send the file to the other team yourself.",
  ],
  not_its_author: ["Only the member who wrote this guide, or brought it in, can do that.", "Ask that member."],
  own_guide: ["You wrote this guide, so somebody else has to review it.", "Ask another member."],
  route_unsourced: ["One of the ways described names no source.", "Say where it comes from."],
  words_unknown: ["There are no such words on this guide.", "Reload the guide."],
  not_accepted: ["Your team has not accepted this finding.", "Accept it first, with what it rests on."],
  acceptance_absent: [
    "Your team's acceptance of the other team's finding does not stand, or that can't be told.",
    "Look at the finding, and accept it again if you still agree.",
  ],
  bearing_unsaid: [
    "You gave the weakest grade for a connection and did not say how it bears on the question.",
    "Say how it does.",
  ],
  circle_found: ["This question would end up resting on itself.", "Remove one of the steps named here."],
  claim_missing: ["This version makes no statement.", "Write what it says."],
  concluded_elsewhere: [
    "This question is answered by settling the contradiction or the matter it came from.",
    "Open that instead.",
  ],
  conclusion_stands: ["This question's own answer still stands.", "Reopen the question first."],
  connection_underived: [
    "The connection cited can't be worked out again as it was.",
    "Look at the connection, and cite it as it now stands.",
  ],
  drawn_on: ["Other projects draw on this question.", "Each of them decides for itself. They are named here."],
  effect_malformed: [
    "A bias statement of this kind can't do that, or it would raise a grade.",
    "Choose one of the effects offered.",
  ],
  ground_left_empty: [
    "Taking this out would leave a set of reasons with nothing in it.",
    "Group the reasons anew first.",
  ],
  hunch_uncleared: [
    "This question holds that as a hunch that was never cleared, so it can't come in now as something more.",
    "Clear the hunch first, with what now shows it.",
  ],
  hunch_unevidenced: [
    "Nothing in the record shows what the hunch supposed.",
    "Find something that shows it, or leave it a hunch.",
  ],
  in_published_case: [
    "This question is part of a published case.",
    "Reopen it first; the published edition stays as it is.",
  ],
  instance_unknown: ["One of the things named is not there, or you can't see it.", "Choose it again."],
  leg_held: ["The answer already rests on that, in the same way.", "There is nothing more to do."],
  leg_moved: ["This part of the answer has changed since you read it.", "Read it again as it now stands, then decide."],
  leg_twice_grouped: ["One thing stands in two sets of reasons.", "Put it in one."],
  leg_unknown: ["There is no such part of this answer that you can see.", "Reload the question."],
  leg_unplaced: [
    "Something this rests on is in none of the parts.",
    "Say where each thing it rests on belongs. What you may see is named here; if nothing is, ask a member who can see everything it rests on.",
  ],
  legs_over: ["This answer rests on as many things as it can hold.", "Divide the question, or take something out."],
  lens_untold: [
    "Which bias statements apply here can't be told just now.",
    "Try again in a few minutes. If it keeps happening, tell an administrator of your team.",
  ],
  letter_unearned: [
    "That grade is stronger than what the record shows there.",
    "Choose a lower one, or add what would earn it.",
  ],
  needs_the_hunch: [
    "Without this hunch nothing is left that supports the answer.",
    "Add something else that does first.",
  ],
  no_passage: [
    "This does not rest on a passage in a document, so there is no narrower part to choose.",
    "There is nothing more to do.",
  ],
  not_a_hunch: ["This is not a hunch.", "There is nothing more to do."],
  not_a_newer_copy: [
    "That document is not a newer copy of this one that you can see.",
    "Choose one from the versions listed.",
  ],
  not_concluded: ["This question has no answer yet that stands.", "Conclude it first."],
  not_limited: ["The whole team can already see this question.", "There is nothing more to do."],
  not_narrower: ["The place you marked is not inside the one cited now.", "Mark a part of it."],
  not_surfaced: [
    "The assistant did not raise this question, or a member has already taken it up.",
    "There is nothing more to do.",
  ],
  not_the_asker: ["Only the member who asked this question can do that.", "Ask that member."],
  nothing_to_keep: ["No newer copy is waiting to be looked at here.", "There is nothing more to do."],
  opens_to_team: [
    "This question is held in a hidden project, and taking it up here would show it to the whole team for good.",
    "If that is what you want, open it to the team; if not, leave it in the project.",
  ],
  part_legless: ["One of the new questions would rest on nothing.", "Give it at least one thing, or leave it out."],
  parts_miscounted: ["A question is divided into at least 2 and at most 20.", "Change the number of parts."],
  person_unacknowledged: [
    "This question names a person who holds no public role.",
    "Say that you mean to name them, or ask it without the name.",
  ],
  published_finding: [
    "This question is part of a published case, and what was published is never taken back.",
    "You can still correct it in a new edition.",
  ],
  question_aside: ["This question is set aside.", "Reopen it first."],
  question_divided: [
    "This question was divided into others and stays closed.",
    "Work on those instead. They are listed on its page.",
  ],
  question_moved: ["The question has changed since you read it.", "Read it again as it now stands, then decide."],
  regrouping_unexplained: ["The reasons were grouped before, and you did not say why that should change.", "Say why."],
  requirement_held: ["A question already asks about that requirement.", "Open the one named here."],
  requirement_unknown: ["There is no such rule, or part of one, that you can see.", "Choose it again."],
  rested_on: ["Other questions rest on this one.", "Change those first. They are named here."],
  rests_on_limited: [
    "This rests on another question the whole team can't see.",
    "Open that one to the team first, or leave it out.",
  ],
  state_unchanged: ["The question is already so.", "There is nothing more to do."],
  statement_not_in_force: [
    "This bias statement does not apply here now, or that can't be told.",
    "Adopt it first, or leave it out.",
  ],
  structure_unstated: ["Nobody has said yet how the reasons belong together.", "Group them first; then try others."],
  subject_unknown: [
    "There is nothing by that name that you can see, or it is limited to other projects.",
    "Choose it again.",
  ],
  suggestion_set_aside: [
    "A member set this suggestion aside, and that is final.",
    "The same thing can be suggested again if something new shows it.",
  ],
  target_limited: [
    "What you cite is limited to certain projects, and this question is not.",
    "Decide whether the question should be limited too, or cite it all the same.",
  ],
  target_retired: ["What you cite has been retired, dismissed, divided or deleted.", "Cite what took its place."],
  target_unknown: ["There is nothing like that to cite, that you can see.", "Choose it again."],
  version_concluded_on: ["The question's answer stands on this version.", "Reopen the question first."],
  version_legless: ["This version would rest on nothing.", "Add at least one thing it rests on."],
  version_not_accepted: ["Nobody has accepted this version yet.", "Accept it first, or write your own."],
  version_undecided: ["This version is a suggestion nobody has decided on.", "Accept it or set it aside first."],
  version_unknown: ["There is no such version that you can see.", "Open it to see its versions."],
  version_unmoved: ["The version is already so.", "There is nothing more to do."],
  versions_over: [
    "This question has as many versions as it can hold.",
    "Divide the question, or work with one of those it has.",
  ],
  wait_ended: ["That wait has already ended.", "There is nothing more to do."],
  wait_unknown: ["There is no such wait here.", "Reload the page."],
  lead_unknown: ["There is no such lead that you can see.", "Go back to the list of leads."],
  level_unknown: ["That is not one of the four levels of searching.", "Choose one of those offered."],
  look_ahead: ["That date is still to come.", "Give the day the search was made."],
  present_unnamed: [
    "You said that something was found and did not name it.",
    "Name what you found: a document, a passage or an address.",
  ],
  absent_named: [
    "You said that nothing was found and named something.",
    "Say that it was found, or leave out what you named.",
  ],
  look_unknown: ["There is no record of such a search that you can see.", "Go back to the list of searches."],
  result_unknown: [
    "What you named as found is not there, or not something you can see.",
    "Choose the document or passage again.",
  ],
  state_unknown: ["That is not one of the outcomes a search can have.", "Choose one of those offered."],
  act_ended: ["The last day of this has passed.", "Set a later last day, or none, to go on."],
  act_moved_on: ["This has changed since you read it.", "Read it again as it now stands, then decide."],
  act_standing: [
    "This is already so, or has moved past the point where that can be done.",
    "Open it to see where it stands.",
  ],
  act_unknown: ["There is no such request or watch that you can see.", "Go back to the list."],
  address_closed: [
    "A document at this address was removed from the record, and nobody has asked for the address since.",
    "If your team still needs it, capture the page yourself first.",
  ],
  address_unwatchable: [
    "What this address gives is only the frame of a program, with no text to compare, so it can't be watched.",
    "Watch the page or file that holds the text itself.",
  ],
  day_refused: ["That is not a day in the calendar, or it has passed.", "Choose today or a later day."],
  fetching_stands: ["Fetching is already so.", "There is nothing more to do."],
  fields_refused: ["Some of what you entered needs another look.", "Each field is marked below."],
  no_project: ["This watch belongs to no project.", "How often it is looked at depends on the kind of document alone."],
  no_public_address: [
    "This document was never at a public address.",
    "Only something at a public address can be watched or asked for again.",
  ],
  run_unknown: ["There is no such round of looking.", "Go back to the list."],
  stake_unread: [
    "What members have declared about their own interests can't be read just now.",
    "Try again in a few minutes. If it keeps happening, tell an administrator of your team.",
  ],
  domain_malformed: [
    "That is not the name of a public site.",
    "Enter the name alone, such as example.org, without https or a page.",
  ],
  domain_unclaimed: ["Your team claims no web domain.", "There is nothing more to do."],
  limit_refused: [
    "The limit is not a whole number within the range allowed.",
    "Enter a number within the range shown.",
  ],
  logo_does_not_open: ["This picture does not open.", "Save it again as a picture, or choose another."],
  logo_not_a_kind: ["A logo must be one of the kinds of picture named here.", "Save it as one of those."],
  logo_too_large: ["This picture is too large for a logo.", "Make it smaller."],
  text_refused: ["The text is empty, too long, or has more than one line.", "Shorten it to one line."],
  warning_unshown: [
    "You had not been told that those your team examines will be able to read this.",
    "Read the note, then decide.",
  ],
  case_unknown: ["There is no such published case.", "Check the address, or look for the case in the list."],
  edition_unknown: ["This case has no published edition of that number.", "Look at the editions listed."],
  finding_unknown: ["This edition has no such finding.", "Look at the findings it lists."],
  copy_incomplete: ["Part of the copy is still to be given.", "Give the files named here."],
  copy_misfits: [
    "The copy comes from a Civicsmith whose record does not fit this release.",
    "Install the release named here, or a newer one, and try again.",
  ],
  range_other: [
    "That is not the next piece of the file, or it is not as long as it should be.",
    "Go on from the last piece taken.",
  ],
  restoration_unbegun: ["Nothing is being put back here.", "Begin with the copy's list of contents."],
  restore_unready: [
    "A part of the record can't be put back yet.",
    "Tell an administrator of your team: a part of your team's Civicsmith is not set up, or not working.",
  ],
  step_other: [
    "Putting the copy back has not reached this step, or has passed it.",
    "The page shows which step comes next.",
  ],
  unlisted: ["The copy's list of contents does not name that.", "Give only the files the list names."],
  selection_passes: [
    "A question that is asked again and again can't look within a choice you made for a few minutes.",
    "Name the documents to look in, or search the whole record.",
  ],
  standing_day_refused: ["That is not a day in the calendar, or it has passed.", "Choose a day after today."],
  standing_ended: ["This question has ended.", "Ask it anew if you want it to go on."],
  standing_full: ["You have as many of these questions running as you may.", "Stop one of them first."],
  standing_unknown: ["You have no such question.", "Go back to the list of your questions."],
  standing_words_malformed: [
    "What the assistant should read for is empty or too long.",
    "Say in a sentence what you want to know.",
  ],
  alike_unweighed: [
    "Your team already has steps that do this or something like it.",
    "Look at those named here, and say whether yours is another.",
  ],
  awaited_unknown: ["There is nothing by that name to wait for, that you can see.", "Choose it again."],
  cost_malformed: [
    "The cost is not an amount above zero in a currency.",
    "Enter the amount and the currency, such as 25.00 USD.",
  ],
  cost_unknown: ["This step has no such cost.", "Reload the step."],
  cost_untold: ["There is no such shared cost for you to see.", "Reload the step."],
  last_question: [
    "This is the last question you can see this step on.",
    "Set the step aside instead, or give it to the team first.",
  ],
  look_early: [
    "That search was made before this step was planned.",
    "Record it by itself; it can't count as this step's.",
  ],
  not_served: ["This step does not serve that question.", "Choose one of the questions it serves."],
  outcome_stands: [
    "A member has already said what this step showed for that question.",
    "There is nothing more to do.",
  ],
  product_not_tied: ["This step has no such result that you can see.", "Reload the step."],
  product_unknown: ["There is nothing by that name that you can see.", "Choose it again."],
  questions_over: ["This step serves as many questions as it can.", "Plan another step for the rest."],
  seen_apart: [
    "These questions are not seen by the same people, so one step can't serve them all.",
    "Plan a step for each.",
  ],
  step_closed: ["This step has already ended or been set aside.", "Plan a new one if more has to be done."],
  step_held: ["A step with the same words already serves one of these questions.", "Open the one named here."],
  step_moved: ["This step has changed since you read it.", "Read it again as it now stands, then decide."],
  step_not_started: ["Nobody has started this step.", "Start it first."],
  step_under_way: ["Somebody is already doing this step.", "Its page says who."],
  step_unknown: ["There is no such step that you can see.", "Go back to the question to see its steps."],
  step_wait_unknown: ["This step has no such wait that you can see.", "Reload the step."],
  step_worked_on: [
    "Work has already been done on this step, so its record stays.",
    "End it instead, with what came of it.",
  ],
  still_referred: [
    "Questions still refer to this step for your team.",
    "Take off those references first. They are named here.",
  ],
  subject_refused: [
    "What was looked for can't be recorded, or is something you can't see.",
    "Say again what you looked for.",
  ],
  tie_recorded: ["This was recorded as the step's when it was made, so it stays.", "There is nothing more to do."],
  wait_circle: ["The steps would end up waiting for each other.", "Remove one of the waits named here."],
  waits_over: ["This step has as many waits as it can hold.", "End one of them first."],
  engine_takes_no_key: ["This search engine needs no key.", "There is nothing more to do."],
  engine_unknown: ["There is no such search engine.", "Choose one from the list."],
  engine_unready: [
    "This search engine has not been set up here.",
    "Whoever installed your team's Civicsmith can set it up.",
  ],
  key_not_given: ["No key of yours is waiting to be finished.", "Enter the key again."],
  keyholder_unreachable: [
    "The part that holds keys did not answer.",
    "Try again in a few minutes. If it keeps happening, tell an administrator of your team.",
  ],
  already_accepted: ["This calculation is already accepted.", "There is nothing more to do."],
  binding_roles_refused: [
    "The columns are not matched up in a way the money can be read by.",
    "Say which columns hold the amount, who paid, who was paid, and the kind of money.",
  ],
  binding_unknown: ["There is no such matching of a table's columns that you can see.", "Go back to the table."],
  binding_withdrawn: ["That matching of columns has been withdrawn.", "Match the columns again."],
  calculation_unknown: ["There is no such calculation that you can see.", "Go back to the list."],
  date_malformed: ["That is not a date that can be read.", "Check the date."],
  draw_refused: [
    "The sample is larger than what it is drawn from, or its starting number is empty.",
    "Choose a smaller sample.",
  ],
  evidence_refused: [
    "This calculation does not measure what you named.",
    "Choose one of the duties or occurrences listed.",
  ],
  export_refused: [
    "This calculation can't be taken out as a file: it is too large, is a workbook, or no longer matches what it was made from.",
    "Work it out again first, or open the workbook itself.",
  ],
  focus_refused: ["You have not joined one of the projects named.", "Choose among the projects you have joined."],
  gate_malformed: [
    "The share must lie between 0 and 1, and it must say which checked answers it is measured by.",
    "Check both.",
  ],
  hypotheses_unreadable: [
    "It can't be told yet what your team holds only as a guess, and nothing may be built on a guess.",
    "Tell an administrator of your team: a part of your team's Civicsmith is not set up, or not working.",
  ],
  hypothesis_cited: [
    "This rests on something your team holds only as a guess.",
    "Cite something the record shows instead.",
  ],
  ids_over: ["There are too many things in one request.", "Choose fewer, up to 500."],
  ids_refused: [
    "One of these is not in the record for you to see, or is named twice.",
    "Take it out. Each is named here.",
  ],
  ingest_unknown: ["There is no such table read in that you can see.", "Go back to the list of tables."],
  input_unknown: [
    "Something this is worked out from is not there for you to see.",
    "Choose it again. It is named here.",
  ],
  item_not_drawn: ["This was not part of the sample.", "Judge only what the sample shows."],
  none_judged: ["Nothing in this sample has been judged yet.", "Judge at least one thing."],
  not_a_contributor: [
    "You have not joined this project, or were not given the ability to add to the record.",
    "Ask one of its owners, or an administrator.",
  ],
  own_check_refused: ["You made this workbook, so somebody else has to check it.", "Ask another member."],
  passage_unknown: [
    "There is no such passage in a document you can see.",
    "Open the document and choose the passage again.",
  ],
  passages_unreadable: [
    "No passage can be checked yet, and only one that was checked can be cited.",
    "Tell an administrator of your team: a part of your team's Civicsmith is not set up, or not working.",
  ],
  pattern_unknown: ["There is no such pattern to look for.", "Choose one from the list."],
  population_missing: ["It isn't said out of how many this is counted.", "Say what the whole is."],
  port_refused: ["Part of what this needs could not be read.", "Look at the table or document it is made from."],
  range_refused: [
    "These cells hold formulas, overlap others already used, or do not form a rectangle.",
    "Choose the cells again.",
  ],
  ranking_refused: [
    "A list in order must say what it counts, over what and for which period, and people are never put in order by a combined score.",
    "State those, or count one thing at a time.",
  ],
  recipe_refused: ["The calculation can't be worked out as it is written.", "Look at the step named here."],
  recompute_differs: [
    "Worked out again, this comes to another result than the one shown.",
    "Look at what changed underneath, then work it out anew.",
  ],
  schema_refused: ["The columns named do not match the cells.", "Check the heading row and the kind of each column."],
  suggestions_off: [
    "You have not switched on the assistant's suggestions.",
    "You can switch them on in your settings.",
  ],
  table_over: ["This table is too large to read in.", "Use a smaller part of it."],
  testimony_refused: ["What a visitor saw has to be written by that visitor.", "Ask the visitor to write it."],
  threshold_refused: [
    "The limit compared against rests on a rule that isn't held here, or wasn't in force then.",
    "Name the rule in force for that period.",
  ],
  vocabulary_unknown: ["That is not one of the choices offered.", "Choose from the list."],
  workbook_over: ["This workbook is too large.", "Use a smaller one."],
  workbook_unknown: ["There is no workbook for this calculation that you can see.", "Go back to the calculation."],
  clause_held: ["This contract already has a clause of that number.", "Open it."],
  clause_not_in_text: ["That passage is not in the text of this contract.", "Mark it in the contract's own text."],
  clause_unknown: ["This contract has no such clause.", "Open the contract to see its clauses."],
  instrument_held: [
    "Another contract already has that number.",
    "Open the one named here; it may be the same contract.",
  ],
  instrument_key_unresolved: [
    "This contract can't be told apart from others by what is cited.",
    "Give its number and the office that signed it.",
  ],
  money_unread: [
    "The money in the record can't be read just now.",
    "Tell an administrator of your team: a part of your team's Civicsmith is not set up, or not working.",
  ],
  not_a_contract: ["That is not a contract in your team's record.", "Choose a contract, or enter it first."],
  not_a_debt_instrument: ["This contract is not a loan or a bond.", "Choose one that is."],
  passage_outside_document: [
    "The passage lies outside its document.",
    "Mark it again in the document as it is now shown.",
  ],
  period_inverted: ["The period ends before it begins.", "Check both dates."],
  record_absent: ["Nothing has been entered about this contract yet.", "Enter what the contract says first."],
  record_held: ["This contract has already been entered.", "Open it and add to it."],
  subcontract_absent: ["These two contracts are not joined.", "There is nothing more to do."],
  subcontract_held: ["These two contracts are already joined.", "There is nothing more to do."],
  subcontract_self: ["A contract can't be its own subcontract.", "Choose another contract."],
  version_stale: [
    "A newer version has been written since you read this.",
    "Read it again as it now stands, then decide.",
  ],
  alias_absent: ["It has no other name like that.", "Open its page to see its names."],
  alias_held: ["It already has that other name.", "There is nothing more to do."],
  phone_in_text: [
    "This holds what looks like a telephone number, and your team's record never keeps a person's.",
    "Take it out.",
  ],
  street_address_in_text: [
    "This holds what looks like a street address, and your team's record never keeps a person's.",
    "Take it out.",
  ],
  entity_unknown: [
    "There is no such person, body or thing in your team's record, or it is of another kind than is needed here.",
    "Choose it from the list, or enter it first.",
  ],
  identifier_absent: ["It has no such number or identifier.", "Open its page to see those it has."],
  identifier_held: [
    "Something else already has that identifier for the same time.",
    "Open the one named here; the two may be the same.",
  ],
  identifier_unrecognized: ["That is not how this kind of identifier is written.", "Check it against the document."],
  passage_outside: ["The passage lies outside its document.", "Mark it again in the document as it is now shown."],
  references_over: ["There are too many in one request.", "Choose fewer, up to 500."],
  relation_kind_unknown: ["That is not one of the kinds of relation.", "Choose one from the list."],
  relation_self: ["Both ends are the same.", "Choose two different things."],
  relation_unknown: ["There is no such relation that still stands.", "Reload the page."],
  resolution_unknown: ["Nobody has said that these words mean that person or thing.", "Reload the page."],
  space_unknown: ["The places your team works in name no such kind of identifier.", "Choose one from the list."],
  forum_not_an_organisation: [
    "A decision is made by a court, a board or an office, and that is none of them.",
    "Choose the court or board.",
  ],
  kind_not_judgments: ["That is not one of the kinds of decision.", "Choose one from the list."],
  not_a_judgment: ["That is not a decision of a court or an agency.", "Choose the decision itself."],
  not_a_proceeding: [
    "That is not a proceeding, such as a case before a court or a board.",
    "Name the proceeding itself.",
  ],
  portion_required: ["This has to name a part of the rule, not all of it.", "Choose the part the decision is about."],
  proceeding_absent: ["Nothing has been entered about this proceeding yet.", "Enter it first."],
  proceeding_held: ["This proceeding has already been entered.", "Correct what is there."],
  proceeding_kind_unknown: [
    "The places your team works in name no such kind of proceeding, or they disagree on it.",
    "Choose one from the list.",
  ],
  treatment_path_refused: [
    "The part of the earlier decision is needed when it was changed, and only then.",
    "Name the part, or leave it out.",
  ],
  treatment_unknown: [
    "That is not one of the things a later decision can do to an earlier one.",
    "Choose one from the list.",
  ],
  kind_not_law: ["That is not one of the kinds of law.", "Choose one from the list."],
  not_a_law: ["That is not a law.", "Choose a law."],
  role_not_laws: ["A law can't have that part here.", "Choose one from the list."],
  attestation_refused: [
    "You typed this figure, already vouched for it, or it was not typed at all.",
    "Ask another member to compare it with its document.",
  ],
  balance_class_refused: [
    "That class of balance does not fit this figure or this fund.",
    "Choose one from the list for this fund.",
  ],
  binding_refused: [
    "Nobody has matched up this table's columns, or this row does not say who paid or was paid.",
    "Match the columns first, or enter the figure by hand.",
  ],
  bindings_unreadable: [
    "How tables' columns were matched can't be read just now.",
    "Tell an administrator of your team: a part of your team's Civicsmith is not set up, or not working.",
  ],
  concerns_obligation: [
    "A figure is linked to a duty from the duty's side.",
    "Open the duty and cite the figure there.",
  ],
  detector_unknown: ["There is no such check on money, or no such version of it.", "Choose one from the list."],
  fact_unknown: ["There is no such figure that you can see.", "Choose it again."],
  fact_withdrawn: ["This has already been withdrawn.", "There is nothing more to do."],
  facts_over: ["There are too many figures in one request.", "Choose fewer, up to 500."],
  figure_malformed: [
    "That figure can't be read, or has no currency.",
    "Enter the amount as the document gives it, with its currency.",
  ],
  fund_type_absent: ["Nobody has said what kind of fund this is.", "Say so on the fund's page."],
  inquiry_unseen: ["There is no such question that you can see.", "Choose one from your questions."],
  line_unknown: ["There is no such line about money that you can see.", "Choose it again."],
  lines_unreadable: [
    "Positions and ties can't be read just now.",
    "Tell an administrator of your team: a part of your team's Civicsmith is not set up, or not working.",
  ],
  parameter_unknown: ["This check has no such setting.", "Choose from its settings."],
  population_refused: [
    "This can't be counted over a person, or over that kind of money.",
    "Choose what to count over from the list.",
  ],
  positions_unreadable: [
    "Who has joined which project can't be read just now.",
    "Tell an administrator of your team: a part of your team's Civicsmith is not set up, or not working.",
  ],
  recipe_malformed: ["The condition can't be worked out as it is written.", "Look at the part named here."],
  rows_over: ["There are too many rows in one request.", "Choose fewer, up to 500."],
  source_not_one: [
    "A figure has exactly one source, and here there is none or more than one.",
    "Choose the one it comes from.",
  ],
  stage_mismatch: [
    "That stage does not fit this kind of money.",
    "A stage is given for money already committed, spent or collected, and only then.",
  ],
  adopting_act_refused: [
    "What is named as adopting this is neither a rule your team holds nor a dated event that took place.",
    "Name the vote, the ordinance or the order.",
  ],
  detail_not_taken: ["Nothing more can be said about a fact of this kind.", "Leave the detail out."],
  detail_refused: ["What is said about this fact is incomplete.", "Fill in what is named here."],
  effective_missing: [
    "It isn't said when this took effect.",
    "Give the day, or the event that brought it into effect.",
  ],
  force_held: ["It is already settled how binding this is.", "Withdraw that first."],
  force_unknown: ["That is not one of the ways a rule can bind.", "Choose one from the list."],
  held_malformed: [
    "It isn't clear whether your team holds this rule's text, only a citation, or found none.",
    "Choose one, and mark the text if it is held.",
  ],
  norm_unknown: ["There is no such rule that you can see.", "Choose it again."],
  not_an_imposer: [
    "That rule can't impose this, or its text is not held.",
    "Choose a law, an order or a contract whose text your team holds.",
  ],
  portion_held: ["This rule already has a part of that name.", "Open it."],
  portion_not_in_text: ["That passage is not in the text of this rule.", "Mark it in the rule's own text."],
  portion_unknown: ["This rule has no such part.", "Open the rule to see its parts."],
  proposal_adopted: ["This proposal has already been taken up.", "There is nothing more to do."],
  proposal_set_aside: [
    "A member set this proposal aside, and that is final.",
    "Enter it yourself if you now think it is right.",
  ],
  relation_ends_refused: [
    "These two kinds of rule can't be related in that way.",
    "Choose another kind of relation. The end that does not fit is named.",
  ],
  relation_kind_unregistered: ["That is not one of the ways rules can be related.", "Choose one from the list."],
  relation_uncited: [
    "The passage cited is not in the text of the rule this relation starts from.",
    "Cite the words in that rule.",
  ],
  restriction_refused: [
    "This can't be limited to certain projects as asked.",
    "Rules of this kind are always the team's; if a passage you cite is limited, limit this to the same projects.",
  ],
  supersession_refused: [
    "That can't be recorded as replacing the other.",
    "Check that both exist, and that the older one has not been replaced already.",
  ],
  text_not_held: ["Your team holds only a citation of this rule, not its text.", "Capture the text first."],
  text_unnamed: [
    "This rule has no text yet, so nothing can be measured by it.",
    "Name the document that holds its text.",
  ],
  through_past_retrieval: [
    "That day is later than the last time its source was captured.",
    "Capture the source again, or choose an earlier day.",
  ],
  amount_held: [
    "This holds an amount of money, and money is entered as a figure of its own.",
    "Enter the figure from its document, and cite it here.",
  ],
  commitment_refused: ["Only a clause of a contract can be a promise to keep to another rule.", "Name the clause."],
  enforcer_missing: [
    "This is owed by somebody outside government, and nobody is named who can enforce it.",
    "Name who can.",
  ],
  exception_unknown: ["This duty has no such exception now.", "Open the duty to see its exceptions."],
  matters_over: ["There are too many matters in one request.", "Choose fewer, up to 200."],
  not_a_pay_obligation: ["This is not a duty to pay, so no payments are matched to it.", "Choose a duty to pay."],
  not_a_power: ["This is not a power, something an office may choose to do.", "Choose a power."],
  not_a_use: ["This event is not a use of a power.", "Choose a decision, a waiver or an assessment."],
  not_an_office: ["That is not an office.", "Choose the office itself."],
  not_set_against: ["This duty sets no limit that payments could be compared with.", "Choose one that does."],
  obligation_unknown: ["There is no such duty that you can see.", "Go back to the list."],
  obligation_withdrawn: ["This duty has been withdrawn.", "Enter it anew if it was withdrawn by mistake."],
  obligor_refused: [
    "This duty can't be owed by the one named.",
    "Duties are owed by an office or a body. A person is named only where a law or an order names them.",
  ],
  occurrence_unknown: ["This duty does not fall due then.", "Open the duty to see when it does."],
  occurrence_unread: [
    "It can't be told whether this duty falls due then, because not everything that starts it could be read.",
    "Try again in a few minutes. If it keeps happening, tell an administrator of your team.",
  ],
  proceedings_unreadable: [
    "Proceedings can't be read just now.",
    "Tell an administrator of your team: a part of your team's Civicsmith is not set up, or not working.",
  ],
  recurrence_malformed: ["It can't be worked out how often this repeats.", "Say again how often, from which day."],
  status_unknown: ["That is not one of the statuses used there.", "Choose one from the list."],
  amount_refused: [
    "This holds an amount of money, and money is entered as a figure of its own.",
    "Enter the figure from its document.",
  ],
  basis_refused: ["What this rests on is missing or doesn't fit.", "Cite the passage that shows it."],
  claim_ends_refused: [
    "Two different people have to be named, and here they are one, or one is no person.",
    "Choose two people.",
  ],
  claim_unknown: [
    "There is no such statement that two records are one person, or it was withdrawn.",
    "Reload the page.",
  ],
  condition_refused: ["This looks further along people's ties than Civicsmith goes.", "Ask about two steps at most."],
  entity_refused: [
    "Something named here is not in your team's record, or is of another kind than belongs there.",
    "Choose it again. It is named here.",
  ],
  grade_above_basis: [
    "That grade is stronger than what you cite can carry.",
    "Choose the grade shown here, or cite something stronger.",
  ],
  line_self: ["Both ends are the same.", "Choose two different ones."],
  line_withdrawn: ["This has already been withdrawn.", "There is nothing more to do."],
  not_own_tie: [
    "This is not a tie you declared yourself.",
    "Only the member who declared a tie can tell a project about it.",
  ],
  project_not_concerned: [
    "This project has nothing to do with the one you have a tie to.",
    "There is nothing more to do.",
  ],
  project_published: [
    "This project has published, so your tie is told in the case itself.",
    "Talk to the project's owners.",
  ],
  sources_unreadable: [
    "Sources can't be read just now.",
    "Tell an administrator of your team: a part of your team's Civicsmith is not set up, or not working.",
  ],
  tie_disclosed: ["You already told this project about that tie.", "There is nothing more to do."],
  validity_malformed: [
    "The time this held for can't be read: it ends before it begins, or one end is given twice.",
    "Check both ends.",
  ],
  not_a_policy: ["That is neither a policy nor a commitment.", "Choose one from the list."],
  same_policy: [
    "These are two parts of one policy, so neither overrides the other here.",
    "Choose a part of another policy.",
  ],
  not_a_standard: ["That is not a standard.", "Choose one from the list."],
  bound_malformed: ["That number is out of range.", "Choose a number within the range shown."],
  connection_self: ["Both ends are the same.", "Choose two different things."],
  connection_unknown: ["There is no such connection that you can see.", "Reload the page."],
  end_not_in_space: ["That value is not how this kind of identifier is written.", "Check it against the document."],
  end_unknown: ["One end is not a document or an entry that you can see.", "Choose it again."],
  mention_unknown: [
    "These words are not known to mean that one in this document.",
    "Open the document and choose the words again.",
  ],
  not_the_placer: ["Only the member who placed this here, or an administrator, can take it off.", "Ask that member."],
  placement_absent: ["This is not in the theme.", "There is nothing more to do."],
  rule_version_stale: [
    "This rule for finding connections has changed since you read it.",
    "Read it again as it now stands, then decide.",
  ],
  text_unread: [
    "The document has not been read yet, so it can't be told whether it holds this.",
    "Wait until it has been read, then try again.",
  ],
  texts_unreadable: [
    "The documents' text can't be read just now.",
    "Tell an administrator of your team: a part of your team's Civicsmith is not set up, or not working.",
  ],
  theme_unknown: ["There is no such theme.", "Choose one from the list."],
  value_not_captured: ["The document does not hold that value as you wrote it.", "Copy it from the document."],
  verdict_unknown: ["You can only confirm this or reject it.", "Choose one of the two."],
  act_aliased: ["That act already names a different event.", "Open the event it names."],
  basis_missing: ["It isn't said what this correction rests on.", "Say what shows it, and cite it."],
  body_not_followed: ["Your team does not follow this body for that time.", "Follow the body first."],
  document_not_requested: [
    "No member has cited or asked for this document, so no dates are taken from it.",
    "Cite it first.",
  ],
  event_unknown: ["There is no such event that you can see.", "Choose it again."],
  fact_value_refused: ["That is not a value this fact can have.", "Check how it is written."],
  follows_unreadable: [
    "Which bodies your team follows can't be read just now.",
    "Tell an administrator of your team: a part of your team's Civicsmith is not set up, or not working.",
  ],
  order_settled: ["The dates already say which of the two came first.", "There is nothing more to do."],
  progression_unknown: ["There is no such course of stages, or no such version of it.", "Choose one from the list."],
  recurrence_unknown: ["There is no such repeating date that still stands.", "Reload the page."],
  rule_unknown: ["The places your team works in have no such rule for counting days.", "Choose one from the list."],
  split_empty: [
    "One of the two events would be left with nothing that shows it.",
    "Leave at least one source with each.",
  ],
  stage_full: ["This stage already holds as many as it can.", "Choose another stage, or correct what is there."],
  stage_unknown: ["There is no such stage.", "Choose one from the list."],
  stages_malformed: [
    "The stages do not fit together: two have one name, or one comes before itself.",
    "Look at the stages named here.",
  ],
  venue_unknown: ["The places your team works in name no such kind of action.", "Choose one from the list."],
  version_not_current: [
    "A newer version has been written since you read this.",
    "Read it again as it now stands, then decide.",
  ],
  when_stale: [
    "When this happened could not be worked out again.",
    "Try again in a few minutes. If it keeps happening, tell an administrator of your team.",
  ],
  chain_broken: ["The steps do not connect: two neighbors share nothing.", "Look at the step named here."],
  chain_malformed: ["The chain has no steps, or too many.", "Choose a shorter chain."],
  depth_over: ["This asks for more steps than Civicsmith follows.", "Ask for fewer steps."],
  kind_unregistered: ["That is not one of the kinds offered.", "Choose one from the list."],
  over_limit_pdf: [
    "This PDF is larger than your team's Civicsmith takes.",
    "Bring in a smaller file, or only the part you need.",
  ],
  over_limit_text: [
    "This text file is larger than your team's Civicsmith takes.",
    "Bring in a smaller file, or only the part you need.",
  ],
  over_limit_sheet: [
    "This spreadsheet is larger than your team's Civicsmith takes.",
    "Bring in a smaller file, or only the part you need.",
  ],
  over_limit_image: [
    "This picture is larger than your team's Civicsmith takes.",
    "Bring in a smaller file, or only the part you need.",
  ],
  over_limit_archive: [
    "This archive is larger than your team's Civicsmith takes.",
    "Open it and bring in the files you need.",
  ],
  over_limit_other: [
    "This file is larger than your team's Civicsmith takes.",
    "Bring in a smaller file, or only the part you need.",
  ],
  credential_missing_api_key: ["The tool's API key is missing.", "Copy it from the tool's own page and enter it."],
  credential_missing_api_secret: [
    "The tool's API secret is missing.",
    "Copy it from the tool's own page and enter it.",
  ],
  credential_missing_api_token: ["The tool's API token is missing.", "Copy it from the tool's own page and enter it."],
  credential_missing_client_id: ["The tool's client ID is missing.", "Copy it from the tool's own page and enter it."],
  credential_missing_client_secret: [
    "The tool's client secret is missing.",
    "Copy it from the tool's own page and enter it.",
  ],
  credential_missing_hec_token: [
    "The token for the tool's event collector is missing.",
    "Copy it from the tool's own page and enter it.",
  ],
  credential_missing_service_account_key: [
    "The key of the tool's service account is missing.",
    "Copy it from the tool's own page and enter it.",
  ],
  credential_missing_token: ["The tool's token is missing.", "Copy it from the tool's own page and enter it."],
  handling_missing_recipient: [
    "It isn't said who receives the files.",
    "Ask the tool's provider, and enter what it says.",
  ],
  handling_missing_region: [
    "It isn't said in which region the files are kept.",
    "Ask the tool's provider, and enter what it says.",
  ],
  handling_missing_sharing: [
    "It isn't said whether the tool shares files with others.",
    "Ask the tool's provider, and enter what it says.",
  ],
  handling_missing_file_retention: [
    "It isn't said how long the tool keeps files.",
    "Ask the tool's provider, and enter what it says.",
  ],
  handling_missing_result_retention: [
    "It isn't said how long the tool keeps results.",
    "Ask the tool's provider, and enter what it says.",
  ],
  handling_missing_own_servers: [
    "It isn't said whether the tool runs on your team's own servers.",
    "Ask the tool's provider, and enter what it says.",
  ],
  door_malformed: [
    "This request could not be read.",
    "This is a fault of the page, not of what you did. Reload it, and tell an administrator of your team if it happens again.",
  ],
  op_unknown: [
    "This release of Civicsmith has no such act.",
    "This is a fault of the page, not of what you did. Reload it, and tell an administrator of your team if it happens again.",
  ],
  admission_unready: ["Your team's Civicsmith is still starting.", "Try again in a minute."],
  op_unprovided: [
    "This act is not ready in your team's Civicsmith.",
    "Tell an administrator of your team: a part of your team's Civicsmith is not set up, or not working.",
  ],
  assistant_fenced: ["The assistant can suggest this and never do it.", "A member decides."],
  session_required: ["This is done only by a member who has signed in.", "Sign in, then try again."],
  class_refused: ["This can't be done from here.", "A member of the team does it, signed in."],
  assistant_gate_unready: [
    "The assistant is not ready in your team's Civicsmith.",
    "You can do everything yourself meanwhile.",
  ],
  assistant_gate_refused: [
    "The assistant was not allowed to do this.",
    "Do it yourself, or look at what the assistant may do in this project.",
  ],
  dry_run_absent: ["What this would do can't be shown beforehand.", "Read what the act does, then decide."],
  setting_missing_project: ["The tool's project is missing.", "Copy it from the tool's own page and enter it."],
  setting_malformed_project: [
    "The tool's project is not in a form the tool can take.",
    "Check it on the tool's own page.",
  ],
  setting_missing_index: ["The tool's index is missing.", "Copy it from the tool's own page and enter it."],
  setting_malformed_index: ["The tool's index is not in a form the tool can take.", "Check it on the tool's own page."],
  setting_missing_container: ["The tool's container is missing.", "Copy it from the tool's own page and enter it."],
  setting_malformed_container: [
    "The tool's container is not in a form the tool can take.",
    "Check it on the tool's own page.",
  ],
  setting_missing_host: ["The tool's address is missing.", "Copy it from the tool's own page and enter it."],
  setting_malformed_host: [
    "The tool's address is not in a form the tool can take.",
    "Check it on the tool's own page.",
  ],
  setting_missing_region: ["The tool's region is missing.", "Copy it from the tool's own page and enter it."],
  setting_malformed_region: [
    "The tool's region is not in a form the tool can take.",
    "Check it on the tool's own page.",
  ],
  setting_missing_engines: [
    "The tool's list of scanners is missing.",
    "Copy it from the tool's own page and enter it.",
  ],
  setting_malformed_engines: [
    "The tool's list of scanners is not in a form the tool can take.",
    "Check it on the tool's own page.",
  ],
  setting_missing_handling: [
    "The tool's statement of how it handles files is missing.",
    "Copy it from the tool's own page and enter it.",
  ],
  setting_malformed_handling: [
    "The tool's statement of how it handles files is not in a form the tool can take.",
    "Check it on the tool's own page.",
  ],
  setting_missing_service: ["The tool's service is missing.", "Copy it from the tool's own page and enter it."],
  setting_malformed_service: [
    "The tool's service is not in a form the tool can take.",
    "Check it on the tool's own page.",
  ],
  setting_missing_tls: [
    "The tool's choice of a secure connection is missing.",
    "Copy it from the tool's own page and enter it.",
  ],
  setting_malformed_tls: [
    "The tool's choice of a secure connection is not in a form the tool can take.",
    "Check it on the tool's own page.",
  ],
  setting_missing_tenant_id: ["The tool's tenant ID is missing.", "Copy it from the tool's own page and enter it."],
  setting_malformed_tenant_id: [
    "The tool's tenant ID is not in a form the tool can take.",
    "Check it on the tool's own page.",
  ],
  setting_missing_storage_account: [
    "The tool's storage account is missing.",
    "Copy it from the tool's own page and enter it.",
  ],
  setting_malformed_storage_account: [
    "The tool's storage account is not in a form the tool can take.",
    "Check it on the tool's own page.",
  ],
  setting_missing_environment_id: [
    "The tool's environment ID is missing.",
    "Copy it from the tool's own page and enter it.",
  ],
  setting_malformed_environment_id: [
    "The tool's environment ID is not in a form the tool can take.",
    "Check it on the tool's own page.",
  ],
  setting_missing_account_id: ["The tool's account ID is missing.", "Copy it from the tool's own page and enter it."],
  setting_malformed_account_id: [
    "The tool's account ID is not in a form the tool can take.",
    "Check it on the tool's own page.",
  ],
  setting_missing_endpoint: [
    "The tool's endpoint address is missing.",
    "Copy it from the tool's own page and enter it.",
  ],
  setting_malformed_endpoint: [
    "The tool's endpoint address is not in a form the tool can take.",
    "Check it on the tool's own page.",
  ],
  setting_missing_dcr_id: [
    "The tool's data collection rule ID is missing.",
    "Copy it from the tool's own page and enter it.",
  ],
  setting_malformed_dcr_id: [
    "The tool's data collection rule ID is not in a form the tool can take.",
    "Check it on the tool's own page.",
  ],
  setting_missing_stream: ["The tool's stream name is missing.", "Copy it from the tool's own page and enter it."],
  setting_malformed_stream: [
    "The tool's stream name is not in a form the tool can take.",
    "Check it on the tool's own page.",
  ],
  setting_missing_location: ["The tool's location is missing.", "Copy it from the tool's own page and enter it."],
  setting_malformed_location: [
    "The tool's location is not in a form the tool can take.",
    "Check it on the tool's own page.",
  ],
  setting_missing_instance: ["The tool's instance is missing.", "Copy it from the tool's own page and enter it."],
  setting_malformed_instance: [
    "The tool's instance is not in a form the tool can take.",
    "Check it on the tool's own page.",
  ],
  setting_missing_log_type: ["The tool's log type is missing.", "Copy it from the tool's own page and enter it."],
  setting_malformed_log_type: [
    "The tool's log type is not in a form the tool can take.",
    "Check it on the tool's own page.",
  ],
  setting_missing_path: ["The tool's path is missing.", "Copy it from the tool's own page and enter it."],
  setting_malformed_path: ["The tool's path is not in a form the tool can take.", "Check it on the tool's own page."],
  register_unknown: ["There is no such register on the list.", "Choose one from the list, or name it first."],
  register_listed: ["There is a register at that address on the list already.", "Open that one."],
  register_known: [
    "This register is listed for the places your team works in, and no member changes what is said of it.",
    "Tell an administrator what is wrong with it.",
  ],
  register_in_use: [
    "Your team holds rows of this register, so its files, its key and what its columns hold stay as they are.",
    "Name it anew as another register.",
  ],
  statement_malformed: [
    "Something said of this register is empty, too long, said twice, or does not fit the rest.",
    "Check its files, its columns and its key.",
  ],
  column_is_contact: [
    "This column reads as telephone numbers, or as street addresses while it is said to hold something else.",
    "Leave telephone numbers out, and say of the other that it holds street addresses.",
  ],
  source_unread: [
    "The site did not answer, or what it gave holds no rows.",
    "Try again in a few minutes, or capture the file yourself and use that document.",
  ],
  no_longer_listed: [
    "This register is no longer listed for the places your team works in, so it is not read again.",
    "Search the rows your team holds; they stay.",
  ],
  officers_wait: [
    "Registers of company officers can't be brought in yet.",
    "Look the company up at the register's own site.",
  ],
  assisted_waits: [
    "The assistant can't work with registers yet.",
    "Do it yourself: everything here can be done without it.",
  ],
  columns_unsaid: [
    "Nobody has said yet how this register's file is written, or what its columns hold; or a column that tells its rows apart is left out.",
    "Look at the register's file, say what each column holds, and keep those that tell the rows apart.",
  ],
  filter_malformed: [
    "Something in what you ask for is empty, too long, or not an amount, a day or a number.",
    "Check each part of what you ask for.",
  ],
  filter_unanswerable: [
    "This register has no column that could answer part of what you ask for.",
    "Leave that part out, or choose another register.",
  ],
  not_that_register: [
    "This document is not a file of that register: its headings are others, or it holds no rows.",
    "Choose the document again, or the register it belongs to.",
  ],
  plan_counting: ["The rows are still being counted.", "Wait for the count, or stop it."],
  plan_stale: ["What is said of the register has changed since you planned this.", "Plan it again."],
  nothing_under_way: ["It is not being read just now.", "There is nothing more to do."],
  unwatchable: ["This can't be watched.", "Open it to see why. You can have it read again yourself."],
  row_unknown: ["There is no such row.", "Search the register again."],
  row_removed: ["This row was removed for good.", "There is nothing more to do."],
  row_held: ["The file this row stands in is being held back.", "Open the file's document to see why."],
  name_alone: [
    "This number belongs to no kind that tells one person or organization from another, and a name alone never does.",
    "Look for a row that has a number of theirs.",
  ],
  not_an_identifier: [
    "That column holds no number of the register's own, or stands empty in this row.",
    "Choose a column that holds a number.",
  ],
  no_answer_for_one: [
    "This register can't be asked for one number of that kind.",
    "Bring in the rows with that number for your project instead. They are then watched.",
  ],
  service_unknown: ["There is no such alert service.", "Choose one from the list."],
  secret_malformed: ["The key is empty, too long, or holds something no key has.", "Copy the key again, whole."],
  key_refused: ["The service refused this key.", "Copy the key again from your team's account there."],
  keys_unready: [
    "Nothing can be kept sealed here yet, so the key can't be kept.",
    "Tell an administrator of your team: a part of your team's Civicsmith is not set up, or not working.",
  ],
  alerts_full: [
    "Your team has asked for as many alerts as the service gives free of charge.",
    "Stop one that is no longer needed.",
  ],
  credential_malformed: [
    "You are not signed in, or the link you used is incomplete.",
    "Sign in, or check that you have the whole link.",
  ],
  credential_unknown: ["You are not signed in any more.", "Sign in again."],
  credential_expired: ["You have been signed out, because some time has passed.", "Sign in again."],
  credential_revoked: ["You have been signed out.", "Sign in again."],
  sight_member_absent: ["You are not a member of this team.", "Ask one of its members to invite you."],
  sight_member_inactive: ["You are no longer active on this team.", "Ask an administrator."],
  keep_away_unready: [
    "What is kept away from AI can't be read yet, so the assistant is not used.",
    "Tell an administrator of your team: a part of your team's Civicsmith is not set up, or not working.",
  ],
  keep_away_unreadable: [
    "What is kept away from AI can't be read just now, so the assistant is not used.",
    "Try again in a few minutes. If it keeps happening, tell an administrator of your team.",
  ],
  team_kept_away: [
    "Your team keeps its material away from AI, so no assistant is used here.",
    "You can do everything yourself. An administrator can change this.",
  ],
  warnings_unconfirmed: [
    "This file is risky to open, and you have not confirmed every warning.",
    "Read the warnings, and confirm each; or use the safe view.",
  ],
  scan_pending: ["The file is being checked once more before it opens.", "Try again in a moment."],
  not_made: ["There is no such view or copy.", "Ask for one first."],
  words_too_long: ["The search is too long.", "Use fewer words."],
  search_no_credit: [
    "What pays for this search engine is used up.",
    "Choose another search engine, or ask an administrator.",
  ],
  search_refused: ["The search engine refused the search.", "Try other words, or another search engine."],
  search_unreached: [
    "The search engine did not answer.",
    "Try again in a few minutes. If it keeps happening, tell an administrator of your team.",
  ],
  nothing_published: ["This project has published no case.", "Come back once it has."],
  address_unknown: ["There is nothing at this address.", "Check the address, or begin at the team's page."],
  program_unavailable: [
    "The checking program can't be read from here just now. That says nothing about the case.",
    "Try again later, or use a copy of the program you already have.",
  ],
  logo_unset: ["The team has no logo.", "There is nothing more to do."],
  keys_not_copied: ["The team's keys can't be shown here yet.", "Try again later."],
  origin_unknown: [
    "The address of this Civicsmith is not known yet.",
    "Tell an administrator of your team: a part of your team's Civicsmith is not set up, or not working.",
  ],
  already_deleted: ["This was deleted already.", "There is nothing more to do."],
  already_withdrawn: ["Every edition named was withdrawn already.", "There is nothing more to do."],
  copy_would_wait: [
    "The copy of this order is too large to be published at once, and an order can't wait.",
    "Enter the order without its copy, and say why the copy is not shown.",
  ],
  deletion_moved: ["What you were told about this deletion has changed since.", "Read it again, then decide."],
  document_barred: [
    "This document can't be published: it is held back, limited to projects, or came from somebody who has not agreed to be shown.",
    "Open the document to see which. A court order can be entered without its copy.",
  ],
  document_missing: [
    "This has to rest on a document, and none is given.",
    "Choose the document, or bring it in first.",
  ],
  entry_differs: [
    "What you signed is not what would be published now. Something it rests on has changed, or the text was altered.",
    "Prepare it again and sign it.",
  ],
  entry_final: [
    "This entry can't be taken back. A withdrawal, a deletion and a court order stand, and so does an entry that gives or ends the right to have responses listed, or that takes another back.",
    "Add a later entry that says what has changed.",
  ],
  entry_misdated: [
    "The day of this entry can't be right. It lies too far ahead, or before something the entry is about.",
    "Check the days in it, then prepare it again.",
  ],
  entry_stale: ["Another entry or edition was published since you prepared this.", "Prepare it again and sign it."],
  entry_too_long: [
    "This is longer than an entry of the docket may be, and nothing is ever cut.",
    "Shorten what you wrote. An order that names many parts can be divided between several entries.",
  ],
  file_being_destroyed: [
    "A file this would publish is being destroyed just now, because what carried it was deleted.",
    "Try again in a few minutes.",
  ],
  file_not_carried: ["The document's copy did not reach the published record.", "Prepare it again and sign it."],
  filing_barred: ["This can't be listed as things stand.", "Open it to see what keeps it back."],
  filing_moved: ["Somebody changed this since you read it.", "Read it again as it now stands, then decide."],
  filing_settled: [
    "This was listed, declined, taken back or kept to your team's record, so it can't be changed in this way.",
    "Open it to see how it stands. One kept to the record has to be chosen for the public docket first.",
  ],
  filing_unknown: ["Nothing filed that you can see has that reference.", "Go back to the list of what was filed."],
  key_not_accepted: [
    "Your signing key is not accepted for this now.",
    "Look at your keys to see how it stands. An administrator approves a new one.",
  ],
  kind_fixed: [
    "This was filed on another case or as something else, and that can't be changed.",
    "Take it back, then file it again as what it is.",
  ],
  material_under_order: [
    "This would show a document that a court order withholds.",
    "Leave the document out. It can be shown again only after a later order.",
  ],
  must_be_listed: [
    "A response or a statement from the subject of a case, and a court order, have to be listed in public.",
    "Choose the public docket for it.",
  ],
  no_claim_made: [
    "Whoever sent this did not say that the case is about them, or that they were given the same right.",
    "Discard it in the inbox if it is not wanted.",
  ],
  no_standing: [
    "Nobody of that name had the right to have responses listed here on the day this came.",
    "Check the name and the day, or file it as from somebody else.",
  ],
  not_named_in_case: [
    "The edition names nobody in those words.",
    "Choose one of the names it uses, or file it as from somebody else.",
  ],
  not_the_filer: [
    "Only the member who filed this, or an owner of the case's project, can take it back.",
    "Ask one of them.",
  ],
  nothing_carried: [
    "The entry carries no copy to delete, or one of the files given is not in what would be deleted.",
    "Look again at what the entry or the edition carries.",
  ],
  nothing_owed: [
    "The docket has nothing left of this to list. It may have been listed since.",
    "Reload the page to see what is still to be done.",
  ],
  nothing_replaced: [
    "What this is said to replace was not listed as received without its text, or came from somebody else.",
    "Choose the earlier response it was sent in place of, or say that there is none.",
  ],
  order_not_fitting: [
    "That entry is no court order that stands and requires this to be deleted. An order that only seals, covers or removes something from view is no ground to delete it.",
    "Choose the order that requires it, or enter that order first.",
  ],
  order_unmatched: [
    "The order names a part that this case, this edition or its docket does not have, or that an earlier order does not withhold.",
    "Check each part it names.",
  ],
  owner_decides: [
    "Only an owner of the case's project can do this, because the docket would no longer list a response it has to list.",
    "Ask one of the project's owners.",
  ],
  placing_goes_on: [
    "Another entry of this docket is still being published.",
    "Wait until it is on the docket, then try again.",
  ],
  quote_differs: [
    "What this quotes is not what the newer edition says has changed.",
    "Prepare it again; the words are taken from the edition.",
  ],
  receipt_not_fitting: [
    "Nobody has said that this names a private person, or gives a home address or a phone number that is not to be public, so it is listed with its text.",
    "List it as it is, or first say what in it is not to be public.",
  ],
  signer_not_owner: [
    "Whoever signed this does not own the case's project, so it can't be published under that signature.",
    "Ask one of the project's owners to sign it.",
  ],
  submission_other: [
    "This was sent about another case or another edition.",
    "File it on the one it was sent about. If the sender meant this one, they send it again.",
  ],
  submission_standing: [
    "This was filed, set aside, discarded or removed already.",
    "Reload the page to see what became of it.",
  ],
  submission_unknown: ["Nothing sent to a docket has that reference.", "Go back to the inbox."],
  suggestion_other: [
    "What you state is not of the document, the case or the edition that was suggested.",
    "State it of those, or set the suggestion aside and file the other yourself.",
  ],
  team_differs: [
    "This names another team than yours, or your team's name has not been recorded.",
    "Ask an administrator to look at how your team is named, then prepare it again.",
  ],
  words_under_order: ["This repeats words that a court order withholds.", "Say it without them."],
  file_withheld: ["A court order withholds this file.", "The docket says which."],
  file_deleted: ["This file was published and has since been deleted.", "The docket says why."],
  file_lost: ["This file was published, and can't be found any more.", "Tell the team that published it."],
} satisfies Readonly<Record<OfOps | OfTheDoor | OfOthers, RefusalPair>>;

/** The codes by which a package means something else than the others do, by its folder's name. */
// canon:bectt8 — A refusal reads as the standard sentence for its condition, then the act's own recommendation of what to do next or instead
export const OWNERS_REFUSALS = {
  analysis: {
    capture_unknown: ["There is no capture of that address that you can see.", "Capture the address first."],
    table_unknown: ["There is no such table that you can see.", "Go back to the list of tables."],
    set_unknown: ["There is no such set or sample that you can see.", "Go back to the list of sets."],
    finding_unknown: ["The check of this workbook reported no such thing.", "Look at what the check lists."],
    ids_over: ["There are too many things for one set.", "Choose fewer, up to 100,000."],
  },
  capture: {
    letter_malformed: [
      "A copy received from someone can't be given that grade.",
      "Choose one of the letters offered for received copies.",
    ],
    link_unknown: ["The page has no link at that place.", "Open the page again and choose a link it shows."],
    part_unknown: ["The page has no such part.", "Open the page again and choose a part it shows."],
  },
  "case-drafts": {
    link_unknown: [
      "This link does not open anything. It may have ended, or have been copied incompletely.",
      "Check that you have the whole link, or ask whoever sent it to you for a new one.",
    ],
    entry_unknown: ["That list has no such entry.", "Read the draft again and choose an entry it has."],
  },
  content: {
    not_an_owner: [
      "The member who wrote this has left, so only an owner of its project can do this now.",
      "Ask one of the project's owners.",
    ],
  },
  contradiction: {
    words_missing: [
      "You gave no words of your own for something you did not take from a recommendation.",
      "Say in your own words how the two differ.",
    ],
  },
  credentials: {
    period_malformed: [
      "The period does not begin before it ends, is too long, or reaches back more than 90 days.",
      "Choose a shorter period within the last 90 days.",
    ],
  },
  docket: {
    day_malformed: [
      "That is not a day in the calendar, is later than today, or comes before the edition was published.",
      "Check the date.",
    ],
    entry_unknown: [
      "The case's docket has no such entry, or it is of another kind.",
      "Open the docket to see its entries.",
    ],
    filed_already: [
      "This document is already filed on this edition.",
      "Open what is filed, and change what it says there.",
    ],
    text_malformed: [
      "The text is empty, longer than fits, or holds a phone number or a street address.",
      "Write something, shorten it, or leave the number or the address out. Nothing is ever cut off for you.",
    ],
  },
  export: {
    part_unknown: ["This export has no part of that number.", "Go back to the export to see its parts."],
  },
  "file-safety": {
    hold_unknown: ["There is no such held file that you can see.", "Go back to the list of held files."],
  },
  find: {
    term_malformed: [
      "The phrase to look for is empty, too long, or holds no letter or digit.",
      "Enter a word or a short phrase.",
    ],
  },
  following: {
    link_unknown: [
      "There is no such link between a plan and something watched that you can see.",
      "Go back to the plan to see what it watches.",
    ],
    key_malformed: ["The name of the field is empty or too long.", "Choose one of the fields offered."],
    plan_unknown: ["There is no such plan that you can see.", "Go back to the list of plans."],
    policy_over: [
      "This policy was replaced or withdrawn, or is no longer held from a public address, so watching it has ended.",
      "Open the policy that replaced it.",
    ],
    reading_unknown: ["There is no such reading that you can see.", "Open what you follow to see its readings."],
    not_asked: ["You are not being asked about that any more.", "There is nothing more to do."],
  },
  import: {
    not_accepted: ["A finding named here is not accepted, or no longer.", "Reload the page to see which are."],
    nothing_there: ["There is nothing at that place that you can see.", "Reload the page to see what is there."],
  },
  determinations: {
    too_many: ["There is more here than one record holds.", "Leave some out, or divide it into two records."],
  },
  inquiry: {
    nothing_to_reopen: ["This question is already open.", "There is nothing more to do."],
  },
  looks: {
    part_unknown: ["That is not a part of the list of places nobody has looked.", "Choose one of the parts offered."],
  },
  money: {
    set_unknown: ["There is no such set of money figures.", "Go back to the list of sets."],
  },
  norms: {
    set_unknown: ["There is no such set.", "Choose one of the sets offered."],
    fact_unknown: ["There is no such fact about a rule that you can see.", "Open the rule to see its facts."],
  },
  obligations: {
    matter_unknown: ["There is no such proceeding or document that you can see.", "Choose it again."],
  },
  organisations: {
    check_unknown: ["There is no such check, or no such version of it.", "Choose one from the list of checks."],
    fact_unknown: ["There is no such fact about this person that you can see.", "Open the person's page."],
    line_unknown: [
      "There is no such position, membership or tie that you can see.",
      "Open the person's or body's page.",
    ],
  },
  publication: {
    entry_unknown: [
      "The case's docket has no such entry, or it is of another kind.",
      "Open the docket to see its entries.",
    ],
  },
  registers: {
    document_limited: [
      "This document is limited to certain projects, and the rows of a register are the whole team's.",
      "Open the document to the whole team first, if it may be.",
    ],
    identifier_unnamed: [
      "The number is empty, too long, holds no digit, or is not the one the service gives a docket.",
      "Copy it from the register's page, or from the address of the docket's page at the service.",
    ],
    import_unknown: [
      "Your team has brought in nothing of that name that you can see.",
      "Go back to the list of what was brought in.",
    ],
    not_connected: ["This alert service is not connected.", "Give it your team's own free key first."],
    nothing_to_expunge: [
      "There is nothing here that you can see and that could be removed.",
      "To remove what is said of a register now, correct it first.",
    ],
    part_unknown: ["The register has no such part.", "Choose one of the parts it lists."],
    plan_unknown: ["You have no such plan, or it is more than a week old.", "Plan it again."],
    reading_under_way: ["It is being read now.", "Wait until the reading ends, or stop it."],
    reading_unknown: ["There is no such reading.", "Open what was brought in to see its readings."],
    standing_unknown: [
      "There is nothing of that name being watched that you can see.",
      "Go back to the list of what was brought in, or of the alerts.",
    ],
  },
  ties: {
    not_the_author: ["Only the member who made this connection, or an administrator, can do that.", "Ask that member."],
    proposal_set_aside: [
      "A member set this same proposal aside for this theme.",
      "Place it there yourself if you now think it belongs.",
    ],
    rule_unknown: ["There is no such rule for finding connections.", "Choose one from the list."],
  },
  time: {
    fact_unknown: ["The places your team works in hold no such local fact.", "Choose one from the list."],
  },
} as const satisfies {
  analysis: OwnRefusals<typeof Analysis>;
  capture: OwnRefusals<typeof Capture>;
  "case-drafts": OwnRefusals<typeof CaseDrafts>;
  content: OwnRefusals<typeof Content>;
  contradiction: OwnRefusals<typeof Contradiction>;
  credentials: OwnRefusals<typeof Credentials>;
  determinations: OwnRefusals<typeof Determinations>;
  docket: OwnRefusals<typeof Docket>;
  export: OwnRefusals<typeof Export>;
  "file-safety": OwnRefusals<typeof FileSafety>;
  find: OwnRefusals<typeof Find>;
  following: OwnRefusals<typeof Following>;
  import: OwnRefusals<typeof Import>;
  inquiry: OwnRefusals<typeof Inquiry>;
  looks: OwnRefusals<typeof Looks>;
  money: OwnRefusals<typeof Money>;
  norms: OwnRefusals<typeof Norms>;
  obligations: OwnRefusals<typeof Obligations>;
  organisations: OwnRefusals<typeof Organisations>;
  publication: OwnRefusals<typeof Publication>;
  registers: OwnRefusals<typeof Registers>;
  ties: OwnRefusals<typeof Ties>;
  time: OwnRefusals<typeof Time>;
};
