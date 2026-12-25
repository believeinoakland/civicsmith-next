// The words of `intake/attestations`' codes.

import type * as Attestations from "@civicsmith/intake-attestations";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers. */
type Met = Codes<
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
  | Attestations.NoArchiveSave
  | At<Attestations.Attestations, "owed">
>;

export const attestations = vocabulary<Met>()({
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
  day_end_timestamp: "Timestamp at the end of the day",
  signed_receipt: "Your team's signed receipt",
  declined: "because whoever captured it chose not to ask a web archive",
  team_off: "because your team had set that no web archive is asked",
  team_turned_off: "because your team stopped asking web archives before one had saved it",
  received: "because it was given to your team, not fetched from an address",
  signed_in: "because it was fetched with a sign-in",
  address_cut: "because its address was shortened",
  from_archive: "because it came from a web archive",
  unpacked: "because it was taken out of an archive file, which is saved in its place",
  with_page: "because it came with a page, which is saved in its place",
  redacted: "because it is a copy with parts covered, which no site has",
  register_part: "because it is a part kept of a register's file, which no site has as it was kept",
  in_person: "because a member made or got it in person",
});

export const attestationsFailedOutcome = vocabulary<Codes<At<Attestations.AttestationFailed, "outcome">>>()({
  failed: "It could not be had.",
});
