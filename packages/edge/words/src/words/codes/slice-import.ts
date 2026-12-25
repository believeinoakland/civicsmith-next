// The words of `slice/import`'s codes.

import type * as Import from "@civicsmith/slice-import";
import type * as ImportArrivals from "@civicsmith/slice-import-arrivals";
import type * as ImportLens from "@civicsmith/slice-import-lens";
import { type At, type Codes, type Elsewhere, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Import.PublisherShown
  | Import.AddressOfTheCase
  | Import.KeysUncompared
  | At<Import.NotCome, "why">
  | Import.WithheldThere
  | Import.FileOverLimit
  | At<Import.Caveat, "code">
  | At<Import.PublisherMove, "happened">
  | At<Import.PublisherMove, "verifiedBy">
  | Import.EntryKey
  | At<Import.PublisherStanding, "lists">
  | At<Import.EditionShown, "check.keys.givenBy">
  | At<Import.EditionShown, "limit">
  | At<Import.ImportedFinding, "role">
  | At<ImportLens.OwnBar, "bar">
  | At<ImportLens.AppliedHere, "bears">
  | ImportArrivals.EntryFault
  | At<ImportArrivals.EntrySeen, "is">
  | At<ImportArrivals.DocketRead, "outcome">
  | At<ImportArrivals.DocketRead, "why">
  | At<ImportArrivals.DocketWatch, "givenBy">
  | At<ImportLens.Paired, "own">
  | At<ImportLens.RerunFinding, "underOwnLens">
>;

/** Codes of other packages among them, by the vocabulary that has their words. */
const ELSEWHERE = {
  fetch: [
    "source_refused",
    "host_held",
    "source_failed",
    "redirect_refused",
    "drive_not_a_document",
    "drive_shell",
    "private_address",
    "sign_in_asked",
    "body_too_large",
  ],
  refusal: [
    "fetch_not_callers",
    "act_not_in_force",
    "address_not_covered",
    "address_undirected",
    "address_in_confidence",
    "varied_spent",
    "unattended_paused",
    "member_gone",
    "browser_unread",
    "own_host",
    "login_absent",
    "login_other_host",
    "not_remembered",
    "secret_other",
    "opening_over",
    "charge_unshown",
    "login_not_directed",
    "charge_members_act",
    "browser_down",
    "browser_full",
    "statement_not_held",
  ],
  "case-checker": ["edition_not_checked"],
  "case-document": ["relied_on", "supporting"],
} as const satisfies Elsewhere<Met>;

export const imported = vocabulary<Met, Record<never, never>, typeof ELSEWHERE>()(
  {
    not_yet_checked: "It has not been checked yet whether this is that team's work.",
    shown: "This is that team's work.",
    key_revoked: "The key it was signed with has been revoked.",
    key_not_listed: "The team does not list the key it was signed with.",
    signature_not_held: "Its signature is wrong, did not come, or could not be checked.",
    address_of_the_case:
      "The key is listed at the address the case itself gives. Whoever made the file wrote that address.",
    publisher_unread: "because the publisher's page can't be read",
    publisher_other_team: "because the publisher's page belongs to another team",
    not_sent: "The publisher did not send it.",
    removed_here: "It was removed here.",
    withheld_there: "A court order keeps the publisher from giving it.",
    file_over_limit: "It is larger than may be taken in.",
    publisher_not_shown: "It is not shown that this is that team's work.",
    rests_on_ours: "This rests on your own team's work.",
    new_edition: "A new edition was published.",
    withdrawn: "It was withdrawn.",
    deleted: "It was deleted.",
    entry: "by an entry in the publisher's docket",
    signed_text: "by a signed text",
    of_an_edition: "Signed with the key of an edition",
    listed: "The key is listed.",
    revoked: "The key was revoked.",
    not_listed: "The key is not listed.",
    not_told: "It can't be told how the key stands.",
    this_text: "The publisher lists this edition with this very text.",
    another_text: "The publisher lists another text for this edition.",
    no_such_edition: "The publisher lists no such edition.",
    member: "The address a member gave",
    case: "The address the case itself gives",
    recreating_is_not_endorsing:
      "Recreating a finding shows that the case holds together. It never shows that the finding is true.",
    beneath: "Another finding rests on it",
    undetermined: "Undetermined",
    now: "Applies now",
    entry_malformed: "It can't be read as an entry of a docket.",
    entry_other: "It is not the entry the docket lists there.",
    signature_fails: "Its signature does not hold.",
    chain_breaks: "It does not name the entry before it as the docket lists that one, so one was left out or altered.",
    entry_replaced: "The entry of this number was read here before with another text, and that one stands.",
    takes_back_nothing: "It takes back an entry that is not there, or one that is never taken back.",
    verified: "Shown to be the publisher's",
    refused: "Not taken for the publisher's",
    withheld: "Withheld",
    expunged: "Removed here for good",
    read: "Read to its end",
    unread: "Not read",
    not_a_public_page: "The address is not a page that a team's Civicsmith serves.",
    public_format_unknown: "The page is written in a form this release does not recognize.",
    public_page_too_large: "The page is larger than is read.",
    public_page_malformed: "The page can't be read.",
    public_page_other: "The page is another than the one asked for.",
    not_published_there: "The publisher's site has no such case, or no such edition.",
    entries_gone: "The docket lacks entries that were read there before.",
  },
  ELSEWHERE,
);

export const importedFindingMark = vocabulary<Codes<Import.FindingMark>>()({
  not_yet_checked: "Not yet checked",
  recreated: "Recreated",
  recreated_in_part: "Recreated in part",
  did_not_recreate: "Did not recreate",
});

export const importedBringing = vocabulary<
  Codes<
    | At<ImportArrivals.Bringing, "state">
    | At<ImportArrivals.Bringing, "held">
    | At<ImportArrivals.BringingFor, "for">
    | ImportArrivals.BringInto
  >
>()({
  taking_files: "Waiting for its files",
  coming: "On its way",
  checking: "Being checked",
  done: "Brought in",
  stopped: "Stopped",
  failed: "Not brought in",
  new: "New to your team",
  already: "Held already",
  added: "Files were added",
  edition: "An edition of a case",
  missing: "Files that an edition lacks",
  beside: "Beside the editions your team holds",
  apart: "Apart from the editions your team holds",
});

export const importedBringingWaits = vocabulary<
  Codes<At<ImportArrivals.BringingWaits, "why">>,
  Record<never, never>,
  {
    fetch: readonly ["source_failed"];
    operations: readonly ["member_gone", "browser_unread"];
    refusal: readonly ["files_unavailable"];
  }
>()(
  {
    host_pace: "The site is being left alone for a while.",
    requests_spent: "Civicsmith can ask for no more just now, and goes on by itself.",
  },
  {
    fetch: ["source_failed"],
    operations: ["member_gone", "browser_unread"],
    refusal: ["files_unavailable"],
  },
);

/** Codes among why nothing was brought in whose words stand elsewhere, by the vocabulary that has them. */
const FAILED_ELSEWHERE = {
  import: [
    "not_a_public_page",
    "public_format_unknown",
    "public_page_too_large",
    "public_page_malformed",
    "public_page_other",
    "not_published_there",
    "withheld_there",
    "file_over_limit",
  ],
  fetch: ELSEWHERE.fetch,
  refusal: [
    "edition_expunged",
    "files_over_limit",
    "fetch_not_callers",
    "act_not_in_force",
    "address_not_covered",
    "address_undirected",
    "address_in_confidence",
    "varied_spent",
    "unattended_paused",
    "member_gone",
    "browser_unread",
    "own_host",
    "login_absent",
    "login_other_host",
    "not_remembered",
    "secret_other",
    "opening_over",
    "charge_unshown",
    "login_not_directed",
    "charge_members_act",
    "browser_down",
    "browser_full",
  ],
} as const satisfies Elsewhere<Codes<ImportArrivals.BringingFailure>>;

export const importedBringingFailure = vocabulary<
  Codes<ImportArrivals.BringingFailure>,
  Record<never, never>,
  typeof FAILED_ELSEWHERE
>()(
  {
    not_a_case_file: "None of the files given is a case file.",
    several_case_files: "The files given are parts of more than one case.",
    document_missing: "The case itself is in none of the parts given, or can't be read out of them.",
    manifest_malformed: "The case file's list of contents can't be read.",
    case_format_unknown: "This case is written in a form this release does not recognize. A newer one may.",
    case_too_large: "This is larger than any case may be.",
    version_not_held:
      "The case names a version of the grading or of the checks that this release does not hold. A newer one may.",
    case_malformed: "This is not a case that can be read.",
    case_page_differs: "The page a person reads is not the one its own facts give.",
    document_altered:
      "What was given as the case is not the one its list of contents names. The copy is damaged or was changed.",
    edition_differs: "Your team holds this edition with another text. You can bring this one in apart from it.",
    case_disagrees: "This edition does not agree with those your team holds. You can bring it in apart from them.",
    one_publisher_not_shown:
      "It is not shown that this edition and those your team holds come from one publisher. You can bring it in apart from them, or give the address of the publisher's public page.",
    project_unsaid: "Your team holds this case more than once, and this edition fits beside each. Choose one.",
    case_is_ours: "Your team published this case, so you can cite it as your own.",
    not_published_by_us: "This case bears your team's name, and your team's Civicsmith published no such case.",
    nothing_missing: "None of the files given is one the edition lacks.",
    files_never_came: "The files were waited for, and did not come in seven days.",
  },
  FAILED_ELSEWHERE,
);

export const importedCheckList = vocabulary<Codes<Import.CheckList | At<Import.CheckItem, "list">>>()({
  signatures: "Signatures",
  differs: "What is not as the case says",
  missing: "What is missing",
  otherCopies: "Other copies among the files given",
  restsOn: "Other published cases it rests on",
});

export const importedMaterialHeld = vocabulary<Codes<At<Import.ImportedMaterial, "held.state">>>()({
  filed: "Among your team's documents",
  waits: "Waiting to join your team's documents",
  held_back: "Not among your team's documents, because it is not shown whose case this is",
  not_carried: "The case names it and does not carry it",
  not_come: "It did not come",
  differs: "What came is not this document",
  removed: "Removed here for good",
});

export const importedAcceptance = vocabulary<Codes<At<Import.Acceptance, "stands.is">>>()({
  in_force: "In force",
  suspended: "Suspended, because it did not recreate in a later check",
  withdrawn: "The acceptance was withdrawn",
});

export const importedAcceptanceGiven = vocabulary<
  Codes<keyof Import.AcceptanceGiven["counts"] | Import.LeftOut>,
  Record<never, never>,
  { refusal: readonly ["did_not_recreate", "gaps_unstated", "only_beneath"] }
>()(
  {
    accepted: "Accepted by our team",
    accepted_already: "It was accepted already.",
    not_asked: "You did not choose it.",
  },
  { refusal: ["did_not_recreate", "gaps_unstated", "only_beneath"] },
);

export const importedImportActDid = vocabulary<Codes<At<Import.ImportAct, "did">>>()({
  brought_in: "Brought in",
  files_added: "Files were added.",
  document_added: "A document was added.",
  asked_to_check_again: "A member asked for a new check.",
  checked: "Checked",
  accepted: "Accepted by our team",
  acceptance_withdrawn: "An acceptance was withdrawn.",
  acceptance_kept: "An acceptance was kept.",
  documents_filed: "Its documents were added to your team's.",
  flagged: "Flagged",
  flag_cleared: "A flag was cleared.",
  watch_set: "A member began to watch its docket.",
  watch_ended: "A member stopped watching its docket.",
  publisher_moved: "Its publisher changed something.",
  expunged: "Something was removed for good.",
});

export const importedDocketWatchWhy = vocabulary<
  Codes<At<ImportArrivals.DocketWatch, "why">>,
  Record<never, never>,
  { operations: readonly ["fetching_paused", "pause_unread", "member_gone", "browser_unread"] }
>()({}, { operations: ["fetching_paused", "pause_unread", "member_gone", "browser_unread"] });

export const importedExpungedPlaceAt = vocabulary<Codes<At<Import.ExpungedPlace, "at">>>()({
  edition: "The whole edition",
  acceptance: "The words of an acceptance",
  flag: "The words of a flag",
  applied: "Why a statement was applied",
  docket_entry: "An entry of the publisher's docket",
  publisher_says: "What the publisher says of itself",
});
