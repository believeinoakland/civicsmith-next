// The words of `slice/import-arrivals`'s codes. What it passes on from `slice/import-keeping` has its words there.

import type * as ImportArrivals from "@civicsmith/slice-import-arrivals";
import { type At, type Codes, type Elsewhere, vocabulary } from "../../bind.ts";

/** What a refusal tells as a fact of its own: the reason, and how a case being brought in stands, which a vocabulary of
 *  its own has the words of. The contract has no type of the first. */
type Told = "reason" | Codes<At<ImportArrivals.Bringing, "state">>;
/** The codes a person meets in this package's answers. */
type Met = Codes<
  | ImportArrivals.NotAPublicPage
  | ImportArrivals.NotPublishedThere
  | ImportArrivals.EntryFault
  | At<ImportArrivals.EntrySeen, "is">
  | At<ImportArrivals.DocketRead, "outcome">
  | At<ImportArrivals.DocketRead, "why">
  | At<ImportArrivals.DocketWatch, "givenBy">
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
  "import-keeping": ["member", "case"],
  "import-arrivals.bringing": ["taking_files", "coming", "checking", "done", "stopped", "failed"],
} as const satisfies Elsewhere<Met | Told>;

export const importArrivals = vocabulary<Met | Told, Record<never, never>, typeof ELSEWHERE>()(
  {
    reason: "The reason",
    entry_malformed: "It can't be read as an entry of a docket.",
    entry_other: "It is not the entry the docket lists there.",
    signature_fails: "Its signature does not hold.",
    chain_breaks: "It does not name the entry before it as the docket lists that one, so one was left out or altered.",
    entry_replaced: "The entry of this number was read here before with another text, and that one stands.",
    takes_back_nothing: "It takes back an entry that is not there, or one that is never taken back.",
    verified: "Shown to be the publisher's",
    refused: "Not taken for the publisher's",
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

export const importArrivalsBringing = vocabulary<
  Codes<
    At<ImportArrivals.Bringing, "state"> | At<ImportArrivals.Bringing, "held"> | At<ImportArrivals.BringingFor, "for">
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
});

export const importArrivalsBringingWaits = vocabulary<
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
  "import-keeping": ["file_over_limit"],
  "import-keeping.edition-unplaced": [
    "edition_differs",
    "case_disagrees",
    "one_publisher_not_shown",
    "project_unsaid",
    "case_is_ours",
    "not_published_by_us",
  ],
  "import-arrivals": [
    "not_a_public_page",
    "public_format_unknown",
    "public_page_too_large",
    "public_page_malformed",
    "public_page_other",
    "not_published_there",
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

export const importArrivalsBringingFailure = vocabulary<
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
    nothing_missing: "None of the files given is one the edition lacks.",
    files_never_came: "The files were waited for, and did not come in seven days.",
  },
  FAILED_ELSEWHERE,
);

export const importArrivalsDocketWatchWhy = vocabulary<
  Codes<At<ImportArrivals.DocketWatch, "why">>,
  Record<never, never>,
  { operations: readonly ["fetching_paused", "pause_unread", "member_gone", "browser_unread"] }
>()({}, { operations: ["fetching_paused", "pause_unread", "member_gone", "browser_unread"] });
