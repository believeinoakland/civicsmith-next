// What the two ops the assistant may call tell a model of themselves and of their arguments, in English no member reads.
import { type ModelUse, shapes } from "@civicsmith/kernel-ops";
import { SAFETY_PAGE_MAX } from "./values.ts";

const { text, whole, record, orNull } = shapes;

const file = {
  document: text("The id of a held document."),
  file: orNull(text("The digest of another file held with the document; null for the document's own capture.")),
};

export const VERDICT_NOTES_USE: ModelUse = {
  purpose:
    "Lists what each scan, sandbox, address check and structure check said of a document's file, newest first. Only the result clean is clean.",
  args: record("Which file, and which page of its notes.", {
    ...file,
    after: orNull(text("The position an earlier page answered as `next`; null for the first page.")),
    limit: whole("How many notes to answer at most.", { least: 1, most: SAFETY_PAGE_MAX }),
  }),
};

export const FILE_SAFETY_OF_USE: ModelUse = {
  purpose:
    "Tells whether a document's file is in use and why not, how risky it is to open and why, the holds on it, and how a member could open it.",
  args: record("Which file.", file),
};
