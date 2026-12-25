// The words of `intake/gathering`'s codes.

import type * as Gathering from "@civicsmith/intake-gathering";
import { type At, type Codes, type Elsewhere, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | At<Gathering.CaptureListed, "outcome">
  | At<Gathering.GoingOn, "outcome">
  | At<Gathering.GoingOn, "doing">
  | At<Gathering.NotCaptured, "outcome">
  | At<Gathering.NotCaptured, "why">
  | Gathering.NotCapturedReason
  | Gathering.CaptureUnfinished
  | Gathering.FormatNotTaken
  | Gathering.PageAs
  | Gathering.RequestState
  | At<Gathering.EntryState, "what">
  | At<Gathering.ArchiveWaits, "why">
>;

/** Codes of other packages among them, by the vocabulary that has their words. */
const ELSEWHERE = {
  capture: ["captured", "browser_stopped", "capture_stopped"],
  fetch: [
    "private_address",
    "login",
    "fee",
    "forbidden",
    "too_many",
    "unavailable",
    "not_found",
    "legal",
    "other",
    "unreachable",
    "no_answer",
    "source_error",
    "empty",
    "cooling_off",
    "allowance_spent",
    "render_empty",
  ],
  looks: ["application_shell"],
  refusal: [
    "over_limit_text",
    "over_limit_archive",
    "over_limit_pdf",
    "over_limit_image",
    "over_limit_sheet",
    "over_limit_other",
    "files_unavailable",
    "address_malformed",
    "address_not_https",
    "address_not_public",
    "own_host",
    "address_not_covered",
  ],
} as const satisfies Elsewhere<Met>;

export const gathering = vocabulary<Met, Record<never, never>, typeof ELSEWHERE>()(
  {
    listed: "Listed and not asked for, since your team already holds these figures in a later or more final state",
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
    capture_unfinished: "The request ended before the site had answered.",
    format_not_taken: "The file there isn't of a kind this asks for.",
    as_served: "As its source sent it",
    as_seen: "As a browser shows it",
    working: "Under way",
    refused: "Nothing was brought in",
    expired: "Run out",
    paused: "Paused",
    withdrawn: "Withdrawn",
    folder: "A folder",
    link: "A link to another file",
    special: "Something that is not a file",
    not_opened: "It has not been opened yet.",
    needs_memory: "It waits until there is room to open it.",
    no_archive_worker: "Opening it takes a part of Civicsmith that your team's installation doesn't have.",
    file_unsound:
      "What is held is no longer the file's own bytes, so it is not opened until the same file comes in again.",
    stopped_here:
      "Civicsmith stopped each time it worked on this archive, or can't reach its bytes now. It tries again by itself. That says nothing about the archive.",
  },
  ELSEWHERE,
);

/** Said on a list of what was found and not brought in, by what the document held says of its data, in its `{words}`. */
// canon:b7098j — What a search or a standing request finds is listed, not brought in, where the team holds the same data in a later or more final state
export const gatheringHeldLater = vocabulary<Codes<At<Gathering.HeldLater, "standing">>>()({
  partial: "You hold these figures already, in a document that says they are partial: “{words}”",
  preliminary: "You hold these figures already, in a document that says they are preliminary: “{words}”",
  final: "You hold these figures already, in a document that says they are final: “{words}”",
  amended: "You hold these figures already, in a document that says they were amended: “{words}”",
});

export const gatheringAskedByBy = vocabulary<Codes<At<Gathering.AskedBy, "by">>>()({
  member: "A member",
  run: "The assistant, during a task",
  act: "A request, a watch or a regular search",
});

export const gatheringArrivalCame = vocabulary<Codes<At<Gathering.Arrival, "came">>>()({
  in_person: "Handed over or picked up in person",
  own_browser: "Captured in a member's own browser",
  given: "Given by a person",
});

export const gatheringArrivalSignedInAs = vocabulary<Codes<At<Gathering.Arrival, "signedInAs">>>()({
  member: "With a member's own account",
  team: "With the team's account",
});

export const gatheringPagePartKind = vocabulary<
  Codes<At<Gathering.PagePart, "kind">>,
  Record<never, never>,
  { "html-capture": readonly ["image", "font", "media", "stylesheet", "css-asset", "icon", "script"] }
>()(
  {
    other: "A part of the page",
    served_page: "The page as sent",
  },
  { "html-capture": ["image", "font", "media", "stylesheet", "css-asset", "icon", "script"] },
);

export const gatheringEntryStateEntry = vocabulary<
  Codes<At<Gathering.EntryState, "entry">>,
  Record<never, never>,
  { gathering: readonly ["waiting"]; capture: readonly ["already_held"] }
>()(
  {
    filed: "Filed as a document of its own",
    not_filed: "Not filed",
    no_file: "Not a file",
  },
  { gathering: ["waiting"], capture: ["already_held"] },
);
