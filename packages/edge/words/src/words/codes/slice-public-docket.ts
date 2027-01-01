// The words of `slice/public-docket`'s codes.

import type * as PublicDocket from "@civicsmith/slice-public-docket";
import { type At, type Codes, type UnmetWhy, type Unworded, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | At<PublicDocket.DeletionGround, "is">
  | At<PublicDocket.Stamp, "is">
  | PublicDocket.Delivered
  | At<PublicDocket.EntryBody, "shelf">
  | At<PublicDocket.EntryBody, "outcome">
  | At<PublicDocket.EntryFrom, "who">
  | PublicDocket.DocketFormat
  | At<PublicDocket.EntryCopy, "as">
  | At<PublicDocket.NumbersStand, "numbers">
  | PublicDocket.SignatureWhy
>;

/** What nobody meets, each with why (`UnmetWhy`). */
const UNMET = {
  "civicsmith-docket/1": "format",
} as const satisfies Unworded<Met>;

export const publicDocket = vocabulary<Met, typeof UNMET>()({
  unlawful_to_hold: "It is unlawful to hold",
  withdrawn: "Withdrawn",
  document_deleted: "A document was destroyed, and the rest stays",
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
  photo_copy: "A copy of the photo, without the camera's details",
  cleaned_copy: "A copy cleaned of hidden details",
  sure: "Nothing later was published than is shown here",
  to_compare: "This team's Civicsmith was put back from a saved copy, and something later may be missing",
  later_lost: "Something later was published, and this team's Civicsmith lacks it",
  malformed: "It is no signature.",
  other_namespace: "It was made for another purpose.",
  other_key: "It was made with another key.",
  does_not_verify: "It is not over this text.",
  not_judged: "It could not be checked just now, which says nothing against it.",
});

export const publicDocketEntryBodyKind = vocabulary<Codes<At<PublicDocket.EntryBody, "kind">>>()({
  document_deletion: "Destruction of one document",
  copy_deletion: "Deletion of a document's copy",
  outcome: "Outcome",
  receipt: "Receipt",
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

/** What kind of file an entry carries, as a reader is told it beside the way to the file. */
export const publicDocketFileKind = vocabulary<Codes<PublicDocket.FileKind>>()({
  pdf: "PDF",
  docx: "Word document",
  docm: "Word document with macros",
  dotx: "Word template",
  dotm: "Word template with macros",
  doc: "Word document (old format)",
  odt: "OpenDocument text",
  rtf: "Rich text (RTF)",
  txt: "Text file",
  html: "Web page",
  xml: "XML file",
  eml: "Email message",
  xlsx: "Excel workbook",
  xlsm: "Excel workbook with macros",
  xltx: "Excel template",
  xltm: "Excel template with macros",
  xlam: "Excel add-in, which holds macros",
  xlsb: "Excel binary workbook",
  xls: "Excel workbook (old format)",
  ods: "OpenDocument spreadsheet",
  pptx: "PowerPoint presentation",
  pptm: "PowerPoint presentation with macros",
  potx: "PowerPoint template",
  potm: "PowerPoint template with macros",
  ppsx: "PowerPoint show",
  ppsm: "PowerPoint show with macros",
  ppam: "PowerPoint add-in, which holds macros",
  ppt: "PowerPoint presentation (old format)",
  odp: "OpenDocument presentation",
  jpg: "JPEG picture",
  png: "PNG picture",
  gif: "GIF picture",
  tif: "TIFF picture",
  webp: "WebP picture",
  heic: "HEIC photo",
  avif: "AVIF picture",
  bmp: "BMP picture",
  jp2: "JPEG 2000 picture",
  ico: "Icon",
  zip: "ZIP archive",
  gz: "gzip file",
  rar: "RAR archive",
  "7z": "7z archive",
  tar: "TAR archive",
  bz2: "bzip2 file",
  xz: "XZ file",
  zst: "Zstandard file",
  sqlite: "SQLite database",
});

export const publicDocketUnmet: Readonly<Record<string, UnmetWhy>> = UNMET;
