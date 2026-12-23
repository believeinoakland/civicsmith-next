// The words of `found/formats-pdf`'s codes.

import type * as FormatsPdf from "@civicsmith/found-formats-pdf";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  FormatsPdf.NotAPdfCode | At<FormatsPdf.PdfUnreadable, "code"> | At<FormatsPdf.Marker, "key"> | FormatsPdf.MarkerReason
>;

export const formatsPdf = vocabulary<Met>()({
  "not-bytes": "There is no file.",
  "not-a-pdf": "This is not a PDF.",
  "pdf-unreadable": "The PDF is damaged and can't be read.",
  "limit.pdf.page_content": "The page is too large to read.",
  encrypted: "because the PDF is locked with a password",
  "no-current-font": "because the page does not say which letters it uses",
  "font-not-in-resources": "because the letters it uses are missing from the PDF",
  "cid-font-no-tounicode": "because the PDF does not say which letters its signs stand for",
  "no-tounicode": "because the PDF does not say which letters its signs stand for",
  "unmapped-code": "because a sign stands for no known letter",
  "word-gap-undetermined": "because it can't be told where one word ends and the next begins",
  "code-width-misaligned": "because its signs can't be told apart",
  "content-stream-undecodable": "because the page is damaged",
  "content-stream-unresolvable": "because part of the page is missing",
  "form-stream-undecodable": "because a part of the page is damaged",
  "form-text-unread": "because a part of the page could not be read",
  "no-text-layer": "because the page is a picture with no text behind it",
  "page-unreadable": "because the page is damaged",
  "text-extraction-error": "because reading the page failed",
  "page-over-bound": "because the page is too large",
  "image-content-unread": "because a picture on the page was not read",
  "image-content-undetermined": "because it can't be told what a picture on the page shows",
  "image-unread": "because a picture could not be opened",
  "images-undetermined": "because it can't be told which pictures the page has",
});
