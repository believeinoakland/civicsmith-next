// The words of `intake/text`'s codes.

import type * as Text from "@civicsmith/intake-text";
import { type At, type Codes, type Elsewhere, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Text.NothingReads
  | Text.TextLookBound
  | At<Text.DocumentProfile, "kind.why">
  | Text.NoChain
  | At<Text.UnreadItem, "of">
  | At<Text.UnreadItem, "why">
  | At<Text.UnreadItem, "code">
  | At<Text.PictureShown, "words.are">
  | Text.NoOcrWorker
  | Text.PictureNotReadable
  | At<Text.PictureTry, "gave.gave">
  | At<Text.ReadingPast, "complete">
  | At<Text.UnitShown, "says">
  | Text.ReadKind
  | At<Text.BesideItem, "partition">
  | At<Text.BesideItem, "item">
  | At<Text.BesideItem, "change">
>;

/** Codes of other packages among them, by the vocabulary that has their words. */
const ELSEWHERE = {
  recognisers: ["no_type_registered", "no_type_recognised"],
  reading: [
    "encrypted",
    "undecoded",
    "no-ocr-worker",
    "not-reached",
    "worker-failed",
    "pdf-worker-failed",
    "engine-differs",
    "not-legible",
    "nothing-read",
    "below-floor",
    "page-unreadable",
    "file-unavailable",
    "page-over-bound",
    "whole",
    "partial",
    "stated",
    "none",
  ],
  formats: [
    "part-unreadable",
    "part-undecodable",
    "part-malformed",
    "part-partly-decoded",
    "part-not-opened",
    "list-numbers-unread",
    "symbols-unread",
    "hidden-words-kept",
    "hidden-words-untold",
    "styles-untold",
    "deleted-words-untold",
    "tag-over-limit",
    "markup-unterminated",
    "furniture-kept",
    "picture-unread",
    "slide-order-unread",
    "links-unread",
    "properties-unread",
    "cells-undetermined",
    "body",
    "heading",
    "table-cell",
    "table-row",
    "sheet-rows",
    "footnote",
    "endnote",
    "header",
    "footer",
    "text-box",
    "graphic-text",
    "master-text",
    "tracked-deletion",
    "cell-note",
    "picture-text",
  ],
} as const satisfies Elsewhere<Met>;

export const text = vocabulary<Met, Record<never, never>, typeof ELSEWHERE>()(
  {
    text_index_absent: "Nothing can be read yet, because the place where text is kept is missing.",
    reading_listener_absent: "Nothing can be read yet, because the program that marks what cites a text is missing.",
    document_over_limit: "It is over the limit for documents of its kind.",
    step_tries: "A step failed as often as it is tried.",
    text_given_in_part: "The program that reads such documents was given part of the text.",
    never_read: "because it was never read",
    no_text: "because it has no text",
    not_transcribed: "because none of its text was read",
    text_undetermined: "because its text can't be made out",
    page: "a page",
    page_in_part: "part of a page",
    part: "a part",
    rest: "the rest",
    "no-pdf-worker": "because your team's Civicsmith has no program that reads PDFs",
    "reader-ended": "because the program that reads it stopped partway",
    "picture-partly-legible": "A picture was read only in part.",
    read: "Read",
    unread: "Not read yet",
    no_ocr_worker: "because your team's Civicsmith has no program that reads pictures of pages",
    picture_not_readable: "because no program here can read a picture of this kind",
    words: "Words were read.",
    nothing: "Nothing could be read.",
    document: "The document says so.",
    envelope: "The file says so about itself.",
    "picture-words": "Words in a picture",
    anchor: "A place on the same page",
    intra: "Within the same document",
    deferred: "Left for later",
    refused: "An address Civicsmith does not go to",
    undetermined: "Undetermined",
    "tracked-change": "Tracked change",
    comment: "Comment",
    "speaker-note": "Speaker's note",
    "hidden-slide": "Hidden slide",
    "hidden-shape": "Hidden object on a slide",
    "hidden-sheet": "Hidden sheet",
    "hidden-rows": "Hidden rows",
    "hidden-columns": "Hidden columns",
    insertion: "Added",
    deletion: "Deleted",
  },
  ELSEWHERE,
);

export const textBesideItemOf = vocabulary<Codes<At<Text.BesideItem, "of">>>()({
  table: "Table",
  image: "Picture",
  name: "Name",
  envelope: "What the file says about itself",
  link: "Link",
  active: "Something that can act when opened",
});

export const textLookStands = vocabulary<Codes<Text.TextLookStands>>()({
  whole: "All of its text",
  part: "Part of its text",
  holds_no_text: "It holds no text.",
  no_text_possible: "No text can be read from it.",
});
