// The words of `slice/import`'s codes.

import type * as Import from "@civicsmith/slice-import";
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
} as const satisfies Elsewhere<Met>;

export const imported = vocabulary<Met, Record<never, never>, typeof ELSEWHERE>()(
  {
    not_yet_checked: "It has not been checked yet whether this is that team's work.",
    shown: "This is that team's work.",
    key_revoked: "The key it was signed with has been revoked.",
    key_not_listed: "The team does not list the key it was signed with.",
    signature_not_held: "The signature is missing.",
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
  },
  ELSEWHERE,
);
