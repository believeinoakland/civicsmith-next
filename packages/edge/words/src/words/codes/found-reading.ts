// The words of `found/reading`'s codes.

import type * as Reading from "@civicsmith/found-reading";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Reading.Completeness
  | At<Reading.StatedWhy, "why">
  | At<Reading.ProvenanceCompared, "compared">
  | At<Reading.ProvenanceCompared, "why">
  | At<Reading.PageProducer, "program">
  | Reading.PageUnread
>;

export const reading = vocabulary<Met>()({
  whole: "All of it was read.",
  partial: "Part of it was read.",
  stated: "It was not read, and the reason is given.",
  none: "There is nothing in it to read.",
  "no-reader": "because no program here reads files of this kind",
  archive: "because it is an archive; its files are read one by one",
  "format-undetermined": "because it can't be told what kind of file it is",
  encrypted: "because it is locked with a password",
  refused: "because it can't be read safely",
  "reader-ended": "because the program that reads it stopped partway",
  "reader-failed": "because the program that reads it failed",
  agrees: "The same as before",
  differs: "Different from before",
  "no-text": "There is no text to compare.",
  undetermined: "Undetermined",
  "earlier-unrecorded": "because it was not recorded how the earlier reading was made",
  "this-unrecorded": "because it was not recorded how this reading was made",
  "scopes-differ": "because the two readings cover different parts",
  "rest-not-compared": "because only part could be compared",
  "no-ocr-worker": "because your team's Civicsmith has no program that reads pictures of pages",
  "not-reached": "because reading ended before this page",
  "worker-failed": "because the program that reads pictures failed",
  "pdf-worker-failed": "because the program that reads PDFs failed",
  "engine-differs": "because another version of that program answered",
  "not-legible": "because nothing on it can be made out",
  "nothing-read": "because no words were found on it",
  "below-floor": "because what was read is too uncertain to use",
  undecoded: "because its letters could not be made out",
  "page-unreadable": "because the page is damaged",
  "file-unavailable": "because the stored file could not be read just then",
  "page-over-bound": "because the page is too large",
  main: "Civicsmith's main program",
  "pdf-worker": "Civicsmith's reader of PDFs",
  "ocr-worker": "Civicsmith's reader of pictures of pages",
  transcriber: "The assistant",
});
