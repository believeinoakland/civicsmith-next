// The words of `slice/publication`'s codes.

import type * as Publication from "@civicsmith/slice-publication";
import { type At, type Codes, vocabulary } from "../../bind.ts";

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
