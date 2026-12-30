// The words of `found/images`'s codes.

import type * as Images from "@civicsmith/found-images";
import { type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<Images.CoverCode | Images.CleanCode | Images.StripCode | Images.CleanFormat>;

export const images = vocabulary<Met>()({
  "not-a-coverable-format": "Civicsmith can't make a copy for publishing of a picture of this kind.",
  "unsupported-jpeg-process": "This JPEG was made in a way Civicsmith can't make a copy for publishing of.",
  "png-interlaced": "This PNG was made in a way Civicsmith can't make a copy for publishing of.",
  "area-malformed": "An area can't be read.",
  "area-outside": "An area lies outside the photo.",
  "too-many-areas": "There are too many areas for one photo.",
  "photo-too-large": "The photo is too large.",
  "truncated-image-data": "The picture breaks off.",
  "image-data-corrupt": "The picture is damaged.",
  "image-too-large": "The picture is too large.",
  encrypted: "The document is locked with a password.",
  "embedded-file": "The document holds another file inside it.",
  "image-not-cleanable": "A picture in it can't be cleaned of hidden details.",
  "html-embeds-image": "The page holds a picture inside its code.",
  "embedded-media": "The document holds sound or video.",
  archive: "An archive is not cleaned as a whole.",
  "not-a-cleanable-format": "Civicsmith can't clean a file of this kind of hidden details.",
  "document-too-large": "The document is too large.",
  "document-unreadable": "The document can't be read.",
  "too-many-entries": "The document has too many parts.",
  "not-a-strippable-format": "Civicsmith can't take the hidden details out of a picture of this kind.",
  "animated-image": "The picture moves, and only still pictures can be cleaned.",
  pdf: "PDF",
  docx: "Word document",
  xlsx: "Excel workbook",
  pptx: "PowerPoint presentation",
  odt: "OpenDocument text",
  ods: "OpenDocument spreadsheet",
  odp: "OpenDocument presentation",
  html: "Web page",
  text: "Text file",
});
