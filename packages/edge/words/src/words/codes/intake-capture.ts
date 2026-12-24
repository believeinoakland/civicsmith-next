// The words of `intake/capture`'s codes.

import type * as Capture from "@civicsmith/intake-capture";
import { type At, type Codes, type Elsewhere, type UnmetWhy, type Unworded, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Capture.PageAs
  | Capture.Classification
  | Capture.Criticality
  | At<Capture.Captured, "outcome">
  | At<Capture.GradeNote, "owed">
  | Capture.GradeBasis
  | Capture.GapToA
  | At<Capture.Completeness, "rendered">
  | Capture.AddressCutBack
  | Capture.PageUnreadable
  | At<Capture.AlreadyHeld, "outcome">
  | At<Capture.AlreadyHeld, "confirmed">
  | At<Capture.GoingOn, "outcome">
  | At<Capture.GoingOn, "doing">
  | At<Capture.NotCaptured, "outcome">
  | At<Capture.NotCaptured, "why">
  | Capture.BrowserStopped
  | Capture.FormatNotTaken
  | Capture.RequestState
  | Capture.NotLimited
  | Capture.CannotHold
  | Capture.InformationState
  | At<Capture.SourceStatus, "status">
  | Capture.RemovalClass
  | At<Capture.Redaction, "made">
  | At<Capture.AddressVersion, "by">
  | At<Capture.EntryState, "what">
  | At<Capture.ArchiveWaits, "why">
  | Capture.LinkVerdict
  | Capture.GradeTooLow
  | Capture.NeverInABatch
  | Capture.AttestationsUnverified
  | Capture.ReleaseCaution
  | Capture.ShownElsewhere
  | At<Capture.MayOpen, "ask">
  | At<Capture.AsideAct, "act">
>;

/** What nobody meets, each with why (`UnmetWhy`). */
const UNMET = {
  nobody: "shape",
} as const satisfies Unworded<Met>;

/** Codes of other packages among them, by the vocabulary that has their words. */
const ELSEWHERE = {
  fetch: ["private_address"],
  looks: ["application_shell"],
  refusal: [
    "over_limit_text",
    "over_limit_archive",
    "over_limit_pdf",
    "over_limit_image",
    "over_limit_sheet",
    "over_limit_other",
    "files_unavailable",
  ],
} as const satisfies Elsewhere<Met>;

export const capture = vocabulary<Met, typeof UNMET, typeof ELSEWHERE>()(
  {
    as_served: "As its source sent it",
    as_seen: "As a browser shows it",
    fact: "Fact",
    analysis: "Analysis",
    judgment: "Judgment",
    crucial: "Crucial",
    supporting: "Supporting",
    captured: "Captured",
    timestamp: "a timestamp",
    day_end_timestamp: "the timestamp at the end of the day",
    archive_save: "a copy in a web archive",
    signed_receipt: "a signed receipt",
    fetched: "because it was fetched from its source",
    archived: "because it was fetched from a web archive",
    member: "because a member brought it in",
    in_person: "because it was handed over in person",
    container: "because it was taken out of an archive that has this grade",
    page: "because it came as part of a page that has this grade",
    original: "because it was made from an original that has this grade",
    imported: "because it came with another team's published case",
    register_part: "because it is what was kept of a public register's file",
    cited_only: "because only a citation of it is held",
    no_replayable_archive: "No way of capturing here reaches grade A, which takes an archive anybody can play back.",
    settled: "The page had finished loading.",
    settled_with_open_requests: "The page had settled, with some parts still loading.",
    timed_out: "The page never finished loading.",
    address_cut_back: "Its address was shortened, so it can't be asked for again.",
    page_unreadable: "The page can't be read, so what belongs to it isn't known.",
    already_held: "Your team already holds it.",
    same_bytes: "The file is the same, byte for byte.",
    said_unchanged: "Its source says that it has not changed.",
    going_on: "Under way",
    fetching: "Being fetched",
    keeping: "Being kept",
    rendering: "Being opened in a browser",
    waiting: "Waiting",
    needs_login: "Needs a sign-in",
    not_captured: "Not captured",
    host_held: "This site is being left alone for a while.",
    source_refused: "Its source refused it.",
    source_failed: "Its source did not answer, or not with a document.",
    redirect_refused: "The address led somewhere Civicsmith does not go.",
    drive_not_a_document: "This is a folder on Google Drive, or no document.",
    drive_shell: "Google Drive showed its own page in place of the document.",
    browser_stopped: "Your team's browser stopped three times on this page, so it was given up.",
    capture_stopped:
      "Civicsmith stopped three times while working on this address, so it was given up. Its source may well have answered.",
    capture_unfinished: "Nothing had come of it when it ended, and that says nothing of its source.",
    format_not_taken: "The file is of a kind that was not asked for.",
    working: "Under way",
    refused: "Nothing was brought in",
    expired: "Run out",
    paused: "Paused",
    withdrawn: "Withdrawn",
    not_limited: "The whole team can see it.",
    cannot_hold:
      "This member can't hold it: it is you, or they are not active, or have not joined every project it is limited to.",
    collected: "Collected",
    verified: "Released for use",
    retired: "Retired",
    unchanged: "Unchanged at its source",
    modified: "Changed at its source",
    removed: "Gone from its source",
    unwatchable: "Can't be watched",
    identity: "Who somebody is",
    home_address: "A home address",
    contact: "A way to reach somebody",
    health: "Something about somebody's health",
    child: "Something about a child",
    financial_account: "An account number",
    security: "Something that would endanger security",
    privileged: "Something between a lawyer and a client",
    confidential_source: "Who a source is",
    other: "Something else",
    here: "Made in Civicsmith",
    by_member: "Made by a member",
    publisher: "from its publisher",
    archive: "from a web archive",
    stated: "the address is only stated",
    no_address: "with no address",
    folder: "A folder",
    link: "A link to another file",
    special: "Something that is not a file",
    not_opened: "It has not been opened yet.",
    needs_memory: "It waits until there is room to open it.",
    no_archive_worker: "It waits until your team's Civicsmith has the part that opens archives like this one.",
    file_unsound: "The copy held is damaged. It is opened once somebody adds the same file again.",
    contemporaneous: "The version the page pointed at",
    superseded: "A later version than the page pointed at",
    undetermined: "Undetermined",
    grade_too_low: "Its grade is below B.",
    never_in_a_batch: "It is crucial or contested, so it is released by itself, never together with others.",
    attestations_unverified: "It is crucial or contested, and you did not confirm what members have vouched for.",
    neither_co_attested_nor_corroborated: "Nobody else has vouched for it, and nothing else supports it.",
    never_weighed: "Nobody has said how much rests on it.",
    page_incomplete: "Some parts of the page are missing.",
    shell: "Only the frame of the page was captured, without its text.",
    refuse: "Make no copy if it does",
    allow: "Leave it standing there",
    set_aside: "Set aside",
    restored: "Taken up again",
  },
  ELSEWHERE,
);

export const captureAskedByBy = vocabulary<Codes<At<Capture.AskedBy, "by">>>()({
  member: "A member",
  run: "The assistant, during a task",
  act: "A request, a watch or a regular search",
});

export const captureArrivalSignedInAs = vocabulary<Codes<At<Capture.Arrival, "signedInAs">>>()({
  member: "With a member's own account",
  team: "With the team's account",
});

export const captureFurnitureBasis = vocabulary<Codes<At<Capture.Furniture, "basis">>>()({
  pages: "because it stands on many pages alike",
  place: "by where it stands",
  member: "because a member said so",
});

export const captureArrivalCame = vocabulary<Codes<At<Capture.Arrival, "came">>>()({
  in_person: "Handed over or picked up in person",
  own_browser: "Captured in a member's own browser",
  given: "Given by a person",
});

export const captureOpeningTells = vocabulary<Codes<Capture.OpeningTells>>()({
  name: "the name of the file",
  note: "the words its sender wrote with it",
  container: "the archive it came in",
  custody: "through whose hands it went",
  giver: "who gave it",
  receiver: "who received it",
  setting: "the device it was made with, or where it was obtained",
  accounts: "what members signed about how it was captured",
  reasons: "the reasons members gave for what they did with it",
  releases: "who released it when it was held back, and why",
  files: "the files inside it",
});

export const captureRemovalPlaceAt = vocabulary<Codes<At<Capture.RemovalPlace, "at">>>()({
  page: "A page",
  extent: "A passage",
  area: "An area",
  metadata: "What the file says about itself",
});

export const captureEntryStateEntry = vocabulary<
  Codes<At<Capture.EntryState, "entry">>,
  Record<never, never>,
  { capture: readonly ["waiting"] }
>()(
  {
    already_held: "Your team already holds it.",
    filed: "Filed as a document of its own",
    not_filed: "Not filed",
    no_file: "Not a file",
  },
  { capture: ["waiting"] },
);

export const capturePageLinkPartition = vocabulary<Codes<At<Capture.PageLink, "partition">>>()({
  refused: "To an address Civicsmith does not go to",
  deferred: "Left for later",
  inside: "On this page",
  alongside: "On the same site",
});

export const capturePagePartKind = vocabulary<
  Codes<At<Capture.PagePart, "kind">>,
  Record<never, never>,
  { "html-capture": readonly ["image", "font", "media", "stylesheet", "css-asset", "icon", "script"] }
>()(
  {
    other: "A part of the page",
    served_page: "The page as sent",
  },
  { "html-capture": ["image", "font", "media", "stylesheet", "css-asset", "icon", "script"] },
);

export const captureVerdictBasis = vocabulary<Codes<Capture.VerdictBasis>>()({
  archive: "by a web archive",
  timestamp: "by a timestamp",
  watched: "because the address was watched all that time",
  both_sides: "because copies from before and after are the same",
});

export const captureNotInAbatch = vocabulary<Codes<Capture.NotInABatch>>()({
  crucial: "It is crucial.",
  contested: "It is contested.",
  contested_unread: "It can't be told whether it is contested.",
});

export const captureUnmet: Readonly<Record<string, UnmetWhy>> = UNMET;
