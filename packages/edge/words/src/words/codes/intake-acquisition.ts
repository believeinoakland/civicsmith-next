// The words of `intake/acquisition`'s codes.

import type * as Acquisition from "@civicsmith/intake-acquisition";
import { type At, type Codes, type Elsewhere, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | At<Acquisition.TextState, "text">
  | Acquisition.NothingReads
  | At<Acquisition.Progress, "of">
  | Acquisition.TextRepair
  | At<Acquisition.Again, "what">
  | At<Acquisition.DocumentProfile, "kind.why">
  | Acquisition.NoChain
  | At<Acquisition.UnreadItem, "of">
  | At<Acquisition.UnreadItem, "why">
  | At<Acquisition.UnreadItem, "code">
  | At<Acquisition.PictureShown, "words.are">
  | Acquisition.NoOcrWorker
  | Acquisition.PictureNotReadable
  | At<Acquisition.PictureTry, "gave.gave">
  | At<Acquisition.ReadingPast, "complete">
  | At<Acquisition.UnitShown, "says">
  | Acquisition.ReadKind
  | At<Acquisition.BesideItem, "partition">
  | At<Acquisition.BesideItem, "item">
  | At<Acquisition.BesideItem, "change">
  | Acquisition.ContentUnread
  | Acquisition.InterpretKind
  | At<Acquisition.InterpretStands, "stands">
  | At<Acquisition.InterpretStands, "why">
  | At<Acquisition.InterpretedFor, "how">
  | At<Acquisition.ReadingContent, "of">
  | At<Acquisition.PartsToInterpret, "of">
  | At<Acquisition.RereadWhat, "again">
  | At<Acquisition.RereadWhat, "pictures">
  | Acquisition.NothingUnread
  | Acquisition.PicturesMalformed
  | Acquisition.PictureIsPage
  | Acquisition.NameGrade
  | At<Acquisition.StatedReading, "holds.of">
  | At<Acquisition.Stands<{ readonly text: true }>, "on">
  | At<Acquisition.Calibration, "figures">
  | Acquisition.Drift
>;

/** Codes of other packages among them, by the vocabulary that has their words. */
const ELSEWHERE = {
  recognisers: ["no_type_registered", "no_type_recognised", "none"],
  reading: [
    "encrypted",
    "undecoded",
    "no-ocr-worker",
    "not-reached",
    "worker-failed",
    "engine-differs",
    "not-legible",
    "nothing-read",
    "below-floor",
    "page-unreadable",
    "file-unavailable",
    "page-over-bound",
    "partial",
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

export const acquisition = vocabulary<Met, Record<never, never>, typeof ELSEWHERE>()(
  {
    held: "Held",
    waiting: "Waiting",
    reading: "Being read",
    read: "Read",
    not_read: "Not read",
    register_rows: "A public register, searched with the registers",
    no_capture: "Not captured",
    text_index_absent: "Nothing can be read yet, because the place where text is kept is missing.",
    reading_listener_absent: "Nothing can be read yet, because the program that reads documents is missing.",
    pages: "pages",
    bytes: "of the file",
    pictures: "pictures",
    pages_now_readable: "Some pages that could not be read before can be read now.",
    pictures_now_readable: "Some pictures that could not be read before can be read now.",
    readers_newer: "A newer program can read this better.",
    calibration_worse: "The program that read this turned out to do worse than thought.",
    whole: "All of it",
    transcription: "Typing out by the assistant",
    no_text: "because it has no text",
    text_undetermined: "because its text can't be made out",
    never_read: "because it was never read",
    page: "a page",
    page_in_part: "part of a page",
    part: "a part",
    rest: "the rest",
    "no-pdf-worker": "because your team's Civicsmith has no program that reads PDFs",
    "reader-ended": "because the program that reads it stopped partway",
    unread: "Not read yet",
    no_ocr_worker: "because your team's Civicsmith has no program that reads pictures of pages",
    picture_not_readable: "because no program here can read a picture of this kind",
    words: "Words were read.",
    nothing: "Nothing could be read.",
    stated: "Not read, with the reason given",
    document: "The document says so.",
    envelope: "The file says so about itself.",
    "picture-words": "Words in a picture",
    table: "Table",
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
    no_reader: "because no program here lists what is in a document of this kind",
    reader_failed: "because the program that reads it failed",
    words_lacking: "because it isn't known what this body calls the parts of its records",
    cells: "Cells of tables",
    names: "Names",
    dates: "Dates",
    agenda_files: "Files of an agenda",
    done: "Done",
    not_done: "Not done",
    text_given_in_part: "because some of the text here could not be read, or was more than could be read for this",
    place_gone: "because the place is no longer in the document",
    asked: "A member asked for it.",
    cited: "A member cited it.",
    cleaned: "Cleaned text",
    parts: "Parts of the document",
    nothing_unread: "Nothing is left to read.",
    pictures_malformed: "No picture is named, one is named twice, or there are too many at once.",
    picture_is_page: "This picture is the whole page, so the page is read instead.",
    B: "B",
    C: "C",
    text: "The document's own words",
    member: "A member's word",
    accuracy: "How often it is right",
    agreement: "How often two readings agree",
    worse: "Worse than before",
    better: "Better than before",
    same: "The same as before",
    incomparable: "Can't be compared with before",
  },
  ELSEWHERE,
);

export const acquisitionBesideItemOf = vocabulary<
  Codes<At<Acquisition.BesideItem, "of">>,
  Record<never, never>,
  { acquisition: readonly ["table"] }
>()(
  {
    image: "Picture",
    name: "Name",
    envelope: "What the file says about itself",
    link: "Link",
    active: "Something that can act when opened",
  },
  { acquisition: ["table"] },
);

export const acquisitionReadingTakenTaken = vocabulary<
  Codes<At<Acquisition.ReadingTaken, "taken">>,
  Record<never, never>,
  { acquisition: readonly ["parts"] }
>()(
  {
    stated: "Statements about the document",
  },
  { acquisition: ["parts"] },
);
