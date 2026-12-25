// The words of `intake/acquisition`'s codes.

import type * as Pdf from "@civicsmith/found-formats-pdf";
import type * as Acquisition from "@civicsmith/intake-acquisition";
import type * as Text from "@civicsmith/intake-text";
import { type At, type Codes, type Elsewhere, vocabulary } from "../../bind.ts";

/** What holds a reading up, or why one failed: a step's own code, a worker's or the storage's, which the contract
 *  carries as text. */
type Failed =
  | "program_failed"
  | "reader-ended"
  | "files_unavailable"
  | "file_absent"
  | "under_way"
  | "worker-unreachable"
  | "answer-unreadable"
  | "route-unknown"
  | "digest-mismatch"
  | "file-not-found"
  | "part-not-found"
  | "file-unreadable"
  | "store-not-bound"
  | "reading-failed"
  | "engine-absent"
  | "request-malformed"
  | "no-ocr-worker"
  | "no_transcriber"
  | "page_without_picture"
  | Pdf.PageSourceWhy;

/** The field that a refused measurement is about. */
type Field = "engine" | "version" | "probe" | "decision" | "source" | "inputs" | "scores";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Failed
  | Field
  | Acquisition.TextLookDetail
  | At<Acquisition.TextState, "text">
  | At<Acquisition.Stalled, "code">
  | At<Acquisition.Progress, "of">
  | Acquisition.TextRepair
  | At<Acquisition.Again, "what">
  | At<Acquisition.RereadWhat, "again">
  | At<Acquisition.RereadWhat, "pictures">
  | Acquisition.NothingUnread
  | Acquisition.PicturesMalformed
  | Acquisition.PictureIsPage
  | Text.NoOcrWorker
  | Text.PictureNotReadable
  | At<Acquisition.Calibration, "figures">
  | Acquisition.Drift
>;

/** Codes of other packages among them, by the vocabulary that has their words. */
const ELSEWHERE = {
  "formats-pdf": ["not-a-pdf"],
  reading: ["encrypted"],
  text: ["text_index_absent", "reading_listener_absent", "no_ocr_worker", "picture_not_readable"],
} as const satisfies Elsewhere<Met>;

const NO_PAGES = "The file is too large to open whole, and its pages can't be found one by one.";
const NO_FILE = "The program that reads it couldn't get the file.";
const OTHER_VERSION = "The program that reads it is of another version than this one.";

export const acquisition = vocabulary<Met, Record<never, never>, typeof ELSEWHERE>()(
  {
    program_failed: "Reading it failed.",
    "reader-ended": "The program ended while it read it.",
    files_unavailable: "Your team's storage didn't answer.",
    file_absent: "Your team's storage doesn't have the file.",
    under_way: "The file is being checked against what was captured.",
    "worker-unreachable": "The program that reads it didn't answer.",
    "answer-unreadable": OTHER_VERSION,
    "route-unknown": OTHER_VERSION,
    "digest-mismatch": "The program that reads it took the file for another.",
    "file-not-found": NO_FILE,
    "part-not-found": NO_FILE,
    "file-unreadable": NO_FILE,
    "store-not-bound": NO_FILE,
    "reading-failed": "Reading it failed.",
    "engine-absent": "The program that reads scans can't start.",
    "request-malformed": "The program that reads it didn't take the request.",
    "no-ocr-worker": "There was no program that reads scans any more.",
    no_transcriber: "Your team has no assistant set up to read it.",
    page_without_picture: "No picture of the page could be made for the assistant.",
    "no-source": NO_PAGES,
    "page-out-of-range": NO_PAGES,
    "no-catalog": NO_PAGES,
    "no-page-tree": NO_PAGES,
    "no-page-count": NO_PAGES,
    "range-outside-source": NO_PAGES,
    "range-unreadable": NO_PAGES,
    "object-not-at-offset": NO_PAGES,
    "object-unparseable": NO_PAGES,
    "object-over-bound": NO_PAGES,
    "no-startxref": NO_PAGES,
    "xref-chain": NO_PAGES,
    "xref-table": NO_PAGES,
    "xref-trailer": NO_PAGES,
    "xref-stream": NO_PAGES,
    "xref-stream-undecodable": NO_PAGES,
    "xref-entry": NO_PAGES,
    "objects-over-bound": NO_PAGES,
    "object-stream-missing": NO_PAGES,
    "object-stream-header": NO_PAGES,
    "object-stream-undecodable": NO_PAGES,
    "object-stream-entry": NO_PAGES,
    "reference-chain": NO_PAGES,
    "stream-length": NO_PAGES,
    "stream-over-bound": NO_PAGES,
    "stream-filter": NO_PAGES,
    "stream-undecodable": NO_PAGES,
    "stream-predictor": NO_PAGES,
    "page-tree-damaged": NO_PAGES,
    "page-tree-count": NO_PAGES,
    "tree-depth-over-bound": NO_PAGES,
    "no-media-box": NO_PAGES,
    "page-without-content": NO_PAGES,
    "page-over-bound": NO_PAGES,
    unreadable: NO_PAGES,
    engine: "The program measured",
    version: "Its version",
    probe: "How it is measured",
    decision: "The decision it was measured for",
    source: "Where the change was announced",
    inputs: "What it was measured on",
    scores: "Its scores",
    text_tried: "Reading its text was tried.",
    text_indexed: "Its text was made searchable.",
    held: "Held",
    waiting: "Waiting",
    reading: "Being read",
    read: "Read",
    not_read: "Not read",
    register_rows: "A public register, searched with the registers",
    no_capture: "Not captured",
    pages: "pages",
    bytes: "of the file",
    pictures: "pictures",
    pages_now_readable: "Some pages that could not be read before can be read now.",
    pictures_now_readable: "Some pictures that could not be read before can be read now.",
    readers_newer: "A newer program can read this better.",
    calibration_worse: "The program that read this turned out to do worse than thought.",
    whole: "All of it",
    transcription: "Typing out by the assistant",
    unread: "What was not read",
    nothing_unread: "Nothing is left to read.",
    pictures_malformed: "No picture is named, one is named twice, or there are too many at once.",
    picture_is_page: "This picture is the whole page, so the page is read instead.",
    accuracy: "How often it is right",
    agreement: "How often two readings agree",
    worse: "Worse than before",
    better: "Better than before",
    same: "The same as before",
    incomparable: "Can't be compared with before",
  },
  ELSEWHERE,
);
