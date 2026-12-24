// The words of `intake/fetch`'s codes.

import type * as Attestations from "@civicsmith/intake-attestations";
import type * as Fetch from "@civicsmith/intake-fetch";
import type * as MemberSignIns from "@civicsmith/intake-member-sign-ins";
import { type At, type Codes, type Elsewhere, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Fetch.ArchiveSaveChoice
  | At<Fetch.SourcePlace, "whose">
  | At<Fetch.RenderLoad, "outcome">
  | Fetch.PrivateAddress
  | Fetch.SourceReason
  | Fetch.FailureReason
  | Fetch.CoolingOff
  | Fetch.AllowanceSpent
  | Fetch.RenderEmpty
  | At<Fetch.Tried, "outcome">
  | At<Fetch.FromPublisher, "route">
  | At<Fetch.FromOtherRoute, "route">
  | At<Fetch.FromDrive, "route">
  | At<Fetch.FromDrive, "format">
  | At<Fetch.FromArchive, "route">
  | Fetch.DriveNotADocument
  | Fetch.DriveShell
  | Fetch.SignInAsked
  | Fetch.BodyTooLarge
  | Fetch.HostHeld
  | Fetch.SourceRefused
  | Fetch.SourceFailed
  | Fetch.RedirectRefused
  | At<Fetch.NextStep, "step">
  | MemberSignIns.HandOverMeans
  | MemberSignIns.OwnBrowserCost
  | At<Attestations.TimestampHeld, "kind">
  | At<Attestations.TimestampHeld, "outcome">
  | Attestations.Asked
  | Attestations.ArrivalStamped
  | At<Attestations.AttestationFailed, "kind">
  | Attestations.AttestFailure
  | At<Attestations.AttestationPaced, "kind">
  | At<Attestations.AttestationPaced, "outcome">
  | At<Attestations.ArchiveCopyHeld, "kind">
  | At<Attestations.ArchiveCopyHeld, "outcome">
>;

/** Codes of other packages among them, by the vocabulary that has their words. */
const ELSEWHERE = {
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
} as const satisfies Elsewhere<Met>;

export const fetch = vocabulary<Met, Record<never, never>, typeof ELSEWHERE>()(
  {
    ask: "Ask a web archive to save it",
    declined: "Don't ask a web archive",
    team_setting: "As your team has set",
    own: "With a sign-in of your own",
    team: "With your team's sign-in",
    completed: "Loaded",
    failed: "Failed to load",
    blocked: "Not loaded, because its address is not one Civicsmith goes to",
    still_open: "Still loading",
    private_address: "The address leads to a place that is not on the public internet.",
    login: "It asks for a sign-in.",
    fee: "It asks for a payment.",
    forbidden: "It doesn't let Civicsmith in.",
    too_many: "It says that it was asked too often.",
    unavailable: "It says that it is not available now.",
    not_found: "It says that there is nothing at this address.",
    legal: "It says that a law or a court keeps it from showing this.",
    other: "It refused, and gave no reason that Civicsmith recognizes.",
    unreachable: "It could not be reached.",
    no_answer: "It did not answer in time.",
    source_error: "It answered with an error of its own.",
    empty: "It answered with nothing.",
    cooling_off: "This site refused lately, so it is left alone for a while.",
    allowance_spent: "Your team has asked this site as often as it lets itself for now.",
    render_empty: "The browser was given no page, or one with nothing in it.",
    nothing_held: "No archive holds it.",
    publisher: "From its publisher",
    other_route: "From another address of its publisher",
    drive: "From Google Drive",
    odt: "as OpenDocument text",
    ods: "as an OpenDocument spreadsheet",
    odp: "as an OpenDocument presentation",
    archive: "From a web archive",
    drive_not_a_document: "This is a folder on Google Drive, or no document.",
    drive_shell: "Google Drive showed its own page in place of the document.",
    sign_in_asked: "The site asks you to sign in again.",
    body_too_large: "The file is larger than is taken.",
    host_held: "This site is being left alone for a while.",
    source_refused: "The site refused it, or has nothing there.",
    source_failed: "The site did not answer, or not with a document.",
    redirect_refused: "The address led somewhere Civicsmith does not go.",
    wait: "Wait until then",
    sign_in: "Sign in there yourself",
    own_browser: "Capture it with your own browser",
    upload: "Bring in the file yourself",
    records_request: "Ask for it with a records request",
    page: "On its own page",
    saved_file: "From a file you saved",
    browser_tool: "With Civicsmith's browser tool",
    source_sees_your_address: "The site sees your own internet address.",
    source_sees_your_sign_in: "The site sees who you are signed in as.",
    record_names_you: "The record says that you captured this.",
    timestamp: "Timestamp",
    held: "Held",
    at_capture: "when it was captured",
    later: "later, by a member",
    day_end: "at the end of the day",
    given: "for something a person gave you",
    not_given: "for something your team fetched",
    archive_save: "Copy in a web archive",
    not_reached: "The service could not be reached.",
    refused: "The service refused.",
    unreadable: "The service's answer could not be read.",
    other_bytes: "The service answered about another file.",
    other_request: "The service answered another request.",
    no_copy_named: "The archive did not say where its copy is.",
    paced: "Waiting its turn",
  },
  ELSEWHERE,
);

export const fetchAppetiteSource = vocabulary<Codes<Fetch.AppetiteSource>>()({
  part: "set for the part that asks",
  team: "set for your team",
  founder: "set by the founder",
  operator: "set by whoever installed your team's Civicsmith",
  default: "as Civicsmith comes",
});

export const fetchAttestationFailedOutcome = vocabulary<Codes<At<Attestations.AttestationFailed, "outcome">>>()({
  failed: "It could not be had.",
});

export const fetchHostPaceHeldAfter = vocabulary<Codes<At<Fetch.HostPace, "held.after">>>()({
  forbidden: "because it didn't let Civicsmith in",
  too_many: "because it said that it was asked too often",
  unavailable: "because it said that it was not available",
});

export const fetchBrowserFault = vocabulary<Codes<Fetch.BrowserFault>>()({
  unreachable: "Your team's browser could not be reached.",
  absent: "Your team's Civicsmith has no browser of its own.",
  not_installed: "Your team's browser has not been set up completely.",
  other_build: "Your team's browser belongs to another release of Civicsmith.",
  not_started: "Your team's browser did not start in time.",
  stopped: "Your team's browser stopped while it was working.",
});

export const fetchFetchRefusalWhy = vocabulary<
  Codes<At<Fetch.FetchRefusal, "why">>,
  Record<never, never>,
  {
    fetch: readonly ["private_address", "cooling_off", "allowance_spent"];
    refusal: readonly [
      "address_not_covered",
      "own_host",
      "address_malformed",
      "address_not_https",
      "address_not_public",
    ];
  }
>()(
  {
    too_many: "The address led from one place to another too often.",
  },
  {
    fetch: ["private_address", "cooling_off", "allowance_spent"],
    refusal: ["address_not_covered", "own_host", "address_malformed", "address_not_https", "address_not_public"],
  },
);

export const fetchLoginKind = vocabulary<Codes<MemberSignIns.LoginKind>>()({
  key: "By a key",
  page: "By signing in on its page",
  box: "By a name and password in the browser's own box",
});
