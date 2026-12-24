// The words of `slice/publication`'s codes.

import type * as PublicDocket from "@civicsmith/slice-public-docket";
import type * as Publication from "@civicsmith/slice-publication";
import { type At, type Codes, type UnmetWhy, type Unworded, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | At<PublicDocket.DeletionGround, "is">
  | At<PublicDocket.Stamp, "is">
  | At<PublicDocket.OrderedPart, "part">
  | PublicDocket.OrderEffect
  | PublicDocket.Delivered
  | At<Publication.ShownDocument, "shown">
  | Publication.LinkAs
  | At<Publication.CaseArchives, "state">
  | At<PublicDocket.EntryBody, "shelf">
  | At<PublicDocket.EntryBody, "outcome">
  | At<PublicDocket.EntryFrom, "who">
  | At<PublicDocket.CourtOrder, "effect">
  | PublicDocket.DocketFormat
  | At<Publication.FilePlace, "as">
  | At<Publication.EntryCopy, "as">
>;

/** What nobody meets, each with why (`UnmetWhy`). */
const UNMET = {
  "civicsmith-docket/1": "format",
} as const satisfies Unworded<Met>;

export const publication = vocabulary<Met, typeof UNMET>()({
  court_order: "A court ordered it",
  unlawful_to_hold: "It is unlawful to hold",
  withdrawn: "Withdrawn",
  deleted: "Deleted",
  ordered: "Changed because a court ordered it",
  edition: "The whole edition",
  material: "A document or other material",
  file: "A file",
  field: "A part of the text",
  entry: "An entry of the docket",
  remove: "Remove",
  redact: "Cover",
  seal: "Seal",
  delete: "Delete",
  by_signer: "Published by the member who signed it",
  by_another_member: "Published by another member than the one who signed it",
  whole: "The whole document",
  in_part: "The document, with parts withheld",
  withheld: "Withheld",
  parent: "the question it was divided from",
  sibling: "a question divided from the same one",
  being_written: "Being put together",
  written: "Ready",
  stopped: "Stopped",
  listed: "On the docket",
  reactions: "Among the reactions",
  success: "What was asked for was done.",
  harm_addressed: "The harm was addressed.",
  cure: "The breach was put right.",
  subject: "From somebody the case is about",
  holder: "From somebody the team gave the right to have their responses listed",
  other: "From somebody else",
  unseal: "Unseal",
  captured_copy: "The copy an entry of the docket carries",
  photo_copy: "A copy of the photo, without the camera's details",
  cleaned_copy: "A copy cleaned of hidden details",
});

export const publicationEntryBodyKind = vocabulary<Codes<At<PublicDocket.EntryBody, "kind">>>()({
  deletion: "Deletion",
  copy_deletion: "Deletion of a document's copy",
  outcome: "Outcome",
  receipt: "Receipt",
  court_order: "Court order",
  withdrawal: "Withdrawal",
  disclosure: "Disclosure",
  statement: "Statement",
  new_edition: "New edition",
  response: "Response",
  reaction: "Reaction",
  standing_granted: "Right to have responses listed, given",
  standing_withdrawn: "Right to have responses listed, ended",
  take_back: "Taken back",
});

export const publicationUnmet: Readonly<Record<string, UnmetWhy>> = UNMET;
