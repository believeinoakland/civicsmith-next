// The words of `kernel/provenance`'s codes.

import type * as Provenance from "@civicsmith/kernel-provenance";
import { type At, type Codes, type UnmetWhy, type Unworded, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | At<Provenance.DirectingAct, "directed">
  | Provenance.DirectedByRequest
  | Provenance.DirectedBySweep
  | Provenance.DirectedByFollow
  | Provenance.DirectedByRun
  | Provenance.DirectedByImport
  | Provenance.DirectedByRegister
  | Provenance.CopyAsSent
  | Provenance.CopyAsShown
  | Provenance.CopyLeftOut
  | Provenance.RecordingEvidence
  | Provenance.WitnessAccount
  | Provenance.DocumentEvidence
  | At<Provenance.FetchedDirect, "route">
  | At<Provenance.AddressLocator, "locator">
  | At<Provenance.DirectedByNone, "directed">
  | Provenance.SignedInAsMember
  | Provenance.SignedInAsTeam
  | At<Provenance.FetchedViaArchive, "route">
  | At<Provenance.Uploaded, "route">
  | At<Provenance.InHandLocator, "locator">
  | At<Provenance.StatedGiver, "source">
  | At<Provenance.PulledKnock, "route">
  | At<Provenance.UnnamedSender, "source">
  | At<Provenance.FetchedInOwnBrowser, "route">
  | Provenance.OwnBrowserMeans
  | At<Provenance.Unpacked, "route">
  | At<Provenance.ServedWithPage, "route">
  | At<Provenance.ServedWithPage, "archivedAt">
  | At<Provenance.Redacted, "route">
  | At<Provenance.Redacted, "made">
  | At<Provenance.InPerson, "route">
  | At<Provenance.ImportedEdition, "route">
  | At<Provenance.PartOfRegister, "route">
  | At<Provenance.PartOfRegister, "fileOf">
  | At<Provenance.SourceStated, "said">
  | Provenance.ContainerTooDeep
  | At<Provenance.DetermineAuthorityArgs, "outcome.status">
>;

/** What nobody meets, each with why (`UnmetWhy`). */
const UNMET = {
  act: "shape",
  not_told: "between_programs",
  digest: "between_programs",
} as const satisfies Unworded<Met>;

export const provenance = vocabulary<Met, typeof UNMET>()({
  request: "A member asked for it.",
  sweep: "A regular search of a site found it.",
  follow: "It comes from something your team follows.",
  run: "The assistant asked for it during a task.",
  import: "It came with another team's published case.",
  register: "A member brought in a public register.",
  none: "Nobody asked for it.",
  as_sent: "The file as its source sent it",
  as_shown: "The page as the browser showed it",
  scripts: "Scripts",
  field_entries: "What was typed into fields",
  hidden: "Hidden parts",
  other_origins_frames: "Parts shown from other sites",
  media: "Sound and video",
  parts_unread: "Parts that could not be read",
  recording: "Recording of an event",
  witness_account: "A witness's account",
  document: "Document",
  direct: "Fetched from its own address",
  address: "At an address",
  member: "Signed in with a member's own account",
  team: "Signed in with the team's account",
  archive: "Fetched from a web archive",
  upload: "Brought in as a file",
  in_hand: "Held in hand",
  stated: "Its giver is named.",
  doorbell: "Sent to your team's inbox",
  unnamed_sender: "Its sender is not named.",
  own_browser: "Captured in a member's own browser",
  page: "From the page as it was open",
  saved_file: "From a file the member saved",
  browser_tool: "With Civicsmith's browser tool",
  unpacked: "Taken out of an archive",
  with_page: "Came as part of a page",
  redacted: "Copy with parts covered",
  here: "Made in Civicsmith",
  by_member: "Made by a member",
  in_person: "Handed over or picked up in person",
  imported: "From another team's published case",
  register_part: "Rows kept from a public register's file",
  file: "The whole file",
  file_in_archive: "One file inside an archive",
  answer: "Its site's answer to a question",
  removed: "What it was made from was removed for good.",
  container_too_deep: "It lies inside too many archives.",
  determined: "Determined",
  undetermined: "Undetermined",
});

export const provenanceOwnBrowserSource = vocabulary<Codes<At<Provenance.OwnBrowser, "source">>>()({
  own_browser: "The browser of the member who captured it",
});

export const provenanceUnmet: Readonly<Record<string, UnmetWhy>> = UNMET;
