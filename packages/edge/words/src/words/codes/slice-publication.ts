// The words of `slice/publication`'s codes.

import type * as Publication from "@civicsmith/slice-publication";
import { type At, type Codes, type Elsewhere, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | At<Publication.ShownDocument, "shown">
  | Publication.LinkAs
  | At<Publication.CaseArchives, "state">
  | At<Publication.FilePlace, "as">
  | At<Publication.RemovedFrom, "conclusions">
>;

export const publication = vocabulary<Met>()({
  whole: "The whole document",
  in_part: "The document, with parts withheld",
  withheld: "Withheld",
  deleted: "Deleted",
  parent: "the question it was divided from",
  sibling: "a question divided from the same one",
  being_written: "Being put together",
  written: "Ready",
  stopped: "Stopped",
  entry: "An entry of the docket",
  unchanged: "This edition's conclusions weren't changed, though what it still carries may no longer support them.",
  captured_copy: "The copy an entry of the docket carries",
});

/** Those that an act refuses with too, by the refusal so called. */
const REFUSED = {
  refusal: [
    "file_being_destroyed",
    "numbers_unsure",
    "material_under_order",
    "material_unlawful",
    "bytes_unknown",
    "words_under_order",
    "signer_not_owner",
  ],
} as const satisfies Elsewhere<Publication.EditionRefusal>;

/** Why an edition would not be published as things stand. */
export const publicationEditionRefusal = vocabulary<
  Codes<Publication.EditionRefusal>,
  Record<never, never>,
  typeof REFUSED
>()(
  {
    edition_held: "An edition with this number is already published.",
    edition_deleted: "This edition was deleted.",
    edition_stale: "Since it was prepared, another edition was published, or a court order began or ended.",
    case_not_drawn: "The case has a number that your team's Civicsmith never gave out.",
    case_other_project: "The earlier editions of this case belong to another project.",
    finding_edition_differs: "Another case has published a version of one of its findings since it was prepared.",
    signing_misdated:
      "The date it was signed doesn't fit when it was prepared or when the edition before was published.",
  },
  REFUSED,
);
