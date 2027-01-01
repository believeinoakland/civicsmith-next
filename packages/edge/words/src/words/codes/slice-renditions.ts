// The words of `slice/renditions`'s codes.

import type * as Renditions from "@civicsmith/slice-renditions";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | At<Renditions.PhotoShown, "checked">
  | Renditions.AreaShows
  | At<Renditions.PhotoCopy, "format">
  | At<Renditions.Carried, "as">
  | At<Renditions.ContainerCarried, "why">
  | At<Renditions.HeadingUnread, "why">
>;

export const renditions = vocabulary<Met>()({
  unchecked: "A member still has to look at it.",
  public: "It was public, so it is shown as it is.",
  marked: "Parts are marked to be covered.",
  nothing_to_obscure: "A member found nothing to cover.",
  person: "Somebody who is not part of the finding",
  plate: "A license plate",
  home_details: "Where a person lives, or their telephone number",
  staff: "City staff at work",
  held: "Its document is being held back.",
  waiting: "Waiting",
  cannot: "It can't be made.",
  jpeg: "JPEG picture",
  png: "PNG picture",
  gif: "GIF picture",
  webp: "WebP picture",
  whole: "The whole document",
  photo_copy: "A copy of the photo, without the camera's details",
  cleaned_copy: "A copy cleaned of hidden details",
  covered_copy: "A copy with something covered",
  register_extract: "The rows relied on alone",
  private_list: "It lists private persons and isn't known to have been public, so nothing of it is published.",
  not_fetched: "It was not fetched from its publisher.",
  holds_a_picture: "It holds a picture that can't be cleaned of hidden details.",
  contents_unknown: "It isn't known what is in it.",
  holds_unlooked_through:
    "No member has looked through each document in it, and the names of the files in it, for where a person lives or their telephone number.",
  holds_covered: "It holds a document in which something is covered.",
  heading_unread:
    "There are figures here that may be telephone numbers. A heading over them that says so can't be read here, so they are not covered. Look at them, and cover those that are a person's.",
});

/** What a member says of a file they opened, or of several together, as they choose it and as it is shown. */
export const renditionsSoldText = vocabulary<Codes<Renditions.SoldText>>()({
  none: "No text of a standard that is sold",
  quoted: "A part of a standard that is sold",
  whole: "A whole standard that is sold",
});

export const renditionsCarriedIs = vocabulary<Codes<At<Renditions.Carried, "is">>>()({
  document: "Document",
  photo: "Photo",
  member_document: "Document that a member supplied",
  observation: "A member's own account",
  covered: "A document with something to cover",
  archive: "An archive",
});

export const renditionsPhotoCopyStandsIs = vocabulary<
  Codes<At<Renditions.PhotoCopyStands, "is">>,
  Record<never, never>,
  { renditions: readonly ["held", "waiting", "cannot"] }
>()(
  {
    made: "Made",
    unmarked: "There is no copy for publishing yet.",
    private_list: "There is no copy for publishing.",
  },
  { renditions: ["held", "waiting", "cannot"] },
);
