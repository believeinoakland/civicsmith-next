// The words of every refusal a person can meet: the standard sentence for its condition, then what to do next or instead.
// A code of a package with code that has none here does not compile, and neither do words for a code that is gone.
//
// canon:bectt8 — A refusal reads as the standard sentence for its condition, then the act's own recommendation of what to do next or instead
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms

import type * as Acquisition from "@civicsmith/intake-acquisition";
import type * as Attestations from "@civicsmith/intake-attestations";
import type * as Capture from "@civicsmith/intake-capture";
import type * as Fetch from "@civicsmith/intake-fetch";
import type * as FileSafety from "@civicsmith/intake-file-safety";
import type * as FileTools from "@civicsmith/intake-file-tools";
import type * as Gathering from "@civicsmith/intake-gathering";
import type * as Inbox from "@civicsmith/intake-inbox";
import type * as Interpretation from "@civicsmith/intake-interpretation";
import type * as MemberSignIns from "@civicsmith/intake-member-sign-ins";
import type * as Review from "@civicsmith/intake-review";
import type * as SafeViews from "@civicsmith/intake-safe-views";
import type * as SourceParts from "@civicsmith/intake-source-parts";
import type * as Sources from "@civicsmith/intake-sources";
import type * as Text from "@civicsmith/intake-text";
import type * as Withholding from "@civicsmith/intake-withholding";
import type * as Authority from "@civicsmith/kernel-authority";
import type * as Credentials from "@civicsmith/kernel-credentials";
import type * as Instance from "@civicsmith/kernel-instance";
import type * as Members from "@civicsmith/kernel-members";
import type * as Ops from "@civicsmith/kernel-ops";
import type * as Provenance from "@civicsmith/kernel-provenance";
import type * as Action from "@civicsmith/slice-action";
import type * as ActionDates from "@civicsmith/slice-action-dates";
import type * as ActionKeeping from "@civicsmith/slice-action-keeping";
import type * as AiAccounts from "@civicsmith/slice-ai-accounts";
import type * as AiCatalog from "@civicsmith/slice-ai-catalog";
import type * as AiUse from "@civicsmith/slice-ai-use";
import type * as Aspirations from "@civicsmith/slice-aspirations";
import type * as Assistant from "@civicsmith/slice-assistant";
import type * as Bias from "@civicsmith/slice-bias";
import type * as BreachEffects from "@civicsmith/slice-breach-effects";
import type * as CaseChecks from "@civicsmith/slice-case-checks";
import type * as CaseDrafts from "@civicsmith/slice-case-drafts";
import type * as CaseEvidence from "@civicsmith/slice-case-evidence";
import type * as CasePreparation from "@civicsmith/slice-case-preparation";
import type * as CaseSigning from "@civicsmith/slice-case-signing";
import type * as Citing from "@civicsmith/slice-citing";
import type * as Content from "@civicsmith/slice-content";
import type * as Contradiction from "@civicsmith/slice-contradiction";
import type * as ContradictionActs from "@civicsmith/slice-contradiction-acts";
import type * as Packets from "@civicsmith/slice-counsel-packets";
import type * as Determinations from "@civicsmith/slice-determinations";
import type * as Docket from "@civicsmith/slice-docket";
import type * as DocketInbox from "@civicsmith/slice-docket-inbox";
import type * as DocketSigning from "@civicsmith/slice-docket-signing";
import type * as Escalation from "@civicsmith/slice-escalation";
import type * as Export from "@civicsmith/slice-export";
import type * as FilingTemplates from "@civicsmith/slice-filing-templates";
import type * as Filings from "@civicsmith/slice-filings";
import type * as Find from "@civicsmith/slice-find";
import type * as FollowReadings from "@civicsmith/slice-follow-readings";
import type * as Following from "@civicsmith/slice-following";
import type * as Guides from "@civicsmith/slice-guides";
import type * as HeldCopies from "@civicsmith/slice-held-copies";
import type * as Import from "@civicsmith/slice-import";
import type * as ImportArrivals from "@civicsmith/slice-import-arrivals";
import type * as ImportKeeping from "@civicsmith/slice-import-keeping";
import type * as ImportLens from "@civicsmith/slice-import-lens";
import type * as Inquiry from "@civicsmith/slice-inquiry";
import type * as LitigationHolds from "@civicsmith/slice-litigation-holds";
import type * as Looks from "@civicsmith/slice-looks";
import type * as Network from "@civicsmith/slice-network";
import type * as NormAnswers from "@civicsmith/slice-norm-answers";
import type * as Operations from "@civicsmith/slice-operations";
import type * as PlanReplies from "@civicsmith/slice-plan-replies";
import type * as Plans from "@civicsmith/slice-plans";
import type * as ProjectJournal from "@civicsmith/slice-project-journal";
import type * as ProjectStances from "@civicsmith/slice-project-stances";
import type * as Projects from "@civicsmith/slice-projects";
import type * as PublicDocket from "@civicsmith/slice-public-docket";
import type * as PublicRead from "@civicsmith/slice-public-read";
import type * as Publication from "@civicsmith/slice-publication";
import type * as QuestionReading from "@civicsmith/slice-question-reading";
import type * as Reevaluation from "@civicsmith/slice-reevaluation";
import type * as RegisterImports from "@civicsmith/slice-register-imports";
import type * as RegisterList from "@civicsmith/slice-register-list";
import type * as Registers from "@civicsmith/slice-registers";
import type * as Renditions from "@civicsmith/slice-renditions";
import type * as Restore from "@civicsmith/slice-restore";
import type * as ReviewCopies from "@civicsmith/slice-review-copies";
import type * as RunStates from "@civicsmith/slice-run-states";
import type * as RunWeb from "@civicsmith/slice-run-web";
import type * as Standing from "@civicsmith/slice-standing";
import type * as StandingActs from "@civicsmith/slice-standing-acts";
import type * as Steps from "@civicsmith/slice-steps";
import type * as SuccessRecords from "@civicsmith/slice-success-records";
import type * as Sweeps from "@civicsmith/slice-sweeps";
import type * as Understanding from "@civicsmith/slice-understanding";
import type * as Watches from "@civicsmith/slice-watches";
import type * as WebSearch from "@civicsmith/slice-web-search";
import type * as WizardScripts from "@civicsmith/slice-wizard-scripts";
import type * as Analysis from "@civicsmith/substrate-analysis";
import type * as AnalysisProposals from "@civicsmith/substrate-analysis-proposals";
import type * as Calendar from "@civicsmith/substrate-calendar";
import type * as Contracts from "@civicsmith/substrate-contracts";
import type * as Datasets from "@civicsmith/substrate-datasets";
import type * as Entities from "@civicsmith/substrate-entities";
import type * as InterestChecks from "@civicsmith/substrate-interest-checks";
import type * as Judgments from "@civicsmith/substrate-judgments";
import type * as Law from "@civicsmith/substrate-law";
import type * as LikeCases from "@civicsmith/substrate-like-cases";
import type * as Money from "@civicsmith/substrate-money";
import type * as MoneySums from "@civicsmith/substrate-money-sums";
import type * as NormBinding from "@civicsmith/substrate-norm-binding";
import type * as Norms from "@civicsmith/substrate-norms";
import type * as Obligations from "@civicsmith/substrate-obligations";
import type * as OfficeActs from "@civicsmith/substrate-office-acts";
import type * as Organisations from "@civicsmith/substrate-organisations";
import type * as Patterns from "@civicsmith/substrate-patterns";
import type * as People from "@civicsmith/substrate-people";
import type * as Policies from "@civicsmith/substrate-policies";
import type * as Standards from "@civicsmith/substrate-standards";
import type * as Ties from "@civicsmith/substrate-ties";
import type * as Time from "@civicsmith/substrate-time";
import type * as Traverse from "@civicsmith/substrate-traverse";
import type * as Feed from "@civicsmith/ui-feed";
import type { Codes, OwnRefusals, RefusalPair, RefusedBy } from "../bind.ts";
import { LOCKED_COPIES_REFUSALS } from "./locked-copies.ts";
import {
  DOCKET_DAY_MALFORMED,
  DOCKET_ENTRY_UNKNOWN,
  DOCKET_FILED_ALREADY,
  OUTSIDE_OWNERS_REFUSALS,
  OUTSIDE_REFUSALS,
} from "./outside/refusals.ts";
import { STAYING_REFUSALS } from "./staying-in.ts";

/** What the ops of each package refuse with. */
type OfOps =
  | RefusedBy<typeof Acquisition>
  | RefusedBy<typeof Attestations>
  | RefusedBy<typeof Capture>
  | RefusedBy<typeof Fetch>
  | RefusedBy<typeof FileSafety>
  | RefusedBy<typeof FileTools>
  | RefusedBy<typeof Gathering>
  | RefusedBy<typeof Inbox>
  | RefusedBy<typeof Interpretation>
  | RefusedBy<typeof MemberSignIns>
  | RefusedBy<typeof Review>
  | RefusedBy<typeof SafeViews>
  | RefusedBy<typeof SourceParts>
  | RefusedBy<typeof Sources>
  | RefusedBy<typeof Text>
  | RefusedBy<typeof Withholding>
  | RefusedBy<typeof Members>
  | RefusedBy<typeof Authority>
  | RefusedBy<typeof Credentials>
  | RefusedBy<typeof Instance>
  | RefusedBy<typeof Provenance>
  | RefusedBy<typeof AiAccounts>
  | RefusedBy<typeof AiCatalog>
  | RefusedBy<typeof AiUse>
  | RefusedBy<typeof Bias>
  | RefusedBy<typeof CaseDrafts>
  | RefusedBy<typeof CaseChecks>
  | RefusedBy<typeof CaseEvidence>
  | RefusedBy<typeof CasePreparation>
  | RefusedBy<typeof CaseSigning>
  | RefusedBy<typeof Citing>
  | RefusedBy<typeof Content>
  | RefusedBy<typeof Contradiction>
  | RefusedBy<typeof ContradictionActs>
  | RefusedBy<typeof Packets>
  | RefusedBy<typeof BreachEffects>
  | RefusedBy<typeof NormAnswers>
  | RefusedBy<typeof Determinations>
  | RefusedBy<typeof Escalation>
  | RefusedBy<typeof PlanReplies>
  | RefusedBy<typeof Plans>
  | RefusedBy<typeof Assistant>
  | RefusedBy<typeof SuccessRecords>
  | RefusedBy<typeof Action>
  | RefusedBy<typeof ActionDates>
  | RefusedBy<typeof ActionKeeping>
  | RefusedBy<typeof Docket>
  | RefusedBy<typeof DocketInbox>
  | RefusedBy<typeof DocketSigning>
  | RefusedBy<typeof Export>
  | RefusedBy<typeof Filings>
  | RefusedBy<typeof FilingTemplates>
  | RefusedBy<typeof Find>
  | RefusedBy<typeof FollowReadings>
  | RefusedBy<typeof Following>
  | RefusedBy<typeof Guides>
  | RefusedBy<typeof Import>
  | RefusedBy<typeof ImportArrivals>
  | RefusedBy<typeof ImportKeeping>
  | RefusedBy<typeof ImportLens>
  | RefusedBy<typeof Inquiry>
  | RefusedBy<typeof HeldCopies>
  | RefusedBy<typeof LitigationHolds>
  | RefusedBy<typeof Looks>
  | RefusedBy<typeof Network>
  | RefusedBy<typeof Operations>
  | RefusedBy<typeof ProjectJournal>
  | RefusedBy<typeof ProjectStances>
  | RefusedBy<typeof Projects>
  | RefusedBy<typeof PublicRead>
  | RefusedBy<typeof QuestionReading>
  | RefusedBy<typeof Reevaluation>
  | RefusedBy<typeof RegisterImports>
  | RefusedBy<typeof RegisterList>
  | RefusedBy<typeof Registers>
  | RefusedBy<typeof Renditions>
  | RefusedBy<typeof Restore>
  | RefusedBy<typeof ReviewCopies>
  | RefusedBy<typeof RunWeb>
  | RefusedBy<typeof Standing>
  | RefusedBy<typeof StandingActs>
  | RefusedBy<typeof Steps>
  | RefusedBy<typeof Sweeps>
  | RefusedBy<typeof Aspirations>
  | RefusedBy<typeof Understanding>
  | RefusedBy<typeof Watches>
  | RefusedBy<typeof WebSearch>
  | RefusedBy<typeof WizardScripts>
  | RefusedBy<typeof Analysis>
  | RefusedBy<typeof AnalysisProposals>
  | RefusedBy<typeof Calendar>
  | RefusedBy<typeof Contracts>
  | RefusedBy<typeof Datasets>
  | RefusedBy<typeof Entities>
  | RefusedBy<typeof InterestChecks>
  | RefusedBy<typeof Judgments>
  | RefusedBy<typeof Law>
  | RefusedBy<typeof LikeCases>
  | RefusedBy<typeof Money>
  | RefusedBy<typeof MoneySums>
  | RefusedBy<typeof NormBinding>
  | RefusedBy<typeof Norms>
  | RefusedBy<typeof Obligations>
  | RefusedBy<typeof OfficeActs>
  | RefusedBy<typeof Organisations>
  | RefusedBy<typeof Patterns>
  | RefusedBy<typeof People>
  | RefusedBy<typeof Policies>
  | RefusedBy<typeof Standards>
  | RefusedBy<typeof Ties>
  | RefusedBy<typeof Time>
  | RefusedBy<typeof Traverse>
  | RefusedBy<typeof Feed>;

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

/** What a person meets of a package outside its ops: as a file is opened, or a page of the public door asked for; and
 *  what the packages that act on a question will pass on, and no op tells yet. */
type OfOthers = Codes<
  | FileSafety.WarningsUnconfirmed
  | FileSafety.ScanPending
  | FileSafety.NotMade
  // As a lawyer's file is asked of the door that gives files out.
  | HeldCopies.NotYoursToDownload
  | HeldCopies.TakingNotOpen
  | HeldCopies.FilePartUnknown
  | HeldCopies.OwnFileNotReady
  | PublicRead.NothingPublished
  | PublicRead.AddressUnknown
  | PublicRead.ProgramUnavailable
  | PublicRead.LogoUnset
  | PublicRead.KeysNotCopied
  | PublicRead.OriginUnknown
  | Publication.FileDeleted
  | Publication.FileLost
  // The member's route refuses a request with it, which the asking op passes on.
  | Feed.AskedAlready
  // A translation or a transcription passes it on, by no type of its own.
  | Extract<RunStates.RunEnd["why"], "declined">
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
    "These two documents did not come from one address, or the address kept of one was cut short, so they can't be taken for two versions of one thing.",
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
    "The table's place, its size or one of its cells does not fit.",
    "Set the proposal aside, or write the table yourself from the document.",
  ],
  table_engine_unmeasured: [
    "Nobody has measured how well this table reader does, and only a measured reader's tables are taken.",
    "Read the table yourself, or have the reader measured first.",
  ],
  cleaned_malformed: [
    "The cleaned text is blank or too long.",
    "Set the proposal aside; the document's own text stays as it is.",
  ],
  parts_malformed: [
    "No part is named, there are too many at once, or it isn't said which question or project they are for.",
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
  engine_unmeasured: ["Nobody has switched on measuring for this text reader.", "Switch its measuring on first."],
  letter_malformed: ["That is not a grade this scale has.", "Choose one of the letters offered."],
  measurement_malformed: [
    "Something this measurement or announcement has to say is empty or too long.",
    "Fill it in or shorten it, and record it again.",
  ],
  measurement_misdated: ["This measurement is dated in the future, or before the one now in use.", "Check its date."],
  names_malformed: [
    "No name is given, there are too many at once, or one of them is blank or too long.",
    "Give each name with the passage it stands in.",
  ],
  data_malformed: [
    "Something said of the document's figures is missing, too long or doesn't fit, or there is too much at once.",
    "Say what they measure, of whom and for which days, each with the words of the document that say so.",
  ],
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
  page_not_a_picture: [
    "Nothing says that this page is a picture, so it can't be read as one.",
    "Use the page's own text. If that is missing, ask for the whole document to be read again.",
  ],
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
    "The assistant has to name the program that read the document, and a member names none.",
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
    "This document has no text here: it could not be read, or it is a public register, searched with the registers. The document says which.",
    "Read the original, or type the passage you need yourself.",
  ],
  text_waiting: [
    "This document has not been read to its end yet, or some of its pages are being read again.",
    "Ask again later. The document says how far its reading has come.",
  ],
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
  copy_not_fitting: [
    "This is not a redacted copy that this may rest on. What somebody sent or said is filed as they gave it, and a copy takes a document's place only if it was made from that document, or from the same original, and everyone who sees the one may see the other.",
    "Choose the document itself, or another copy.",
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
  letter_as_sent: [
    "This is a letter your team sent, as it was before a passage was removed from the team's copy, so the file isn't kept again.",
    "Open the team's copy of the letter instead.",
  ],
  limited_already: ["This document is already limited to certain projects.", "Open it to see which."],
  not_a_page: ["This document is not a web page.", "Use what this kind of document offers instead."],
  not_an_archive: [
    "This file is not an archive that can be opened, so there is no list of files inside it.",
    "Open it as you would any other document.",
  ],
  not_aside: ["This document is not set aside.", "There is nothing more to do."],
  grade_too_low: [
    "The grade of this copy is below B, so it can't be vouched for.",
    "If whoever issued it has published it, capture it from there, then vouch for that copy.",
  ],
  never_in_a_batch: [
    "This document is crucial or contested, or it can't be told whether it is, so it is never vouched for together with others.",
    "Open it and vouch for it by itself.",
  ],
  attestations_unverified: [
    "This document is crucial or contested, and what others vouch for of it has changed since you looked, or you haven't looked.",
    "Open it, look at what stands there now, then vouch for it.",
  ],
  not_collected: [
    "This document has already moved on from being newly collected.",
    "Open it to see where it stands and what can be done now.",
  ],
  not_derived_yet: ["The copy is still being made.", "Come back to it in a few minutes."],
  not_in_hand: [
    "This wasn't given to you or obtained in person.",
    "Use this only for something a person gave you or you collected yourself.",
  ],
  not_matched: [
    "No match of these two documents stands.",
    "Open either document to see its matches, and who took one back.",
  ],
  not_posted: [
    "The posted copy did not come from its publisher or an archive, is limited to certain projects, was retired, or is this same document.",
    "Capture the copy at its public address first, then link the two.",
  ],
  not_the_capturer: ["You did not capture this document.", "Ask the member who did."],
  shared_already: ["Members of these projects can see it already.", "Pick another project, or leave it as it is."],
  not_the_receiver: [
    "You are not the member who holds this in confidence.",
    "Ask the member who brought it in, or who has it now.",
  ],
  not_verified: [
    "This document has not been released for use yet.",
    "Wait until its check has ended, or see why it is held.",
  ],
  nothing_captured: [
    "Nothing was captured of this source, so there is no file, and no page or links of it to show.",
    "Capture it first.",
  ],
  page_over_bound: [
    "This page is larger, or has more parts or links, than can be read here, so no copy of it was made and its links are not listed.",
    "Save the page yourself, or capture the documents it links to one by one.",
  ],
  page_unreadable: [
    "This page can't be read, so its links are not known and no copy of it was made. The page itself is held.",
    "Open the original, or capture the page again.",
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
    "Words that were to be covered, or an address, a number or a name among them, also stand elsewhere in the document, so no copy was made.",
    "Cover each place listed below too, or say of the words there that they stay readable. In a document that wasn't public, a home address or a way to reach somebody can't stay.",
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
  suggestion_undecided: [
    "The AI suggested something against a claim of this case, and nobody has decided on it yet.",
    "Decide on it first: connect it or set it aside, or say whether another answer speaks against the claim. You can also say what you object to.",
  ],
  suggestion_unknown: [
    "That suggestion is no longer open, or is not one you can see.",
    "Go back to the list of suggestions.",
  ],
  not_another_answer: [
    "There is nothing to say of this answer here: it claims the same, or something in it has to be connected or set aside instead, or was already.",
    "Read again what is still to be decided on.",
  ],
  said_otherwise: [
    "It was already said in this project that the opposite is so.",
    "Look who said it, and when. Then say it again if yours is to hold instead.",
  ],
  system_unknown: ["The places your team works in name no such records system.", "Choose one of the systems offered."],
  upload_incomplete: ["Part of the file has not arrived yet.", "Let the upload finish, then try again."],
  upload_unknown: [
    "You have no upload under way by that name, or what had arrived of it is gone.",
    "Start the upload again.",
  ],
  act_not_in_force: [
    "There is no request or watch in force that asks for this fetch.",
    "Open the request or watch to see whether it has ended.",
  ],
  address_in_confidence: [
    "Only a confidential document holds that address, so visiting it could tell its owner who has the document.",
    "Decide yourself whether to capture it.",
  ],
  address_composed: [
    "The assistant worked that address out, and found it in nothing it read, so it neither visits it nor has it captured.",
    "Visit or capture the address yourself, if you think it leads somewhere.",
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
  address_undirected: [
    "Only you showed the assistant that address, so it may read the page there and not capture it.",
    "Capture it yourself.",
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
  teams_own_copy: [
    "This is your team's own copy of a letter it sent, from which a passage was removed: no timestamp is asked for it.",
    "The timestamps of the letter as it was sent are kept with it.",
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
  varied_spent: [
    "The assistant has already tried as many addresses made by changing one it found as it may.",
    "Capture the address yourself, if you think it leads somewhere.",
  ],
  file_unknown: ["The document has no such file.", "Open the document to see its files."],
  hold_released: ["This hold has already been released, or has ended.", "There is nothing more to do."],
  source_unanswered: [
    "This was not found, but part of the list could not be read just now, so it may still be there.",
    "Wait a moment, then try again.",
  ],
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
  arrival_unclear: [
    "This document came to the team more than once, or in a way that isn't clear, so it can't be told which time this response came.",
    "Say which time it came, or that you can't tell.",
  ],
  arrival_unknown: [
    "The document has no such arrival that you can see.",
    "Open the document to see how it reached your team.",
  ],
  claim_unconfirmed: [
    "This is a hostile claim, and its details are shown only once the source has agreed that it may be confirmed.",
    "Ask the source first.",
  ],
  consent_missing: [
    "A hostile claim can be confirmed only while the source agrees to it, and there is no such agreement now.",
    "Ask the source, and record what they say.",
  ],
  copy_not_asked: [
    "No complete copy of your team's record that you can choose a passphrase for is being taken.",
    "Look in your queue for a copy that is.",
  ],
  choosing_ended: [
    "Passphrases for this copy can't be chosen any more.",
    "Your queue tells you if something you can see stayed out of it.",
  ],
  part_lock_malformed: [
    "What your browser made of your passphrase can't be used.",
    "Load this page again, and choose the passphrase once more.",
  ],
  part_not_opened: [
    "This passphrase opens no part of that copy that is yours.",
    "Type it again exactly as you chose it for this copy. If it is lost, nobody can open your part or give you another passphrase.",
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
  evidence_missing: [
    "The evidence is empty, too long, or cites something you can't see.",
    "Say what shows this, and cite something your team holds.",
  ],
  given_malformed: ["The date it was given can't be read, or lies in the future.", "Check the date."],
  no_secret: [
    "This source gave no secret by which they could answer, or this Civicsmith can't recognize it.",
    "Ask the source yourself and record what they say.",
  ],
  not_given: [
    "No person gave you this, so there is no source to name for it.",
    "Its page already says where it came from.",
  ],
  not_in_doubt: [
    "This agreement is in no doubt against that withdrawal, or a member has said already which of the two holds.",
    "Open the source's history to see how it stands. If something changed, record it as a new agreement or withdrawal.",
  ],
  not_the_bringer: ["Another member brought this in, and is still on the team.", "Ask that member."],
  readers_missing: [
    "Nobody is named to read this detail, or someone named is not active on your team.",
    "Name at least one active member.",
  ],
  source_unknown: ["There is no such source that you can see.", "Choose one of the sources offered."],
  source_link_unknown: [
    "Nothing of that kind is said of this source that you may read.",
    "Open the page again to see what is there now.",
  ],
  administrator_needs_vote: [
    "This member is an administrator. One is removed by a vote of all administrators.",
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
  counsel_matter_hidden: [
    "A counsel matter always stays hidden.",
    "Remove the counsel mark first, if the project should be listed.",
  ],
  counsel_reason_missing: [
    "The project you are copying is a counsel matter, so the new one will be too, and you gave no reason.",
    "Say why the new project is a counsel matter.",
  ],
  expertise_absent: [
    "This member has declared no such expertise, or it is not confirmed.",
    "Open the member's page to see what they declared.",
  ],
  expertise_confirmed: ["You already confirmed this expertise.", "There is nothing more to do."],
  expertise_declared: ["You already declared this expertise.", "There is nothing more to do."],
  founder_not_removable: [
    "This member founded the team, and no vote removes its founder as an administrator.",
    "The founder can step down themself. Whatever else has to be done is for whoever holds your team's hosting account.",
  ],
  id_supplied: [
    "A project's number is given by Civicsmith, not chosen.",
    "This is a fault of the page, not of what you did. Reload it, and tell an administrator of your team if it happens again.",
  ],
  invitation_absent: ["There is no such open invitation.", "Go back to the list of invitations."],
  is_owner: [
    "This member is an owner, and an owner is removed by a vote of the owners.",
    "Start that vote, or ask them to step down as owner.",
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
  not_administrator: ["This member is not an administrator.", "There is nothing more to do."],
  not_an_administrator: ["Only an administrator of your team can do this.", "Ask an administrator."],
  not_asked_again: [
    "Nobody has asked again for what would confirm this document.",
    "Ask for it again first. If it is still missing, say why the case relies on it.",
  ],
  not_an_owner: ["Only an owner of the project can do this.", "Ask one of the project's owners."],
  removal_vote_open: [
    "A vote to remove this member is open, and until it is over nobody can remove the reasons given in it.",
    "Wait until the vote is over. If one of them may not be held, remove it then.",
  ],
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
    "This project is listed, so administrators outside it can see its work.",
    "One of its owners hides it first; then it can be marked a counsel matter.",
  ],
  request_absent: ["This member has no open request to join the project.", "Go back to the list of requests."],
  request_open: ["You already asked to join this project.", "Wait for one of its owners to answer."],
  rescue_barred: [
    "This is a member's own hidden project, which nobody else ever takes over.",
    "Only the member themself can open it to others.",
  ],
  status_unchanged: ["The member already has that status.", "There is nothing more to do."],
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
  period_malformed: [
    "The period can't be read, or doesn't begin before it ends.",
    "Check its dates, or the name of its year.",
  ],
  questions_unready: [
    "Nothing can yet tell whether a question exists, so no task over one can begin.",
    "Tell an administrator of your team: a part of your team's Civicsmith is not set up, or not working.",
  ],
  session_absent: ["You are not signed in there any more.", "Look at the list again."],
  reset_absent: ["This member has no open link to set a password.", "Make a new link for them."],
  run_absent: ["There is no such task of yours.", "Go back to your tasks to see those you have."],
  run_closed: ["This task has ended.", "Start a new one."],
  seal_key_missing: [
    "Nothing secret can be kept yet, because no key to lock it with has been set.",
    "Whoever installed your team's Civicsmith can set one.",
  ],
  secret_unreadable: ["What was kept can no longer be opened.", "Enter it again."],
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
  language_repeated: ["One of the languages is named twice.", "Name each once."],
  languages_over: [
    "More languages are named than your team can list.",
    "Take some away. A member may still choose any.",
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
  restriction_unseen: ["You have not joined one of the projects named.", "Choose among the projects you have joined."],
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
  ground_incomplete: ["The ground names no order or demand, and this one needs it.", "Name the order or the demand."],
  copy_unknown: [
    "This copy doesn't stand any more, or never did.",
    "Load the page again to see the copy that would go out now.",
  ],
  hold_in_place: [
    "A litigation hold covers this, so it can't be removed as given in confidence until the hold is released.",
    "The hold stands on its action, case or project, where you can open it.",
  ],
  too_wide: [
    "That is a project, an action, a case or a question, and too much to destroy by one word.",
    "Give the id of the document, or of the one thing that may not be held.",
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
  rows_withheld: ["This part of the record stays out of this copy.", "Leave it out; the copy says so."],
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
  action_moved: [
    "The action has changed since you opened it.",
    "Reload the page to see how it reads now, then do this again if it still fits.",
  ],
  addressee_fixed: [
    "Something was already sent, so whom this action is for can't change.",
    "Start another action for the other office.",
  ],
  addressee_refused: [
    "An action is sent to an office, an organization or a role, never to a private person, and nobody is copied who gets it already.",
    "Choose an office or an organization from the list.",
  ],
  answered_already: [
    "A reply to this was recorded, or it is already recorded that none came.",
    "Open the entry named here.",
  ],
  breach_needs_office: [
    "This action stays with an office: it says that a rule was broken, or something of it is withheld from you.",
    "Choose an office, or take off what says so. Where something is withheld from you, somebody who sees all of it can choose somebody else.",
  ],
  law_cited: [
    "A date of this action rests on that law, or it can't be told yet whether one does, so the law stays on the list.",
    "Where a date is named here, change what it rests on first.",
  ],
  no_reply_owed: [
    "Silence is recorded only of somebody who owes your team a reply, and nobody has said that they do.",
    "Say first that a reply is owed, with your reason.",
  ],
  not_a_reply_to_comment: [
    "This is no reply to a request for comment.",
    "Choose a reply that came to a request for comment.",
  ],
  not_for_this_kind: [
    "This kind of action has no such thing.",
    "Terms with the press go with an action to the press, and a record sought with a records request.",
  ],
  nothing_changed: ["It is so already.", "There is nothing more to do."],
  promise_unknown: [
    "There is no such promise on an action you can see, or it was ended.",
    "Open the action to see what was promised.",
  ],
  statement_unknown: [
    "The determination names no such rule that you can see.",
    "Open the determination and choose one of its rules.",
  ],
  no_statement: [
    "There is no statement of Civicsmith's to put here now.",
    "Send the facts and what you ask for without it, or see on the determination's page what is missing.",
  ],
  clock_unknown: ["There is no such dated entry that you can see.", "Open the action to see its dates."],
  clock_settled: [
    "This date was met, waived or taken back, or it is open already.",
    "Reload the page to see how it stands. One settled by mistake can be opened again.",
  ],
  contact_unknown: [
    "The member named as contact is not active on your team, or whoever spoke for it was never a member.",
    "Choose a contact who is active, or a speaker who is or was a member.",
  ],
  entry_held: ["This document is already entered on the action.", "Open the entry named here."],
  kind_unknown: ["That is not one of the kinds offered.", "Choose one from the list."],
  law_missing: [
    "The law this goes by isn't named, or isn't among the action's laws.",
    "Add the law to the action first.",
  ],
  day_not_of_law: [
    "Your team doesn't hold what is named here as a law or an order.",
    "Name a law or an order, or say that the day comes from a commitment, a report or a contract.",
  ],
  no_hold_to_decline: [
    "This isn't marked as a legal threat, or a litigation hold already stands for it.",
    "Open it to see how it is marked. If a hold that stands isn't needed, release it.",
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
  address_fixed: [
    "The address of an AI that was added can't be changed, so that its key never goes to another address.",
    "Add the other address as another AI, and enter its key again.",
  ],
  key_use_fixed: [
    "Whether an AI takes a key is settled when it is added, and can't be changed.",
    "Add it again as another AI.",
  ],
  gateway_name_refused: [
    "That can't be the name you gave this AI at your hosting provider, or Civicsmith gives it one itself.",
    "Copy the name you made there, which begins with custom-, or leave it out if none is asked for.",
  ],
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
  key_store_not_installed: [
    "Your team's Civicsmith was installed without what keeps AI keys.",
    "An update can add it. Ask whoever installed your team's Civicsmith.",
  ],
  key_store_not_set_up: ["Your team can't keep AI keys yet.", "An administrator can set that up under AI providers."],
  key_store_unavailable: [
    "The place where keys are kept did not answer, or your team's Civicsmith has none.",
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
  not_connected: ["This account is not connected yet, or has to be connected again.", "Connect it first."],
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
  cover_held: ["This member has a cover name already.", "A cover name that is held can't be changed."],
  cover_taken: [
    "Somebody else has this cover name, had it, or is invited or proposed under it.",
    "Choose another name.",
  ],
  not_your_contribution: [
    "Only the member who wrote this, or gave their word for it, chooses how they are named for it.",
    "Ask them, or let the project do without it.",
  ],
  not_in_the_case: [
    "The case this draft would make holds no such thing that you can see.",
    "Reload the page to see what the case rests on.",
  ],
  ask_unknown: ["Nobody asked you that.", "Go back to your To-dos to see what you are asked."],
  tells_no_hour: [
    "This tells no hour at which a source who isn't named handed something in, so it stays in the case.",
    "Nothing is left out of a case for any other reason.",
  ],
  source_not_withheld: [
    "The case withholds the name of no source of this.",
    "There is nothing to say here. The case names the source, or needs none.",
  ],
  shown_moved: ["This has changed since you read it.", "Read it again as it now stands, then decide."],
  detail_unknown: [
    "One of the things you named was not found in this document, or is no place in it.",
    "Reload the page, and choose from what it shows.",
  ],
  lists_unsaid: [
    "It isn't said yet whether this lists private persons with their race, sex, age or the like.",
    "Answer that, or say where anybody can get it, and save again.",
  ],
  detail_unplaced: [
    "Something found here can't be covered by itself, because a machine read it in a picture or it stands in a menu of the page.",
    "Mark the whole page, or each address and each number by an area of its own, as what it is; say that it is no person's, or let the finding do without this document.",
  ],
  cover_refused: [
    "No copy of this document can be made in which these places are covered.",
    "Look at the reason given. Mark a wider area, or let the finding do without this document.",
  ],
  credit_not_yours: ["Only the author chooses how they are credited.", "Ask the author."],
  day_malformed: ["That is not a day in the calendar, or it lies on the wrong side of today.", "Check the date."],
  case_not_ready: [
    "This case can't be prepared yet: a check fails, or something it needs is missing.",
    "Run the checks to see what stands against it.",
  ],
  case_too_large: [
    "This case holds more than one case can.",
    "Leave out findings it can do without, or publish them as a case of their own.",
  ],
  check_moved: [
    "Something this case rests on has changed since you read its check, or it was prepared meanwhile.",
    "Run the checks again, read them, then prepare it.",
  ],
  preparation_unknown: [
    "There is no such prepared case in a project you have joined.",
    "Go back to the project's prepared cases.",
  ],
  prepared_by_another: [
    "Another owner prepared this case, and its text names them as its publisher.",
    "Ask them, or prepare it again under your own name.",
  ],
  agrees_by_signing: [
    "You prepared this case, so you agree to it by signing it.",
    "Sign it once every other owner agrees. If you don't want it published, leave it unsigned, or end it.",
  ],
  owners_not_agreed: [
    "Not every owner of the project agrees to this case, and nobody can sign it until they do.",
    "See who is still asked and what they object to, and decide on what the AI suggested against a claim, if anything is left. Then sign it again.",
  ],
  ties_unattested: [
    "You haven't said that you have no undeclared tie to anyone this case concerns.",
    "Declare any tie you have, then say so.",
  ],
  case_format_unknown: [
    "The case was written by another version of Civicsmith, in a form this one doesn't read.",
    "Prepare it again.",
  ],
  case_method_unknown: [
    "The case was graded by a method that this version of Civicsmith doesn't have.",
    "Prepare it again.",
  ],
  case_malformed: ["The text of the case can't be read as a case.", "Prepare it again."],
  case_page_differs: ["What the page of the case would show is not what its text says.", "Prepare it again."],
  case_checks_failed: [
    "The text of the case fails a check that any reader can make of it.",
    "Settle what is named here, then prepare it again.",
  ],
  rule_files_outdated: [
    "Civicsmith has corrected the questions or the calendar by which this case says what the evidence shows of a rule.",
    "Prepare it again. It then goes by the corrected ones.",
  ],
  thinking_judged_since: [
    "This case opens the project's thinking to everybody, and what may be shown of that has changed since it was prepared.",
    "Prepare it again. What is to stay back is then left out.",
  ],
  finding_unsigned: ["A finding of the case has no signature of its own.", "Sign the case again, whole."],
  evidence_unsigned: ["A document of the case has no signature of its own.", "Sign the case again, whole."],
  already_signed: ["You have signed this case, and it is being published.", "See how far it has come."],
  signing_moved: [
    "This case was signed again, or another way, since you opened it.",
    "Reload the page to see how it stands.",
  ],
  case_not_drawn: ["The case has a number that your team's Civicsmith never gave out.", "Prepare it again."],
  case_other_project: [
    "The earlier editions of this case belong to another project.",
    "Prepare the next edition there, or publish this as a new case.",
  ],
  edition_held: ["An edition with this number is already published.", "Prepare the next edition."],
  edition_stale: [
    "Another edition of this case was published since this one was prepared.",
    "Read that edition, then prepare this one again.",
  ],
  finding_edition_differs: [
    "Another case has published a version of one of its findings since it was prepared.",
    "Prepare it again.",
  ],
  question_unworded: [
    "The words of one of its questions were removed for good, and nobody has given it others.",
    "Reopen that question if it has an answer, give it words of your own, then prepare the case again.",
  ],
  signing_misdated: [
    "The time of signing doesn't fit when the case was prepared, or when the edition before was published.",
    "Try again in a few minutes. If it happens again, tell an administrator.",
  ],
  case_unseen: [
    "This case rests on something you can't see, so you can't judge what would tell of its sources.",
    "Ask an owner who can see all of it.",
  ],
  thinking_moved: [
    "Something here was judged again, or its words changed, since you read it.",
    "Read it again, then judge it.",
  ],
  draft_aside: ["This draft has been set aside.", "Take it up again first."],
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
  act_differs: [
    "The new determination judges another event or another office.",
    "Make it on its own, and leave this one as it is.",
  ],
  act_unshown: ["Nothing shows that this was done.", "Cite the passage of a document that shows it."],
  addressed_unshown: [
    "Nothing shows that this part was put right.",
    "Cite what shows it, or say that it has not been put right.",
  ],
  already_revised: ["A later version has taken this one's place already.", "Open the newer one, and change that."],
  amount_malformed: [
    "One of these amounts isn't a plain number, the most is less than the least, or the currency isn't a three-letter code.",
    "Write each amount in figures, the least first, and a currency such as USD.",
  ],
  calculation_for_team: [
    "This calculation goes by acts of an office, or by events that somebody picked, or whether it does can't be told now. No case, letter or filing can carry that.",
    "Keep it for your team, and choose another here.",
  ],
  calculation_stale: [
    "This calculation was made too long ago to be read back whole.",
    "Make it again, and choose the new one.",
  ],
  cause_of_no_breach: [
    "A cause is given, and as far as you can see the evidence doesn't show of any rule that it was not followed.",
    "Leave the cause out until it does.",
  ],
  already_carried: ["This waits for the case's next edition already.", "There is nothing more to do."],
  carried_unknown: [
    "Nothing of that kind waits for a case that you can see, or it waits no more.",
    "Reload the page to see what still waits.",
  ],
  cause_own_act_only: [
    "Only your team's own acts show this, and those can't show what brought it about.",
    "Cite what somebody else said, did or recorded. Without that, you may still tell the order of events.",
  ],
  nothing_to_carry: [
    "This is nothing that a case may state now: a later record took its place, it isn't said to be put right, nothing held shows it any more, or the evidence no longer shows that the rule wasn't followed.",
    "Look at it as it now stands. If something changed for the better, record that, and carry it.",
  ],
  own_acts_unreadable: [
    "Whether this is your team's own act can't be told right now.",
    "Try again. If it goes on, leave out what brought the change about.",
  ],
  success_unknown: ["There is no such record of success that you can see.", "Go back to the list."],
  success_unshown: ["Nothing shows what changed.", "Cite a passage or an answered question that shows it."],
  cause_unshown: [
    "Nothing shows this cause.",
    "Cite what shows it, or leave it out: the determination then says that the cause isn't established.",
  ],
  comparison_unknown: [
    "There is no such comparison that you can see, or it was used or set aside already, or it is of another act.",
    "Choose one from the list of those still open.",
  ],
  consequence_unknown: ["There is no such record of harm that you can see.", "Go back to the determination."],
  cure_stands: [
    "Something is linked already as what put this right, and that still stands.",
    "End that link first, if it was made in error.",
  ],
  cure_unknown: [
    "There is no such cure that you can see, or its link was ended already.",
    "Go back to the determination it was linked to.",
  ],
  denominator_missing: [
    "This calculation doesn't say what it is out of, so it doesn't show how often a rule was kept.",
    "Choose one that says how many cases it counts and out of how many.",
  ],
  determination_moved: [
    "Something this determination rests on has changed since you read it.",
    "Read it again as it now stands, then decide.",
  ],
  determination_superseded: [
    "A later determination has taken this one's place.",
    "Open the latest one, and act on that.",
  ],
  determination_unsettled: [
    "This determination reads undetermined, since something it rests on no longer stands or can't be read.",
    "Look at it again first, and say whether what was found still holds.",
  ],
  escalation_unknown: ["There is no such escalation that you can see.", "Go back to the list."],
  escalation_moved: [
    "This escalation has changed since you read it: its stage, how it stands, the judgment in force, a reply that waits, or what its ending asks.",
    "Read it again as it now stands, then decide.",
  ],
  breach_withheld: [
    "Something that this rests on is withheld from you, or the event of the act was withdrawn, so you aren't told all of what the evidence shows here.",
    "If the act's page says that its event was withdrawn, bring that back first. Else ask somebody on the project who may see it to do this.",
  ],
  already_escalated: ["This is being escalated already.", "Open that escalation, and go on there."],
  breach_ended: [
    "The escalation of this has ended for good.",
    "If the office acts so again, record a determination of that act, and escalate that one. If the evidence on this act has changed, make a new determination in this one's place first.",
  ],
  escalation_over: [
    "This escalation has already ended or been stopped.",
    "Reopen it first, if it was stopped. One that ended stays ended.",
  ],
  stage_takes_none: [
    "No action is attached at the stage this stands at.",
    "Actions are attached while you notify the office, use legal tools, or seek political accountability.",
  ],
  not_of_this_breach: [
    "This action doesn't rest on the determination that is escalated here, or it only asks for records or comment, or thanks.",
    "Have the action rest on that determination first, or choose another. It need not carry Civicsmith's statement.",
  ],
  already_attached: ["This action is attached already.", "Open the escalation that has it."],
  not_the_office: [
    "At this stage the action has to go to the office that acted, and this one goes to another.",
    "Choose an action addressed to that office.",
  ],
  purpose_refused: [
    "What the action is for is said at the last stage, and there alone.",
    "Choose one of the five purposes at that stage, and leave it out at any other.",
  ],
  norm_not_pursued: [
    "At the last stage at least one rule is named that this escalation is about, and at any other none.",
    "Choose among the rules that this escalation is about.",
  ],
  office_not_elected: [
    "The profile of your place says that this office isn't elected, so it can't be asked to act as an elected one.",
    "Choose an elected office, or another purpose.",
  ],
  office_not_oversight: [
    "Nothing says that this office oversees the one that acted.",
    "Choose one of the offices shown as overseeing it, or record that this one does.",
  ],
  not_evaluating: [
    "A response is judged only at the stage for judging it.",
    "Move the escalation on to that stage first, once it is proposed.",
  ],
  response_refused: [
    "What you found doesn't go with the replies you named: one of them isn't the office's own words, or was taken back, or none is named where one has to be, or one where none may.",
    "Name the replies that you judge, and none where nothing came back.",
  ],
  not_unanswered: [
    "It can't be found that nothing came back: a reply waits to be judged, or no date that the office owed has passed for certain without one.",
    "Judge the reply, or wait until the date has passed.",
  ],
  escalation_not_open: [
    "This escalation doesn't move while it is suspended, stopped or ended.",
    "Resume it first if it is suspended, or reopen it if it was stopped.",
  ],
  stage_unreachable: ["No step leads there from the stage it stands at.", "Choose one of the stages shown as next."],
  stage_not_proposed: [
    "What that stage asks for isn't in the record yet, as far as you can see.",
    "See what is still wanted, and record it first.",
  ],
  pursuit_not_so: [
    "That can't be done from how this escalation stands.",
    "Only an open one is suspended, only a suspended one resumed, and only a stopped one reopened.",
  ],
  compliance_not_restored: [
    "Not all that this is about is shown to be put right, or none of it is: where the evidence shows no breach, nothing was put right.",
    "Link what put each act right: a later act by which the office followed the rule, or its own document that shows the act undone. Where the evidence shows no breach at all, end it as no breach.",
  ],
  consequences_not_addressed: [
    "What came of this isn't all put right, or nothing is recorded of it.",
    "Say of each part how it was put right. If no harm came of it, record a part that says so.",
  ],
  breach_not_cleared: [
    "The evidence doesn't show that there was no breach: one of these rules reads otherwise than followed, or than asking nothing of this act, or doesn't read so on every part of it that wasn't followed; or that changed so lately that its history doesn't tell it yet; or the latest determination doesn't stand.",
    "Bring what is missing to the rule's questions, or look at the determination again. If a rule came to read otherwise just now, try again tomorrow. If its questions don't ask any more about a part that wasn't followed, you can stop pursuing it. What was put right since ends as put right, and not as no breach.",
  ],
  findings_missing: ["No finding is named for this to rest on.", "Choose at least one."],
  norm_not_in_force: [
    "This rule was not in force on the day of the act.",
    "Choose the version that was, or check the date of the act.",
  ],
  norms_malformed: ["No rule is named, or the same one twice.", "Name each rule once."],
  not_a_breach: [
    "The evidence doesn't show here that this act didn't follow that rule, so nothing is recorded as done by it.",
    "Choose a rule that wasn't followed. If harm was recorded before, and the evidence now shows that the rule was followed or asked nothing here, on all of it that had not been followed, say of that harm that it measured zero.",
  ],
  not_a_cure: [
    "What you chose doesn't show that this was put right.",
    "Choose the determination of a later act by which the same office followed the same rule; if the dates don't say which act came first, say so between the two events. Or choose the passage of the office's own document that shows the act undone; first record from that document who wrote, sent or signed it, and on what day.",
  ],
  person_not_named: [
    "This passage doesn't name that person, as the document is read now.",
    "Choose the passage that names them, or say first whom the name in it means.",
  ],
  not_for_this_project: [
    "This document can't be used in this project: it is limited to others.",
    "Have it opened to this project first, or use another.",
  ],
  laid_malformed: [
    "This isn't what the question asks for: a kind of document it doesn't name, or a day, a count or a search that is missing or not wanted.",
    "Check what the question takes.",
  ],
  laid_already: ["This was brought to the question already.", "There is nothing more to do."],
  nothing_to_leave_out: [
    "There is nothing there to leave out, or it was left out already.",
    "Reload the page to see what counts.",
  ],
  reads_there: [
    "It can't be left out for this reason: the document itself says otherwise.",
    "Bring it to the question as what it is. If it records another event, split that off first.",
  ],
  no_such_sum: [
    "No such other sum of money stands in that document before this question, or none was named.",
    "Reload the page to see the sums that still need a word from you.",
  ],
  statement_not_current: [
    "Civicsmith's own statement in this text doesn't stand as it is written there.",
    "Prepare a new version, which takes what Civicsmith states now. If the action carries another statement than that, change the action first. If no case states that the rule was not followed, prepare the case, or take the statement off the action.",
  ],
  words_accuse: [
    "Your words say whether somebody followed a rule, or call somebody a liar, guilty or the like. Civicsmith alone states the first, from the evidence, and nobody states the second. A quotation may say it only where the passage you name as showing it has those words.",
    "Say what happened and what shows it. Whether a rule was followed stands in Civicsmith's own statement.",
  ],
  handed_not_asked: [
    "This paper isn't here as what the keeper of the record wrote, or nobody has to say who gave it to your team.",
    "Reload the page to see what counts.",
  ],
  handed_fetched: [
    "Civicsmith fetched this copy itself, so nobody's word on who gave it counts here.",
    "If an office also handed you the paper, scan that one and bring it instead.",
  ],
  handed_source_unnamed: [
    "Your team doesn't name the person who gave it this paper. Saying by whom and when would tell of them.",
    "Look for a copy on the public body's own site.",
  ],
  handed_said_already: [
    "Another member has said already who gave your team this paper.",
    "Look at the paper, and agree if what they said is right. If it isn't, ask them to change it.",
  ],
  handed_by_member: [
    "That is the handle of a member. A member brought the paper in, and didn't give it to your team.",
    "Name the office, or the role of whoever gave it.",
  ],
  handed_day_refused: [
    "The day on which your team is said to have got this paper can't be right: it is no day of the calendar, or comes before the paper's own day, or after the day on which this copy came in.",
    "Give the day on which the office handed the paper over.",
  ],
  handed_changed: [
    "What was said of this paper was changed or taken back, or its file is another one now.",
    "Reload the page, and look at it as it stands now.",
  ],
  handed_own_word: [
    "You said this yourself, so another member has to agree to it.",
    "Ask somebody in the project to look at the paper.",
  ],
  handed_agreed_already: ["Another member has agreed to this already.", "There is nothing more to do."],
  handed_not_yours: [
    "Another member said this, and they are on the team still.",
    "Ask them to take it back. If the paper doesn't belong here, you can leave it out of the question.",
  ],
  nothing_missing: ["Nothing of that is missing any more, as far as you can see.", "Reload the page to see what is."],
  question_not_open: [
    "This question is no longer open: it was answered, set aside or divided.",
    "Reopen it, or ask another.",
  ],
  unit_differs: [
    "This figure is in another unit or currency than the part, or says none.",
    "Choose the unit the figure is in, or another figure.",
  ],
  account_unknown: [
    "The project has nothing of that kind that you can see.",
    "Go back to what its members recalled and reported.",
  ],
  member_not_joined: ["This member takes no part in the project.", "Choose one of its members."],
  milestone_unknown: [
    "The project has no such milestone, or it was taken off.",
    "Go back to the project's milestones.",
  ],
  not_in_account: [
    "These words aren't in what they are said to be from, or that was taken back or removed.",
    "Quote them exactly, or write the claim in your own words.",
  ],
  not_yours_to_withdraw: [
    "Only whoever gave this can take it back, and a status report nobody takes back.",
    "Ask its author. What may not be held at all can be removed for good.",
  ],
  nothing_to_undo: [
    "There is nothing of that change left to undo.",
    "Look at what the project has selected now, and change that.",
  ],
  own_words_unchecked: [
    "Your words can't be checked here yet, so they aren't kept.",
    "Keep them outside Civicsmith for now.",
  ],
  waits_for_nothing: [
    "A milestone has to wait for something.",
    "Choose a question or a step, or take the whole milestone off.",
  ],
  bar_unchanged: ["The project's bar is that already.", "There is nothing more to do."],
  set_moved: [
    "What you chose from a search holds other things now than when you saw it.",
    "Look at it again, or say that you want it as it is now.",
  ],
  moved: [
    "Somebody has changed this since you read it, or there is something new to look at.",
    "Read it again as it now stands, then decide.",
  ],
  not_concluded_here: ["The project has no conclusion here that stands.", "Conclude first."],
  not_drawn_on: [
    "The project doesn't draw on this question, or no longer does.",
    "Have it draw on the question first.",
  ],
  stance_aside: ["The project set this question aside.", "Take it up again for the project first."],
  stance_concluded: [
    "The project stands concluded on this question.",
    "Take the project's conclusion back first, if that is what you mean.",
  ],
  stance_unchanged: ["The project stands so already.", "There is nothing more to do."],
  cause_unknown: [
    "One of these reasons to look again no longer stands, or you can't see it.",
    "Reload the page to see what stands now, then say what you found.",
  ],
  cause_withheld: [
    "Something that changed here is withheld from you, so you can't say that all of it was looked at.",
    "Ask a member of the project who can see it to look.",
  ],
  not_flagged_here: ["Nothing here waits to be looked at.", "Reload the page to see what does."],
  objective_missing: ["The project has no objective.", "Write the objective first."],
  condition_missing: ["The project's objective has no condition.", "Write what would decide it first."],
  need_malformed: [
    "Part of the condition isn't filled in, or what it says is out of range.",
    "Look at the part named, and fill it in.",
  ],
  need_unknown: ["The condition has no such part now.", "Reload the page to see what it asks."],
  watch_unchanged: ["The project's sources are watched, or not, just as you ask.", "There is nothing more to do."],
  project_closed: ["The project is closed, so its work isn't watched.", "Ask an owner to open it again first."],
  not_empty: ["This project already holds something of its own.", "Create another project, and begin there."],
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
    "There is no such use of a statement that you can see.",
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
  project_unknown: ["There is no such project that you can see.", "Choose one from your list of projects."],
  question_unknown: ["There is no such question that you can see.", "Go back to the list of questions."],
  reading_gone: [
    "What this reader sent has been discarded or removed, or is missing from your team's copy.",
    "There is nothing more to do.",
  ],
  reading_unknown: [
    "There is nothing from a reader by that name that you can see.",
    "Go back to the draft's comments.",
  ],
  stated_as_refused: ["The assistant never drafts a sentence of this kind.", "Write it yourself."],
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
  photo_was_public: [
    "This photo was public, so a case shows it as it is and nothing in it is covered.",
    "There is nothing to mark. Reload the page to see how it stands.",
  ],
  not_the_author: ["Only the member who wrote this can do that.", "Ask that member."],
  nothing_to_attest: [
    "There is no typed or read text here to vouch for.",
    "Look at the picture or the member's account itself.",
  ],
  nothing_to_translate: ["No reading gives any words here to translate.", "Look at the original."],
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
  place_without_text: [
    "No reading gives any words at this place.",
    "Cite the picture itself, or type out what it says.",
  ],
  quote_absent: ["The words quoted are not there, letter for letter.", "Copy them from the place itself."],
  quote_missing: [
    "The assistant cited a place and gave none of its words.",
    "Set the proposal aside, or cite the place yourself.",
  ],
  file_replaced: [
    "This document has another file now than the one you opened.",
    "Open it again, then say what is in it.",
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
    "What you named to show the difference is not part of the finding, or is one of the two sides, which can show only a difference in time or in how settled each is.",
    "Name something else that shows it.",
  ],
  no_wrong_side: [
    "Both sides are findings that projects still stand on, so neither can simply be marked wrong here.",
    "Ask the other project to look at it with you.",
  ],
  not_a_contradiction: [
    "This question was not opened from a contradiction, or you can't see both its sides.",
    "Conclude it as you would any question.",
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
  pair_members_only: [
    "One of these documents holds text that stays inside your team, so no one else can be asked to compare them.",
    "Compare the two yourself.",
  ],
  pair_unformed: [
    "These two can't be compared now. One of them may have changed, or have no words that can be given.",
    "Go back to the list.",
  ],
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
  edition_not_standing: ["This edition was withdrawn, or a newer one replaced it.", "Begin from the current edition."],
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
    "This copy can't be taken any further: its time is over, or it was ended before that, as when an administrator withdraws a complete one.",
    "Start a new copy if you still need one.",
  ],
  export_incomplete: ["Part of this copy has not been taken yet.", "Let it finish; the page shows what is left."],
  export_unknown: ["There is no copy of the record by that name.", "Go back to the list of copies."],
  file_altered: ["A file is not the one the copy says it holds, or arrived damaged.", "Take that file again."],
  file_unnamed: ["Nothing in the copy names that file.", "Take the pages of the record first."],
  kind_unread: ["This copy is of a kind that yours can't read.", "Install the newest Civicsmith and try again."],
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
  source_page_altered: [
    "A page of the locked parts is not as it was made.",
    "Give that page again, from the copy as it was first taken.",
  ],
  page_malformed: ["A page of the copy can't be read.", "Give that page again, from the copy as it was first taken."],
  page_misplaced: ["A page of the copy belongs somewhere else.", "Give the page that belongs here."],
  page_out_of_order: ["The pages of the copy have to follow one another.", "Go on from the last page taken."],
  part_fault: ["Part of the copy's list of contents is missing or damaged.", "Take that part again."],
  range_out_of_order: ["The pieces of the file have to follow one another.", "Go on from the last piece taken."],
  asking_absent: [
    "No complete copy is signed for that can begin now: none was, or the last was withdrawn, waited too long or has had its copy.",
    "Ask an administrator of your team to sign for one, or take a reduced copy.",
  ],
  asking_other: [
    "Another complete copy was signed for meanwhile, or this is not the last one.",
    "Reload the page, and go by the one it shows.",
  ],
  asking_over: [
    "This complete copy is finished, withdrawn or out of time, or was signed for before your team's record was put back here.",
    "Nothing is left to withdraw. Sign for another if your team needs one.",
  ],
  copy_underway: [
    "A complete copy of your team's record is being taken now.",
    "Wait until it is finished, or withdraw it first.",
  ],
  day_unsuitable: [
    "By that day members would have too little time to choose a passphrase, or whoever takes the copy too little to finish it, or it is no day in the calendar.",
    "Choose a day between the first and the last that are possible now.",
  ],
  signer_unaccepted: [
    "Whoever signed for this complete copy is no administrator now, or the key they signed with is not approved any more.",
    "Ask an administrator of your team to sign for another, or take a reduced copy.",
  ],
  source_page_unknown: [
    "That page is not among the locked parts of the copy as they now stand.",
    "Ask how far the copy is, and take the pages it names.",
  ],
  sources_unready: [
    "What is held of your team's sources, and words that may name who gave something, can't all be locked for a complete copy yet.",
    "Tell an administrator of your team: a part of your team's Civicsmith is not set up, or not working. A reduced copy can still be taken.",
  ],
  team_unrecorded: [
    "Your team's short name is not recorded yet, so nothing can be signed for it.",
    "Record it first, then sign.",
  ],
  readings_unready: [
    "A part of the record can't be read for copying yet.",
    "Tell an administrator of your team: a part of your team's Civicsmith is not set up, or not working.",
  ],
  action_over: ["This action has ended.", "Reopen it, or begin a new one."],
  answer_day_missing: ["The letter names no day by which you ask for an answer.", "Choose a day."],
  passage_removed: [
    "This letter quotes a document that was removed for good.",
    "Write the next version without that quotation.",
  ],
  blank_open: ["The letter still has blanks to fill.", "Fill in each one named here."],
  blank_unknown: ["The letter has a blank Civicsmith does not recognize.", "Choose blanks from the list."],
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
    "The packet is about nothing, holds something only a defense packet does, or names another action or project than its own.",
    "Choose what it is about, and check what is in it. For another action or project, make a new packet.",
  ],
  packet_moved: [
    "Since you read the packet, another version was made, or words of it were removed.",
    "Read it again as it now stands, then decide.",
  ],
  packet_unknown: ["There is no such packet that you can see.", "Go back to the list of packets."],
  packet_withheld: [
    "The packet holds something you can't see, or has to disclose it, so you can't take it out.",
    "Ask a member who can see it.",
  ],
  risk_unstated: [
    "Nobody has said how much harm a wrong filing could do, and this action says that a rule was broken.",
    "Say it first.",
  ],
  sentence_contradicted_held: [
    "A sentence says something other than what it cites.",
    "Rewrite it. It can't be sent as it stands.",
  ],
  sentence_small_count: [
    "A sentence says a number under ten, and it cites something that rests, or once rested, on a count of people by race, sex, age or the like in a list that isn't known to have been public, or on a workbook, of which that can't be told.",
    "Say “fewer than ten”, give a wider group, or count in a list that was public. Where a workbook counted in such a list, have Civicsmith count in the list itself, without the workbook. A number that counts something else goes into a sentence of its own that cites what shows it. Each sentence is named here.",
  ],
  exhibit_lists_people: [
    "An exhibit reads as a list of people by race, sex, age or the like, by the heading of a column in it or by what a member said of a photo, and isn't known to have been public.",
    "Say where anybody can get it, if anybody can; of a photo, say that where it was marked. Whoever began the letter or kept a version of it can't say it while a member who did neither may approve it: that member says it, and sends the letter. Or give figures in its place: ten or more, or “fewer than ten”. The exhibit goes once no sentence rests on it, nor the action itself. Where a heading alone tells it, as “Race” over the contests of an election, and no value under it names a race, a sex or the like, you may say that it lists nobody, and why. Where the table plainly holds only figures by group, you may say that, and why. If nothing is offered, give the figures in the letter's own words. Each such document is named here.",
  ],
  list_unknown: [
    "You said of a document that it is no list of people, or that anybody can get it, and that isn't asked of it here, or you said it twice.",
    "Read the letter again as it now stands, then decide.",
  ],
  detail_unsaid: [
    "The letter tells of an address, a phone number or an email address, and you haven't said whether to leave it in; or you took one out that stands in its words or in a stake printed with it.",
    "Say of each that it stays. To take one out of the letter's words, change the letter; out of a stake, change the stake. The name of a document you can leave out here. Each is named here.",
  ],
  sentence_unknown: [
    "The letter has no such sentence, or one is named twice.",
    "Read it again as it now stands, then decide.",
  ],
  sentence_stay_unsaid: [
    "A figure, a day, a name or a quotation in the letter is in nothing that its sentence cites.",
    "Say why the sentence stays as it is, or change the letter. Each is named here.",
  ],
  sentence_unresolved: [
    "A sentence that was pointed out has not been dealt with.",
    "Change it, or say why it stands. Each is named here.",
  ],
  template_not_offered: [
    "This template is for another kind of action or another purpose, is not in use, or is a briefing.",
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
  text_withheld: [
    "The letter rests on something you can't see, so it can't be checked for you, nor say all that it must.",
    "Ask a member who can see it to approve and send it. Where a sentence named here says a number under ten, it may pass without that number, or citing something else.",
  ],
  words_removed: ["The words of this version were removed for good.", "Write a new version."],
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
  // Plans.
  aside_not_so: ["This scenario is set aside already, or isn't.", "Read the plan again to see how it stands."],
  checkpoint_not_due: [
    "This checkpoint can't be judged yet: its phase hasn't started, its day hasn't come, or neither can be told.",
    "Read the scenario to see what the phase waits for.",
  ],
  checkpoint_unknown: ["The scenario has no such phase, or that phase has no checkpoint.", "Read the scenario again."],
  date_on_clock: [
    "This date stands among the dates of the action that the option started.",
    "Ask to be reminded of it there.",
  ],
  documenting_not_begun: [
    "Nobody has begun to document what this option is about.",
    "Document it first, or say why this goes before it. Any reason is taken.",
  ],
  matter_not_live: [
    "This is no longer something to plan for: the question was set aside or divided, or a later determination took its place.",
    "Choose what stands in its place.",
  ],
  matter_planned: [
    "Another plan of the same project is about this already.",
    "Work on that plan, or close it before you take this up here.",
  ],
  matters_malformed: [
    "No matter is named, or one is named twice.",
    "Name at least one thing the plan is about, each once.",
  ],
  not_its_determination: [
    "This matter can't become that determination, or was never suspected first.",
    "Choose the determination that took the earlier one's place, or add this as a matter of its own.",
  ],
  offer_unknown: ["What this option serves has no such offer.", "Choose one of the offers shown beside the matter."],
  option_date_unknown: ["The option has no such date.", "Read the option again, and choose one of its dates."],
  option_not_chosen: ["Your team hasn't chosen this option.", "Choose it first."],
  option_not_outward: [
    "This option speaks to nobody outside the team, so it starts no action.",
    "Prepare it here, and mark it done.",
  ],
  option_started: [
    "This option was started, so what it says stays as it is.",
    "Change the action it started, or write another option.",
  ],
  option_unknown: ["The plan has no such option.", "Read the plan again, and choose one of its options."],
  outcome_unknown: [
    "The determination judges no such rule that you can see.",
    "Read the determination, and choose a rule it judges.",
  ],
  outcome_says: [
    "This matter was determined, so the evidence says whether it may be a violation, and no member does.",
    "If something is missing there, lay it before the rule's questions on the determination.",
  ],
  pause_not_so: [
    "The plan is paused already, or isn't, or no day was set to look at it again.",
    "Read the plan again to see how it stands.",
  ],
  phase_malformed: [
    "This phase isn't described completely, has the key of another, or could only start after itself.",
    "Check when it starts, and after which phase.",
  ],
  phase_option_not_chosen: [
    "An option newly put in this phase isn't one your team has chosen.",
    "Choose the option first, or leave it out of the phase.",
  ],
  plan_moved: ["The plan changed since you read it.", "Read it again, then make your change."],
  reminder_refused: [
    "A reminder can be asked for only of a date that a chosen option has and that is still owed, while its plan isn't closed.",
    "Choose the option first, or take one of the dates it has.",
  ],
  requirement_missing: [
    "An option that lobbies has to name the rule already there that it would restore or enforce.",
    "Name that rule, or say that the option doesn't lobby.",
  ],
  support_unknown: [
    "The proposal names nothing it was reasoned from, or something that isn't held or that you can't see.",
    "Name a question, a determination, a rule, a consequence or an earlier plan of the same project.",
  ],
  support_is_hunch: [
    "What the proposal rests on is a team's declared view, or a question with nothing but hunches under it, and neither can support an option.",
    "Name what the record shows, or first find evidence for the question.",
  ],
  rhythm_malformed: [
    "How often to review the plan can't be read.",
    "Choose how often, by the week, the month or the year.",
  ],
  scenario_unknown: ["The plan has no such scenario.", "Read the plan again, and choose one of its scenarios."],
  tier_not_for_this: [
    "How much harm a wrong filing could do is said only of a legal option.",
    "Leave it out, or make the option a legal one.",
  ],
  // The assistant.
  account_off: [
    "The account that would pay for this is switched off.",
    "Ask its owner to switch it on, or work without the assistant.",
  ],
  account_stopped: [
    "The account that would pay for this was stopped, because it would have cost your hosting account money.",
    "Ask an administrator to look at the account, or work without the assistant.",
  ],
  answer_absent: ["This work brought no answer to judge.", "Judge one that answered."],
  asked_elsewhere: [
    "That can't be asked over this, or it is started in another way.",
    "Open the question or the project it is about, and ask there.",
  ],
  assistant_unavailable: [
    "Your team's Civicsmith has no assistant, or it is switched off.",
    "Do this yourself. Everything can be done without the assistant.",
  ],
  bounds_malformed: [
    "How much it may do has to be a whole number, and no more than this kind of work may take.",
    "Choose a smaller number, or leave it as it was.",
  ],
  declined: [
    "The AI declined to do this, by rules of its own.",
    "Choose another AI for the account, or another account, or do it yourself.",
  ],
  field_not_drafted: [
    "The assistant writes nothing for this field: it is for your own words, or for an act that can't be taken back.",
    "Write it yourself.",
  ],
  find_absent: ["There is no such find that you can see.", "Go back to the question to see what was found for it."],
  free_amount_used: [
    "What the built-in AI does for nothing is used up for today, and no other account serves this.",
    "Try again tomorrow, connect an account, or ask an administrator whether the team will pay for more.",
  ],
  limit_reached: [
    "A limit leaves the account no room for this, and no other serves it.",
    "Wait until the limit begins again, or, where it is one that the account's owner set, ask them to raise it.",
  ],
  login_not_callers: [
    "You are not signed in at that place, or may not use that sign-in.",
    "Sign in there first, then let the assistant use it.",
  ],
  member_not_served: [
    "The assistant can't work for this member now.",
    "Ask an administrator whether their account here is active.",
  ],
  no_account: [
    "Nobody has connected an account the assistant could work with.",
    "Connect one of your own, ask an administrator to connect one, or work without the assistant.",
  ],
  no_ai_offered: [
    "None of the AIs this account reaches may be used for this work.",
    "Choose another AI for the account, or another account.",
  ],
  no_credit: [
    "The account has no credit left at its provider, and no other serves this.",
    "Ask the account's owner to add credit there, then to test the connection.",
  ],
  not_waited: ["This work isn't waiting for that.", "Open it to see what it waits for now."],
  payer_not_agreed: [
    "Another account would pay for this, and you have not agreed to that yet.",
    "Look at who would pay and what it may cost, then agree or leave it.",
  ],
  pick_not_open: [
    "You can't use that account here now.",
    "Choose one of the accounts offered, or wait for the provider.",
  ],
  project_kept_away: [
    "This project keeps its material away from AI.",
    "Do this yourself, or ask an owner of the project why.",
  ],
  provider_down: [
    "The provider is not answering, or very slowly.",
    "Wait, choose another account, or work without the assistant.",
  ],
  recipient_not_told: [
    "You have not been told yet who would receive what is sent.",
    "Read who receives it, then go on.",
  ],
  remade_elsewhere: [
    "The work to be done again was over something else.",
    "Open what it was about, and do it again there.",
  ],
  remade_unknown: ["There is no such earlier work that you can see.", "Start it as new work."],
  remakes_itself: ["Work can't be done again by itself.", "Choose the earlier work it is to take the place of."],
  room_taken: [
    "What is left within the account's limit is taken by work already under way.",
    "Try again once that work has ended.",
  ],
  runs_over: [
    "You have as much of the assistant's work open as you may have at once.",
    "Stop something you no longer need, or wait until some of it ends.",
  ],
  shown_changed: [
    "This is not what you were shown before you agreed, or you were shown it too long ago.",
    "Look again at what it would take, then start it.",
  ],
  subject_absent: ["There is nothing here to ask about that you can see.", "Go back, and choose it again."],
  unattended_ruled_out: [
    "The provider of this account doesn't allow work while nobody is there, and no other account serves this.",
    "Stay on the page while it works, or choose another account.",
  ],
  use_switched_off: [
    "The account that would pay doesn't pay for this kind of work.",
    "Ask its owner to allow it, or use an account of your own.",
  ],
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
  plan_closed: ["This plan was closed, and stays closed.", "Begin another plan."],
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
  act_absent: ["Nothing by that number was done to this script.", "Reload it to see what was done."],
  recording_carries_more: [
    "The recording holds more than the screens you were on and the acts you pressed.",
    "Record the walk again. This is a fault of the page if it goes on: tell an administrator of your team.",
  ],
  screen_unknown: ["A step is on a screen that Civicsmith doesn't have.", "Leave that step out, or record it again."],
  script_approved: ["This script is your team's own, or was approved already.", "Put it in use when it is ready."],
  script_file_altered: [
    "What this file says was changed after it was shared.",
    "Ask the other team for the file again.",
  ],
  script_file_unreadable: [
    "This file is not a wizard script shared from Civicsmith, or is too large.",
    "Ask the other team for the file again.",
  ],
  script_malformed: [
    "The script has no name or no steps, has more steps than fit, or a text in it is too long or more than one line.",
    "Check its name and each step.",
  ],
  script_not_approved: [
    "Another team shared this script, and nobody on your team has approved it yet.",
    "Read it, and approve it if it suits your team.",
  ],
  script_retired: ["This script is retired.", "Put a version of it in use again first."],
  script_unknown: ["Your team has no such script.", "Go back to the list of wizards."],
  script_words_gone: [
    "What this version said was removed for good.",
    "Choose another version, or record the walk again.",
  ],
  step_concludes: [
    "A step offers words where the member alone has to judge: beside an act that takes no draft or can't simply be taken back, or beside none.",
    "Take those words out of the step.",
  ],
  step_not_recorded: [
    "A step is on a screen, or at an act, that nobody recorded for this script.",
    "Record the walk again onto this script to add a step.",
  ],
  step_unexplained: ["A step doesn't say what it is, or why it is needed.", "Write both, each in a line."],
  trip_never_returns: ["A side trip leads back to this same script, so it would never end.", "Choose another wizard."],
  trip_unknown: ["A step leads to a wizard that isn't offered.", "Choose one in use, or leave the side trip out."],
  version_in_use: ["This version is in use already.", "There is nothing more to do."],
  wizard_text_differs: [
    "This isn't the text of the wizard as Civicsmith has it now.",
    "Reload the page, and copy the wizard again.",
  ],
  wizard_unknown: ["There is no such wizard to use.", "Go back to the list of wizards."],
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
  reasons_withheld: [
    "This reading rests on something you can't see, which keeps you from concluding on it.",
    "On the question's own page, write another reading from it: yours leaves out what you can't see. Or ask a member who can see all of it.",
  ],
  concluded_elsewhere: [
    "This question is answered by settling the contradiction or the matter it came from.",
    "Open that instead.",
  ],
  conclusion_stands: ["This question's own answer still stands.", "Reopen the question first."],
  connection_underived: [
    "The connection cited can't be worked out again as it was.",
    "Look at the connection, and cite it as it now stands.",
  ],
  drawings_untold: [
    "Your team's record was put back a short time ago, and the projects haven't all said yet which questions they use.",
    "Try again in a little while.",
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
  held_unmarked: [
    "This already rests on that thing on the other side, and one of the two would be a hunch and the other not.",
    "Change or take back the other one first.",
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
    "Leave the grade out or choose one no stronger than the record's, or add what would earn it.",
  ],
  needs_the_hunch: [
    "Without this hunch nothing is left that supports the answer.",
    "Add something else that does first.",
  ],
  no_passage: [
    "This does not rest on a passage in a document, so there is no narrower part to choose and no other copy of it to take.",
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
  question_earlier: [
    "This question came from an earlier Civicsmith, so it can be read here but not changed.",
    "Ask it again as a new question, and work on that.",
  ],
  question_moved: ["The question has changed since you read it.", "Read it again as it now stands, then decide."],
  question_over: [
    "This question holds as much as it can, so there is no room for what you wrote.",
    "Say it in fewer words, or divide the question.",
  ],
  regrouping_unexplained: ["The reasons were grouped before, and you did not say why that should change.", "Say why."],
  requirement_held: ["A question already asks about that requirement.", "Open the one named here."],
  requirement_unknown: ["There is no such rule, or part of one, that you can see.", "Choose it again."],
  rested_on: ["Something else rests on this question.", "Change what is named here first."],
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
  suggestion_set_aside: ["A member set this suggestion aside.", "Take it up first, as you would any suggestion."],
  target_limited: [
    "What you cite is limited to certain projects, and this question is not.",
    "Decide whether the question should be limited too, or cite it all the same.",
  ],
  target_retired: [
    "What you cite has been retired, withdrawn, dismissed, divided or deleted.",
    "Cite what took its place.",
  ],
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
  other_project: [
    "The proposal is for another project, or for the whole team.",
    "Take it up for what it was made for. For another project, set up one of your own there.",
  ],
  act_standing: [
    "This is already so, or has moved past the point where that can be done.",
    "Open it to see where it stands.",
  ],
  act_unknown: ["There is no such watched address, request or sweep that you can see.", "Go back to the list."],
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
  fields_refused: [
    "Some of what you entered needs another look.",
    "Each field is marked. Look up the page for the first of them.",
  ],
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
  logo_does_not_open: ["This picture does not open.", "Save it again as a picture, or choose another."],
  logo_not_a_kind: ["A logo must be one of the kinds of picture named here.", "Save it as one of those."],
  logo_too_large: ["This picture is too large for a logo.", "Make it smaller."],
  text_refused: ["The text is empty, too long, or has more than one line.", "Shorten it to one line."],
  warning_unshown: [
    "You had not been told that those your team examines will be able to read this.",
    "Read the note, then decide.",
  ],
  finding_unknown: ["This edition has no such finding.", "Look at the findings it lists."],
  copy_incomplete: ["Part of the copy is still to be given.", "Give the pages and files still missing."],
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
  product_not_tied: [
    "You have added no such result to this step, that you can see.",
    "Reload the step. Only whoever added a result can take that back.",
  ],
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
  aim_unknown: [
    "Something this directs work at is not in your team's record, or is not something you can see.",
    "Choose it again, or leave it out.",
  ],
  aims_over: [
    "This names more people, bodies and places, or more progressions, than fit here.",
    "Leave out some of them.",
  ],
  aspiration_retired: ["This was retired, and stays as it is.", "Say what you want to achieve now in a new one."],
  aspiration_unknown: [
    "There is nothing of this kind that you can see.",
    "Go back to the list of what your team wants to achieve.",
  ],
  departure_unchanged: ["Your project's stand on this is already so.", "There is nothing more to do."],
  goal_closed: ["This goal was closed, and stays as it is.", "Set a new goal."],
  goal_unknown: ["There is no such goal.", "Go back to the list of goals."],
  link_unchanged: ["This is already said of your project and this goal.", "There is nothing more to do."],
  no_contact: [
    "These two do not touch each other, or not any more.",
    "Reload the page to see which ones touch each other now.",
  ],
  not_the_teams: [
    "This is not your whole team's, so there is nothing for a project to depart from.",
    "Choose one of your team's.",
  ],
  not_your_aspiration: ["This is another member's own.", "Say what you want to achieve in one of your own."],
  thing_unknown: ["There is no such thing that you can see.", "Go back to the list, and choose it again."],
  about_over: ["This names more things than fit here.", "Leave out some of them."],
  ends_missing: [
    "This kind of hypothesis joins two different things, and two were not given.",
    "Choose both, or choose another kind.",
  ],
  for_another_project: [
    "A check noticed this for another project.",
    "Decide on it there, if you take part in that project.",
  ],
  hypothesis_unknown: ["There is no such hypothesis that you can see.", "Go back to the question to see those held."],
  hypothesis_withdrawn: ["This hypothesis was withdrawn.", "Hold one like it anew."],
  made_unknown: ["There is no such thing that you can see.", "Choose it again."],
  not_the_holder: [
    "This hypothesis is another member's.",
    "Hold one of your own, or say what speaks for or against this one.",
  ],
  note_unknown: ["You keep no such note.", "Go back to the list of your notes."],
  noticed_unknown: [
    "No check notices this now, or it is not something you can see.",
    "Go back to the list to see what is noticed now. What was decided of it before stays.",
  ],
  noticed_undecided: ["Nobody has decided on this, so there is nothing to bring back.", "Read the list again."],
  noticed_unread: [
    "It can't be told just now whether this is still noticed.",
    "Try again in a few minutes. If it keeps happening, tell an administrator of your team.",
  ],
  outside_a_run: ["The assistant can do this only in a run that a member started.", "Start a run first."],
  project_missing: ["This is taken into a project's objective, and no project is named.", "Choose the project."],
  proposal_kept: [
    "This proposal is kept to a hidden project, and taking it up here would show it outside.",
    "Take it up in that project, or open it to your team.",
  ],
  proposal_not_kept: [
    "This proposal is kept to no project, so there is nothing to open.",
    "Take it up as you would any other.",
  ],
  side_by_side_miscounted: [
    "That is more hypotheses than can be set side by side, or none.",
    "Choose at least one, and no more than fit.",
  ],
  unmeasured: [
    "It isn't known how often this AI is wrong at this, or it is wrong too often.",
    "Choose an AI that passed the test for it.",
  ],
  subject_refused: [
    "What was looked for can't be recorded, or is something you can't see.",
    "Say again what you looked for.",
  ],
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
    "Say which columns hold the amount, from whom the money comes, to whom it goes, and its kind.",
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
  estimate_over: [
    "More of this sample has been judged than an estimate can be worked out from.",
    "Draw a smaller sample, of up to 2,000.",
  ],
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
    "These cells hold formulas, overlap others already used, or do not form a rectangle; or a phone number or street address was left out of one of them.",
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
  schema_refused: [
    "The table can't be made with its columns described like this.",
    "Look at what is named here, and change that.",
  ],
  nothing_chosen: [
    "Nothing is chosen for this to be worked out from.",
    "Choose a table, a document, a figure or a calculation. The assistant looks for nothing else.",
  ],
  out_of_reach: [
    "Something you chose is limited to a project, and this isn't asked for in that project.",
    "Name the project it is limited to, or leave it out.",
  ],
  kept_from_assistant: [
    "Some of this document's text is kept inside the team, so the assistant can't read it.",
    "Read it yourself, and state what it says.",
  ],
  suggestions_off: [
    "You have not switched on the assistant's suggestions.",
    "You can switch them on in your settings.",
  ],
  table_over: ["This table is too large to read in.", "Use a smaller part of it."],
  duty_without_acts: [
    "No event sets this running, so it has no acts to put in a table.",
    "Choose a duty that something sets off, or make a table of how a power was used.",
  ],
  occurrences_unread: [
    "Not everything that sets this duty off, or meets it, could be read.",
    "Try again in a few minutes. If it keeps happening, tell an administrator of your team.",
  ],
  measure_refused: ["This table can't be measured in this way.", "Change what you ask, or choose another table."],
  not_a_measure: [
    "This calculation is none of the measures Civicsmith makes of what an office did.",
    "Open the calculation to see its own steps.",
  ],
  subject_class_refused: [
    "Those concerned can't be grouped by this table.",
    "Choose another table or column, or group them another way.",
  ],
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
    "This holds what looks like a telephone number, which your team's record doesn't keep here.",
    "Take it out.",
  ],
  street_address_in_text: [
    "This holds what looks like a street address, which your team's record doesn't keep here.",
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
  proceeding_withdrawn: [
    "One of these two was withdrawn already, as entered twice.",
    "Open it to see which one stands for it.",
  ],
  proceeding_held: ["This proceeding has already been entered.", "Correct what is there."],
  proceeding_kind_unknown: [
    "The places your team works in name no such kind of proceeding, or they disagree on it.",
    "Choose one from the list, or say that it is of no kind that your places list.",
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
    "Nobody has matched up this table's columns, or this row does not say from whom the money comes or to whom it goes.",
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
  figures_wait: [
    "Sources give more than one figure for the same thing, and nobody has said which counts.",
    "Choose which counts. Where two figures may be one amount, say on their pages whether they are.",
  ],
  choice_unknown: [
    "What was chosen to count isn't one of these figures, or two were chosen for one amount.",
    "Choose one of the figures named for each amount.",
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
  not_one_figure: [
    "These figures can't be recorded as one amount: what their sources say of them differs.",
    "Compare what is named here. Nothing more need be said of them, unless one was entered wrongly.",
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
  same_standing: ["That is what your team says of these figures already.", "There is nothing more to do."],
  stage_mismatch: [
    "That stage does not fit this kind of money.",
    "A stage is given for money already committed, spent, billed, paid or collected, and only then.",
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
  outside_refused: [
    "An office can't be recorded as outside this. What is wrong is named here.",
    "Choose a policy, a law or a standard of the body that the office is part of, or that body.",
  ],
  reliance_refused: [
    "This can't be recorded as something the office relied on. What is wrong is named here.",
    "Choose a policy or a commitment and a decision of this office's, and mark the passage in a document that shows the decision.",
  ],
  portion_held: [
    "This rule already has a part of that name, or had one that was withdrawn.",
    "Open the rule. Where the part was withdrawn, its name takes only the same passages again; other words are entered by correcting the rule.",
  ],
  portion_not_in_text: [
    "That passage is not in the text of this rule, or not in the part of it named.",
    "Mark it in the rule's own text, and inside the part where one is named.",
  ],
  portion_unknown: ["This rule has no such part, or it was withdrawn.", "Open the rule to see its parts."],
  proposal_adopted: ["This proposal has already been taken up.", "There is nothing more to do."],
  proposal_set_aside: ["A member has already set this proposal aside.", "Take it up if you now think it is right."],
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
  correction_refused: [
    "It isn't said whether this corrects the entry it replaces or follows it, or it is said where nobody asks.",
    "Say it where the text of the entry it replaces is kept with your members, and nowhere else.",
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
  limit_not_open: [
    "There is no limit here that waits for a member to confirm it.",
    "Open the rule again to see how its limit stands.",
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
  stated_day_refused: [
    "A day is the law's only where a law or an order states it, a report's only where the duty comes of a report's recommendation, and a contract's only where it comes of a clause.",
    "Name the law or the order that states the day, or say whose day it is.",
  ],
  matters_over: ["There are too many matters in one request.", "Choose fewer, up to 200."],
  nothing_matched: ["Nothing that you can see is said to have met this.", "There is nothing to take back."],
  not_a_pay_obligation: ["This is not a duty to pay, so no payments are matched to it.", "Choose a duty to pay."],
  not_a_power: ["This is not a power, something an office may choose to do.", "Choose a power."],
  not_a_use: ["This event is not a use of a power.", "Choose a decision, a waiver or an assessment."],
  not_an_office: ["That is not an office.", "Choose the office itself."],
  not_set_against: ["This duty sets no limit that payments could be compared with.", "Choose one that does."],
  obligation_unknown: ["There is no such duty or power that you can see.", "Go back to the list."],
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
  not_placed: ["There is no such item in this stage that you can see.", "Reload the page."],
  progression_unknown: ["There is no such course of stages, or no such version of it.", "Choose one from the list."],
  recurrence_unknown: ["There is no such repeating date that still stands.", "Reload the page."],
  rule_unknown: ["The places your team works in have no such rule for counting days.", "Choose one from the list."],
  event_from_source: [
    "This event comes from a public register that your team follows, so it can't be withdrawn here.",
    "If something became of it, say so.",
  ],
  events_not_joined: [
    "No event was joined here that you can part.",
    "Reload the page. It may have been parted already.",
  ],
  events_joined: [
    "These are all the sources of one of two events that were joined.",
    "Leave it as one event, or choose other sources.",
  ],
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
    "The site did not answer, or what it gave can't be read.",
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
    "This is not a file of that register: its headings are others.",
    "Choose the document again, or the register it belongs to.",
  ],
  plan_counting: ["The rows are still being counted.", "Wait for the count, or stop it."],
  plan_stale: [
    "What is said of the register, or which period a file covers, has changed since you planned this.",
    "Plan it again.",
  ],
  nothing_under_way: ["It is not being read just now.", "There is nothing more to do."],
  unwatchable: ["This can't be watched.", "Open it to see why. You can have it read again yourself."],
  period_unconfirmed: [
    "Nobody has said which period this file covers, and no row comes in before a member has.",
    "Say it. Where neither the file nor its site does, name the first and the last day of its rows.",
  ],
  file_misstated: [
    "What you say of this file can't be so: a period or a day is none, a period ends before it begins, or the words for how final it is are missing, too long, or not at the place named.",
    "Put right the part named here.",
  ],
  source_file_unknown: ["There is no such file of a register that you can see.", "Go back to the register's files."],
  file_being_kept: ["Rows of this file are still being taken in.", "Try again in a few minutes."],
  row_unknown: ["There is no such row.", "Search the register again."],
  row_being_kept: ["A file with this row in it is still being taken in.", "Try again in a few minutes."],
  not_same_data: [
    "These two files don't cover the same, or are one file, so what one has and the other hasn't is no change.",
    "Choose two files of one part of the register and one period.",
  ],
  no_difference: ["This row doesn't differ between the two files.", "Cite the row itself, or choose other files."],

  // What offices said and decided on their acts.
  act_unread: [
    "It can't be told whether this act is there, because not everything it rests on could be read.",
    "Try again in a few minutes. If it keeps happening, tell an administrator of your team.",
  ],
  acts_over: ["There are too many acts in one request.", "Choose fewer, up to 200."],
  already_said: [
    "This is held already, from the same words or document.",
    "Open it. If it is wrong, withdraw it first.",
  ],
  not_a_waiver: [
    "This use of a power is not a waiver, so it has no scope, conditions or end.",
    "State the reason or what the office decided.",
  ],
  not_of_the_act: [
    "Nothing says that this document has to do with this act.",
    "Say first that the document attests the event, if it does.",
  ],
  part_not_of_occurrence: [
    "Of what a rule asked, only the reason the office gave is stated.",
    "What an office decided is stated of a use of its power.",
  ],
  statement_withdrawn: ["This is withdrawn already.", "There is nothing more to do."],
  stated_there: [
    "This document is held to state something of this already.",
    "Open that statement. If it is wrong, withdraw it first.",
  ],
  words_not_there: ["The document's text doesn't hold these words.", "Copy them exactly as the document has them."],

  // canon:2x4bv8 — Why the evidence is shared and the thinking is not
  difference_untold: [
    "This difference can't be cited yet: one of the two files was read only for a project that not everyone could see then.",
    "Bring in that file for the whole team first. Until then you can cite the row as it stands in each file.",
  ],
  file_damaged: [
    "The file is damaged, ends too early, or is no archive that can be opened.",
    "Try again later, or get the file once more from the register's own site.",
  ],
  not_in_archive: [
    "The archive has no file of that name, or has several and none was named; or the file is no archive.",
    "Name the file inside the archive, or none if it is no archive.",
  ],
  file_locked: ["The file is locked with a password.", "Get a copy that is not locked."],
  sheet_unknown: ["The spreadsheet has no sheet of that name.", "Choose one that it has."],
  file_too_large: [
    "The spreadsheet is larger than Civicsmith reads.",
    "Look for the same rows as plain text, which may be larger.",
  ],
  beginning_too_long: [
    "The file's first row doesn't end within the part that Civicsmith reads to tell how it is written.",
    "Look at the file, and say how its rows are parted.",
  ],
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
  warnings_unconfirmed: [
    "This file is risky to open, and you have not confirmed every warning.",
    "Read the warnings, and confirm each; or use the safe view.",
  ],
  scan_pending: ["The file is being checked once more before it opens.", "Try again in a moment."],
  not_made: ["There is no such view or copy.", "Ask for one first."],
  words_too_long: ["The search is too long.", "Use fewer words."],
  web_unreached: [
    "The page was not reached before the assistant's work ended.",
    "Open the page yourself, or ask again.",
  ],
  web_unreadable: [
    "What that address holds is no web page whose words can be read here.",
    "Capture it, so that Civicsmith can read it as a document.",
  ],
  search_no_credit: [
    "What pays for this search engine is used up.",
    "Choose another search engine, or ask an administrator.",
  ],
  search_refused: ["The search engine refused the search.", "Try other words, or another search engine."],
  search_unreached: [
    "The search engine did not answer.",
    "Try again in a few minutes. If it keeps happening, tell an administrator of your team.",
  ],
  already_deleted: ["This was deleted already.", "There is nothing more to do."],
  already_withdrawn: ["Every edition named was withdrawn already.", "There is nothing more to do."],
  deletion_moved: ["What you were told about this deletion has changed since.", "Read it again before you delete."],
  document_barred: [
    "This document can't be published as things stand.",
    "See what keeps it back, or leave the document out.",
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
    "This entry can't be taken back. A withdrawal and a deletion stand, and so does an entry that gives or ends the right to have responses listed, or that takes another back.",
    "Add a later entry that says what has changed.",
  ],
  entry_misdated: [
    "The day of this entry can't be right. It lies too far ahead, or before something the entry is about.",
    "Check the days in it, then prepare it again.",
  ],
  entry_stale: ["Another entry or edition was published since you prepared this.", "Prepare it again and sign it."],
  entry_too_long: [
    "This is longer than an entry of the docket may be, and nothing is ever cut.",
    "Shorten what you wrote. What a new edition says has changed is quoted whole, so a very long one can't be listed.",
  ],
  file_being_destroyed: [
    "A file this would publish is being destroyed just now, because what carried it was deleted.",
    "Try again in a few minutes.",
  ],
  file_there: [
    "The file of this is here. It did not stay behind.",
    "Read it, then file it or say why it isn't a response.",
  ],
  file_not_carried: ["The document's copy did not reach the published record.", "Prepare it again and sign it."],
  cause_not_so: ["That isn't so of this filing.", "Choose the reason that applies."],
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
  material_unlawful: [
    "This would show a document that your team deleted because it may not be held.",
    "Leave the document out. If it may be held after all, an owner of the case's project can let it be published again, with why.",
  ],
  bytes_unknown: [
    "Your team no longer holds the original of a document this would publish, so nobody can tell whether it is one that was deleted because it may not be held.",
    "Bring the original in again, or leave the document out.",
  ],
  numbers_unsure: [
    "This copy of your team's Civicsmith was put back, and something may have been published after it was made. Nothing new can be numbered in this case until that is known.",
    "Compare the case with what your team's old public address or a reader's copy shows. An owner of its project then says what was published.",
  ],
  material_unknown: [
    "None of the editions named carries that document.",
    "Look again at what each edition carries. One that gives only a document's fingerprint has nothing to destroy.",
  ],
  must_be_listed: [
    "A response or a statement from somebody a case is about, or from somebody given the same right, has to be listed in public.",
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
  edition_names_nobody: [
    "This edition lists nobody as the one the case is about, and that name isn't in its text.",
    "If the text names them in other words, give those. Otherwise file it as from somebody else. An owner of the case's project can give them the same right as somebody a case is about.",
  ],
  not_the_filer: [
    "Only the member who filed this, or an owner of the case's project, can take it back.",
    "Ask one of them.",
  ],
  nothing_carried: ["The entry carries no copy to delete.", "Look again at what the entry carries."],
  not_refused: [
    "Nothing keeps this document from being published: no deletion of it, or of the same file, stands in the way.",
    "There is nothing more to do.",
  ],
  nothing_owed: [
    "The docket has nothing left of this to list. It may have been listed since.",
    "Reload the page to see what is still to be done.",
  ],
  nothing_replaced: [
    "What this is said to replace was not listed as received without its text, or came from somebody else.",
    "Choose the earlier response it was sent in place of, or say that there is none.",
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
    "Nobody has said that this names a private person, gives a person's home address or phone number, or has a whole copy of a standard that is sold in it, so nothing calls for listing it without its text.",
    "List it as it is. If it does name one or give one, say so first in what is filed. If its file still has to be opened for a standard that is sold, open it and say what is in it.",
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
  check_untaken: ["Nobody has taken this check yet.", "If you were asked for it, take it first."],
  check_taken: ["Another member has taken this check already.", "There is nothing more to do here."],
  nobody_to_ask: [
    "No other member who may see this has given that as their field.",
    "Choose another field, or ask a member yourself.",
  ],
  recipient_unfit: [
    "That member can't be given this: they are not active, or may not see what it is about.",
    "Choose another member.",
  ],
  task_anothers: ["This is not yours to do. It is with the member named here.", "Ask them, or an administrator."],
  item_anothers: ["This is not yours to end. It is with whoever is named here.", "Ask them, or an administrator."],
  not_marked_done: [
    "This isn't marked done by itself: it leaves the list by an act of its own.",
    "Open it, and take the act it leads with.",
  ],
  item_done: ["This was marked done already.", "What was lately done shows who marked it and when."],
  task_resolved: ["This was done already.", "Open it to see who did it and when."],
  asked_already: [
    "You asked for this already, and it isn't done yet.",
    "It is in your queue, unless another member has taken it. Do it from there, or mark it done and ask again.",
  ],
  asked_over: ["This can't be done now, so the assistant isn't started on it.", "Your queue says why, beside it."],
  not_for_assistant: [
    "The assistant can't take this: it doesn't do this kind of work, or no AI account serves you for it.",
    "Do it yourself. Everything can be done without the assistant.",
  ],
  asked_taken: ["Another member has this already.", "There is nothing more for you to do here."],
  asked_untaken: ["You haven't taken this, so it isn't yours to give away.", "Take it first, if you want to do it."],
  asked_not_shared: [
    "This isn't shared: it stays with whoever asked for it, or is for a project that you haven't joined.",
    "Ask for the same yourself, if you want to do it.",
  ],
  asked_with_assistant: [
    "The assistant has this, so it stays with you for now.",
    "Stop the assistant first, or wait until it has ended.",
  ],
  asked_recipient_unfit: [
    "That member can't be given this: they are not active, may not see all of it, or haven't joined the project it is for.",
    "Choose another member of the project.",
  ],
  asked_unknown: [
    "This isn't yours to do now, what it is about is gone, or you can't see all of it.",
    "Open the page again to see what is there now.",
  ],
  task_unknown: ["There is no such thing to do that you can see.", "Go back to your list."],
  class_not_set_aside: [
    "Only what was noticed can be set aside for a project.",
    "Do what this one asks, pass it on, or mute it for yourself where it offers that.",
  ],
  kind_not_set_aside: [
    "This kind is not set aside for a project.",
    "Use what it offers itself, or mute it for yourself.",
  ],
  told_to_one_member: ["This was told to you alone, so no project sets it aside.", "Mute it for yourself."],
  no_project_home: ["This bears on no project that could set it aside.", "Mute it for yourself."],
  not_under_project: [
    "This is not on that project's list, or no longer.",
    "Choose a project that it is under, or go back to your list.",
  ],
  to_do_not_muted: [
    "Something to do can't be muted, since somebody is waiting for it.",
    "Do it, pass it on, or put off its question or project.",
  ],
  until_malformed: ["That is not a day, or not a time.", "Choose a day from the calendar."],
  until_passed: ["That day has begun already, or that time has passed.", "Choose a later day."],
  cannot_hold: [
    "That member can't be given this document: it is you, or they are not active, or have joined no project that you can see into and that it, or something that goes with it, is limited to.",
    "Choose another member. What is limited to another project is handed on first, by itself.",
  ],
  no_ocr_worker: [
    "Your team's Civicsmith has no program that reads pictures of pages.",
    "Ask whoever installed it to add one.",
  ],
  picture_not_readable: [
    "No program here can read a picture of this kind.",
    "Bring the document in as a file of another kind.",
  ],
  nothing_unread: ["Nothing is left to read here.", "There is nothing more to do."],
  pictures_malformed: [
    "No picture is named, one is named twice, or there are too many at once.",
    "Choose each picture once, and fewer of them.",
  ],
  picture_is_page: [
    "This picture is the whole page, so the page is read in its place.",
    "Ask for the page to be read.",
  ],
  ...OUTSIDE_REFUSALS,
  ...STAYING_REFUSALS,
  ...LOCKED_COPIES_REFUSALS,
} satisfies Readonly<Record<OfOps | OfTheDoor | OfOthers, RefusalPair>>;

/** A text about a norm, refused by the norms' core, by a package that passes the core's refusal on, or by such a package
 *  of a text of its own. It names every cause of the core's, since the same code of such a package stands for both, though
 *  a text of the package's own may be refused for fewer. */
const NORM_TEXT_MALFORMED = [
  "The text is empty, longer than fits, has more lines than it may, is a reason that begins with a web address, or says where you looked by more of an address than its site.",
  "Write something, shorten it, or put a word of your own before the address. Nothing is ever cut off for you.",
] as const satisfies RefusalPair;

/** A text refused by a package that takes no reason beginning with a web address, since nothing there can cut it later. */
const REASON_TEXT_MALFORMED = [
  "The text is empty, longer than fits, or is a reason that begins with a web address.",
  "Write something, shorten it, or say why before you give the address. Nothing is ever cut off for you.",
] as const satisfies RefusalPair;

/** The codes by which a package means something else than the others do, by its folder's name. */
// canon:bectt8 — A refusal reads as the standard sentence for its condition, then the act's own recommendation of what to do next or instead
export const OWNERS_REFUSALS = {
  "counsel-packets": {
    words_accuse: [
      "These words say whether somebody followed a rule, call somebody a liar, guilty or the like, or give themselves out as Civicsmith's. No member says that: the evidence shows what happened, and Civicsmith states whether a rule was followed.",
      "Say what happened and what shows it: not that the clerk failed to post a notice, but that none was posted; not that the manager lied, but what was said, on which day, and what the record shows. In a theory for a lawyer, write \"whether\". Words you quote must stand, in quotation marks, in a passage that a determination of this packet was made on. A document recorded as what your team sent, or a copy of it, can't be quoted: if it was recorded so by mistake, take that entry back and record the letter itself. Where a reply repeats your letter's words, quote more of the reply, with words of its own. If a quotation is still refused, leave it out, and name the document for the lawyer to read.",
    ],
    sentence_small_count: [
      "These words say a number under ten, and something that the packet is about rests, or once rested, on a count of people by race, sex, age or the like in a list that isn't known to have been public, or on a workbook, of which that can't be told. Nothing in a packet says what a number counts, so one that counts something else is refused too.",
      "Say “fewer than ten”, give a wider group, or leave the number out and name the document: the lawyer gets each document whole. Or count in a list that was public. Where a workbook counted in such a list, have Civicsmith count in the list itself, without the workbook.",
    ],
  },
  action: {
    claim_unknown: [
      "This claim is not one of the questions that the action rests on or carries further.",
      "Choose one of its questions, or add this one to what the action rests on first.",
    ],
    level_unknown: ["That is not a level at which laws are made.", "Choose one of those offered."],
  },
  "action-dates": {
    claim_unknown: [
      "This claim is not one of the questions that the action rests on or carries further.",
      "Choose one of its questions, or add this one to what the action rests on first.",
    ],
    level_unknown: ["That is not a level at which laws are made.", "Choose one of those offered."],
  },
  filings: {
    detail_unknown: [
      "The letter tells of no such address, phone number or email address, or one is named twice.",
      "Read it again as it now stands, then decide.",
    ],
    words_accuse: [
      "These words say whether somebody followed a rule, call somebody a liar, guilty or the like, or give themselves out as Civicsmith's. No member says that: the evidence shows what happened, and Civicsmith states whether a rule was followed.",
      "Say what happened and what shows it: not that the clerk failed to post a notice, but that none was posted; not that the manager lied, but what was said, on which day, and what the record shows. In a letter you may quote a document that says it: in quotation marks, in a sentence that cites the reply, the finding or the determination it belongs to. A document recorded as what your team sent, or a copy of it, can't be quoted: if it was recorded so by mistake, take that entry back and record the letter itself. Where a reply repeats your letter's words, quote more of the reply, with words of its own.",
    ],
  },
  projects: {
    person_unacknowledged: [
      "What this writes names a person who holds no public role.",
      "Say that you mean to name them, or leave them out.",
    ],
  },
  "project-journal": {
    person_unacknowledged: [
      "These words name a person who holds no public role.",
      "Say that you mean to name them, or leave the name out.",
    ],
  },
  analysis: {
    capture_unknown: ["There is no capture of that address that you can see.", "Capture the address first."],
    table_unknown: ["There is no such table that you can see.", "Go back to the list of tables."],
    finding_unknown: ["The check of this workbook reported no such thing.", "Look at what the check lists."],
    text_malformed: REASON_TEXT_MALFORMED,
  },
  "analysis-proposals": {
    capture_unknown: ["There is no capture of that address that you can see.", "Capture the address first."],
    table_unknown: ["There is no such table that you can see.", "Go back to the list of tables."],
    finding_unknown: ["The check of this workbook reported no such thing.", "Look at what the check lists."],
    text_malformed: REASON_TEXT_MALFORMED,
  },
  authority: {
    nothing_to_expunge: [
      "There are no such words that you can see, or they are already gone.",
      "Reload the page to see what is still there.",
    ],
  },
  calendar: {
    fact_unknown: ["The places your team works in hold no such local fact.", "Choose one from the list."],
    text_malformed: REASON_TEXT_MALFORMED,
  },
  capture: {
    words_malformed: [
      "The text is empty, longer than fits here, has more than one line where one line is kept, or is a reason that begins with a web address.",
      "Write something, shorten it, put it on a single line, or say why before you give the address.",
    ],
  },
  "case-drafts": {
    entry_unknown: ["That list has no such entry.", "Read the draft again and choose an entry it has."],
  },
  "case-checks": {
    text_malformed: REASON_TEXT_MALFORMED,
  },
  "case-evidence": {
    text_malformed: REASON_TEXT_MALFORMED,
  },
  "case-preparation": {
    not_held: [
      "This case has its check no more: it was ended or voided, or it is published.",
      "Prepare it again if you need it.",
    ],
    case_unseen: [
      "This case rests on something you can't see, so you can't agree to it.",
      "Ask an owner who can see all of it to share it with you, or to leave it out. You can also say what you object to.",
    ],
    nothing_there: [
      "There is no such reason or objection that you can see, or it is already gone.",
      "Reload the page to see what is still there.",
    ],
    text_malformed: REASON_TEXT_MALFORMED,
  },
  "case-signing": {
    not_held: [
      "The check of this case no longer holds, or it can't be told just now whether it does.",
      "If something changed, prepare the case again. If it can't be told, try again in a few minutes.",
    ],
    signature_refused: [
      "A signature does not match what is to be signed in this case, or can't be judged here.",
      "Sign the case again with your current key.",
    ],
    case_not_ready: [
      "The case can't be published as it stands: a check fails, or something is still needed.",
      "Settle what is named here, then prepare it again.",
    ],
    case_too_large: ["The case is longer than a case may be.", "Shorten the draft, then prepare it again."],
  },
  citing: {
    opens_to_team: [
      "Not everybody who sees this question sees this suggestion, and taking it up here would show it to them for good.",
      "If that is what you want, accept it and show the team; if not, leave it or set it aside.",
    ],
    not_limited: ["Everybody who sees this question sees this suggestion already.", "Accept it as any other."],
  },
  content: {
    not_an_owner: [
      "The member who wrote this has left, so only an owner of its project can do this now.",
      "Ask one of the project's owners.",
    ],
    words_malformed: [
      "The text is empty, longer than fits here, or is a reason that begins with a web address.",
      "Write something, shorten it, or say why before you give the address.",
    ],
  },
  contracts: {
    text_malformed: REASON_TEXT_MALFORMED,
  },
  "contradiction-acts": {
    hunch_uncleared: [
      "This version rests on something that the question now holds as a hunch that was never cleared.",
      "Write another version from this one, in which that stays a hunch, and conclude on that.",
    ],
    words_missing: [
      "You gave no words of your own for something you did not take from a recommendation.",
      "Say in your own words how the two differ.",
    ],
  },
  datasets: {
    capture_unknown: ["There is no capture of that address that you can see.", "Capture the address first."],
    table_unknown: ["There is no such table that you can see.", "Go back to the list of tables."],
    set_unknown: ["There is no such set or sample that you can see.", "Go back to the list of sets."],
    ids_over: ["There are too many things for one set.", "Choose fewer, up to 100,000."],
    text_malformed: REASON_TEXT_MALFORMED,
  },
  docket: {
    day_malformed: DOCKET_DAY_MALFORMED,
    filed_already: DOCKET_FILED_ALREADY,
    text_malformed: REASON_TEXT_MALFORMED,
  },
  "docket-signing": {
    day_malformed: DOCKET_DAY_MALFORMED,
    entry_unknown: DOCKET_ENTRY_UNKNOWN,
    text_malformed: REASON_TEXT_MALFORMED,
    words_accuse: [
      "What is written for this entry says whether somebody followed a rule, or calls somebody a liar, guilty or the like. It would stand on the public docket for good.",
      "Say what happened and what shows it. To take back something that said so, say that it was wrong, without repeating the words. Leave a quotation that says it to the document the entry carries. If the words stand in something filed, change them there.",
    ],
  },
  entities: {
    text_malformed: REASON_TEXT_MALFORMED,
  },
  export: {
    signature_refused: [
      "The signature does not match what is signed for this copy, or was not made with a key of yours that is approved.",
      "Sign again with your current key, over the words as they are shown.",
    ],
    part_unknown: ["This export has no part of that number.", "Go back to the export to see its parts."],
    reason_malformed: [
      "The reason is empty, longer than fits, or begins with a web address.",
      "Say why in your own words, or shorten it.",
    ],
  },
  feed: {
    // What the assistant refuses a request with that is given to it.
    request_absent: [
      "The assistant can't take this: it may not read all that this is about.",
      "Do it yourself, or ask for less at once.",
    ],
    case_unknown: ["There is no such question or project that you can see.", "Go back to your list."],
  },
  "file-safety": {
    hold_unknown: ["There is no such held file that you can see.", "Go back to the list of held files."],
    words_malformed: [
      "The reason is empty, longer than fits here, or begins with a web address.",
      "Write something, shorten it, or say why before you give the address.",
    ],
  },
  find: {
    term_malformed: [
      "The phrase to look for is empty, too long, or holds no letter or digit.",
      "Enter a word or a short phrase.",
    ],
  },
  "follow-readings": {
    policy_over: [
      "This policy was replaced or withdrawn, or is no longer held from a public address, so watching it has ended.",
      "Open the policy that replaced it.",
    ],
    reading_unknown: ["There is no such reading that you can see.", "Open what you follow to see its readings."],
  },
  following: {
    key_malformed: ["The name of the field is empty or too long.", "Choose one of the fields offered."],
  },
  gathering: {
    hand_over_absent: [
      "The time for sending this file is over, or it was sent already.",
      "Begin again where you said how it came.",
    ],
    letter_malformed: [
      "A copy received from someone can't be given that grade.",
      "Choose one of the letters offered for received copies.",
    ],
    part_unknown: ["The page has no such part.", "Open the page again and choose a part it shows."],
    words_malformed: [
      "The text is empty, longer than fits here, has more than one line where one line is kept, or is a reason that begins with a web address.",
      "Write something, shorten it, put it on a single line, or say why before you give the address.",
    ],
  },
  "litigation-holds": {
    text_malformed: REASON_TEXT_MALFORMED,
  },
  import: {
    not_accepted: ["A finding named here is not accepted, or no longer.", "Reload the page to see which are."],
    nothing_there: ["There is nothing at that place that you can see.", "Reload the page to see what is there."],
    text_malformed: REASON_TEXT_MALFORMED,
  },
  "breach-effects": {
    day_malformed: [
      "That is not a day in the calendar, the last day comes before the first, or it lies ahead.",
      "Check both days. One that isn't known may be left open.",
    ],
    fact_withdrawn: ["This figure was withdrawn.", "Choose another figure, or say yourself how much it was."],
    text_malformed: REASON_TEXT_MALFORMED,
  },
  "norm-answers": {
    nothing_asked: [
      "This rule has no list of questions here that could be answered now, or no such question.",
      "Open the rule to see what is asked and why.",
    ],
    text_malformed: REASON_TEXT_MALFORMED,
  },
  determinations: {
    not_a_contradiction: [
      "This question wasn't opened from a contradiction, or you can't see both its sides.",
      "Name what is required and what was done yourself.",
    ],
    text_malformed: REASON_TEXT_MALFORMED,
  },
  escalation: {
    entry_unknown: [
      "There is no such reply that you can see, on any action attached here.",
      "Read the escalation again, and choose among the replies that wait.",
    ],
    not_a_breach: [
      "The evidence shows of no rule here that it wasn't followed, so there is nothing to escalate.",
      "Open the determination to see what the evidence shows.",
    ],
  },
  plans: {
    plan_unknown: ["There is no such plan that you can see.", "Go back to the list of plans."],
    preparation_unknown: [
      "The plan lists nothing of that name to prepare.",
      "Read the option again to see what it needs.",
    ],
    text_malformed: REASON_TEXT_MALFORMED,
  },
  "plan-replies": {
    plan_unknown: ["There is no such plan that you can see.", "Go back to the list of plans."],
    text_malformed: REASON_TEXT_MALFORMED,
  },
  assistant: {
    mark_unknown: ["That is not an answer this work gave.", "Open the work again to see its answers."],
    nothing_there: [
      "There is no such work of yours, and no such find that you can see.",
      "Go back to the list to see what there is.",
    ],
    request_absent: [
      "No such request waits for you, or it isn't work the assistant does.",
      "Go back to what is waiting, or do it yourself.",
    ],
  },
  "success-records": {
    case_unknown: [
      "There is no published case of this project by that name.",
      "Choose a case of the project that the record belongs to.",
    ],
    day_malformed: ["That is not a day in the calendar, or it lies ahead.", "Check the day on which it changed."],
    text_malformed: REASON_TEXT_MALFORMED,
  },
  "import-arrivals": {
    nothing_there: [
      "There is nothing of that entry here: neither what it says nor a reason listed for it.",
      "Look at the docket as it was read to see its entries.",
    ],
    text_malformed: REASON_TEXT_MALFORMED,
  },
  "import-lens": {
    text_malformed: REASON_TEXT_MALFORMED,
  },
  inquiry: {
    nothing_to_reopen: ["This question is already open.", "There is nothing more to do."],
  },
  aspirations: {
    person_unacknowledged: [
      "What this writes names a person who holds no public role.",
      "Say that you mean to name them, or leave them out.",
    ],
    nothing_there: [
      "Some of these words are not held any more, or are not something you can see.",
      "Reload the page to see what is still there.",
    ],
    text_malformed: REASON_TEXT_MALFORMED,
  },
  understanding: {
    matter_unknown: [
      "Something named here is not in your team's record, or is not something you can see, or is what no hypothesis is about.",
      "Choose it again.",
    ],
    nothing_there: [
      "Some of these words are not held any more, or are not something you can see.",
      "Reload the page to see what is still there.",
    ],
    text_malformed: REASON_TEXT_MALFORMED,
  },
  "interest-checks": {
    check_unknown: ["There is no such check, or no such version of it.", "Choose one from the list of checks."],
    text_malformed: REASON_TEXT_MALFORMED,
  },
  interpretation: {
    words_malformed: [
      "The reason is empty, longer than fits here, or begins with a web address.",
      "Write something, shorten it, or say why before you give the address.",
    ],
  },
  judgments: {
    text_malformed: NORM_TEXT_MALFORMED,
  },
  law: {
    text_malformed: NORM_TEXT_MALFORMED,
  },
  "like-cases": {
    table_unknown: ["There is no such table that you can see.", "Go back to the list of tables."],
  },
  looks: {
    part_unknown: ["That is not a part of the list of places nobody has looked.", "Choose one of the parts offered."],
  },
  money: {
    set_unknown: ["There is no such set of money figures that you can see.", "Go back to the list of sets."],
    focus_refused: [
      "This is of a project that you have not joined.",
      "Join that project first. Or start a trail of your own, outside any project.",
    ],
    text_malformed: REASON_TEXT_MALFORMED,
  },
  "money-sums": {
    text_malformed: REASON_TEXT_MALFORMED,
  },
  "norm-binding": {
    fact_unknown: ["There is no such fact about a rule that you can see.", "Open the rule to see its facts."],
    text_malformed: NORM_TEXT_MALFORMED,
  },
  norms: {
    set_unknown: ["There is no such set.", "Choose one of the sets offered."],
    fact_unknown: ["There is no such fact about a rule that you can see.", "Open the rule to see its facts."],
    text_malformed: NORM_TEXT_MALFORMED,
  },
  obligations: {
    condition_refused: [
      "Whether an amount lies within this limit can't be told.",
      "Cite figures that a source states exactly, both in one currency and the lower first, and ask for an amount that can be held.",
    ],
    matter_unknown: ["There is no such proceeding or document that you can see.", "Choose it again."],
    text_malformed: REASON_TEXT_MALFORMED,
  },
  "office-acts": {
    act_unknown: ["There is no such act that you can see.", "Open the power or the duty to see its acts."],
    statement_unknown: ["There is no such statement that you can see.", "Open the act to see what is held of it."],
    text_malformed: REASON_TEXT_MALFORMED,
    texts_unreadable: [
      "Whether the document holds these words can't be told, because its text hasn't been read whole.",
      "A member who has read the page may state them.",
    ],
    too_many: [
      "That is more acts than one request takes, or one is given twice.",
      "Choose 20 at most. You can ask again for the others.",
    ],
  },
  organisations: {
    line_unknown: [
      "There is no such position, membership or tie that you can see.",
      "Open the person's or body's page.",
    ],
    text_malformed: REASON_TEXT_MALFORMED,
  },
  people: {
    fact_unknown: ["There is no such fact about this person that you can see.", "Open the person's page."],
    text_malformed: REASON_TEXT_MALFORMED,
  },
  policies: {
    text_malformed: NORM_TEXT_MALFORMED,
  },
  "public-docket": {
    entry_unknown: DOCKET_ENTRY_UNKNOWN,
  },
  "register-imports": {
    document_limited: [
      "This document is limited to certain projects, and a register's rows, with what is said of its files, are the whole team's.",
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
    no_rows: ["The file holds no headings, or nothing that reads as rows.", "Check that it is the register's file."],
    not_connected: ["This alert service is not connected.", "Give it your team's own free key first."],
    nothing_to_expunge: [
      "There are no older words here to remove, or no member named this register.",
      "To remove what is said of a register now, correct it first.",
    ],
    part_unknown: ["The register has no such part.", "Choose one of the parts it lists."],
    plan_unknown: ["You have no such plan, or it is more than a week old.", "Plan it again."],
    reading_under_way: ["It is being read now.", "Wait until the reading ends, or stop it."],
    reason_malformed: [
      "The reason is empty, longer than fits, or begins with a web address.",
      "Say why in your own words, or shorten it.",
    ],
    reading_unknown: ["There is no such reading.", "Open what was brought in to see its readings."],
    standing_unknown: [
      "There is nothing of that name being watched that you can see.",
      "Go back to the list of what was brought in, or of the alerts.",
    ],
  },
  "register-list": {
    document_limited: [
      "This document is limited to certain projects, and the rows of a register are the whole team's.",
      "Open the document to the whole team first, if it may be.",
    ],
  },
  registers: {
    document_limited: [
      "The document that would show how final the file is, is limited to certain projects, and whoever reads the file reads it there.",
      "Name a place that the whole team may read, or open the document to the whole team first.",
    ],
    part_unknown: ["The register has no such part.", "Choose one of the parts it lists."],
    reason_malformed: [
      "The reason is empty, longer than fits, or begins with a web address.",
      "Say why in your own words, or shorten it.",
    ],
  },
  review: {
    link_unknown: ["The page has no link at that place.", "Open the page again and choose a link it shows."],
    words_malformed: [
      "The text is empty, longer than fits here, has more than one line where one line is kept, or is a reason that begins with a web address.",
      "Write something, shorten it, put it on a single line, or say why before you give the address.",
    ],
  },
  standards: {
    text_malformed: NORM_TEXT_MALFORMED,
  },
  ties: {
    not_the_author: ["Only the member who made this connection, or an administrator, can do that.", "Ask that member."],
    proposal_set_aside: [
      "A member set this same proposal aside for this theme, and nothing shows that the text has changed since.",
      "Place it there yourself if you now think it belongs.",
    ],
    rule_unknown: ["There is no such rule for finding connections.", "Choose one from the list."],
    text_malformed: REASON_TEXT_MALFORMED,
  },
  time: {
    text_malformed: REASON_TEXT_MALFORMED,
  },
  watches: {
    link_unknown: [
      "There is no such link between a plan and something watched that you can see.",
      "Go back to the plan to see what it watches.",
    ],
    plan_unknown: ["There is no such plan that you can see.", "Go back to the list of plans."],
    not_asked: ["You are not being asked about that any more.", "There is nothing more to do."],
  },
  withholding: {
    not_limited: ["The whole team can already see this document.", "There is nothing more to do."],
    not_the_receiver: [
      "You are not the member who holds this in confidence, or another member holds a file in it.",
      "Ask the member who brought it in, or who has it now.",
    ],
    words_malformed: [
      "The text is empty, longer than fits here, has more than one line where one line is kept, or is a reason that begins with a web address.",
      "Write something, shorten it, put it on a single line, or say why before you give the address.",
    ],
  },
  ...OUTSIDE_OWNERS_REFUSALS,
  "wizard-scripts": {
    act_unknown: ["A step leads to an act that Civicsmith doesn't have.", "Leave that step out, or record it again."],
  },
} as const satisfies {
  action: OwnRefusals<typeof Action>;
  "action-dates": OwnRefusals<typeof ActionDates>;
  "project-journal": OwnRefusals<typeof ProjectJournal>;
  projects: OwnRefusals<typeof Projects>;
  analysis: OwnRefusals<typeof Analysis>;
  "analysis-proposals": OwnRefusals<typeof AnalysisProposals>;
  authority: OwnRefusals<typeof Authority>;
  calendar: OwnRefusals<typeof Calendar>;
  capture: OwnRefusals<typeof Capture>;
  "case-drafts": OwnRefusals<typeof CaseDrafts>;
  "case-checks": OwnRefusals<typeof CaseChecks>;
  "case-evidence": OwnRefusals<typeof CaseEvidence>;
  "case-preparation": OwnRefusals<typeof CasePreparation>;
  "case-signing": OwnRefusals<typeof CaseSigning>;
  citing: OwnRefusals<typeof Citing>;
  content: OwnRefusals<typeof Content>;
  contracts: OwnRefusals<typeof Contracts>;
  "contradiction-acts": OwnRefusals<typeof ContradictionActs>;
  "counsel-packets": OwnRefusals<typeof Packets>;
  "breach-effects": OwnRefusals<typeof BreachEffects>;
  determinations: OwnRefusals<typeof Determinations>;
  "norm-answers": OwnRefusals<typeof NormAnswers>;
  escalation: OwnRefusals<typeof Escalation>;
  "plan-replies": OwnRefusals<typeof PlanReplies>;
  plans: OwnRefusals<typeof Plans>;
  assistant: OwnRefusals<typeof Assistant>;
  "success-records": OwnRefusals<typeof SuccessRecords>;
  datasets: OwnRefusals<typeof Datasets>;
  docket: OwnRefusals<typeof Docket>;
  "docket-signing": OwnRefusals<typeof DocketSigning>;
  entities: OwnRefusals<typeof Entities>;
  export: OwnRefusals<typeof Export>;
  feed: OwnRefusals<typeof Feed>;
  "file-safety": OwnRefusals<typeof FileSafety>;
  filings: OwnRefusals<typeof Filings>;
  find: OwnRefusals<typeof Find>;
  "follow-readings": OwnRefusals<typeof FollowReadings>;
  following: OwnRefusals<typeof Following>;
  gathering: OwnRefusals<typeof Gathering>;
  import: OwnRefusals<typeof Import>;
  "import-arrivals": OwnRefusals<typeof ImportArrivals>;
  "import-lens": OwnRefusals<typeof ImportLens>;
  inquiry: OwnRefusals<typeof Inquiry>;
  "interest-checks": OwnRefusals<typeof InterestChecks>;
  interpretation: OwnRefusals<typeof Interpretation>;
  judgments: OwnRefusals<typeof Judgments>;
  law: OwnRefusals<typeof Law>;
  "like-cases": OwnRefusals<typeof LikeCases>;
  "litigation-holds": OwnRefusals<typeof LitigationHolds>;
  looks: OwnRefusals<typeof Looks>;
  money: OwnRefusals<typeof Money>;
  "money-sums": OwnRefusals<typeof MoneySums>;
  "norm-binding": OwnRefusals<typeof NormBinding>;
  norms: OwnRefusals<typeof Norms>;
  obligations: OwnRefusals<typeof Obligations>;
  "office-acts": OwnRefusals<typeof OfficeActs>;
  organisations: OwnRefusals<typeof Organisations>;
  people: OwnRefusals<typeof People>;
  policies: OwnRefusals<typeof Policies>;
  "public-docket": OwnRefusals<typeof PublicDocket>;
  "register-imports": OwnRefusals<typeof RegisterImports>;
  "register-list": OwnRefusals<typeof RegisterList>;
  registers: OwnRefusals<typeof Registers>;
  review: OwnRefusals<typeof Review>;
  standards: OwnRefusals<typeof Standards>;
  ties: OwnRefusals<typeof Ties>;
  time: OwnRefusals<typeof Time>;
  watches: OwnRefusals<typeof Watches>;
  "wizard-scripts": OwnRefusals<typeof WizardScripts>;
  aspirations: OwnRefusals<typeof Aspirations>;
  understanding: OwnRefusals<typeof Understanding>;
  withholding: OwnRefusals<typeof Withholding>;
};
