// The words of `slice/public-docket`'s codes.

import type * as PublicDocket from "@civicsmith/slice-public-docket";
import { type At, type Codes, type UnmetWhy, type Unworded, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | At<PublicDocket.DeletionGround, "is">
  | At<PublicDocket.Stamp, "is">
  | At<PublicDocket.OrderedPart, "part">
  | PublicDocket.OrderEffect
  | PublicDocket.Delivered
  | At<PublicDocket.EntryBody, "shelf">
  | At<PublicDocket.EntryBody, "outcome">
  | At<PublicDocket.EntryFrom, "who">
  | At<PublicDocket.CourtOrder, "effect">
  | PublicDocket.DocketFormat
  | At<PublicDocket.EntryCopy, "as">
  | At<PublicDocket.NumbersStand, "numbers">
>;

/** What nobody meets, each with why (`UnmetWhy`). */
const UNMET = {
  "civicsmith-docket/1": "format",
} as const satisfies Unworded<Met>;

export const publicDocket = vocabulary<Met, typeof UNMET>()({
  court_order: "Court order",
  unlawful_to_hold: "It is unlawful to hold",
  withdrawn: "Withdrawn",
  deleted: "Deleted",
  document_deleted: "A document was destroyed, and the rest stays",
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
  listed: "On the docket",
  reactions: "Among the reactions",
  success: "What was asked for was done.",
  harm_addressed: "The harm was addressed.",
  cure: "The breach was put right.",
  subject: "From somebody the case is about",
  holder: "From somebody the team gave the right to have their responses listed",
  other: "From somebody else",
  unseal: "Unseal",
  photo_copy: "A copy of the photo, without the camera's details",
  cleaned_copy: "A copy cleaned of hidden details",
  sure: "Nothing later was published than is shown here",
  to_compare: "This team's Civicsmith was put back from a saved copy, and something later may be missing",
  later_lost: "Something later was published, and this team's Civicsmith lacks it",
});

/** What an order did, where a stamp says that it was done. An order to delete withholds and destroys nothing by itself. */
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
export const publicDocketStampEffect = vocabulary<Codes<At<PublicDocket.Stamp, "effect">>>()({
  remove: "Removed from what readers see",
  redact: "Covered",
  seal: "Sealed",
  delete: "Withheld from readers, and ordered to be deleted",
});

export const publicDocketEntryBodyKind = vocabulary<Codes<At<PublicDocket.EntryBody, "kind">>>()({
  deletion: "Deletion",
  document_deletion: "Destruction of one document",
  copy_deletion: "Deletion of a document's copy",
  outcome: "Outcome",
  receipt: "Receipt",
  court_order: "Court order",
  withdrawal: "Withdrawal",
  disclosure: "Disclosure",
  statement: "Statement",
  new_edition: "New edition",
  response: "Response",
  response_withdrawn: "Response withdrawn before it was listed",
  reaction: "Reaction",
  standing_granted: "Right to have responses listed, given",
  standing_withdrawn: "Right to have responses listed, ended",
  take_back: "Taken back",
});

export const publicDocketUnmet: Readonly<Record<string, UnmetWhy>> = UNMET;
