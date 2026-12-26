// The words of `slice/import-keeping`'s codes, which `slice/import` passes on.

import type * as ImportKeeping from "@civicsmith/slice-import-keeping";
import { type At, type Codes, type Elsewhere, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | ImportKeeping.PublisherShown
  | ImportKeeping.KeysUncompared
  | ImportKeeping.AddressOfTheCase
  | ImportKeeping.SignatureNotHeld
  | At<ImportKeeping.NotCome, "why">
  | ImportKeeping.DeletedThere
  | ImportKeeping.FileOverLimit
  | At<ImportKeeping.Caveat, "code">
  | At<ImportKeeping.PublisherMove, "happened">
  | At<ImportKeeping.PublisherMove, "verifiedBy">
  | At<ImportKeeping.MaterialTaken, "by">
  | At<ImportKeeping.TakenFromEdition, "conclusions">
  | ImportKeeping.EntryKey
  | At<ImportKeeping.PublisherStanding, "lists">
  | At<ImportKeeping.PublisherStanding, "laterMissing.numbers">
  | At<ImportKeeping.KeysRead, "givenBy">
  | At<ImportKeeping.CheckInHand, "keys.givenBy">
  | At<ImportKeeping.FindingInHand, "role">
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
  ],
  "case-checker": ["edition_not_checked"],
  "case-document": ["relied_on", "supporting"],
} as const satisfies Elsewhere<Met>;

export const importKeeping = vocabulary<Met, Record<never, never>, typeof ELSEWHERE>()(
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
    deleted_there: "The publisher deleted it. A copy that somebody holds already can still be added.",
    file_over_limit: "It is larger than may be taken in.",
    publisher_not_shown: "It is not shown that this is that team's work.",
    rests_on_ours: "This rests on your own team's work.",
    new_edition: "A new edition was published.",
    withdrawn: "It was withdrawn.",
    document_deleted: "A document was deleted from it, and the rest stays.",
    entry: "by an entry in the publisher's docket",
    signed_text: "by a signed text",
    listing: "only by a list on the publisher's page, which nobody signed",
    of_an_edition: "Signed with the key of an edition",
    listed: "The key is listed.",
    revoked: "The key was revoked.",
    not_listed: "The key is not listed.",
    not_told: "It can't be told how the key stands.",
    this_text: "The publisher lists this edition with this very text.",
    another_text: "The publisher lists another text for this edition.",
    no_such_edition: "The publisher lists no such edition.",
    to_compare: "The publisher's Civicsmith was put back from a saved copy, and something later may be missing there.",
    later_lost: "The publisher published something later that its Civicsmith lacks now.",
    member: "The address a member gave",
    case: "The address the case itself gives",
    beneath: "Another finding rests on it",
    unchanged: "What the edition concludes is unchanged.",
  },
  ELSEWHERE,
);

/** Why an edition goes nowhere as it was asked to. */
export const importKeepingUnplaced = vocabulary<
  Codes<ImportKeeping.EditionUnplaced>,
  Record<never, never>,
  { refusal: readonly ["edition_expunged"] }
>()(
  {
    edition_differs: "Your team holds this edition with another text. You can bring this one in apart from it.",
    case_disagrees: "This edition does not agree with those your team holds. You can bring it in apart from them.",
    one_publisher_not_shown:
      "It is not shown that this edition and those your team holds come from one publisher. You can bring it in apart from them, or give the address of the publisher's public page.",
    project_unsaid: "Your team holds this case more than once, and this edition fits beside each. Choose one.",
    case_is_ours: "Your team published this case, so you can cite it as your own.",
    not_published_by_us: "This case bears your team's name, and your team's Civicsmith published no such case.",
  },
  { refusal: ["edition_expunged"] },
);

export const importKeepingBringInto = vocabulary<Codes<ImportKeeping.BringInto>>()({
  beside: "Beside the editions your team holds",
  apart: "Apart from the editions your team holds",
});

export const importKeepingFindingMark = vocabulary<Codes<ImportKeeping.FindingMark>>()({
  not_yet_checked: "Not yet checked",
  recreated: "Recreated",
  recreated_in_part: "Recreated in part",
  did_not_recreate: "Did not recreate",
});

export const importKeepingCheckList = vocabulary<
  Codes<ImportKeeping.CheckList | At<ImportKeeping.CheckItem, "list">>
>()({
  signatures: "Signatures",
  differs: "What is not as the case says",
  missing: "What is missing",
  otherCopies: "Other copies among the files given",
  restsOn: "Other published cases it rests on",
});

export const importKeepingMaterialHeld = vocabulary<Codes<At<ImportKeeping.ImportedMaterial, "held.state">>>()({
  filed: "Among your team's documents",
  waits: "Waiting to join your team's documents",
  held_back: "Not among your team's documents, because it is not shown whose case this is",
  not_carried: "The case names it and does not carry it",
  not_come: "It did not come",
  differs: "What came is not this document",
  removed: "Removed here for good",
});
